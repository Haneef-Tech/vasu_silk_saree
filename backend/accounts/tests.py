from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class AccountsAuthTests(APITestCase):
    def test_customer_registration_login_profile_and_logout(self):
        # Register
        reg_resp = self.client.post(
            reverse("auth-register"),
            {
                "username": "meera",
                "email": "meera@example.com",
                "password": "StrongPassword!2026",
                "first_name": "Meera",
                "last_name": "Rao",
                "phone": "+91 98765 43210",
                "address_line": "22 Silk Loom Lane",
                "city": "Kanchipuram",
                "state": "Tamil Nadu",
                "pincode": "631501",
            },
            format="json",
        )
        self.assertEqual(reg_resp.status_code, status.HTTP_201_CREATED)
        self.assertIn("token", reg_resp.data)
        self.assertEqual(reg_resp.data["user"]["phone"], "+91 98765 43210")

        # Duplicate email rejected
        dup_resp = self.client.post(
            reverse("auth-register"),
            {
                "username": "meera2",
                "email": "meera@example.com",
                "password": "StrongPassword!2026",
            },
            format="json",
        )
        self.assertEqual(dup_resp.status_code, status.HTTP_400_BAD_REQUEST)

        # Login with email
        login_resp = self.client.post(
            reverse("auth-login"),
            {"username": "meera@example.com", "password": "StrongPassword!2026"},
            format="json",
        )
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data["token"]

        # Profile GET & PATCH
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        prof_resp = self.client.patch(
            reverse("auth-profile"),
            {"city": "Chennai"},
            format="json",
        )
        self.assertEqual(prof_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(prof_resp.data["city"], "Chennai")

        # Logout revokes token
        logout_resp = self.client.post(reverse("auth-logout"))
        self.assertEqual(logout_resp.status_code, status.HTTP_200_OK)

        # Old token must no longer authenticate
        self.client.logout()
        after_resp = self.client.get(reverse("auth-profile"))
        self.assertEqual(after_resp.status_code, status.HTTP_401_UNAUTHORIZED)
