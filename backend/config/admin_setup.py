from django.contrib import admin
from django.template.response import TemplateResponse

from .dashboard_stats import get_admin_dashboard_metrics


def configure_admin_site():
    """Configure Vasu Kanchipattu Sarees branding and inject live KPI metrics into /admin/."""
    admin.site.site_header = "Vasu Kanchipattu Sarees · Admin"
    admin.site.site_title = "Vasu Kanchipattu Sarees Admin"
    admin.site.index_title = "Store Operations & Booking Overview"

    original_index = admin.site.index

    def custom_index(request, extra_context=None):
        context = dict(extra_context or {})
        context["dashboard_metrics"] = get_admin_dashboard_metrics()
        response = original_index(request, extra_context=context)
        if isinstance(response, TemplateResponse):
            return response
        return response

    admin.site.index = custom_index
