from rest_framework import permissions


class IsAdminOrStaff(permissions.BasePermission):
    """Allow access only to authenticated staff/admin users."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


class IsBookingOwnerOrAdmin(permissions.BasePermission):
    """Allow booking access only to the customer who placed it or an admin."""

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        return bool(request.user.is_staff or obj.user_id == request.user.id)
