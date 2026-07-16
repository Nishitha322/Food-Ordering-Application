# FoodOrderingApplication

A complete full-stack food ordering application built with **Django 5**, **SQLite**, **HTML5**, **CSS3**, **JavaScript (ES6)**, and the **Fetch API**. The backend exposes 20+ REST APIs using function-based views, and the frontend communicates with them entirely via the Fetch API.

---

## Project Description

Foodie is a premium food-ordering platform where customers can browse restaurants, explore menus, add items to a cart, place orders, and track them in real time. Restaurant owners can register, manage their food catalog, and update order statuses. An admin dashboard gives a bird's-eye view of every entity in the system.

### Key Features

- Premium glassmorphism UI with gradient backgrounds and smooth animations
- Responsive design (mobile, tablet, desktop)
- Customer & Restaurant registration / login (role-based)
- Restaurant listing with search and cuisine filter
- Food menu with search and category filter
- Live cart with quantity controls and live total
- Checkout with delivery address and payment method selection
- Order tracking with visual timeline
- Customer dashboard with order statistics
- Restaurant dashboard with food management and order status updates
- Admin dashboard managing all entities
- Toast notifications and loading spinners
- Sticky navigation with scroll effect

---

## Folder Structure

```
FoodOrderingApplication/
│
├── Frontend/
│      index.html
│      login.html
│      register.html
│      restaurants.html
│      menu.html
│      cart.html
│      checkout.html
│      orders.html
│      customer_dashboard.html
│      restaurant_dashboard.html
│      admin_dashboard.html
│      style.css
│      script.js
│
└── Backend/
       manage.py
       requirements.txt
       db.sqlite3
       backend/
            settings.py
            urls.py
            wsgi.py
            asgi.py
       foodordering/
            __init__.py
            admin.py
            apps.py
            models.py
            urls.py
            views.py
```

---

## Installation

> Requires **Python 3.10+** and **pip**.

```bash
# 1. Navigate to the Backend folder
cd FoodOrderingApplication/Backend

# 2. (Optional) Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # macOS / Linux
venv\Scripts\activate           # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Apply database migrations
python manage.py migrate

# 5. Start the development server
python manage.py runserver
```

Open **http://127.0.0.1:8000/** in your browser. The homepage loads immediately.

---

## API Documentation

All APIs return JSON and accept JSON bodies. Base URL: `http://127.0.0.1:8000/api`

### Customer

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/customers/add/` | Register a new customer |
| GET | `/api/customers/` | List all customers |
| PUT | `/api/customers/update/<id>/` | Update a customer |
| DELETE | `/api/customers/delete/<id>/` | Delete a customer |
| POST | `/api/customers/login/` | Customer login |

### Restaurant

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/restaurants/add/` | Register a new restaurant |
| GET | `/api/restaurants/` | List all restaurants |
| PUT | `/api/restaurants/update/<id>/` | Update a restaurant |
| DELETE | `/api/restaurants/delete/<id>/` | Delete a restaurant |
| POST | `/api/restaurants/login/` | Restaurant login |

### Food

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/foods/add/` | Add a food item |
| GET | `/api/foods/` | List all foods |
| PUT | `/api/foods/update/<id>/` | Update a food item |
| DELETE | `/api/foods/delete/<id>/` | Delete a food item |

### Cart

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/cart/add/` | Add item to cart |
| GET | `/api/cart/` | List all cart items |
| PUT | `/api/cart/update/<id>/` | Update cart item quantity |
| DELETE | `/api/cart/delete/<id>/` | Remove cart item |
| POST | `/api/cart/clear/` | Clear all cart items |

### Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders/add/` | Place a new order |
| GET | `/api/orders/` | List all orders |
| PUT | `/api/orders/update/<id>/` | Update order status |
| DELETE | `/api/orders/delete/<id>/` | Delete an order |

### Example Request

```bash
curl -X POST http://127.0.0.1:8000/api/customers/add/ \
  -H "Content-Type: application/json" \
  -d '{"full_name":"John Doe","email":"john@test.com","phone":"1234567890","address":"123 Main St","password":"pass123"}'
```

---

## Frontend Pages

| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Hero banner, featured restaurants, popular foods, offer banner, testimonials |
| Login | `/login.html` | Customer & Restaurant login with role tabs |
| Register | `/register.html` | Customer & Restaurant registration with role tabs |
| Restaurants | `/restaurants.html` | Restaurant listing with search & cuisine filter |
| Menu | `/menu.html` | Food cards with search & category filter, add to cart |
| Cart | `/cart.html` | Shopping cart with quantity controls, live total |
| Checkout | `/checkout.html` | Delivery address, payment method, order summary |
| Orders | `/orders.html` | Current & previous orders with tracking timeline |
| Customer Dashboard | `/customer_dashboard.html` | Profile, order stats, recent orders |
| Restaurant Dashboard | `/restaurant_dashboard.html` | Food management, order status updates |
| Admin Dashboard | `/admin_dashboard.html` | Manage customers, restaurants, foods, orders, cart |

---

## Database Tables

### Customer
| Field | Type |
|-------|------|
| customer_id (id) | AutoField (PK) |
| full_name | CharField |
| email | EmailField (unique) |
| phone | CharField |
| address | TextField |
| password | CharField |

### Restaurant
| Field | Type |
|-------|------|
| restaurant_id (id) | AutoField (PK) |
| restaurant_name | CharField |
| owner_name | CharField |
| cuisine | CharField |
| location | CharField |
| contact | CharField |
| rating | FloatField |

### Food
| Field | Type |
|-------|------|
| food_id (id) | AutoField (PK) |
| food_name | CharField |
| restaurant_name | CharField |
| category | CharField |
| price | FloatField |
| availability | BooleanField |
| image_url | URLField |

### Cart
| Field | Type |
|-------|------|
| cart_id (id) | AutoField (PK) |
| customer_name | CharField |
| food_name | CharField |
| quantity | PositiveIntegerField |
| price | FloatField |
| total_price | FloatField |

### Order
| Field | Type |
|-------|------|
| order_id (id) | AutoField (PK) |
| customer_name | CharField |
| restaurant_name | CharField |
| order_date | DateTimeField (auto) |
| total_amount | FloatField |
| payment_method | CharField |
| payment_status | CharField |
| order_status | CharField |

---

## Screenshots

> Add your screenshots here after running the project:

1. **Home Page** - Hero banner with featured restaurants and popular foods
2. **Restaurant Listing** - Searchable, filterable restaurant cards
3. **Menu Page** - Food cards with add-to-cart functionality
4. **Cart Page** - Live cart total with quantity controls
5. **Checkout Page** - Delivery address and payment selection
6. **Orders Page** - Order tracking with visual timeline
7. **Customer Dashboard** - Order statistics and recent orders
8. **Restaurant Dashboard** - Food management and order updates
9. **Admin Dashboard** - Full system overview with tables

---

## Tech Stack

- **Backend:** Django 5 (Function-Based Views), SQLite, Django REST-style JSON APIs
- **Frontend:** HTML5, CSS3 (Glassmorphism, Gradients, Animations), JavaScript ES6, Fetch API
- **Libraries:** django-cors-headers (CORS support), Font Awesome (icons), Google Fonts (Poppins, Playfair Display)

---

## Author

Built as a complete full-stack food ordering application demonstration.

&copy; 2025 Foodie. All rights reserved.
