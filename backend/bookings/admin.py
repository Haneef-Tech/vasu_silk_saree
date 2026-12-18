from django.contrib import admin
from django.utils.html import format_html

from .models import Booking, BookingItem
from .services import update_booking_status_transaction


class BookingItemInline(admin.TabularInline):
    model = BookingItem
    extra = 0
    can_delete = False
    fields = (
        "saree_thumb",
        "saree_name",
        "selected_size",
        "saree_price_at_booking",
        "quantity",
        "line_total",
    )
    readonly_fields = fields

    def has_add_permission(self, request, obj=None):
        return False

    @admin.display(description="Saree Image")
    def saree_thumb(self, obj):
        if obj.saree_image:
            return format_html(
                '<img src="{}" style="width:42px;height:52px;object-fit:cover;border-radius:4px;" />',
                obj.saree_image,
            )
        return "—"


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        "booking_id",
        "customer_name",
        "customer_phone",
        "customer_email",
        "total_amount",
        "payment_method",
        "payment_status",
        "status_badge",
        "booking_date",
    )
    list_filter = ("booking_status", "payment_status", "payment_method", "booking_date")
    search_fields = ("booking_id", "customer_name", "customer_email", "customer_phone")
    readonly_fields = (
        "booking_id",
        "user",
        "total_amount",
        "booking_date",
        "updated_at",
    )
    date_hierarchy = "booking_date"
    inlines = [BookingItemInline]
    actions = (
        "action_confirm_bookings",
        "action_mark_processing",
        "action_mark_shipped",
        "action_mark_delivered",
        "action_cancel_bookings",
    )

    fieldsets = (
        (
            "Booking Summary",
            {
                "fields": (
                    "booking_id",
                    "user",
                    "booking_status",
                    "total_amount",
                    "booking_date",
                    "updated_at",
                )
            },
        ),
        (
            "Customer & Delivery Details",
            {
                "fields": (
                    "customer_name",
                    "customer_email",
                    "customer_phone",
                    "delivery_address",
                    "city",
                    "state",
                    "pincode",
                    "notes",
                )
            },
        ),
        (
            "Payment Information",
            {
                "fields": (
                    "payment_method",
                    "payment_status",
                )
            },
        ),
    )

    @admin.display(description="Status", ordering="booking_status")
    def status_badge(self, obj):
        colors = {
            Booking.STATUS_PENDING: "#b45309",
            Booking.STATUS_CONFIRMED: "#1d4ed8",
            Booking.STATUS_PROCESSING: "#7c3aed",
            Booking.STATUS_SHIPPED: "#0e7490",
            Booking.STATUS_DELIVERED: "#15803d",
            Booking.STATUS_CANCELLED: "#b91c1c",
        }
        color = colors.get(obj.booking_status, "#374151")
        return format_html(
            '<span style="background:{};color:#fff;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:600;">{}</span>',
            color,
            obj.get_booking_status_display(),
        )

    def save_model(self, request, obj, form, change):
        if change and "booking_status" in form.changed_data:
            original = Booking.objects.get(pk=obj.pk)
            new_status = obj.booking_status
            new_payment_status = obj.payment_status
            # Save non-status fields first, then run atomic transition for stock safety
            obj.booking_status = original.booking_status
            super().save_model(request, obj, form, change)
            update_booking_status_transaction(
                booking=obj,
                new_status=new_status,
                payment_status=new_payment_status,
                admin_override=True,
            )
            return
        super().save_model(request, obj, form, change)

    def _bulk_transition(self, request, queryset, target_status, label):
        count = 0
        for booking in queryset:
            update_booking_status_transaction(
                booking=booking,
                new_status=target_status,
                admin_override=True,
            )
            count += 1
        self.message_user(request, f"{count} booking(s) updated to {label}.")

    @admin.action(description="Confirm selected bookings")
    def action_confirm_bookings(self, request, queryset):
        self._bulk_transition(request, queryset, Booking.STATUS_CONFIRMED, "Confirmed")

    @admin.action(description="Mark selected bookings as Processing")
    def action_mark_processing(self, request, queryset):
        self._bulk_transition(request, queryset, Booking.STATUS_PROCESSING, "Processing")

    @admin.action(description="Mark selected bookings as Shipped")
    def action_mark_shipped(self, request, queryset):
        self._bulk_transition(request, queryset, Booking.STATUS_SHIPPED, "Shipped")

    @admin.action(description="Mark selected bookings as Delivered")
    def action_mark_delivered(self, request, queryset):
        self._bulk_transition(request, queryset, Booking.STATUS_DELIVERED, "Delivered")

    @admin.action(description="Cancel selected bookings (restores stock)")
    def action_cancel_bookings(self, request, queryset):
        self._bulk_transition(request, queryset, Booking.STATUS_CANCELLED, "Cancelled")
