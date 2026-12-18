import json
import urllib.error
import urllib.request

from django.conf import settings
from rest_framework import permissions, serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Category, Saree, StoreSettings


class AssistantChatMessageSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=["user", "assistant"])
    content = serializers.CharField(max_length=2000)


class AssistantChatRequestSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=2000)
    history = AssistantChatMessageSerializer(many=True, required=False, default=list)


def _build_store_context() -> str:
    store = StoreSettings.get_solo()
    categories = list(
        Category.objects.filter(is_active=True)
        .order_by("display_order", "name")
        .values_list("name", flat=True)
    )
    sarees = Saree.objects.filter(is_available=True).select_related("category").order_by(
        "-is_featured", "name"
    )[:25]

    catalog_lines = []
    for s in sarees:
        discount_txt = (
            f" (discounted from ₹{s.price:,.0f}, {s.discount_percentage}% off)"
            if s.discount_percentage
            else ""
        )
        stock_txt = f"{s.stock_quantity} in stock" if s.stock_quantity > 0 else "Out of stock"
        catalog_lines.append(
            f"- {s.name} [{s.category.name}] | ₹{s.effective_price:,.0f}{discount_txt} | "
            f"Fabric: {s.fabric_type} | Color: {s.color_name or 'Traditional'} | "
            f"Sizes: {s.available_sizes} | {stock_txt}. {s.pallu_note or s.description}"
        )

    catalog_block = "\n".join(catalog_lines) if catalog_lines else "Catalog updating shortly."

    return (
        f"You are the Silk Saree Concierge AI Assistant for '{store.store_name}'.\n"
        f"Store Address: {store.address}\n"
        f"Store Phone: {store.phone}\n"
        f"Store Email: {store.email}\n"
        f"Categories: {', '.join(categories)}\n\n"
        f"Live Saree Inventory & Prices:\n{catalog_block}\n\n"
        "How customers book a saree on our website:\n"
        "1. Browse sarees in 'Try the Look', 'Pick a Silk', 'The Rack', or 'The Bridal Collection'.\n"
        "2. Click a saree (or '+' / 'Add to bag' / 'Add to cart' and pick a size if needed).\n"
        "3. Click 'Sign In' in the top bar to log in or register a free customer account.\n"
        "4. Open the Bag icon at the top right, enter delivery details (name, phone, email, address, pincode), "
        "and click 'Book Now · Cash on Delivery'.\n"
        "5. Receive a unique Booking ID (e.g. NLM-YYYYMMDD-XXXXXX) and track live order status anytime under 'My Bookings'.\n\n"
        "Instructions:\n"
        "- Be warm, courteous, concise, and genuinely helpful.\n"
        "- Only quote prices, stock, and saree names from the Live Saree Inventory above.\n"
        "- Help users choose sarees for weddings, festivals, or gifting, explain silk care/zari details, and guide them through booking.\n"
        "- Format prices cleanly in ₹ (INR)."
    )


class SilkSareeAssistantView(APIView):
    """AI Silk Saree Concierge powered by Groq with live store & saree catalog context."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = AssistantChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user_message = serializer.validated_data["message"].strip()
        history = serializer.validated_data.get("history", [])[-8:]

        api_key = settings.GROQ_API_KEY
        if not api_key:
            return Response(
                {
                    "reply": (
                        "Namaskaram! Our AI assistant is currently being configured. "
                        "You can browse sarees in The Rack or Bridal Collection, click '+' to add to bag, "
                        "and book with Cash on Delivery — or call us at 9182972908."
                    )
                },
                status=status.HTTP_200_OK,
            )

        messages = [{"role": "system", "content": _build_store_context()}]
        for h in history:
            messages.append({"role": h["role"], "content": h["content"]})
        messages.append({"role": "user", "content": user_message})

        payload = json.dumps(
            {
                "model": settings.GROQ_MODEL,
                "messages": messages,
                "max_tokens": 550,
                "temperature": 0.5,
                "reasoning_effort": "low",
            }
        ).encode("utf-8")

        req = urllib.request.Request(
            "https://api.groq.com/openai/v1/chat/completions",
            data=payload,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "User-Agent": "VasuKanchipattuSarees/1.0",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            reply = (
                data.get("choices", [{}])[0]
                .get("message", {})
                .get("content", "")
                .strip()
            )
            if not reply:
                reply = (
                    "I would love to help you find the right Kanchipattu silk saree! "
                    "Please ask about our Bridal Collection, saree prices, or how to place a Cash on Delivery booking."
                )
            return Response({"reply": reply}, status=status.HTTP_200_OK)
        except urllib.error.HTTPError as exc:
            return Response(
                {"error": f"Assistant service error ({exc.code}). Please try again shortly."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception:
            return Response(
                {"error": "Unable to reach the Silk Saree Assistant right now. Please try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
