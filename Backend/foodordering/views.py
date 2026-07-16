import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .models import Customer, Restaurant, Food, Cart, Order


def _body(request):
    try:
        return json.loads(request.body or b"{}")
    except json.JSONDecodeError:
        return {}


# ---------------------------------------------------------------------------
# Customer APIs
# ---------------------------------------------------------------------------
@csrf_exempt
def add_customer(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)
    data = _body(request)
    if not data.get("email"):
        return JsonResponse({"error": "Email is required"}, status=400)
    if Customer.objects.filter(email=data["email"]).exists():
        return JsonResponse({"error": "Email already registered"}, status=400)
    customer = Customer.objects.create(
        full_name=data.get("full_name", ""),
        email=data.get("email", ""),
        phone=data.get("phone", ""),
        address=data.get("address", ""),
        password=data.get("password", ""),
    )
    return JsonResponse({"message": "Customer registered successfully", "id": customer.id}, status=201)


def get_customers(request):
    customers = list(Customer.objects.values())
    return JsonResponse(customers, safe=False)


@csrf_exempt
def update_customer(request, id):
    if request.method != "PUT":
        return JsonResponse({"error": "PUT method required"}, status=405)
    try:
        customer = Customer.objects.get(id=id)
    except Customer.DoesNotExist:
        return JsonResponse({"error": "Customer not found"}, status=404)
    data = _body(request)
    for field in ("full_name", "email", "phone", "address", "password"):
        if field in data:
            setattr(customer, field, data[field])
    customer.save()
    return JsonResponse({"message": "Customer updated successfully"})


@csrf_exempt
def delete_customer(request, id):
    if request.method != "DELETE":
        return JsonResponse({"error": "DELETE method required"}, status=405)
    try:
        customer = Customer.objects.get(id=id)
    except Customer.DoesNotExist:
        return JsonResponse({"error": "Customer not found"}, status=404)
    customer.delete()
    return JsonResponse({"message": "Customer deleted successfully"})


@csrf_exempt
def login_customer(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)
    data = _body(request)
    try:
        customer = Customer.objects.get(email=data.get("email", ""))
    except Customer.DoesNotExist:
        return JsonResponse({"error": "Invalid email or password"}, status=404)
    if customer.password != data.get("password", ""):
        return JsonResponse({"error": "Invalid email or password"}, status=401)
    return JsonResponse({
        "message": "Login successful",
        "id": customer.id,
        "full_name": customer.full_name,
        "email": customer.email,
    })


# ---------------------------------------------------------------------------
# Restaurant APIs
# ---------------------------------------------------------------------------
@csrf_exempt
def add_restaurant(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)
    data = _body(request)
    restaurant = Restaurant.objects.create(
        restaurant_name=data.get("restaurant_name", ""),
        owner_name=data.get("owner_name", ""),
        cuisine=data.get("cuisine", ""),
        location=data.get("location", ""),
        contact=data.get("contact", ""),
        rating=float(data.get("rating", 0.0)),
    )
    return JsonResponse({"message": "Restaurant added successfully", "id": restaurant.id}, status=201)


def get_restaurants(request):
    restaurants = list(Restaurant.objects.values())
    return JsonResponse(restaurants, safe=False)


@csrf_exempt
def update_restaurant(request, id):
    if request.method != "PUT":
        return JsonResponse({"error": "PUT method required"}, status=405)
    try:
        restaurant = Restaurant.objects.get(id=id)
    except Restaurant.DoesNotExist:
        return JsonResponse({"error": "Restaurant not found"}, status=404)
    data = _body(request)
    for field in ("restaurant_name", "owner_name", "cuisine", "location", "contact"):
        if field in data:
            setattr(restaurant, field, data[field])
    if "rating" in data:
        restaurant.rating = float(data["rating"])
    restaurant.save()
    return JsonResponse({"message": "Restaurant updated successfully"})


@csrf_exempt
def delete_restaurant(request, id):
    if request.method != "DELETE":
        return JsonResponse({"error": "DELETE method required"}, status=405)
    try:
        restaurant = Restaurant.objects.get(id=id)
    except Restaurant.DoesNotExist:
        return JsonResponse({"error": "Restaurant not found"}, status=404)
    restaurant.delete()
    return JsonResponse({"message": "Restaurant deleted successfully"})


@csrf_exempt
def login_restaurant(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)
    data = _body(request)
    try:
        restaurant = Restaurant.objects.get(restaurant_name=data.get("restaurant_name", ""))
    except Restaurant.DoesNotExist:
        return JsonResponse({"error": "Invalid credentials"}, status=404)
    if restaurant.owner_name != data.get("owner_name", ""):
        return JsonResponse({"error": "Invalid credentials"}, status=401)
    return JsonResponse({
        "message": "Login successful",
        "id": restaurant.id,
        "restaurant_name": restaurant.restaurant_name,
        "owner_name": restaurant.owner_name,
    })


# ---------------------------------------------------------------------------
# Food APIs
# ---------------------------------------------------------------------------
@csrf_exempt
def add_food(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)
    data = _body(request)
    food = Food.objects.create(
        food_name=data.get("food_name", ""),
        restaurant_name=data.get("restaurant_name", ""),
        category=data.get("category", ""),
        price=float(data.get("price", 0.0)),
        availability=data.get("availability", True) in (True, "true", "True", 1, "1"),
        image_url=data.get("image_url", ""),
    )
    return JsonResponse({"message": "Food added successfully", "id": food.id}, status=201)


def get_foods(request):
    foods = list(Food.objects.values())
    return JsonResponse(foods, safe=False)


@csrf_exempt
def update_food(request, id):
    if request.method != "PUT":
        return JsonResponse({"error": "PUT method required"}, status=405)
    try:
        food = Food.objects.get(id=id)
    except Food.DoesNotExist:
        return JsonResponse({"error": "Food not found"}, status=404)
    data = _body(request)
    for field in ("food_name", "restaurant_name", "category", "image_url"):
        if field in data:
            setattr(food, field, data[field])
    if "price" in data:
        food.price = float(data["price"])
    if "availability" in data:
        food.availability = data["availability"] in (True, "true", "True", 1, "1")
    food.save()
    return JsonResponse({"message": "Food updated successfully"})


@csrf_exempt
def delete_food(request, id):
    if request.method != "DELETE":
        return JsonResponse({"error": "DELETE method required"}, status=405)
    try:
        food = Food.objects.get(id=id)
    except Food.DoesNotExist:
        return JsonResponse({"error": "Food not found"}, status=404)
    food.delete()
    return JsonResponse({"message": "Food deleted successfully"})


# ---------------------------------------------------------------------------
# Cart APIs
# ---------------------------------------------------------------------------
@csrf_exempt
def add_cart(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)
    data = _body(request)
    quantity = int(data.get("quantity", 1))
    price = float(data.get("price", 0.0))
    cart = Cart.objects.create(
        customer_name=data.get("customer_name", ""),
        food_name=data.get("food_name", ""),
        quantity=quantity,
        price=price,
        total_price=quantity * price,
    )
    return JsonResponse({"message": "Item added to cart", "id": cart.id}, status=201)


def get_cart(request):
    cart = list(Cart.objects.values())
    return JsonResponse(cart, safe=False)


@csrf_exempt
def update_cart(request, id):
    if request.method != "PUT":
        return JsonResponse({"error": "PUT method required"}, status=405)
    try:
        cart = Cart.objects.get(id=id)
    except Cart.DoesNotExist:
        return JsonResponse({"error": "Cart item not found"}, status=404)
    data = _body(request)
    if "quantity" in data:
        cart.quantity = int(data["quantity"])
    if "price" in data:
        cart.price = float(data["price"])
    cart.total_price = cart.quantity * cart.price
    cart.save()
    return JsonResponse({"message": "Cart updated successfully"})


@csrf_exempt
def delete_cart(request, id):
    if request.method != "DELETE":
        return JsonResponse({"error": "DELETE method required"}, status=405)
    try:
        cart = Cart.objects.get(id=id)
    except Cart.DoesNotExist:
        return JsonResponse({"error": "Cart item not found"}, status=404)
    cart.delete()
    return JsonResponse({"message": "Cart item deleted successfully"})


@csrf_exempt
def clear_cart(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)
    Cart.objects.all().delete()
    return JsonResponse({"message": "Cart cleared successfully"})


# ---------------------------------------------------------------------------
# Order APIs
# ---------------------------------------------------------------------------
@csrf_exempt
def add_order(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)
    data = _body(request)
    order = Order.objects.create(
        customer_name=data.get("customer_name", ""),
        restaurant_name=data.get("restaurant_name", ""),
        total_amount=float(data.get("total_amount", 0.0)),
        payment_method=data.get("payment_method", "COD"),
        payment_status=data.get("payment_status", "Pending"),
        order_status=data.get("order_status", "Pending"),
    )
    return JsonResponse({"message": "Order placed successfully", "id": order.id}, status=201)


def get_orders(request):
    orders = list(Order.objects.values())
    return JsonResponse(orders, safe=False)


@csrf_exempt
def update_order(request, id):
    if request.method != "PUT":
        return JsonResponse({"error": "PUT method required"}, status=405)
    try:
        order = Order.objects.get(id=id)
    except Order.DoesNotExist:
        return JsonResponse({"error": "Order not found"}, status=404)
    data = _body(request)
    for field in ("customer_name", "restaurant_name", "payment_method", "payment_status", "order_status"):
        if field in data:
            setattr(order, field, data[field])
    if "total_amount" in data:
        order.total_amount = float(data["total_amount"])
    order.save()
    return JsonResponse({"message": "Order updated successfully"})


@csrf_exempt
def delete_order(request, id):
    if request.method != "DELETE":
        return JsonResponse({"error": "DELETE method required"}, status=405)
    try:
        order = Order.objects.get(id=id)
    except Order.DoesNotExist:
        return JsonResponse({"error": "Order not found"}, status=404)
    order.delete()
    return JsonResponse({"message": "Order deleted successfully"})
