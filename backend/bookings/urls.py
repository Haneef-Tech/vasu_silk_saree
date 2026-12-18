from django.urls import path

from .views import (
    BookingCancelView,
    BookingCreateView,
    BookingDetailView,
    BookingTrackView,
    CustomerBookingListView,
)

urlpatterns = [
    path("", CustomerBookingListView.as_view(), name="booking-list"),
    path("create/", BookingCreateView.as_view(), name="booking-create"),
    path("<str:booking_id>/", BookingDetailView.as_view(), name="booking-detail"),
    path("<str:booking_id>/track/", BookingTrackView.as_view(), name="booking-track"),
    path("<str:booking_id>/cancel/", BookingCancelView.as_view(), name="booking-cancel"),
]
