from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html

from .models import Category, Saree, StoreSettings


@admin.register(StoreSettings)
class StoreSettingsAdmin(admin.ModelAdmin):
    list_display = ("store_name", "phone", "email", "address", "updated_at")
    readonly_fields = ("updated_at",)

    def has_add_permission(self, request):
        return not StoreSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "saree_count", "display_order", "is_active", "updated_at")
    list_editable = ("display_order", "is_active")
    search_fields = ("name", "description")
    prepopulated_fields = {"slug": ("name",)}
    ordering = ("display_order", "name")

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(_saree_count=Count("sarees"))

    @admin.display(description="Sarees", ordering="_saree_count")
    def saree_count(self, obj):
        return obj._saree_count


@admin.register(Saree)
class SareeAdmin(admin.ModelAdmin):
    list_display = (
        "image_preview",
        "name",
        "sku",
        "category",
        "price",
        "discounted_price",
        "effective_price_display",
        "stock_quantity",
        "is_featured",
        "is_available",
        "updated_at",
    )
    list_display_links = ("image_preview", "name")
    list_editable = ("price", "discounted_price", "stock_quantity", "is_featured", "is_available")
    list_filter = ("category", "is_featured", "is_available", "section_tag", "created_at")
    search_fields = ("name", "sku", "description", "fabric_type", "pallu_note")
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ("image_large_preview", "effective_price_display", "created_at", "updated_at")
    actions = ("mark_featured", "unmark_featured", "mark_available", "mark_unavailable")

    fieldsets = (
        (
            "Basic Information",
            {
                "fields": (
                    "category",
                    "name",
                    "slug",
                    "sku",
                    "section_tag",
                    "description",
                )
            },
        ),
        (
            "Craft & Attributes",
            {
                "fields": (
                    "fabric_type",
                    "pallu_note",
                    "color_name",
                    "color_hex",
                    "available_sizes",
                )
            },
        ),
        (
            "Pricing & Stock",
            {
                "fields": (
                    "price",
                    "discounted_price",
                    "effective_price_display",
                    "stock_quantity",
                    "is_featured",
                    "is_available",
                )
            },
        ),
        (
            "Media",
            {
                "fields": (
                    "image",
                    "secondary_image",
                    "image_large_preview",
                )
            },
        ),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )

    @admin.display(description="Photo")
    def image_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" style="width:46px;height:56px;object-fit:cover;border-radius:4px;border:1px solid #d4af37;" />',
                obj.image.url,
            )
        return "—"

    @admin.display(description="Image Preview")
    def image_large_preview(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" style="max-height:220px;border-radius:8px;border:1px solid #d4af37;" />',
                obj.image.url,
            )
        return "No image uploaded"

    @admin.display(description="Selling Price")
    def effective_price_display(self, obj):
        if obj.discount_percentage:
            return format_html(
                "<strong>₹{}</strong> <small style='color:#6b1d2f;'>({}% off)</small>",
                obj.effective_price,
                obj.discount_percentage,
            )
        return f"₹{obj.effective_price}"

    @admin.action(description="Mark selected sarees as Featured")
    def mark_featured(self, request, queryset):
        updated = queryset.update(is_featured=True)
        self.message_user(request, f"{updated} saree(s) marked as featured.")

    @admin.action(description="Remove Featured flag from selected sarees")
    def unmark_featured(self, request, queryset):
        updated = queryset.update(is_featured=False)
        self.message_user(request, f"{updated} saree(s) removed from featured.")

    @admin.action(description="Mark selected sarees as Available")
    def mark_available(self, request, queryset):
        updated = queryset.update(is_available=True)
        self.message_user(request, f"{updated} saree(s) marked as available.")

    @admin.action(description="Mark selected sarees as Unavailable")
    def mark_unavailable(self, request, queryset):
        updated = queryset.update(is_available=False)
        self.message_user(request, f"{updated} saree(s) marked as unavailable.")
