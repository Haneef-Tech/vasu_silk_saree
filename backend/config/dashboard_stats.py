from decimal import Decimal
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db.models import Sum

from bookings.models import Booking
from products.models import Category, Saree, StoreSettings

User = get_user_model()


def get_admin_dashboard_metrics() -> dict:
    """Compute live store KPIs for both the Django Admin index and Admin REST API."""
    total_sarees = Saree.objects.count()
    available_sarees = Saree.objects.filter(is_available=True, stock_quantity__gt=0).count()
    total_categories = Category.objects.count()

    total_bookings = Booking.objects.count()
    pending_bookings = Booking.objects.filter(booking_status=Booking.STATUS_PENDING).count()
    confirmed_bookings = Booking.objects.filter(booking_status=Booking.STATUS_CONFIRMED).count()
    processing_bookings = Booking.objects.filter(booking_status=Booking.STATUS_PROCESSING).count()
    shipped_bookings = Booking.objects.filter(booking_status=Booking.STATUS_SHIPPED).count()
    completed_bookings = Booking.objects.filter(booking_status=Booking.STATUS_DELIVERED).count()
    cancelled_bookings = Booking.objects.filter(booking_status=Booking.STATUS_CANCELLED).count()

    total_customers = User.objects.filter(is_staff=False).count()

    completed_revenue = (
        Booking.objects.filter(booking_status=Booking.STATUS_DELIVERED).aggregate(
            total=Sum("total_amount")
        )["total"]
        or Decimal("0.00")
    )

    recent_bookings = Booking.objects.select_related("user").order_by("-booking_date")[:8]
    low_stock_sarees = Saree.objects.filter(stock_quantity__lte=3).order_by("stock_quantity", "name")[:8]
    store_settings = StoreSettings.get_solo()
    db_engine = settings.DATABASES["default"]["ENGINE"].split(".")[-1].upper()

    return {
        "store_settings": store_settings,
        "db_engine": db_engine,
        "total_sarees": total_sarees,
        "available_sarees": available_sarees,
        "total_categories": total_categories,
        "total_bookings": total_bookings,
        "pending_bookings": pending_bookings,
        "confirmed_bookings": confirmed_bookings,
        "processing_bookings": processing_bookings,
        "shipped_bookings": shipped_bookings,
        "completed_bookings": completed_bookings,
        "cancelled_bookings": cancelled_bookings,
        "total_customers": total_customers,
        "total_revenue_completed": completed_revenue,
        "recent_bookings": recent_bookings,
        "low_stock_sarees": low_stock_sarees,
    }
