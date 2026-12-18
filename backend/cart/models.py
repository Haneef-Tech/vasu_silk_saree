from decimal import Decimal
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import UniqueConstraint

from products.models import Saree


class Cart(models.Model):
    """Shopping cart owned by a registered customer."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="cart",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Cart"
        verbose_name_plural = "Carts"

    @property
    def total_items(self) -> int:
        return sum(item.quantity for item in self.items.all())

    @property
    def subtotal(self) -> Decimal:
        return sum((item.line_total for item in self.items.select_related("saree").all()), Decimal("0.00"))

    def __str__(self):
        return f"Cart ({self.user.username})"


class CartItem(models.Model):
    """Individual saree item in a customer's cart."""

    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name="items",
    )
    saree = models.ForeignKey(
        Saree,
        on_delete=models.CASCADE,
        related_name="cart_items",
    )
    selected_size = models.CharField(max_length=30, default="Free Size")
    quantity = models.PositiveIntegerField(
        default=1,
        validators=[MinValueValidator(1)],
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Cart Item"
        verbose_name_plural = "Cart Items"
        constraints = [
            UniqueConstraint(
                fields=["cart", "saree", "selected_size"],
                name="unique_cart_saree_size",
            )
        ]

    @property
    def unit_price(self) -> Decimal:
        return self.saree.effective_price

    @property
    def line_total(self) -> Decimal:
        return self.unit_price * self.quantity

    def __str__(self):
        return f"{self.saree.name} x{self.quantity}"
