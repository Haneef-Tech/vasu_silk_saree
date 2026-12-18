from django.urls import path

from .views import (
    AddToCartView,
    CartClearView,
    CartDetailView,
    CartItemRemoveView,
    CartItemUpdateView,
)

urlpatterns = [
    path("", CartDetailView.as_view(), name="cart-detail"),
    path("add/", AddToCartView.as_view(), name="cart-add"),
    path("items/<int:item_id>/", CartItemUpdateView.as_view(), name="cart-item-update"),
    path("items/<int:item_id>/remove/", CartItemRemoveView.as_view(), name="cart-item-remove"),
    path("clear/", CartClearView.as_view(), name="cart-clear"),
]
