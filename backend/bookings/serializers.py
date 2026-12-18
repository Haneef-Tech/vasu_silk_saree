from rest_framework import serializers

from .models import Booking, BookingItem


class BookingItemInputSerializer(serializers.Serializer):
    saree_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, default=1)
    selected_size = serializers.CharField(max_length=30, required=False, default="Free Size")


class BookingCreateSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=150)
    customer_email = serializers.EmailField()
    customer_phone = serializers.CharField(max_length=20)
    delivery_address = serializers.CharField()
    city = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    state = serializers.CharField(max_length=100, required=False, allow_blank=True, default="")
    pincode = serializers.CharField(max_length=12, required=False, allow_blank=True, default="")
    payment_method = serializers.ChoiceField(
        choices=Booking.PAYMENT_METHOD_CHOICES,
        default=Booking.PAYMENT_COD,
    )
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    items = BookingItemInputSerializer(many=True, required=False)


class BookingItemSerializer(serializers.ModelSerializer):
    saree_id = serializers.IntegerField(source="saree.id", read_only=True, allow_null=True)
    saree_slug = serializers.CharField(source="saree.slug", read_only=True, allow_null=True)

    class Meta:
        model = BookingItem
        fields = [
            "id",
            "saree_id",
            "saree_slug",
            "saree_name",
            "saree_image",
            "saree_price_at_booking",
            "selected_size",
            "quantity",
            "line_total",
        ]


class BookingSerializer(serializers.ModelSerializer):
    items = BookingItemSerializer(many=True, read_only=True)
    booking_status_display = serializers.CharField(source="get_booking_status_display", read_only=True)
    payment_method_display = serializers.CharField(source="get_payment_method_display", read_only=True)
    payment_status_display = serializers.CharField(source="get_payment_status_display", read_only=True)
    can_cancel = serializers.BooleanField(source="can_customer_cancel", read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "booking_id",
            "customer_name",
            "customer_email",
            "customer_phone",
            "delivery_address",
            "city",
            "state",
            "pincode",
            "total_amount",
            "payment_method",
            "payment_method_display",
            "payment_status",
            "payment_status_display",
            "booking_status",
            "booking_status_display",
            "can_cancel",
            "notes",
            "booking_date",
            "updated_at",
            "items",
        ]
        read_only_fields = fields


class BookingTrackSerializer(serializers.ModelSerializer):
    booking_status_display = serializers.CharField(source="get_booking_status_display", read_only=True)
    payment_status_display = serializers.CharField(source="get_payment_status_display", read_only=True)
    timeline = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            "booking_id",
            "booking_status",
            "booking_status_display",
            "payment_method",
            "payment_status",
            "payment_status_display",
            "total_amount",
            "booking_date",
            "updated_at",
            "timeline",
        ]

    def get_timeline(self, obj):
        if obj.booking_status == Booking.STATUS_CANCELLED:
            return [
                {"step": "PENDING", "label": "Order Placed", "completed": True},
                {"step": "CANCELLED", "label": "Cancelled", "completed": True},
            ]
        steps = [
            ("PENDING", "Order Placed"),
            ("CONFIRMED", "Confirmed"),
            ("PROCESSING", "Processing & Zari Check"),
            ("SHIPPED", "Shipped"),
            ("DELIVERED", "Delivered"),
        ]
        order = [s[0] for s in steps]
        current_idx = order.index(obj.booking_status) if obj.booking_status in order else 0
        return [
            {"step": code, "label": label, "completed": idx <= current_idx}
            for idx, (code, label) in enumerate(steps)
        ]
