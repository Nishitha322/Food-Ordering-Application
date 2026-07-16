from django.urls import path

from . import views


urlpatterns = [
    # Customer APIs
    path("customers/add/", views.add_customer, name="add_customer"),
    path("customers/", views.get_customers, name="get_customers"),
    path("customers/update/<int:id>/", views.update_customer, name="update_customer"),
    path("customers/delete/<int:id>/", views.delete_customer, name="delete_customer"),
    path("customers/login/", views.login_customer, name="login_customer"),
    # Restaurant APIs
    path("restaurants/add/", views.add_restaurant, name="add_restaurant"),
    path("restaurants/", views.get_restaurants, name="get_restaurants"),
    path("restaurants/update/<int:id>/", views.update_restaurant, name="update_restaurant"),
    path("restaurants/delete/<int:id>/", views.delete_restaurant, name="delete_restaurant"),
    path("restaurants/login/", views.login_restaurant, name="login_restaurant"),
    # Food APIs
    path("foods/add/", views.add_food, name="add_food"),
    path("foods/", views.get_foods, name="get_foods"),
    path("foods/update/<int:id>/", views.update_food, name="update_food"),
    path("foods/delete/<int:id>/", views.delete_food, name="delete_food"),
    # Cart APIs
    path("cart/add/", views.add_cart, name="add_cart"),
    path("cart/", views.get_cart, name="get_cart"),
    path("cart/update/<int:id>/", views.update_cart, name="update_cart"),
    path("cart/delete/<int:id>/", views.delete_cart, name="delete_cart"),
    path("cart/clear/", views.clear_cart, name="clear_cart"),
    # Order APIs
    path("orders/add/", views.add_order, name="add_order"),
    path("orders/", views.get_orders, name="get_orders"),
    path("orders/update/<int:id>/", views.update_order, name="update_order"),
    path("orders/delete/<int:id>/", views.delete_order, name="delete_order"),
]
