from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import SareeFilter
from .models import Category, Saree, StoreSettings
from .serializers import (
    CategorySerializer,
    SareePriceSerializer,
    SareeSerializer,
    StoreSettingsSerializer,
)


class StoreInfoView(APIView):
    """Public endpoint returning the store's address, phone, and email for the frontend."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        store = StoreSettings.get_solo()
        return Response(StoreSettingsSerializer(store).data)


class CategoryListView(generics.ListAPIView):
    """List active saree categories with available saree counts."""

    permission_classes = [permissions.AllowAny]
    serializer_class = CategorySerializer
    search_fields = ["name", "description"]

    def get_queryset(self):
        return (
            Category.objects.filter(is_active=True)
            .annotate(saree_count=Count("sarees", filter=Q(sarees__is_available=True)))
            .order_by("display_order", "name")
        )


class CategoryDetailView(APIView):
    """Get a single category and all its available sarees."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        category = get_object_or_404(
            Category.objects.annotate(
                saree_count=Count("sarees", filter=Q(sarees__is_available=True))
            ),
            slug=slug,
            is_active=True,
        )
        sarees = category.sarees.filter(is_available=True).select_related("category")
        return Response(
            {
                "category": CategorySerializer(category, context={"request": request}).data,
                "sarees": SareeSerializer(sarees, many=True, context={"request": request}).data,
            }
        )


class SareeListView(generics.ListAPIView):
    """Browse, search, and filter available sarees."""

    permission_classes = [permissions.AllowAny]
    serializer_class = SareeSerializer
    filterset_class = SareeFilter
    search_fields = ["name", "sku", "description", "fabric_type", "pallu_note", "color_name", "category__name"]
    ordering_fields = ["price", "discounted_price", "created_at", "updated_at", "name"]

    def get_queryset(self):
        return Saree.objects.filter(is_available=True).select_related("category")


class SareeDetailView(APIView):
    """Get full saree details by numeric ID or slug."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, identifier):
        qs = Saree.objects.filter(is_available=True).select_related("category")
        if str(identifier).isdigit():
            saree = get_object_or_404(qs, id=int(identifier))
        else:
            saree = get_object_or_404(qs, slug=identifier)
        return Response(SareeSerializer(saree, context={"request": request}).data)


class SareeLatestPricesView(generics.ListAPIView):
    """Return latest prices and stock status for storefront synchronization."""

    permission_classes = [permissions.AllowAny]
    serializer_class = SareePriceSerializer

    def get_queryset(self):
        qs = Saree.objects.filter(is_available=True)
        ids = self.request.query_params.get("ids")
        if ids:
            id_list = [int(x) for x in ids.split(",") if x.strip().isdigit()]
            if id_list:
                qs = qs.filter(id__in=id_list)
        return qs
