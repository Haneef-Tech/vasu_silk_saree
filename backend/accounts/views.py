from django.contrib.auth import login as django_login, logout as django_logout
from django.middleware.csrf import get_token
from rest_framework import permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import CustomerProfile
from .serializers import CustomerProfileSerializer, LoginSerializer, RegisterSerializer


class CsrfTokenView(APIView):
    """Issue a CSRF token cookie for frontend session requests."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({"csrfToken": get_token(request)})


class RegisterView(APIView):
    """Register a new customer account and issue an API auth token."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        profile = user.customer_profile
        return Response(
            {
                "message": "Registration successful.",
                "token": token.key,
                "user": CustomerProfileSerializer(profile).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    """Authenticate a customer or admin and return an API token + profile."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        django_login(request, user)
        token, _ = Token.objects.get_or_create(user=user)
        profile, _ = CustomerProfile.objects.get_or_create(user=user)
        return Response(
            {
                "message": "Login successful.",
                "token": token.key,
                "user": CustomerProfileSerializer(profile).data,
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    """Revoke the active API token and end the Django session."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        django_logout(request)
        return Response({"message": "Logged out successfully."}, status=status.HTTP_200_OK)


class CustomerProfileView(APIView):
    """Retrieve or update the authenticated customer's profile."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile, _ = CustomerProfile.objects.get_or_create(user=request.user)
        return Response(CustomerProfileSerializer(profile).data)

    def put(self, request):
        profile, _ = CustomerProfile.objects.get_or_create(user=request.user)
        serializer = CustomerProfileSerializer(profile, data=request.data, partial=False)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def patch(self, request):
        profile, _ = CustomerProfile.objects.get_or_create(user=request.user)
        serializer = CustomerProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
