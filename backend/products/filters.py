import django_filters
from django.db.models import Case, F, When

from .models import Saree


class SareeFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug", lookup_expr="iexact")
    category_id = django_filters.NumberFilter(field_name="category_id")
    featured = django_filters.BooleanFilter(field_name="is_featured")
    section = django_filters.CharFilter(field_name="section_tag", lookup_expr="iexact")
    min_price = django_filters.NumberFilter(method="filter_min_price")
    max_price = django_filters.NumberFilter(method="filter_max_price")
    in_stock = django_filters.BooleanFilter(method="filter_in_stock")

    class Meta:
        model = Saree
        fields = ["category", "category_id", "featured", "section", "is_available"]

    def _annotate_effective_price(self, queryset):
        return queryset.annotate(
            _effective_price=Case(
                When(discounted_price__isnull=False, discounted_price__lt=F("price"), then=F("discounted_price")),
                default=F("price"),
            )
        )

    def filter_min_price(self, queryset, name, value):
        return self._annotate_effective_price(queryset).filter(_effective_price__gte=value)

    def filter_max_price(self, queryset, name, value):
        return self._annotate_effective_price(queryset).filter(_effective_price__lte=value)

    def filter_in_stock(self, queryset, name, value):
        if value is True:
            return queryset.filter(is_available=True, stock_quantity__gt=0)
        if value is False:
            return queryset.filter(stock_quantity=0)
        return queryset
