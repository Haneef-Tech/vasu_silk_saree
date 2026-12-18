from decimal import Decimal
from django.contrib.auth import get_user_model
from django.db.models import Count, Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import generics, serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import CustomerProfile
from accounts.permissions import IsAdminOrStaff
from bookings.models import Booking
from bookings.serializers import BookingSerializer
from bookings.services import update_booking_status_transaction
from products.models import Category, Saree, StoreSettings
from products.serializers import CategorySerializer, SareeSerializer, StoreSettingsSerializer
from .dashboard_stats import get_admin_dashboard_metrics

User = get_user_model()


class AdminPriceUpdateSerializer(serializers.Serializer):
    price = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.01"))
    discounted_price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01"),
        required=False,
        allow_null=True,
    )

    def validate(self, attrs):
        discounted = attrs.get("discounted_price")
        if discounted is not None and discounted >= attrs["price"]:
            raise serializers.ValidationError(
                {"discounted_price": "Discounted price must be less than regular price."}
            )
        return attrs


class AdminStockUpdateSerializer(serializers.Serializer):
    stock_quantity = serializers.IntegerField(min_value=0)
    is_available = serializers.BooleanField(required=False)


class AdminBookingStatusSerializer(serializers.Serializer):
    booking_status = serializers.ChoiceField(choices=Booking.BOOKING_STATUS_CHOICES)
    payment_status = serializers.ChoiceField(choices=Booking.PAYMENT_STATUS_CHOICES, required=False)


class AdminCustomerListSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    phone = serializers.CharField(source="customer_profile.phone", default="")
    city = serializers.CharField(source="customer_profile.city", default="")
    total_bookings = serializers.IntegerField(read_only=True, default=0)
    total_spent = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True, default=Decimal("0.00"))

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "phone",
            "city",
            "total_bookings",
            "total_spent",
            "date_joined",
        ]

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class AdminDashboardAPIView(APIView):
    """Admin overview metrics and operational highlights."""

    permission_classes = [IsAdminOrStaff]

    def get(self, request):
        metrics = get_admin_dashboard_metrics()
        return Response(
            {
                "database_engine": metrics["db_engine"],
                "store_info": StoreSettingsSerializer(metrics["store_settings"]).data,
                "total_sarees": metrics["total_sarees"],
                "available_sarees": metrics["available_sarees"],
                "total_categories": metrics["total_categories"],
                "total_bookings": metrics["total_bookings"],
                "pending_bookings": metrics["pending_bookings"],
                "confirmed_bookings": metrics["confirmed_bookings"],
                "processing_bookings": metrics["processing_bookings"],
                "shipped_bookings": metrics["shipped_bookings"],
                "completed_bookings": metrics["completed_bookings"],
                "cancelled_bookings": metrics["cancelled_bookings"],
                "total_customers": metrics["total_customers"],
                "total_revenue_completed": metrics["total_revenue_completed"],
                "recent_bookings": BookingSerializer(
                    metrics["recent_bookings"], many=True, context={"request": request}
                ).data,
                "low_stock_sarees": SareeSerializer(
                    metrics["low_stock_sarees"], many=True, context={"request": request}
                ).data,
            }
        )


class AdminCategoryViewSet(viewsets.ModelViewSet):
    """Admin CRUD for saree categories."""

    permission_classes = [IsAdminOrStaff]
    serializer_class = CategorySerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        return Category.objects.annotate(saree_count=Count("sarees")).order_by("display_order", "name")


class AdminSareeViewSet(viewsets.ModelViewSet):
    """Admin CRUD for sarees, images, prices, and stock."""

    permission_classes = [IsAdminOrStaff]
    serializer_class = SareeSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    search_fields = ["name", "sku", "description", "fabric_type", "category__name"]
    ordering_fields = ["price", "stock_quantity", "created_at", "updated_at", "name"]

    def get_queryset(self):
        return Saree.objects.select_related("category").order_by("-created_at")

    @action(detail=True, methods=["patch"], url_path="price")
    def update_price(self, request, pk=None):
        saree = self.get_object()
        serializer = AdminPriceUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        saree.price = serializer.validated_data["price"]
        if "discounted_price" in serializer.validated_data:
            saree.discounted_price = serializer.validated_data["discounted_price"]
        saree.save()
        return Response(SareeSerializer(saree, context={"request": request}).data)

    @action(detail=True, methods=["patch"], url_path="stock")
    def update_stock(self, request, pk=None):
        saree = self.get_object()
        serializer = AdminStockUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        saree.stock_quantity = serializer.validated_data["stock_quantity"]
        if "is_available" in serializer.validated_data:
            saree.is_available = serializer.validated_data["is_available"]
        saree.save()
        return Response(SareeSerializer(saree, context={"request": request}).data)


class AdminBookingListView(generics.ListAPIView):
    """Admin list of all bookings with search and status/date filters."""

    permission_classes = [IsAdminOrStaff]
    serializer_class = BookingSerializer

    def get_queryset(self):
        qs = Booking.objects.select_related("user").prefetch_related("items", "items__saree").order_by("-booking_date")
        params = self.request.query_params

        search = params.get("search")
        if search:
            qs = qs.filter(
                Q(booking_id__icontains=search)
                | Q(customer_name__icontains=search)
                | Q(customer_email__icontains=search)
                | Q(customer_phone__icontains=search)
            )

        status_param = params.get("status") or params.get("booking_status")
        if status_param:
            qs = qs.filter(booking_status__iexact=status_param)

        payment_status = params.get("payment_status")
        if payment_status:
            qs = qs.filter(payment_status__iexact=payment_status)

        date_exact = params.get("date")
        if date_exact:
            qs = qs.filter(booking_date__date=date_exact)

        date_from = params.get("date_from")
        if date_from:
            qs = qs.filter(booking_date__date__gte=date_from)

        date_to = params.get("date_to")
        if date_to:
            qs = qs.filter(booking_date__date__lte=date_to)

        return qs


class AdminBookingDetailView(APIView):
    """Admin view of a single booking."""

    permission_classes = [IsAdminOrStaff]

    def get(self, request, booking_id):
        booking = get_object_or_404(
            Booking.objects.prefetch_related("items", "items__saree"),
            booking_id=booking_id,
        )
        return Response(BookingSerializer(booking, context={"request": request}).data)


class AdminBookingStatusUpdateView(APIView):
    """Admin endpoint to confirm, process, ship, deliver, or cancel a booking."""

    permission_classes = [IsAdminOrStaff]

    def patch(self, request, booking_id):
        booking = get_object_or_404(Booking, booking_id=booking_id)
        serializer = AdminBookingStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        updated = update_booking_status_transaction(
            booking=booking,
            new_status=serializer.validated_data["booking_status"],
            payment_status=serializer.validated_data.get("payment_status"),
            admin_override=True,
        )
        return Response(
            {
                "message": f"Booking {updated.booking_id} updated to {updated.get_booking_status_display()}.",
                "booking": BookingSerializer(updated, context={"request": request}).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminCustomerListView(generics.ListAPIView):
    """Admin list of all registered customers."""

    permission_classes = [IsAdminOrStaff]
    serializer_class = AdminCustomerListSerializer
    search_fields = ["username", "email", "first_name", "last_name", "customer_profile__phone"]

    def get_queryset(self):
        return (
            User.objects.filter(is_staff=False)
            .select_related("customer_profile")
            .annotate(
                total_bookings=Count("bookings", distinct=True),
                total_spent=Sum(
                    "bookings__total_amount",
                    filter=Q(bookings__booking_status=Booking.STATUS_DELIVERED),
                ),
            )
            .order_by("-date_joined")
        )


class AdminCustomerDetailView(APIView):
    """Admin view of a customer's details and complete booking history."""

    permission_classes = [IsAdminOrStaff]

    def get(self, request, customer_id):
        customer = get_object_or_404(
            User.objects.select_related("customer_profile"),
            pk=customer_id,
            is_staff=False,
        )
        profile, _ = CustomerProfile.objects.get_or_create(user=customer)
        bookings = (
            Booking.objects.filter(user=customer)
            .prefetch_related("items", "items__saree")
            .order_by("-booking_date")
        )
        return Response(
            {
                "customer": {
                    "id": customer.id,
                    "username": customer.username,
                    "email": customer.email,
                    "first_name": customer.first_name,
                    "last_name": customer.last_name,
                    "full_name": customer.get_full_name() or customer.username,
                    "phone": profile.phone,
                    "address_line": profile.address_line,
                    "city": profile.city,
                    "state": profile.state,
                    "pincode": profile.pincode,
                    "date_joined": customer.date_joined,
                },
                "booking_count": bookings.count(),
                "bookings": BookingSerializer(bookings, many=True, context={"request": request}).data,
            }
        )


class AdminStoreSettingsView(APIView):
    """Admin endpoint to view or update store address, phone, and email."""

    permission_classes = [IsAdminOrStaff]

    def get(self, request):
        store = StoreSettings.get_solo()
        return Response(StoreSettingsSerializer(store).data)

    def patch(self, request):
        store = StoreSettings.get_solo()
        serializer = StoreSettingsSerializer(store, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def put(self, request):
        store = StoreSettings.get_solo()
        serializer = StoreSettingsSerializer(store, data=request.data, partial=False)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
