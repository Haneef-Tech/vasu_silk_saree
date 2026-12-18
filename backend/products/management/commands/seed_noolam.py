from io import BytesIO
from decimal import Decimal
from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image, ImageDraw

from accounts.models import CustomerProfile
from products.models import Category, Saree, StoreSettings

User = get_user_model()


def _create_swatch_image(hex_color: str, filename: str) -> ContentFile:
    """Create a lightweight heritage-bordered swatch image using Pillow."""
    rgb = tuple(int(hex_color.lstrip("#")[i : i + 2], 16) for i in (0, 2, 4))
    img = Image.new("RGB", (600, 780), rgb)
    draw = ImageDraw.Draw(img)
    gold = (200, 155, 60)
    draw.rectangle([20, 20, 580, 760], outline=gold, width=6)
    draw.rectangle([36, 36, 564, 744], outline=gold, width=2)
    buf = BytesIO()
    img.save(buf, format="PNG")
    return ContentFile(buf.getvalue(), name=filename)


class Command(BaseCommand):
    help = "Seed initial NOOLAM Kanchipuram silk saree categories and products."

    def add_arguments(self, parser):
        parser.add_argument(
            "--with-demo-users",
            action="store_true",
            help="Also create demo admin (admin/Admin@12345) and customer (ananya/Customer@12345).",
        )

    def handle(self, *args, **options):
        categories_data = [
            {
                "name": "Kanchipuram Icons",
                "slug": "kanchipuram-icons",
                "description": "Timeless handwoven Kanchipuram mulberry silk sarees with temple borders.",
                "display_order": 1,
            },
            {
                "name": "Bridal Collection",
                "slug": "bridal-collection",
                "description": "For the muhurtham and every vow after — pure gold zari bridal drapes.",
                "display_order": 2,
            },
            {
                "name": "Banarasi Heirlooms",
                "slug": "banarasi-heirlooms",
                "description": "Heritage brocade and kadhua weaves crafted for celebrations.",
                "display_order": 3,
            },
            {
                "name": "Checked Sarees",
                "slug": "checked-sarees",
                "description": "Traditional kattam and palace check silk drapes.",
                "display_order": 4,
            },
            {
                "name": "Half Sarees",
                "slug": "half-sarees",
                "description": "Festive silk langa voni and half-saree ensembles.",
                "display_order": 5,
            },
            {
                "name": "Blouses",
                "slug": "blouses",
                "description": "Hand-embroidered pure silk and zari brocade blouses.",
                "display_order": 6,
            },
        ]

        categories = {}
        for cat in categories_data:
            obj, _ = Category.objects.get_or_create(
                slug=cat["slug"],
                defaults=cat,
            )
            categories[cat["slug"]] = obj

        sarees_data = [
            {
                "sku": "NLM-KAN-001",
                "category": categories["kanchipuram-icons"],
                "name": "Kanchi Rani",
                "slug": "kanchi-rani",
                "section_tag": "Pick a Silk",
                "fabric_type": "Pure Kanchipuram Mulberry Silk",
                "pallu_note": "Rich temple korvai border with peacock motif zari pallu.",
                "color_name": "Rani Crimson",
                "color_hex": "#8B1E3F",
                "price": Decimal("28500.00"),
                "discounted_price": Decimal("24900.00"),
                "stock_quantity": 8,
                "is_featured": True,
                "description": "Handwoven in Kanchipuram with pure mulberry silk and tested temple zari.",
            },
            {
                "sku": "NLM-CHK-002",
                "category": categories["checked-sarees"],
                "name": "Palace Check",
                "slug": "palace-check",
                "section_tag": "Pick a Silk",
                "fabric_type": "Pure Kanchipuram Silk",
                "pallu_note": "Gold kattam checks with contrast maroon bridal pallu.",
                "color_name": "Temple Gold",
                "color_hex": "#B8860B",
                "price": Decimal("24000.00"),
                "discounted_price": None,
                "stock_quantity": 6,
                "is_featured": True,
                "description": "Classic palace check geometry paired with rich handloom silk lustre.",
            },
            {
                "sku": "NLM-KAN-003",
                "category": categories["kanchipuram-icons"],
                "name": "Bengal Garden",
                "slug": "bengal-garden",
                "section_tag": "Pick a Silk",
                "fabric_type": "Handwoven Tussar & Silk Blend",
                "pallu_note": "Botanical floral jaal along a gold-dipped selvedge.",
                "color_name": "Emerald Vriksha",
                "color_hex": "#1B4D3E",
                "price": Decimal("19500.00"),
                "discounted_price": Decimal("17500.00"),
                "stock_quantity": 10,
                "is_featured": True,
                "description": "Lively emerald drape inspired by temple courtyard gardens.",
            },
            {
                "sku": "NLM-BRD-004",
                "category": categories["bridal-collection"],
                "name": "Ivory Elephant Muhurtham",
                "slug": "ivory-elephant-muhurtham",
                "section_tag": "Bridal",
                "fabric_type": "Pure Kanchipuram Zari Silk",
                "pallu_note": "Yali and elephant motifs in antique gold zari on ivory silk.",
                "color_name": "Sacred Ivory",
                "color_hex": "#D8C7A8",
                "price": Decimal("46000.00"),
                "discounted_price": Decimal("41400.00"),
                "stock_quantity": 4,
                "is_featured": True,
                "description": "Signature bridal drape from the Try the Look and Bridal Collection.",
            },
            {
                "sku": "NLM-BRD-005",
                "category": categories["bridal-collection"],
                "name": "Sindooram Temple Bridal",
                "slug": "sindooram-temple-bridal",
                "section_tag": "Bridal",
                "fabric_type": "3-Ply Kanchipuram Bridal Silk",
                "pallu_note": "Grand gopuram border with heavy pure zari wedding pallu.",
                "color_name": "Deep Maroon",
                "color_hex": "#5B1124",
                "price": Decimal("52000.00"),
                "discounted_price": None,
                "stock_quantity": 3,
                "is_featured": True,
                "description": "Crafted for the muhurtham and every vow after.",
            },
            {
                "sku": "NLM-BAN-006",
                "category": categories["banarasi-heirlooms"],
                "name": "Kashi Zari Brocade",
                "slug": "kashi-zari-brocade",
                "section_tag": "Zari & Brocade",
                "fabric_type": "Pure Katan Banarasi Silk",
                "pallu_note": "Intricate shikargah brocade with antique gold kadhua pallu.",
                "color_name": "Midnight Indigo",
                "color_hex": "#1E2952",
                "price": Decimal("34000.00"),
                "discounted_price": Decimal("30600.00"),
                "stock_quantity": 5,
                "is_featured": False,
                "description": "Heirloom Katan silk woven over three weeks by master karigars.",
            },
            {
                "sku": "NLM-HLF-007",
                "category": categories["half-sarees"],
                "name": "Mayuri Silk Half Saree",
                "slug": "mayuri-silk-half-saree",
                "section_tag": "Half Sarees",
                "fabric_type": "Pure Kanchipuram Silk",
                "pallu_note": "Peacock border skirt paired with sheer gold tissue voni.",
                "color_name": "Peacock Teal",
                "color_hex": "#0F5257",
                "price": Decimal("22500.00"),
                "discounted_price": None,
                "stock_quantity": 7,
                "is_featured": False,
                "description": "Festive heritage half saree tailored for auspicious ceremonies.",
            },
            {
                "sku": "NLM-BLS-008",
                "category": categories["blouses"],
                "name": "Gopuram Zari Brocade Blouse",
                "slug": "gopuram-zari-brocade-blouse",
                "section_tag": "Blouses",
                "fabric_type": "Pure Silk Zari Brocade",
                "pallu_note": "Hand-finished temple motif elbow sleeves.",
                "color_name": "Antique Gold",
                "color_hex": "#9C7A2F",
                "available_sizes": "34,36,38,40,42",
                "price": Decimal("6800.00"),
                "discounted_price": Decimal("5900.00"),
                "stock_quantity": 15,
                "is_featured": False,
                "description": "Ready-to-wear pure silk brocade blouse from The Rack collection.",
            },
        ]

        created_count = 0
        for item in sarees_data:
            saree, created = Saree.objects.get_or_create(
                sku=item["sku"],
                defaults=item,
            )
            if not saree.image:
                swatch = _create_swatch_image(item["color_hex"], f"{item['slug']}.png")
                saree.image.save(f"{item['slug']}.png", swatch, save=True)
            if created:
                created_count += 1

        if options["with_demo_users"]:
            admin_user, a_created = User.objects.get_or_create(
                username="admin",
                defaults={
                    "email": "admin@noolam.in",
                    "first_name": "NOOLAM",
                    "last_name": "Administrator",
                    "is_staff": True,
                    "is_superuser": True,
                },
            )
            if a_created:
                admin_user.set_password("Admin@12345")
                admin_user.save()

            cust_user, c_created = User.objects.get_or_create(
                username="ananya",
                defaults={
                    "email": "ananya@example.com",
                    "first_name": "Ananya",
                    "last_name": "Sundaram",
                    "is_staff": False,
                },
            )
            if c_created:
                cust_user.set_password("Customer@12345")
                cust_user.save()
                profile, _ = CustomerProfile.objects.get_or_create(user=cust_user)
                profile.phone = "+91 98400 12345"
                profile.address_line = "14 Temple Street, Mylapore"
                profile.city = "Chennai"
                profile.state = "Tamil Nadu"
                profile.pincode = "600004"
                profile.save()

        StoreSettings.objects.update_or_create(
            pk=1,
            defaults={
                "store_name": "Vasu Kanchipattu Sarees",
                "address": "Yerraguntla, Vempalli Road, Andhra Pradesh 516309",
                "phone": "9182972908",
                "email": "konetivasu064@gmail.com",
            },
        )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {len(categories)} categories and {Saree.objects.count()} sarees ({created_count} newly created)."
            )
        )
