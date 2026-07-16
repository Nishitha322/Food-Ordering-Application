"""
URL configuration for FoodOrderingApplication backend.
"""

from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("foodordering.urls")),
    path("", TemplateView.as_view(template_name="index.html"), name="home"),
    path("login.html", TemplateView.as_view(template_name="login.html"), name="login"),
    path("register.html", TemplateView.as_view(template_name="register.html"), name="register"),
    path("restaurants.html", TemplateView.as_view(template_name="restaurants.html"), name="restaurants"),
    path("menu.html", TemplateView.as_view(template_name="menu.html"), name="menu"),
    path("cart.html", TemplateView.as_view(template_name="cart.html"), name="cart"),
    path("checkout.html", TemplateView.as_view(template_name="checkout.html"), name="checkout"),
    path("orders.html", TemplateView.as_view(template_name="orders.html"), name="orders"),
    path("customer_dashboard.html", TemplateView.as_view(template_name="customer_dashboard.html"), name="customer_dashboard"),
    path("restaurant_dashboard.html", TemplateView.as_view(template_name="restaurant_dashboard.html"), name="restaurant_dashboard"),
    path("admin_dashboard.html", TemplateView.as_view(template_name="admin_dashboard.html"), name="admin_dashboard"),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])
