from decimal import Decimal
from django.db import transaction
from django.db.models import F
from rest_framework.exceptions import ValidationError

from cart.models import Cart
from products.models import Saree
from .models import Booking, BookingItem


ALLOWED_TRANSITIONS = {
    Booking.STATUS_PENDING: {
        Booking.STATUS_CONFIRMED,
        Booking.STATUS_PROCESSING,
        Booking.STATUS_CANCELLED,
    },
    Booking.STATUS_CONFIRMED: {
        Booking.STATUS_PROCESSING,
        Booking.STATUS_SHIPPED,
        Booking.STATUS_CANCELLED,
    },
    Booking.STATUS_PROCESSING: {
        Booking.STATUS_SHIPPED,
        Booking.STATUS_DELIVERED,
        Booking.STATUS_CANCELLED,
    },
    Booking.STATUS_SHIPPED: {
        Booking.STATUS_DELIVERED,
    },
    Booking.STATUS_DELIVERED: set(),
    Booking.STATUS_CANCELLED: set(),
}


def create_booking_transaction(
    *,
    user,
    customer_name: str,
    customer_email: str,
    customer_phone: str,
    delivery_address: str,
    city: str = "",
    state: str = "",
    pincode: str = "",
    payment_method: str = Booking.PAYMENT_COD,
    notes: str = "",
    direct_items: list[dict] | None = None,
) -> Booking:
    """
    Create a booking atomically with server-side price lookup, stock locking,
    validation, and safe stock decrement.

    Never trusts prices or totals submitted by the frontend.
    Never marks an order as paid unless payment has been verified.
    """
    if payment_method not in {Booking.PAYMENT_COD, Booking.PAYMENT_ONLINE}:
        raise ValidationError({"payment_method": "Unsupported payment method."})

    with transaction.atomic():
        cart = None
        requested_items = []

        if direct_items:
            for entry in direct_items:
                saree_id = entry.get("saree_id")
                quantity = int(entry.get("quantity", 1))
                selected_size = (entry.get("selected_size") or "Free Size").strip() or "Free Size"
                if quantity < 1:
                    raise ValidationError({"items": "Quantity must be at least 1."})
                requested_items.append(
                    {
                        "saree_id": saree_id,
                        "quantity": quantity,
                        "selected_size": selected_size,
                    }
                )
        else:
            cart = Cart.objects.filter(user=user).prefetch_related("items").first()
            if not cart or not cart.items.exists():
                raise ValidationError({"cart": "Your cart is empty. Add at least one saree before booking."})
            for cart_item in cart.items.all():
                requested_items.append(
                    {
                        "saree_id": cart_item.saree_id,
                        "quantity": cart_item.quantity,
                        "selected_size": cart_item.selected_size,
                    }
                )

        # Lock all referenced saree rows in deterministic order to prevent race conditions
        saree_ids = sorted({item["saree_id"] for item in requested_items})
        locked_sarees = {
            saree.id: saree
            for saree in Saree.objects.select_for_update().filter(id__in=saree_ids)
        }

        # Aggregate requested quantities per saree_id in case multiple sizes of same saree are booked
        qty_per_saree: dict[int, int] = {}
        for item in requested_items:
            sid = item["saree_id"]
            if sid not in locked_sarees:
                raise ValidationError({"items": f"Saree with id {sid} does not exist."})
            qty_per_saree[sid] = qty_per_saree.get(sid, 0) + item["quantity"]

        # Validate availability and stock
        for sid, total_qty in qty_per_saree.items():
            saree = locked_sarees[sid]
            if not saree.is_available:
                raise ValidationError({"items": f"'{saree.name}' is currently unavailable for booking."})
            if saree.stock_quantity < total_qty:
                raise ValidationError(
                    {
                        "items": (
                            f"Insufficient stock for '{saree.name}'. "
                            f"Requested {total_qty}, available {saree.stock_quantity}."
                        )
                    }
                )

        # Create Booking with PENDING payment_status (COD / unverified online)
        booking = Booking.objects.create(
            user=user,
            customer_name=customer_name.strip(),
            customer_email=customer_email.strip(),
            customer_phone=customer_phone.strip(),
            delivery_address=delivery_address.strip(),
            city=city.strip(),
            state=state.strip(),
            pincode=pincode.strip(),
            total_amount=Decimal("0.00"),
            payment_method=payment_method,
            payment_status=Booking.PAY_STATUS_PENDING,
            booking_status=Booking.STATUS_PENDING,
            notes=notes.strip(),
        )

        total_amount = Decimal("0.00")
        for item in requested_items:
            saree = locked_sarees[item["saree_id"]]
            unit_price = saree.effective_price  # Always authoritative DB price
            line_total = unit_price * item["quantity"]
            image_path = saree.image.url if saree.image else ""

            BookingItem.objects.create(
                booking=booking,
                saree=saree,
                saree_name=saree.name,
                saree_image=image_path,
                saree_price_at_booking=unit_price,
                selected_size=item["selected_size"],
                quantity=item["quantity"],
                line_total=line_total,
            )
            total_amount += line_total

        # Safely decrement stock
        for sid, total_qty in qty_per_saree.items():
            Saree.objects.filter(id=sid).update(stock_quantity=F("stock_quantity") - total_qty)

        booking.total_amount = total_amount
        booking.save(update_fields=["total_amount", "updated_at"])

        # Clear cart only when booking originated from cart
        if cart is not None:
            cart.items.all().delete()

        return booking


def update_booking_status_transaction(
    *,
    booking: Booking,
    new_status: str,
    payment_status: str | None = None,
    admin_override: bool = False,
) -> Booking:
    """
    Update booking status inside an atomic transaction.
    Restores saree stock automatically if cancelling an active booking.
    """
    with transaction.atomic():
        locked_booking = Booking.objects.select_for_update().get(pk=booking.pk)
        current_status = locked_booking.booking_status

        if new_status != current_status:
            if not admin_override and new_status not in ALLOWED_TRANSITIONS.get(current_status, set()):
                raise ValidationError(
                    {
                        "booking_status": (
                            f"Cannot transition booking from {current_status} to {new_status}."
                        )
                    }
                )

            # Restore stock when transitioning into CANCELLED from a non-cancelled state
            if new_status == Booking.STATUS_CANCELLED and current_status != Booking.STATUS_CANCELLED:
                for item in locked_booking.items.select_related("saree").all():
                    if item.saree_id:
                        Saree.objects.filter(id=item.saree_id).update(
                            stock_quantity=F("stock_quantity") + item.quantity
                        )

            locked_booking.booking_status = new_status

        if payment_status is not None:
            locked_booking.payment_status = payment_status

        locked_booking.save(update_fields=["booking_status", "payment_status", "updated_at"])
        return locked_booking
