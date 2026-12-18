from decimal import Decimal
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models
from django.db.models import CheckConstraint, Q
from django.utils.text import slugify


def generate_unique_slug(instance, value, slug_field="slug"):
    """Generate a unique slug for a model instance."""
    base_slug = slugify(value) or "item"
    slug = base_slug
    model_class = instance.__class__
    counter = 1
    qs = model_class.objects.all()
    if instance.pk:
        qs = qs.exclude(pk=instance.pk)
    while qs.filter(**{slug_field: slug}).exists():
        slug = f"{base_slug}-{counter}"
        counter += 1
    return slug


class Category(models.Model):
    """Saree product category (e.g., Kanchipuram Icons, Bridal Collection, Blouses)."""

    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="categories/", blank=True, null=True)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "name"]
        verbose_name = "Category"
        verbose_name_plural = "Categories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Saree(models.Model):
    """Saree (or companion blouse/half-saree) catalog item."""

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="sarees",
    )
    name = models.CharField(max_length=200, db_index=True)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    sku = models.CharField(max_length=50, unique=True, blank=True)
    description = models.TextField(blank=True)
    fabric_type = models.CharField(max_length=120, default="Pure Kanchipuram Silk")
    pallu_note = models.CharField(max_length=255, blank=True)
    section_tag = models.CharField(
        max_length=60,
        blank=True,
        db_index=True,
        help_text="Showcase section e.g. Silk Sarees, Half Sarees, Blouses, Checked Sarees, Zari & Brocade, Bridal, Pick a Silk",
    )
    color_name = models.CharField(max_length=80, blank=True)
    color_hex = models.CharField(max_length=16, blank=True)
    available_sizes = models.CharField(
        max_length=120,
        default="Free Size",
        help_text="Comma-separated sizes, e.g. Free Size or 34,36,38,40,42",
    )
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    discounted_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(Decimal("0.01"))],
        help_text="Optional sale price; must be strictly less than regular price.",
    )
    stock_quantity = models.PositiveIntegerField(default=1)
    image = models.ImageField(upload_to="sarees/", blank=True, null=True)
    secondary_image = models.ImageField(
        upload_to="sarees/secondary/",
        blank=True,
        null=True,
        help_text="Optional back/drape view image.",
    )
    is_featured = models.BooleanField(default=False, db_index=True)
    is_available = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_featured", "-created_at"]
        verbose_name = "Saree"
        verbose_name_plural = "Sarees"
        constraints = [
            CheckConstraint(
                condition=Q(price__gt=Decimal("0.00")),
                name="saree_price_gt_zero",
            ),
            CheckConstraint(
                condition=Q(discounted_price__isnull=True) | Q(discounted_price__lt=models.F("price")),
                name="saree_discounted_price_lt_price",
            ),
        ]

    def clean(self):
        super().clean()
        if self.discounted_price is not None and self.price is not None:
            if self.discounted_price >= self.price:
                raise ValidationError(
                    {"discounted_price": "Discounted price must be less than the regular price."}
                )

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.name)
        if not self.sku:
            prefix = slugify(self.name)[:6].upper() or "SAREE"
            base = f"NLM-{prefix}"
            sku = base
            counter = 1
            qs = Saree.objects.all()
            if self.pk:
                qs = qs.exclude(pk=self.pk)
            while qs.filter(sku=sku).exists():
                sku = f"{base}-{counter}"
                counter += 1
            self.sku = sku
        self.full_clean()
        super().save(*args, **kwargs)

    @property
    def effective_price(self) -> Decimal:
        """Return active selling price (discounted_price if valid, else price)."""
        if self.discounted_price is not None and self.discounted_price < self.price:
            return self.discounted_price
        return self.price

    @property
    def discount_percentage(self) -> int:
        """Return integer percentage discount if discounted_price is active."""
        if self.discounted_price is not None and self.discounted_price < self.price and self.price > 0:
            pct = ((self.price - self.discounted_price) / self.price) * Decimal("100")
            return int(round(pct))
        return 0

    @property
    def in_stock(self) -> bool:
        return bool(self.is_available and self.stock_quantity > 0)

    @property
    def size_list(self) -> list[str]:
        return [s.strip() for s in self.available_sizes.split(",") if s.strip()] or ["Free Size"]

    def __str__(self):
        return f"{self.name} (₹{self.effective_price})"


class StoreSettings(models.Model):
    """Storefront contact details managed by the admin and served via /api/store-info/."""

    store_name = models.CharField(max_length=150, default="Vasu Kanchipattu Sarees")
    address = models.TextField(default="Yerraguntla, Vempalli Road, Andhra Pradesh 516309")
    phone = models.CharField(max_length=30, default="9182972908")
    email = models.EmailField(default="konetivasu064@gmail.com")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Store Settings"
        verbose_name_plural = "Store Settings"

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(
            pk=1,
            defaults={
                "store_name": "Vasu Kanchipattu Sarees",
                "address": "Yerraguntla, Vempalli Road, Andhra Pradesh 516309",
                "phone": "9182972908",
                "email": "konetivasu064@gmail.com",
            },
        )
        return obj

    def __str__(self):
        return f"{self.store_name} ({self.phone})"
