from io import BytesIO
from decimal import Decimal
import json
import tempfile
from unittest.mock import MagicMock, patch
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from PIL import Image
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from products.models import Category, Saree

User = get_user_model()


def make_test_png(name="saree.png"):
    buf = BytesIO()
    Image.new("RGB", (60, 80), (120, 20, 40)).save(buf, format="PNG")
    return SimpleUploadedFile(name, buf.getvalue(), content_type="image/png")


class AdminAndCatalogTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin_user",
            email="admin@noolam.in",
            password="AdminPassword!2026",
            is_staff=True,
            is_superuser=True,
        )
        self.customer = User.objects.create_user(
            username="cust_user",
            email="cust@noolam.in",
            password="CustPassword!2026",
        )
        self.admin_token = Token.objects.create(user=self.admin).key
        self.cust_token = Token.objects.create(user=self.customer).key
        self.category = Category.objects.create(name="Temple Silks", description="Classic drapes")

    def test_admin_permissions_enforced(self):
        # Unauthenticated blocked
        resp = self.client.get(reverse("admin-dashboard"))
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

        # Regular customer blocked
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.cust_token}")
        resp = self.client.get(reverse("admin-dashboard"))
        self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_saree_crud_image_upload_and_live_price_sync(self):
        with tempfile.TemporaryDirectory() as tmp_media:
            with override_settings(MEDIA_ROOT=tmp_media):
                self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token}")

                # Create saree with image upload
                create_resp = self.client.post(
                    reverse("admin-saree-list"),
                    {
                        "category": self.category.id,
                        "name": "Kanchipuram Gold Lotus",
                        "price": "30000.00",
                        "discounted_price": "27000.00",
                        "stock_quantity": 5,
                        "is_featured": True,
                        "is_available": True,
                        "image": make_test_png("lotus.png"),
                    },
                    format="multipart",
                )
                self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
                saree_id = create_resp.data["id"]
                self.assertTrue(create_resp.data["image_url"].endswith(".png"))

                # Update price via admin price endpoint
                price_resp = self.client.patch(
                    reverse("admin-saree-update-price", args=[saree_id]),
                    {"price": "32000.00", "discounted_price": "28500.00"},
                    format="json",
                )
                self.assertEqual(price_resp.status_code, status.HTTP_200_OK)

                # Verify public storefront APIs immediately show updated price
                self.client.credentials()
                public_detail = self.client.get(reverse("saree-detail", args=[saree_id]))
                self.assertEqual(public_detail.status_code, status.HTTP_200_OK)
                self.assertEqual(Decimal(public_detail.data["effective_price"]), Decimal("28500.00"))

                prices_resp = self.client.get(reverse("saree-prices"))
                self.assertEqual(prices_resp.status_code, status.HTTP_200_OK)
                self.assertEqual(Decimal(prices_resp.data[0]["effective_price"]), Decimal("28500.00"))

                # Delete saree as admin
                self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token}")
                del_resp = self.client.delete(reverse("admin-saree-detail", args=[saree_id]))
                self.assertEqual(del_resp.status_code, status.HTTP_204_NO_CONTENT)
                self.assertFalse(Saree.objects.filter(id=saree_id).exists())

    def test_store_info_public_and_admin_update(self):
        resp = self.client.get(reverse("store-info"))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data["address"], "Yerraguntla, Vempalli Road, Andhra Pradesh 516309")
        self.assertEqual(resp.data["phone"], "9182972908")
        self.assertEqual(resp.data["email"], "konetivasu064@gmail.com")

        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token}")
        patch_resp = self.client.patch(
            reverse("admin-store-info"),
            {"phone": "9182972908"},
            format="json",
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)

    @override_settings(GROQ_API_KEY="test-key", GROQ_MODEL="openai/gpt-oss-20b")
    @patch("products.assistant.urllib.request.urlopen")
    def test_silk_saree_assistant_endpoint(self, mock_urlopen):
        mock_resp = MagicMock()
        mock_resp.read.return_value = json.dumps(
            {
                "choices": [
                    {
                        "message": {
                            "content": "Namaskaram! You can book any saree via Add to Bag and Cash on Delivery."
                        }
                    }
                ]
            }
        ).encode("utf-8")
        mock_urlopen.return_value.__enter__.return_value = mock_resp

        resp = self.client.post(
            reverse("assistant-chat"),
            {"message": "How do I book a bridal saree?", "history": []},
            format="json",
        )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertIn("book", resp.data["reply"].lower())
