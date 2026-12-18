from decimal import Decimal
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from bookings.models import Booking
from products.models import Category, Saree

User = get_user_model()


class BookingAndAdminWorkflowTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin_mgr",
            email="admin_mgr@noolam.in",
            password="AdminPassword!2026",
            is_staff=True,
            is_superuser=True,
        )
        self.cust1 = User.objects.create_user(
            username="divya",
            email="divya@example.com",
            password="DivyaPassword!2026",
            first_name="Divya",
            last_name="Nair",
        )
        self.cust2 = User.objects.create_user(
            username="kavya",
            email="kavya@example.com",
            password="KavyaPassword!2026",
        )
        self.admin_token = Token.objects.create(user=self.admin).key
        self.cust1_token = Token.objects.create(user=self.cust1).key
        self.cust2_token = Token.objects.create(user=self.cust2).key

        self.cat = Category.objects.create(name="Bridal")
        self.saree = Saree.objects.create(
            category=self.cat,
            name="Muhurtham Gold",
            price=Decimal("45000.00"),
            discounted_price=Decimal("40000.00"),
            stock_quantity=4,
        )

    def test_booking_server_pricing_stock_auth_and_admin_dashboard(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.cust1_token}")

        # Add to cart first
        self.client.post(
            reverse("cart-add"),
            {"saree_id": self.saree.id, "quantity": 2},
            format="json",
        )

        # Attempt to tamper with price/total/payment_status on booking creation
        create_resp = self.client.post(
            reverse("booking-create"),
            {
                "customer_name": "Divya Nair",
                "customer_email": "divya@example.com",
                "customer_phone": "+91 98400 55555",
                "delivery_address": "12 Temple Road, Kanchipuram",
                "city": "Kanchipuram",
                "state": "Tamil Nadu",
                "pincode": "631501",
                "payment_method": "COD",
                "total_amount": "1.00",
                "payment_status": "VERIFIED",
            },
            format="json",
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        booking_data = create_resp.data["booking"]
        booking_id = booking_data["booking_id"]

        # Server must ignore client's tampered price & payment_status
        self.assertEqual(Decimal(booking_data["total_amount"]), Decimal("80000.00"))
        self.assertEqual(booking_data["payment_status"], Booking.PAY_STATUS_PENDING)
        self.assertEqual(booking_data["booking_status"], Booking.STATUS_PENDING)

        # Stock decremented safely (4 -> 2)
        self.saree.refresh_from_db()
        self.assertEqual(self.saree.stock_quantity, 2)

        # Cart cleared after booking
        cart_resp = self.client.get(reverse("cart-detail"))
        self.assertEqual(cart_resp.data["total_items"], 0)

        # Customer 2 cannot access Customer 1's booking
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.cust2_token}")
        forbid_resp = self.client.get(reverse("booking-detail", args=[booking_id]))
        self.assertEqual(forbid_resp.status_code, status.HTTP_403_FORBIDDEN)

        # Admin confirms -> ships -> delivers booking
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.admin_token}")
        for next_status in (Booking.STATUS_CONFIRMED, Booking.STATUS_SHIPPED, Booking.STATUS_DELIVERED):
            upd = self.client.patch(
                reverse("admin-booking-status", args=[booking_id]),
                {"booking_status": next_status},
                format="json",
            )
            self.assertEqual(upd.status_code, status.HTTP_200_OK)
            self.assertEqual(upd.data["booking"]["booking_status"], next_status)

        # Admin dashboard metrics reflect completed revenue
        dash = self.client.get(reverse("admin-dashboard"))
        self.assertEqual(dash.status_code, status.HTTP_200_OK)
        self.assertEqual(dash.data["completed_bookings"], 1)
        self.assertEqual(Decimal(dash.data["total_revenue_completed"]), Decimal("80000.00"))

        # Admin customer history view shows Divya's booking
        cust_detail = self.client.get(reverse("admin-customer-detail", args=[self.cust1.id]))
        self.assertEqual(cust_detail.status_code, status.HTTP_200_OK)
        self.assertEqual(cust_detail.data["booking_count"], 1)

        # Django Admin HTML Dashboard loads cleanly for staff
        self.client.credentials()
        self.client.force_login(self.admin)
        html_resp = self.client.get("/admin/")
        self.assertEqual(html_resp.status_code, status.HTTP_200_OK)
        self.assertContains(html_resp, "Heritage Store Overview")

    def test_booking_cancellation_restores_stock(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.cust1_token}")
        # Direct Book Now
        create_resp = self.client.post(
            reverse("booking-create"),
            {
                "customer_name": "Divya Nair",
                "customer_email": "divya@example.com",
                "customer_phone": "+91 98400 55555",
                "delivery_address": "12 Temple Road",
                "items": [{"saree_id": self.saree.id, "quantity": 2}],
            },
            format="json",
        )
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        booking_id = create_resp.data["booking"]["booking_id"]
        self.saree.refresh_from_db()
        self.assertEqual(self.saree.stock_quantity, 2)

        # Customer cancels while PENDING -> stock restored to 4
        cancel_resp = self.client.post(reverse("booking-cancel", args=[booking_id]))
        self.assertEqual(cancel_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(cancel_resp.data["booking"]["booking_status"], Booking.STATUS_CANCELLED)
        self.saree.refresh_from_db()
        self.assertEqual(self.saree.stock_quantity, 4)

    def test_insufficient_stock_rejected_atomically(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.cust1_token}")
        resp = self.client.post(
            reverse("booking-create"),
            {
                "customer_name": "Divya Nair",
                "customer_email": "divya@example.com",
                "customer_phone": "+91 98400 55555",
                "delivery_address": "12 Temple Road",
                "items": [{"saree_id": self.saree.id, "quantity": 99}],
            },
            format="json",
        )
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.saree.refresh_from_db()
        self.assertEqual(self.saree.stock_quantity, 4)
        self.assertEqual(Booking.objects.count(), 0)
