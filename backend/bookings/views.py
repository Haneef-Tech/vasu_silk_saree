from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsBookingOwnerOrAdmin
from .models import Booking
from .serializers import BookingCreateSerializer, BookingSerializer, BookingTrackSerializer
from .services import create_booking_transaction, update_booking_status_transaction


class BookingCreateView(APIView):
    """Create a booking from cart or direct Book Now payload with server-side validation."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = BookingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        booking = create_booking_transaction(
            user=request.user,
            customer_name=data["customer_name"],
            customer_email=data["customer_email"],
            customer_phone=data["customer_phone"],
            delivery_address=data["delivery_address"],
            city=data.get("city", ""),
            state=data.get("state", ""),
            pincode=data.get("pincode", ""),
            payment_method=data.get("payment_method", Booking.PAYMENT_COD),
            notes=data.get("notes", ""),
            direct_items=data.get("items"),
        )
        return Response(
            {
                "message": "Booking confirmed successfully.",
                "booking": BookingSerializer(booking, context={"request": request}).data,
            },
            status=status.HTTP_201_CREATED,
        )


class CustomerBookingListView(generics.ListAPIView):
    """List previous bookings belonging to the authenticated customer."""

    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingSerializer

    def get_queryset(self):
        return (
            Booking.objects.filter(user=self.request.user)
            .prefetch_related("items", "items__saree")
            .order_by("-booking_date")
        )


class BookingDetailView(APIView):
    """View details of a specific booking (owner or admin only)."""

    permission_classes = [permissions.IsAuthenticated, IsBookingOwnerOrAdmin]

    def get(self, request, booking_id):
        booking = get_object_or_404(
            Booking.objects.prefetch_related("items", "items__saree"),
            booking_id=booking_id,
        )
        self.check_object_permissions(request, booking)
        return Response(BookingSerializer(booking, context={"request": request}).data)


class BookingTrackView(APIView):
    """Track booking status and step timeline (owner or admin only)."""

    permission_classes = [permissions.IsAuthenticated, IsBookingOwnerOrAdmin]

    def get(self, request, booking_id):
        booking = get_object_or_404(Booking, booking_id=booking_id)
        self.check_object_permissions(request, booking)
        return Response(BookingTrackSerializer(booking).data)


class BookingCancelView(APIView):
    """Cancel a booking if still in Pending or Confirmed state (owner or admin only)."""

    permission_classes = [permissions.IsAuthenticated, IsBookingOwnerOrAdmin]

    def post(self, request, booking_id):
        booking = get_object_or_404(Booking, booking_id=booking_id)
        self.check_object_permissions(request, booking)
        if not booking.can_customer_cancel and not request.user.is_staff:
            raise ValidationError(
                {
                    "booking_status": (
                        f"Booking {booking.booking_id} cannot be cancelled once it is {booking.get_booking_status_display()}."
                    )
                }
            )
        updated = update_booking_status_transaction(
            booking=booking,
            new_status=Booking.STATUS_CANCELLED,
            admin_override=request.user.is_staff,
        )
        return Response(
            {
                "message": f"Booking {updated.booking_id} has been cancelled and stock restored.",
                "booking": BookingSerializer(updated, context={"request": request}).data,
            }
        )
