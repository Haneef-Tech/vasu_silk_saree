from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .admin_api import (
    AdminBookingDetailView,
    AdminBookingListView,
    AdminBookingStatusUpdateView,
    AdminCategoryViewSet,
    AdminCustomerDetailView,
    AdminCustomerListView,
    AdminDashboardAPIView,
    AdminSareeViewSet,
    AdminStoreSettingsView,
)

router = DefaultRouter()
router.register("sarees", AdminSareeViewSet, basename="admin-saree")
router.register("categories", AdminCategoryViewSet, basename="admin-category")

urlpatterns = [
    path("dashboard/", AdminDashboardAPIView.as_view(), name="admin-dashboard"),
    path("store-info/", AdminStoreSettingsView.as_view(), name="admin-store-info"),
    path("bookings/", AdminBookingListView.as_view(), name="admin-booking-list"),
    path("bookings/<str:booking_id>/", AdminBookingDetailView.as_view(), name="admin-booking-detail"),
    path(
        "bookings/<str:booking_id>/status/",
        AdminBookingStatusUpdateView.as_view(),
        name="admin-booking-status",
    ),
    path("customers/", AdminCustomerListView.as_view(), name="admin-customer-list"),
    path("customers/<int:customer_id>/", AdminCustomerDetailView.as_view(), name="admin-customer-detail"),
    path("", include(router.urls)),
]
