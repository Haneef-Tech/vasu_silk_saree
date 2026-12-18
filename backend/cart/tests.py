from decimal import Decimal
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from products.models import Category, Saree

User = get_user_model()


class CartTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="shopper",
            email="shopper@example.com",
            password="ShopperPassword!2026",
        )
        self.token = Token.objects.create(user=self.user).key
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token}")
        cat = Category.objects.create(name="Silks")
        self.saree = Saree.objects.create(
            category=cat,
            name="Kanchi Emerald",
            price=Decimal("20000.00"),
            stock_quantity=3,
        )

    def test_cart_add_update_live_price_and_remove(self):
        # Add to cart
        add_resp = self.client.post(
            reverse("cart-add"),
            {"saree_id": self.saree.id, "quantity": 2},
            format="json",
        )
        self.assertEqual(add_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(add_resp.data["total_items"], 2)
        self.assertEqual(Decimal(add_resp.data["subtotal"]), Decimal("40000.00"))
        item_id = add_resp.data["items"][0]["id"]

        # Exceeding stock fails
        over_resp = self.client.patch(
            reverse("cart-item-update", args=[item_id]),
            {"quantity": 5},
            format="json",
        )
        self.assertEqual(over_resp.status_code, status.HTTP_400_BAD_REQUEST)

        # Admin lowers price -> cart subtotal updates live!
        self.saree.discounted_price = Decimal("18000.00")
        self.saree.save()
        view_resp = self.client.get(reverse("cart-detail"))
        self.assertEqual(Decimal(view_resp.data["subtotal"]), Decimal("36000.00"))

        # Remove item
        rem_resp = self.client.delete(reverse("cart-item-remove", args=[item_id]))
        self.assertEqual(rem_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(rem_resp.data["total_items"], 0)
