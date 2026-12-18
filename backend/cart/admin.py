from django.contrib import admin

from .models import Cart, CartItem


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0
    readonly_fields = ("saree", "selected_size", "quantity", "unit_price_display", "line_total_display")

    @admin.display(description="Current Price")
    def unit_price_display(self, obj):
        return f"₹{obj.unit_price}"

    @admin.display(description="Line Total")
    def line_total_display(self, obj):
        return f"₹{obj.line_total}"


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("user", "total_items_display", "subtotal_display", "updated_at")
    search_fields = ("user__username", "user__email")
    inlines = [CartItemInline]

    @admin.display(description="Items")
    def total_items_display(self, obj):
        return obj.total_items

    @admin.display(description="Live Subtotal")
    def subtotal_display(self, obj):
        return f"₹{obj.subtotal:,.2f}"
