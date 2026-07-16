from django.db import models


class Customer(models.Model):
    full_name = models.CharField(max_length=200)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    address = models.TextField()
    password = models.CharField(max_length=200)

    def __str__(self):
        return self.full_name


class Restaurant(models.Model):
    restaurant_name = models.CharField(max_length=200)
    owner_name = models.CharField(max_length=200)
    cuisine = models.CharField(max_length=100)
    location = models.CharField(max_length=200)
    contact = models.CharField(max_length=20)
    rating = models.FloatField(default=0.0)

    def __str__(self):
        return self.restaurant_name


class Food(models.Model):
    food_name = models.CharField(max_length=200)
    restaurant_name = models.CharField(max_length=200)
    category = models.CharField(max_length=100)
    price = models.FloatField()
    availability = models.BooleanField(default=True)
    image_url = models.URLField(max_length=500, blank=True, default="")

    def __str__(self):
        return self.food_name


class Cart(models.Model):
    customer_name = models.CharField(max_length=200)
    food_name = models.CharField(max_length=200)
    quantity = models.PositiveIntegerField(default=1)
    price = models.FloatField()
    total_price = models.FloatField()

    def __str__(self):
        return f"{self.customer_name} - {self.food_name}"


class Order(models.Model):
    customer_name = models.CharField(max_length=200)
    restaurant_name = models.CharField(max_length=200)
    order_date = models.DateTimeField(auto_now_add=True)
    total_amount = models.FloatField()
    payment_method = models.CharField(max_length=100, default="COD")
    payment_status = models.CharField(max_length=50, default="Pending")
    order_status = models.CharField(max_length=50, default="Pending")

    def __str__(self):
        return f"Order #{self.id} - {self.customer_name}"
