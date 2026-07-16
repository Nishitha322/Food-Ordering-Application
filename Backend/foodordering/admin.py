from django.contrib import admin

from .models import Customer, Restaurant, Food, Cart, Order


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ("id", "full_name", "email", "phone")
    search_fields = ("full_name", "email")


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = ("id", "restaurant_name", "owner_name", "cuisine", "location", "rating")
    search_fields = ("restaurant_name", "cuisine", "location")


@admin.register(Food)
class FoodAdmin(admin.ModelAdmin):
    list_display = ("id", "food_name", "restaurant_name", "category", "price", "availability")
    search_fields = ("food_name", "category", "restaurant_name")
    list_filter = ("category", "availability")


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("id", "customer_name", "food_name", "quantity", "total_price")
    search_fields = ("customer_name", "food_name")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("id", "customer_name", "restaurant_name", "order_date", "total_amount", "order_status")
    search_fields = ("customer_name", "restaurant_name")
    list_filter = ("order_status", "payment_status")
