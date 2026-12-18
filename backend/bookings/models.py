from decimal import Decimal
import uuid
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone

from products.models import Saree


class Booking(models.Model):
    """Customer saree booking / order with server-calculated totals."""

    STATUS_PENDING = "PENDING"
    STATUS_CONFIRMED = "CONFIRMED"
    STATUS_PROCESSING = "PROCESSING"
    STATUS_SHIPPED = "SHIPPED"
    STATUS_DELIVERED = "DELIVERED"
    STATUS_CANCELLED = "CANCELLED"

    BOOKING_STATUS_CHOICES = [
        (STATUS_PENDING, "Pending"),
        (STATUS_CONFIRMED, "Confirmed"),
        (STATUS_PROCESSING, "Processing"),
        (STATUS_SHIPPED, "Shipped"),
        (STATUS_DELIVERED, "Delivered"),
        (STATUS_CANCELLED, "Cancelled"),
    ]

    PAYMENT_COD = "COD"
    PAYMENT_ONLINE = "ONLINE"
    PAYMENT_METHOD_CHOICES = [
        (PAYMENT_COD, "Cash on Delivery"),
        (PAYMENT_ONLINE, "Online Payment (Future Phase)"),
    ]

    PAY_STATUS_PENDING = "PENDING"
    PAY_STATUS_VERIFIED = "VERIFIED"
    PAY_STATUS_FAILED = "FAILED"
    PAY_STATUS_REFUNDED = "REFUNDED"
    PAYMENT_STATUS_CHOICES = [
        (PAY_STATUS_PENDING, "Pending"),
        (PAY_STATUS_VERIFIED, "Verified / Paid"),
        (PAY_STATUS_FAILED, "Failed"),
        (PAY_STATUS_REFUNDED, "Refunded"),
    ]

    booking_id = models.CharField(
        max_length=32,
        unique=True,
        editable=False,
        db_index=True,
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="bookings",
    )
    customer_name = models.CharField(max_length=150, db_index=True)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=20)
    delivery_address = models.TextField()
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    pincode = models.CharField(max_length=12, blank=True)
    total_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00"),
        validators=[MinValueValidator(Decimal("0.00"))],
    )
    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHOD_CHOICES,
        default=PAYMENT_COD,
    )
    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default=PAY_STATUS_PENDING,
    )
    booking_status = models.CharField(
        max_length=20,
        choices=BOOKING_STATUS_CHOICES,
        default=STATUS_PENDING,
        db_index=True,
    )
    notes = models.TextField(blank=True)
    booking_date = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-booking_date"]
        verbose_name = "Booking"
        verbose_name_plural = "Bookings"

    @classmethod
    def generate_booking_id(cls) -> str:
        date_part = timezone.localtime().strftime("%Y%m%d")
        for _ in range(10):
            token = uuid.uuid4().hex[:6].upper()
            candidate = f"NLM-{date_part}-{token}"
            if not cls.objects.filter(booking_id=candidate).exists():
                return candidate
        return f"NLM-{date_part}-{uuid.uuid4().hex[:10].upper()}"

    def save(self, *args, **kwargs):
        if not self.booking_id:
            self.booking_id = self.generate_booking_id()
        super().save(*args, **kwargs)

    @property
    def can_customer_cancel(self) -> bool:
        return self.booking_status in {self.STATUS_PENDING, self.STATUS_CONFIRMED}

    def __str__(self):
        return f"{self.booking_id} — {self.customer_name} ({self.get_booking_status_display()})"


class BookingItem(models.Model):
    """Snapshot of a saree line item at the exact time of booking."""

    booking = models.ForeignKey(
        Booking,
        on_delete=models.CASCADE,
        related_name="items",
    )
    saree = models.ForeignKey(
        Saree,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="booking_items",
    )
    saree_name = models.CharField(max_length=200)
    saree_image = models.CharField(max_length=500, blank=True)
    saree_price_at_booking = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    selected_size = models.CharField(max_length=30, default="Free Size")
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    line_total = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]
        verbose_name = "Booking Item"
        verbose_name_plural = "Booking Items"

    def save(self, *args, **kwargs):
        if self.saree_price_at_booking is not None and self.quantity is not None:
            self.line_total = self.saree_price_at_booking * self.quantity
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.saree_name} x{self.quantity} @ ₹{self.saree_price_at_booking}"
