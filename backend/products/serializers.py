from rest_framework import serializers

from .models import Category, Saree, StoreSettings


class StoreSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoreSettings
        fields = ["store_name", "address", "phone", "email", "updated_at"]
        read_only_fields = ["updated_at"]


class CategorySerializer(serializers.ModelSerializer):
    saree_count = serializers.IntegerField(read_only=True, default=0)
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "image",
            "image_url",
            "display_order",
            "is_active",
            "saree_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_image_url(self, obj):
        if not obj.image:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url


class SareeSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    discount_percentage = serializers.IntegerField(read_only=True)
    in_stock = serializers.BooleanField(read_only=True)
    sizes = serializers.ListField(source="size_list", read_only=True)
    image_url = serializers.SerializerMethodField()
    secondary_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Saree
        fields = [
            "id",
            "sku",
            "category",
            "category_name",
            "category_slug",
            "name",
            "slug",
            "description",
            "fabric_type",
            "pallu_note",
            "section_tag",
            "color_name",
            "color_hex",
            "available_sizes",
            "sizes",
            "price",
            "discounted_price",
            "effective_price",
            "discount_percentage",
            "stock_quantity",
            "in_stock",
            "image",
            "image_url",
            "secondary_image",
            "secondary_image_url",
            "is_featured",
            "is_available",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def _build_url(self, field):
        if not field:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(field.url) if request else field.url

    def get_image_url(self, obj):
        return self._build_url(obj.image)

    def get_secondary_image_url(self, obj):
        return self._build_url(obj.secondary_image)

    def validate(self, attrs):
        price = attrs.get("price", getattr(self.instance, "price", None))
        discounted = attrs.get("discounted_price", getattr(self.instance, "discounted_price", None))
        if discounted is not None and price is not None and discounted >= price:
            raise serializers.ValidationError(
                {"discounted_price": "Discounted price must be less than the regular price."}
            )
        return attrs


class SareePriceSerializer(serializers.ModelSerializer):
    """Lightweight payload for syncing live prices on the storefront."""

    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    discount_percentage = serializers.IntegerField(read_only=True)
    in_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Saree
        fields = [
            "id",
            "slug",
            "sku",
            "name",
            "price",
            "discounted_price",
            "effective_price",
            "discount_percentage",
            "stock_quantity",
            "is_available",
            "in_stock",
            "updated_at",
        ]
