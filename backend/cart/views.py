from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from products.models import Saree
from .models import Cart, CartItem
from .serializers import AddToCartSerializer, CartSerializer, UpdateCartItemSerializer


def _get_user_cart(user) -> Cart:
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


class CartDetailView(APIView):
    """View the authenticated customer's shopping cart with live DB prices."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart = _get_user_cart(request.user)
        return Response(CartSerializer(cart, context={"request": request}).data)


class AddToCartView(APIView):
    """Add a saree to the authenticated customer's cart."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        saree_id = serializer.validated_data["saree_id"]
        quantity = serializer.validated_data["quantity"]
        selected_size = serializer.validated_data["selected_size"].strip() or "Free Size"

        saree = get_object_or_404(Saree, id=saree_id)
        if not saree.is_available:
            raise ValidationError({"saree_id": f"'{saree.name}' is currently unavailable."})

        cart = _get_user_cart(request.user)
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            saree=saree,
            selected_size=selected_size,
            defaults={"quantity": quantity},
        )
        new_qty = quantity if created else cart_item.quantity + quantity

        if saree.stock_quantity < new_qty:
            if created:
                cart_item.delete()
            raise ValidationError(
                {
                    "quantity": (
                        f"Only {saree.stock_quantity} unit(s) of '{saree.name}' available in stock."
                    )
                }
            )

        if not created:
            cart_item.quantity = new_qty
            cart_item.save(update_fields=["quantity", "updated_at"])

        return Response(
            CartSerializer(cart, context={"request": request}).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class CartItemUpdateView(APIView):
    """Update quantity or size of an item in the authenticated customer's cart."""

    permission_classes = [permissions.IsAuthenticated]

    def _update(self, request, item_id):
        cart = _get_user_cart(request.user)
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)

        serializer = UpdateCartItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        quantity = serializer.validated_data["quantity"]
        if quantity == 0:
            cart_item.delete()
            return Response(CartSerializer(cart, context={"request": request}).data)

        if not cart_item.saree.is_available:
            raise ValidationError({"saree": f"'{cart_item.saree.name}' is no longer available."})
        if cart_item.saree.stock_quantity < quantity:
            raise ValidationError(
                {
                    "quantity": (
                        f"Only {cart_item.saree.stock_quantity} unit(s) of '{cart_item.saree.name}' in stock."
                    )
                }
            )

        cart_item.quantity = quantity
        if "selected_size" in serializer.validated_data:
            cart_item.selected_size = serializer.validated_data["selected_size"].strip() or "Free Size"
        cart_item.save()

        return Response(CartSerializer(cart, context={"request": request}).data)

    def patch(self, request, item_id):
        return self._update(request, item_id)

    def put(self, request, item_id):
        return self._update(request, item_id)


class CartItemRemoveView(APIView):
    """Remove an item from the authenticated customer's cart."""

    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, item_id):
        cart = _get_user_cart(request.user)
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        cart_item.delete()
        return Response(CartSerializer(cart, context={"request": request}).data)


class CartClearView(APIView):
    """Remove all items from the authenticated customer's cart."""

    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request):
        cart = _get_user_cart(request.user)
        cart.items.all().delete()
        return Response(CartSerializer(cart, context={"request": request}).data)
