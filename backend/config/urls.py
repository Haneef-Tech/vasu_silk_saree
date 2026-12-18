from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path, re_path
from django.views.static import serve

from products.assistant import SilkSareeAssistantView
from products.views import StoreInfoView
from .admin_setup import configure_admin_site

configure_admin_site()


def health_check(request):
    return JsonResponse({"status": "ok", "service": "Vasu Kanchipattu Sarees E-Commerce API"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="api-health"),
    path("api/store-info/", StoreInfoView.as_view(), name="store-info"),
    path("api/assistant/chat/", SilkSareeAssistantView.as_view(), name="assistant-chat"),
    path("api/auth/", include("accounts.urls")),
    path("api/products/", include("products.urls")),
    path("api/cart/", include("cart.urls")),
    path("api/bookings/", include("bookings.urls")),
    path("api/admin/", include("config.admin_urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
else:
    urlpatterns += [
        re_path(r"^media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
    ]
