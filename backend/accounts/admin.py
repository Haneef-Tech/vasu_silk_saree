from django.contrib import admin
from django.db.models import Count, Sum
from django.urls import reverse
from django.utils.html import format_html

from bookings.models import Booking
from .models import CustomerProfile


class CustomerBookingInline(admin.TabularInline):
    """Read-only booking history shown on a customer's detail page."""

    model = Booking
    fk_name = "user"
    extra = 0
    can_delete = False
    fields = (
        "booking_link",
        "booking_date",
        "total_amount",
        "payment_method",
        "payment_status",
        "booking_status",
    )
    readonly_fields = fields

    def has_add_permission(self, request, obj=None):
        return False

    @admin.display(description="Booking ID")
    def booking_link(self, obj):
        url = reverse("admin:bookings_booking_change", args=[obj.pk])
        return format_html('<a href="{}"><strong>{}</strong></a>', url, obj.booking_id)


@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = (
        "customer_name",
        "customer_email",
        "phone",
        "city",
        "total_bookings_count",
        "total_spent_display",
        "created_at",
    )
    search_fields = (
        "user__username",
        "user__first_name",
        "user__last_name",
        "user__email",
        "phone",
        "city",
    )
    list_filter = ("city", "state", "created_at")
    readonly_fields = ("user", "created_at", "updated_at", "booking_history_summary")

    fieldsets = (
        ("Customer Account", {"fields": ("user", "phone")}),
        ("Default Delivery Address", {"fields": ("address_line", "city", "state", "pincode")}),
        ("Customer Activity", {"fields": ("booking_history_summary", "created_at", "updated_at")}),
    )

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("user")
            .annotate(_booking_count=Count("user__bookings", distinct=True))
        )

    @admin.display(description="Customer Name", ordering="user__first_name")
    def customer_name(self, obj):
        return obj.user.get_full_name() or obj.user.username

    @admin.display(description="Email", ordering="user__email")
    def customer_email(self, obj):
        return obj.user.email or "—"

    @admin.display(description="Bookings", ordering="_booking_count")
    def total_bookings_count(self, obj):
        return obj._booking_count

    @admin.display(description="Completed Spend")
    def total_spent_display(self, obj):
        total = (
            Booking.objects.filter(
                user=obj.user,
                booking_status=Booking.STATUS_DELIVERED,
            ).aggregate(total=Sum("total_amount"))["total"]
            or 0
        )
        return f"₹{total:,.2f}"

    @admin.display(description="Booking History")
    def booking_history_summary(self, obj):
        bookings = Booking.objects.filter(user=obj.user).order_by("-booking_date")[:20]
        if not bookings:
            return "No bookings placed yet."
        rows = []
        for b in bookings:
            url = reverse("admin:bookings_booking_change", args=[b.pk])
            rows.append(
                f'<tr>'
                f'<td style="padding:4px 10px;"><a href="{url}"><strong>{b.booking_id}</strong></a></td>'
                f'<td style="padding:4px 10px;">{b.booking_date.strftime("%d %b %Y, %H:%M")}</td>'
                f'<td style="padding:4px 10px;">₹{b.total_amount:,.2f}</td>'
                f'<td style="padding:4px 10px;">{b.get_booking_status_display()}</td>'
                f'<td style="padding:4px 10px;">{b.get_payment_status_display()}</td>'
                f'</tr>'
            )
        table = (
            '<table style="border-collapse:collapse;width:100%;max-width:780px;">'
            '<thead><tr style="border-bottom:1px solid #ddd;text-align:left;">'
            '<th style="padding:4px 10px;">Booking ID</th>'
            '<th style="padding:4px 10px;">Date</th>'
            '<th style="padding:4px 10px;">Amount</th>'
            '<th style="padding:4px 10px;">Booking Status</th>'
            '<th style="padding:4px 10px;">Payment</th>'
            '</tr></thead>'
            f'<tbody>{"".join(rows)}</tbody></table>'
        )
        return format_html(table)
