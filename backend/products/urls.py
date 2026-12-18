from django.urls import path

from .views import (
    CategoryDetailView,
    CategoryListView,
    SareeDetailView,
    SareeLatestPricesView,
    SareeListView,
)

urlpatterns = [
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("categories/<slug:slug>/", CategoryDetailView.as_view(), name="category-detail"),
    path("sarees/", SareeListView.as_view(), name="saree-list"),
    path("sarees/prices/", SareeLatestPricesView.as_view(), name="saree-prices"),
    path("sarees/<str:identifier>/", SareeDetailView.as_view(), name="saree-detail"),
]
