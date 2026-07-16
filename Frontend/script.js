/* ============================================================
   FoodOrderingApplication - Frontend JavaScript (Fetch API)
   ============================================================ */

const API_BASE = "/api";

/* ---------- Helpers ---------- */
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = "slideIn 0.4s ease reverse";
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

function spinner() {
  return '<div class="spinner-wrap"><div class="spinner"></div></div>';
}

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Request failed");
    }
    return data;
  } catch (err) {
    throw err;
  }
}

function starRating(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  let stars = "";
  for (let i = 0; i < full; i++) stars += "★";
  if (half) stars += "☆";
  for (let i = full + (half ? 1 : 0); i < 5; i++) stars += "☆";
  return stars;
}

/* ---------- Session Storage ---------- */
function setSession(key, value) {
  sessionStorage.setItem(key, JSON.stringify(value));
}
function getSession(key) {
  const v = sessionStorage.getItem(key);
  return v ? JSON.parse(v) : null;
}
function clearSession(key) {
  sessionStorage.removeItem(key);
}

/* ---------- Navbar Scroll Effect ---------- */
window.addEventListener("scroll", () => {
  const nav = document.querySelector(".navbar");
  if (nav) {
    if (window.scrollY > 40) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
});

/* ---------- Mobile Nav Toggle ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }
});

/* ============================================================
   HOME PAGE
   ============================================================ */
async function loadFeaturedRestaurants() {
  const container = document.getElementById("featured-restaurants");
  if (!container) return;
  container.innerHTML = spinner();
  try {
    const restaurants = await apiFetch("/restaurants/");
    if (!restaurants.length) {
      container.innerHTML = '<div class="empty-state"><div class="icon">🍽️</div><p>No restaurants yet. Be the first to register!</p></div>';
      return;
    }
    const featured = restaurants.slice(0, 6);
    container.innerHTML = featured.map((r, i) => `
      <div class="card fade-up" style="animation-delay:${i * 0.1}s">
        <img class="card-image" src="https://images.pexels.com/photos/${pexelsIdForRestaurant(r.id)}/pexels-photo-${pexelsIdForRestaurant(r.id)}.jpeg?auto=compress&cs=tinysrgb&w=600" alt="${r.restaurant_name}" onerror="this.src='https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600'">
        <div class="card-body">
          <span class="card-badge">${r.cuisine || "Cuisine"}</span>
          <h3 class="card-title">${r.restaurant_name}</h3>
          <p class="card-text">📍 ${r.location || "Location"} · ${r.contact || ""}</p>
          <div class="card-footer">
            <span class="rating">${starRating(r.rating || 0)} ${(r.rating || 0).toFixed(1)}</span>
            <a href="menu.html?restaurant=${encodeURIComponent(r.restaurant_name)}" class="btn btn-primary btn-sm">View Menu</a>
          </div>
        </div>
      </div>
    `).join("");
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>Unable to load restaurants: ${err.message}</p></div>`;
  }
}

function pexelsIdForRestaurant(id) {
  const ids = [1640777, 958545, 70497, 941861, 1213710, 262978, 298310, 327420];
  return ids[id % ids.length];
}

async function loadPopularFoods() {
  const container = document.getElementById("popular-foods");
  if (!container) return;
  container.innerHTML = spinner();
  try {
    const foods = await apiFetch("/foods/");
    if (!foods.length) {
      container.innerHTML = '<div class="empty-state"><div class="icon">🍔</div><p>No foods available yet.</p></div>';
      return;
    }
    const popular = foods.slice(0, 8);
    container.innerHTML = popular.map((f, i) => `
      <div class="card food-card fade-up" style="animation-delay:${i * 0.08}s">
        <img class="card-image" src="${f.image_url || `https://images.pexels.com/photos/${pexelsIdForFood(f.id)}/pexels-photo-${pexelsIdForFood(f.id)}.jpeg?auto=compress&cs=tinysrgb&w=500`}" alt="${f.food_name}" onerror="this.src='https://images.pexels.com/photos/1640773/pexels-photo-1640773.jpeg?auto=compress&cs=tinysrgb&w=500'">
        <div class="card-body">
          <span class="card-badge">${f.category || "Food"}</span>
          <h3 class="card-title">${f.food_name}</h3>
          <p class="card-text">From ${f.restaurant_name || "Restaurant"}</p>
          <div class="card-footer">
            <span class="price">$${Number(f.price).toFixed(2)}</span>
            ${f.availability
              ? `<button class="btn btn-primary btn-sm" onclick="addToCartFromHome('${f.food_name}', ${f.price}, '${f.restaurant_name}')">Add to Cart</button>`
              : `<span class="availability out-stock">Out of Stock</span>`}
          </div>
        </div>
      </div>
    `).join("");
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>Unable to load foods: ${err.message}</p></div>`;
  }
}

function pexelsIdForFood(id) {
  const ids = [1640773, 1639557, 298310, 70497, 376464, 1633578, 461198, 1279330, 315755, 533280];
  return ids[id % ids.length];
}

function addToCartFromHome(foodName, price, restaurantName) {
  const customer = getSession("customer");
  if (!customer) {
    showToast("Please login to add items to cart", "info");
    setTimeout(() => window.location.href = "login.html", 1200);
    return;
  }
  apiFetch("/cart/add/", {
    method: "POST",
    body: JSON.stringify({
      customer_name: customer.full_name,
      food_name: foodName,
      quantity: 1,
      price: price,
    }),
  })
    .then(() => showToast(`${foodName} added to cart!`, "success"))
    .catch((err) => showToast(err.message, "error"));
}

/* ============================================================
   REGISTER PAGE
   ============================================================ */
function initRegisterPage() {
  const form = document.getElementById("register-form");
  if (!form) return;
  const tabs = document.querySelectorAll(".role-tab");
  let role = "customer";
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      role = tab.dataset.role;
      document.getElementById("customer-fields").style.display = role === "customer" ? "block" : "none";
      document.getElementById("restaurant-fields").style.display = role === "restaurant" ? "block" : "none";
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.textContent = "Registering...";
    try {
      if (role === "customer") {
        const data = {
          full_name: document.getElementById("full_name").value,
          email: document.getElementById("email").value,
          phone: document.getElementById("phone").value,
          address: document.getElementById("address").value,
          password: document.getElementById("password").value,
        };
        await apiFetch("/customers/add/", { method: "POST", body: JSON.stringify(data) });
        showToast("Registration successful! Please login.", "success");
        setTimeout(() => window.location.href = "login.html", 1500);
      } else {
        const data = {
          restaurant_name: document.getElementById("restaurant_name").value,
          owner_name: document.getElementById("owner_name").value,
          cuisine: document.getElementById("cuisine").value,
          location: document.getElementById("location").value,
          contact: document.getElementById("contact").value,
          rating: parseFloat(document.getElementById("rating").value) || 0,
        };
        await apiFetch("/restaurants/add/", { method: "POST", body: JSON.stringify(data) });
        showToast("Restaurant registered! Please login.", "success");
        setTimeout(() => window.location.href = "login.html", 1500);
      }
    } catch (err) {
      showToast(err.message, "error");
      btn.disabled = false;
      btn.textContent = "Register";
    }
  });
}

/* ============================================================
   LOGIN PAGE
   ============================================================ */
function initLoginPage() {
  const form = document.getElementById("login-form");
  if (!form) return;
  const tabs = document.querySelectorAll(".role-tab");
  let role = "customer";
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      role = tab.dataset.role;
      document.getElementById("customer-login-fields").style.display = role === "customer" ? "block" : "none";
      document.getElementById("restaurant-login-fields").style.display = role === "restaurant" ? "block" : "none";
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.textContent = "Logging in...";
    try {
      if (role === "customer") {
        const data = {
          email: document.getElementById("email").value,
          password: document.getElementById("password").value,
        };
        const res = await apiFetch("/customers/login/", { method: "POST", body: JSON.stringify(data) });
        setSession("customer", { id: res.id, full_name: res.full_name, email: res.email });
        showToast("Login successful!", "success");
        setTimeout(() => window.location.href = "customer_dashboard.html", 1200);
      } else {
        const data = {
          restaurant_name: document.getElementById("r_name").value,
          owner_name: document.getElementById("r_owner").value,
        };
        const res = await apiFetch("/restaurants/login/", { method: "POST", body: JSON.stringify(data) });
        setSession("restaurant", { id: res.id, restaurant_name: res.restaurant_name, owner_name: res.owner_name });
        showToast("Login successful!", "success");
        setTimeout(() => window.location.href = "restaurant_dashboard.html", 1200);
      }
    } catch (err) {
      showToast(err.message, "error");
      btn.disabled = false;
      btn.textContent = "Login";
    }
  });
}

/* ============================================================
   RESTAURANTS PAGE
   ============================================================ */
let allRestaurants = [];

async function loadRestaurants() {
  const container = document.getElementById("restaurant-list");
  if (!container) return;
  container.innerHTML = spinner();
  try {
    allRestaurants = await apiFetch("/restaurants/");
    renderRestaurants(allRestaurants);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>Unable to load: ${err.message}</p></div>`;
  }
}

function renderRestaurants(list) {
  const container = document.getElementById("restaurant-list");
  if (!list.length) {
    container.innerHTML = '<div class="empty-state"><div class="icon">🍽️</div><p>No restaurants found.</p></div>';
    return;
  }
  container.innerHTML = list.map((r, i) => `
    <div class="card fade-up" style="animation-delay:${i * 0.08}s">
      <img class="card-image" src="https://images.pexels.com/photos/${pexelsIdForRestaurant(r.id)}/pexels-photo-${pexelsIdForRestaurant(r.id)}.jpeg?auto=compress&cs=tinysrgb&w=600" alt="${r.restaurant_name}" onerror="this.src='https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600'">
      <div class="card-body">
        <span class="card-badge">${r.cuisine || "Cuisine"}</span>
        <h3 class="card-title">${r.restaurant_name}</h3>
        <p class="card-text">👤 Owner: ${r.owner_name || "N/A"}</p>
        <p class="card-text">📍 ${r.location || "Location"} · 📞 ${r.contact || ""}</p>
        <div class="card-footer">
          <span class="rating">${starRating(r.rating || 0)} ${(r.rating || 0).toFixed(1)}</span>
          <a href="menu.html?restaurant=${encodeURIComponent(r.restaurant_name)}" class="btn btn-primary btn-sm">View Menu</a>
        </div>
      </div>
    </div>
  `).join("");
}

function filterRestaurants() {
  const search = document.getElementById("search-input").value.toLowerCase();
  const cuisine = document.getElementById("cuisine-filter").value;
  let filtered = allRestaurants.filter((r) => {
    const matchSearch = !search || r.restaurant_name.toLowerCase().includes(search) || (r.location || "").toLowerCase().includes(search);
    const matchCuisine = !cuisine || r.cuisine === cuisine;
    return matchSearch && matchCuisine;
  });
  renderRestaurants(filtered);
}

/* ============================================================
   MENU PAGE
   ============================================================ */
let allFoods = [];

async function loadMenu() {
  const container = document.getElementById("menu-list");
  if (!container) return;
  const restaurant = getQueryParam("restaurant");
  container.innerHTML = spinner();
  try {
    allFoods = await apiFetch("/foods/");
    if (restaurant) {
      allFoods = allFoods.filter((f) => f.restaurant_name === restaurant);
    }
    if (document.getElementById("restaurant-title")) {
      document.getElementById("restaurant-title").textContent = restaurant ? `${restaurant} - Menu` : "All Foods";
    }
    renderMenu(allFoods);
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>Unable to load: ${err.message}</p></div>`;
  }
}

function renderMenu(list) {
  const container = document.getElementById("menu-list");
  if (!list.length) {
    container.innerHTML = '<div class="empty-state"><div class="icon">🍔</div><p>No foods available.</p></div>';
    return;
  }
  container.innerHTML = list.map((f, i) => `
    <div class="card food-card fade-up" style="animation-delay:${i * 0.06}s">
      <img class="card-image" src="${f.image_url || `https://images.pexels.com/photos/${pexelsIdForFood(f.id)}/pexels-photo-${pexelsIdForFood(f.id)}.jpeg?auto=compress&cs=tinysrgb&w=500`}" alt="${f.food_name}" onerror="this.src='https://images.pexels.com/photos/1640773/pexels-photo-1640773.jpeg?auto=compress&cs=tinysrgb&w=500'">
      <div class="card-body">
        <span class="card-badge">${f.category || "Food"}</span>
        <h3 class="card-title">${f.food_name}</h3>
        <p class="card-text">From ${f.restaurant_name || "Restaurant"}</p>
        <div class="card-footer">
          <span class="price">$${Number(f.price).toFixed(2)}</span>
          ${f.availability
            ? `<button class="btn btn-primary btn-sm" onclick="addToCart('${f.food_name}', ${f.price}, '${f.restaurant_name}')">Add to Cart</button>`
            : `<span class="availability out-stock">Out of Stock</span>`}
        </div>
      </div>
    </div>
  `).join("");
}

function filterFoods() {
  const search = document.getElementById("food-search").value.toLowerCase();
  const category = document.getElementById("category-filter").value;
  let filtered = allFoods.filter((f) => {
    const matchSearch = !search || f.food_name.toLowerCase().includes(search);
    const matchCategory = !category || f.category === category;
    return matchSearch && matchCategory;
  });
  renderMenu(filtered);
}

function addToCart(foodName, price, restaurantName) {
  const customer = getSession("customer");
  if (!customer) {
    showToast("Please login to add items to cart", "info");
    setTimeout(() => window.location.href = "login.html", 1200);
    return;
  }
  apiFetch("/cart/add/", {
    method: "POST",
    body: JSON.stringify({
      customer_name: customer.full_name,
      food_name: foodName,
      quantity: 1,
      price: price,
    }),
  })
    .then(() => showToast(`${foodName} added to cart!`, "success"))
    .catch((err) => showToast(err.message, "error"));
}

/* ============================================================
   CART PAGE
   ============================================================ */
let cartItems = [];

async function loadCart() {
  const container = document.getElementById("cart-items");
  if (!container) return;
  const customer = getSession("customer");
  if (!customer) {
    container.innerHTML = '<div class="empty-state"><p>Please login to view your cart.</p><a href="login.html" class="btn btn-primary" style="margin-top:16px">Login</a></div>';
    return;
  }
  container.innerHTML = spinner();
  try {
    const allCart = await apiFetch("/cart/");
    cartItems = allCart.filter((c) => c.customer_name === customer.full_name);
    renderCart();
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>Unable to load cart: ${err.message}</p></div>`;
  }
}

function renderCart() {
  const container = document.getElementById("cart-items");
  const summary = document.getElementById("cart-summary");
  if (!cartItems.length) {
    container.innerHTML = '<div class="empty-state"><div class="icon">🛒</div><p>Your cart is empty.</p><a href="restaurants.html" class="btn btn-primary" style="margin-top:16px">Browse Restaurants</a></div>';
    if (summary) summary.style.display = "none";
    return;
  }
  if (summary) summary.style.display = "block";
  container.innerHTML = cartItems.map((item) => `
    <div class="cart-item" data-id="${item.id}">
      <div class="info">
        <h4>${item.food_name}</h4>
        <p class="card-text">$${Number(item.price).toFixed(2)} each</p>
      </div>
      <div class="qty-control">
        <button class="qty-btn" onclick="updateQty(${item.id}, ${item.quantity - 1})">−</button>
        <span class="qty-value">${item.quantity}</span>
        <button class="qty-btn" onclick="updateQty(${item.id}, ${item.quantity + 1})">+</button>
      </div>
      <span class="price">$${Number(item.total_price).toFixed(2)}</span>
      <button class="btn btn-ghost btn-sm" onclick="removeCartItem(${item.id})">Remove</button>
    </div>
  `).join("");

  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.total_price), 0);
  const delivery = 2.99;
  const total = subtotal + delivery;
  if (summary) {
    document.getElementById("subtotal").textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById("delivery").textContent = `$${delivery.toFixed(2)}`;
    document.getElementById("total").textContent = `$${total.toFixed(2)}`;
  }
}

async function updateQty(id, qty) {
  if (qty < 1) {
    removeCartItem(id);
    return;
  }
  const item = cartItems.find((c) => c.id === id);
  if (!item) return;
  try {
    await apiFetch(`/cart/update/${id}/`, {
      method: "PUT",
      body: JSON.stringify({ quantity: qty, price: item.price }),
    });
    loadCart();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function removeCartItem(id) {
  try {
    await apiFetch(`/cart/delete/${id}/`, { method: "DELETE" });
    showToast("Item removed", "info");
    loadCart();
  } catch (err) {
    showToast(err.message, "error");
  }
}

/* ============================================================
   CHECKOUT PAGE
   ============================================================ */
function initCheckout() {
  const form = document.getElementById("checkout-form");
  if (!form) return;
  loadCheckoutSummary();
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const customer = getSession("customer");
    if (!customer) {
      showToast("Please login first", "error");
      setTimeout(() => window.location.href = "login.html", 1200);
      return;
    }
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.textContent = "Placing Order...";
    try {
      const allCart = await apiFetch("/cart/");
      const myCart = allCart.filter((c) => c.customer_name === customer.full_name);
      if (!myCart.length) {
        showToast("Your cart is empty", "error");
        btn.disabled = false;
        btn.textContent = "Place Order";
        return;
      }
      const total = myCart.reduce((sum, item) => sum + Number(item.total_price), 0) + 2.99;
      const restaurantName = myCart[0].food_name ? (myCart[0].restaurant_name || "Multiple") : "Multiple";
      const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
      await apiFetch("/orders/add/", {
        method: "POST",
        body: JSON.stringify({
          customer_name: customer.full_name,
          restaurant_name: restaurantName,
          total_amount: total,
          payment_method: paymentMethod,
          payment_status: paymentMethod === "COD" ? "Pending" : "Paid",
          order_status: "Pending",
        }),
      });
      await apiFetch("/cart/clear/", { method: "POST" });
      showToast("Order placed successfully!", "success");
      setTimeout(() => window.location.href = "orders.html", 1500);
    } catch (err) {
      showToast(err.message, "error");
      btn.disabled = false;
      btn.textContent = "Place Order";
    }
  });
}

async function loadCheckoutSummary() {
  const container = document.getElementById("checkout-summary");
  if (!container) return;
  const customer = getSession("customer");
  if (!customer) return;
  try {
    const allCart = await apiFetch("/cart/");
    const myCart = allCart.filter((c) => c.customer_name === customer.full_name);
    if (!myCart.length) {
      container.innerHTML = '<p class="card-text">Your cart is empty.</p>';
      return;
    }
    const subtotal = myCart.reduce((sum, item) => sum + Number(item.total_price), 0);
    const delivery = 2.99;
    container.innerHTML = `
      ${myCart.map((item) => `
        <div class="summary-row"><span>${item.food_name} × ${item.quantity}</span><span>$${Number(item.total_price).toFixed(2)}</span></div>
      `).join("")}
      <div class="summary-row"><span>Delivery Fee</span><span>$${delivery.toFixed(2)}</span></div>
      <div class="summary-row summary-total"><span>Total</span><span>$${(subtotal + delivery).toFixed(2)}</span></div>
    `;
  } catch (err) {
    container.innerHTML = `<p class="card-text">Unable to load summary.</p>`;
  }
}

/* ============================================================
   ORDERS PAGE
   ============================================================ */
async function loadOrders() {
  const container = document.getElementById("orders-list");
  if (!container) return;
  const customer = getSession("customer");
  if (!customer) {
    container.innerHTML = '<div class="empty-state"><p>Please login to view orders.</p><a href="login.html" class="btn btn-primary" style="margin-top:16px">Login</a></div>';
    return;
  }
  container.innerHTML = spinner();
  try {
    const allOrders = await apiFetch("/orders/");
    const myOrders = allOrders.filter((o) => o.customer_name === customer.full_name);
    if (!myOrders.length) {
      container.innerHTML = '<div class="empty-state"><div class="icon">📦</div><p>No orders yet.</p><a href="restaurants.html" class="btn btn-primary" style="margin-top:16px">Order Now</a></div>';
      return;
    }
    const sorted = myOrders.sort((a, b) => b.id - a.id);
    container.innerHTML = sorted.map((o) => renderOrderCard(o)).join("");
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>Unable to load: ${err.message}</p></div>`;
  }
}

function renderOrderCard(o) {
  const statusClass = o.order_status === "Delivered" ? "badge-delivered" : o.order_status === "Cancelled" ? "badge-cancelled" : o.order_status === "Preparing" ? "badge-preparing" : "badge-pending";
  const payClass = o.payment_status === "Paid" ? "badge-paid" : "badge-pending-pay";
  const date = new Date(o.order_date).toLocaleString();
  return `
    <div class="card" style="margin-bottom:20px">
      <div class="card-body">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px">
          <div>
            <h3 class="card-title">Order #${o.id}</h3>
            <p class="card-text">From ${o.restaurant_name}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="badge ${statusClass}">${o.order_status}</span>
            <span class="badge ${payClass}">${o.payment_status}</span>
          </div>
        </div>
        <div class="summary-row"><span>Total Amount</span><span class="price">$${Number(o.total_amount).toFixed(2)}</span></div>
        <div class="summary-row"><span>Payment Method</span><span>${o.payment_method}</span></div>
        <div class="summary-row"><span>Order Date</span><span>${date}</span></div>
        ${renderOrderTimeline(o.order_status)}
      </div>
    </div>
  `;
}

function renderOrderTimeline(status) {
  const steps = ["Pending", "Preparing", "Out for Delivery", "Delivered"];
  const currentIndex = steps.indexOf(status);
  if (status === "Cancelled") {
    return `<div style="margin-top:16px;padding:12px;background:#fee2e2;border-radius:12px;color:#b91c1c;font-weight:600">Order Cancelled</div>`;
  }
  return `
    <div class="timeline" style="margin-top:20px">
      ${steps.map((step, i) => `
        <div class="timeline-item ${i <= currentIndex ? "done" : ""}">
          <div class="text">${step}</div>
        </div>
      `).join("")}
    </div>
  `;
}

/* ============================================================
   CUSTOMER DASHBOARD
   ============================================================ */
async function loadCustomerDashboard() {
  const container = document.getElementById("customer-dash");
  if (!container) return;
  const customer = getSession("customer");
  if (!customer) {
    window.location.href = "login.html";
    return;
  }
  document.getElementById("dash-name").textContent = customer.full_name;
  document.getElementById("dash-email").textContent = customer.email;
  try {
    const orders = await apiFetch("/orders/");
    const myOrders = orders.filter((o) => o.customer_name === customer.full_name);
    document.getElementById("stat-total").textContent = myOrders.length;
    document.getElementById("stat-delivered").textContent = myOrders.filter((o) => o.order_status === "Delivered").length;
    document.getElementById("stat-pending").textContent = myOrders.filter((o) => o.order_status !== "Delivered" && o.order_status !== "Cancelled").length;
    document.getElementById("stat-cancelled").textContent = myOrders.filter((o) => o.order_status === "Cancelled").length;
    const recent = myOrders.sort((a, b) => b.id - a.id).slice(0, 5);
    const recentContainer = document.getElementById("recent-orders");
    if (!recent.length) {
      recentContainer.innerHTML = '<div class="empty-state"><p>No orders yet.</p></div>';
    } else {
      recentContainer.innerHTML = recent.map((o) => `
        <div class="cart-item">
          <div class="info">
            <h4>Order #${o.id}</h4>
            <p class="card-text">${o.restaurant_name} · ${new Date(o.order_date).toLocaleDateString()}</p>
          </div>
          <span class="price">$${Number(o.total_amount).toFixed(2)}</span>
          <span class="badge ${o.order_status === "Delivered" ? "badge-delivered" : "badge-pending"}">${o.order_status}</span>
        </div>
      `).join("");
    }
  } catch (err) {
    showToast(err.message, "error");
  }
}

function logoutCustomer() {
  clearSession("customer");
  showToast("Logged out successfully", "info");
  setTimeout(() => window.location.href = "index.html", 1000);
}

/* ============================================================
   RESTAURANT DASHBOARD
   ============================================================ */
async function loadRestaurantDashboard() {
  const container = document.getElementById("restaurant-dash");
  if (!container) return;
  const restaurant = getSession("restaurant");
  if (!restaurant) {
    window.location.href = "login.html";
    return;
  }
  document.getElementById("dash-rname").textContent = restaurant.restaurant_name;
  document.getElementById("dash-owner").textContent = restaurant.owner_name;
  try {
    const [foods, orders] = await Promise.all([apiFetch("/foods/"), apiFetch("/orders/")]);
    const myFoods = foods.filter((f) => f.restaurant_name === restaurant.restaurant_name);
    const myOrders = orders.filter((o) => o.restaurant_name === restaurant.restaurant_name);
    document.getElementById("stat-foods").textContent = myFoods.length;
    document.getElementById("stat-r-pending").textContent = myOrders.filter((o) => o.order_status !== "Delivered" && o.order_status !== "Cancelled").length;
    document.getElementById("stat-r-completed").textContent = myOrders.filter((o) => o.order_status === "Delivered").length;
    document.getElementById("stat-r-revenue").textContent = "$" + myOrders.filter((o) => o.order_status === "Delivered").reduce((s, o) => s + Number(o.total_amount), 0).toFixed(2);

    const foodList = document.getElementById("food-list");
    if (!myFoods.length) {
      foodList.innerHTML = '<div class="empty-state"><p>No foods added yet.</p></div>';
    } else {
      foodList.innerHTML = myFoods.map((f) => `
        <div class="cart-item">
          <img src="${f.image_url || `https://images.pexels.com/photos/${pexelsIdForFood(f.id)}/pexels-photo-${pexelsIdForFood(f.id)}.jpeg?auto=compress&cs=tinysrgb&w=200`}" onerror="this.src='https://images.pexels.com/photos/1640773/pexels-photo-1640773.jpeg?auto=compress&cs=tinysrgb&w=200'" style="width:60px;height:60px;border-radius:8px;object-fit:cover">
          <div class="info">
            <h4>${f.food_name}</h4>
            <p class="card-text">${f.category} · $${Number(f.price).toFixed(2)}</p>
          </div>
          <span class="badge ${f.availability ? "badge-paid" : "badge-cancelled"}">${f.availability ? "Available" : "Unavailable"}</span>
          <button class="btn btn-ghost btn-sm" onclick="deleteFood(${f.id})">Delete</button>
        </div>
      `).join("");
    }

    const orderList = document.getElementById("r-orders");
    if (!myOrders.length) {
      orderList.innerHTML = '<div class="empty-state"><p>No orders yet.</p></div>';
    } else {
      orderList.innerHTML = myOrders.sort((a, b) => b.id - a.id).map((o) => `
        <div class="cart-item">
          <div class="info">
            <h4>Order #${o.id}</h4>
            <p class="card-text">${o.customer_name} · ${new Date(o.order_date).toLocaleDateString()}</p>
          </div>
          <span class="price">$${Number(o.total_amount).toFixed(2)}</span>
          <span class="badge ${o.order_status === "Delivered" ? "badge-delivered" : "badge-pending"}">${o.order_status}</span>
          <select onchange="updateOrderStatus(${o.id}, this.value)" class="btn btn-ghost btn-sm" style="padding:8px">
            <option value="">Update Status</option>
            <option value="Pending">Pending</option>
            <option value="Preparing">Preparing</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      `).join("");
    }
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function addFood(event) {
  event.preventDefault();
  const restaurant = getSession("restaurant");
  if (!restaurant) return;
  const form = event.target;
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true;
  btn.textContent = "Adding...";
  try {
    const data = {
      food_name: document.getElementById("food_name").value,
      restaurant_name: restaurant.restaurant_name,
      category: document.getElementById("food_category").value,
      price: parseFloat(document.getElementById("food_price").value),
      availability: document.getElementById("food_availability").checked,
      image_url: document.getElementById("food_image").value,
    };
    await apiFetch("/foods/add/", { method: "POST", body: JSON.stringify(data) });
    showToast("Food added successfully!", "success");
    form.reset();
    loadRestaurantDashboard();
  } catch (err) {
    showToast(err.message, "error");
  }
  btn.disabled = false;
  btn.textContent = "Add Food";
}

async function deleteFood(id) {
  if (!confirm("Delete this food item?")) return;
  try {
    await apiFetch(`/foods/delete/${id}/`, { method: "DELETE" });
    showToast("Food deleted", "info");
    loadRestaurantDashboard();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function updateOrderStatus(id, status) {
  if (!status) return;
  try {
    await apiFetch(`/orders/update/${id}/`, { method: "PUT", body: JSON.stringify({ order_status: status }) });
    showToast("Order status updated", "success");
    loadRestaurantDashboard();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function logoutRestaurant() {
  clearSession("restaurant");
  showToast("Logged out successfully", "info");
  setTimeout(() => window.location.href = "index.html", 1000);
}

/* ============================================================
   ADMIN DASHBOARD
   ============================================================ */
async function loadAdminDashboard() {
  const container = document.getElementById("admin-dash");
  if (!container) return;
  try {
    const [customers, restaurants, foods, orders, cart] = await Promise.all([
      apiFetch("/customers/"),
      apiFetch("/restaurants/"),
      apiFetch("/foods/"),
      apiFetch("/orders/"),
      apiFetch("/cart/"),
    ]);
    document.getElementById("stat-customers").textContent = customers.length;
    document.getElementById("stat-restaurants").textContent = restaurants.length;
    document.getElementById("stat-foods-admin").textContent = foods.length;
    document.getElementById("stat-orders-admin").textContent = orders.length;
    document.getElementById("stat-cart-admin").textContent = cart.length;

    document.getElementById("admin-customers").innerHTML = renderAdminTable(customers, ["id", "full_name", "email", "phone"], ["ID", "Name", "Email", "Phone"]);
    document.getElementById("admin-restaurants").innerHTML = renderAdminTable(restaurants, ["id", "restaurant_name", "owner_name", "cuisine", "location", "rating"], ["ID", "Name", "Owner", "Cuisine", "Location", "Rating"]);
    document.getElementById("admin-foods").innerHTML = renderAdminTable(foods, ["id", "food_name", "restaurant_name", "category", "price", "availability"], ["ID", "Name", "Restaurant", "Category", "Price", "Available"]);
    document.getElementById("admin-orders").innerHTML = renderAdminTable(orders, ["id", "customer_name", "restaurant_name", "total_amount", "order_status", "payment_status"], ["ID", "Customer", "Restaurant", "Total", "Status", "Payment"]);
    document.getElementById("admin-cart").innerHTML = renderAdminTable(cart, ["id", "customer_name", "food_name", "quantity", "total_price"], ["ID", "Customer", "Food", "Qty", "Total"]);
  } catch (err) {
    showToast(err.message, "error");
  }
}

function renderAdminTable(data, fields, headers) {
  if (!data.length) return '<div class="empty-state"><p>No data available.</p></div>';
  return `
    <div class="table-wrap">
      <table>
        <thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
        <tbody>
          ${data.map((row) => `<tr>${fields.map((f) => `<td>${typeof row[f] === "boolean" ? (row[f] ? "Yes" : "No") : (row[f] !== null && row[f] !== undefined ? row[f] : "")}</td>`).join("")}</tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

/* ============================================================
   PAGE INITIALIZER
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (!page) return;
  switch (page) {
    case "home":
      loadFeaturedRestaurants();
      loadPopularFoods();
      break;
    case "register":
      initRegisterPage();
      break;
    case "login":
      initLoginPage();
      break;
    case "restaurants":
      loadRestaurants();
      break;
    case "menu":
      loadMenu();
      break;
    case "cart":
      loadCart();
      break;
    case "checkout":
      initCheckout();
      break;
    case "orders":
      loadOrders();
      break;
    case "customer-dashboard":
      loadCustomerDashboard();
      break;
    case "restaurant-dashboard":
      loadRestaurantDashboard();
      break;
    case "admin-dashboard":
      loadAdminDashboard();
      break;
  }
});
