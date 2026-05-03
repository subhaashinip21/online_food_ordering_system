// public/script.js - Shared frontend JavaScript
// API Base URL
const API_URL = window.location.origin + '/api';

// Helper: Get auth token from localStorage
function getToken() {
  return localStorage.getItem('token');
}

// Helper: Check if user is logged in
function isLoggedIn() {
  return !!getToken();
}

// Helper: Get current user info
function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

// Helper: Set auth data after login/register
function setAuthData(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

// Helper: Logout
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login.html';
}

// Helper: Make authenticated API request
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  
  return data;
}

// Helper: Show notification message
function showMessage(message, type = 'success') {
  const messageDiv = document.getElementById('message-container');
  if (messageDiv) {
    messageDiv.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => {
      messageDiv.innerHTML = '';
    }, 3000);
  } else {
    alert(message);
  }
}

// Helper: Update navbar based on login status
function updateNavbar() {
  const navLinks = document.querySelector('.nav-links');
  if (!navLinks) return;
  
  if (isLoggedIn()) {
    const user = getUser();
    navLinks.innerHTML = `
      <a href="/">Home</a>
      <a href="/cart.html">Cart</a>
      <a href="/orders.html">My Orders</a>
      <span class="user-name">Hi, ${user?.name || 'User'}</span>
      <a href="#" onclick="logout(); return false;">Logout</a>
    `;
  } else {
    navLinks.innerHTML = `
      <a href="/">Home</a>
      <a href="/login.html">Login</a>
      <a href="/register.html">Register</a>
    `;
  }
}

// Helper: Load food items on home page
async function loadFoodItems() {
  const foodGrid = document.getElementById('food-grid');
  if (!foodGrid) return;
  
  try {
    const foods = await apiRequest('/foods');
    
    if (foods.length === 0) {
      foodGrid.innerHTML = '<p>No food items available.</p>';
      return;
    }
    
    foodGrid.innerHTML = foods.map(food => `
      <div class="food-card">
        <img src="${food.imageUrl}" alt="${food.name}" class="food-image" onerror="this.onerror=null; this.src='/images/fallback.svg'">
        <div class="food-info">
          <h3>${food.name}</h3>
          <p class="food-description">${food.description}</p>
          <p class="food-price">₹${food.price.toFixed(2)}</p>
          ${isLoggedIn() ? 
            `<button class="btn btn-primary" onclick="addToCart('${food._id}')">Add to Cart</button>` :
            `<a href="/login.html" class="btn btn-secondary">Login to Order</a>`
          }
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading foods:', error);
    foodGrid.innerHTML = '<p>Error loading food items. Please try again.</p>';
  }
}

// Helper: Add to cart function
async function addToCart(foodId) {
  if (!isLoggedIn()) {
    showMessage('Please login first', 'error');
    window.location.href = '/login.html';
    return;
  }
  
  try {
    await apiRequest('/cart', {
      method: 'POST',
      body: JSON.stringify({ foodId, quantity: 1 })
    });
    showMessage('Item added to cart!', 'success');
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

// Load cart items on cart page
async function loadCart() {
  const cartContainer = document.getElementById('cart-container');
  const cartTotal = document.getElementById('cart-total');
  
  if (!cartContainer) return;
  
  if (!isLoggedIn()) {
    cartContainer.innerHTML = '<p>Please login to view your cart.</p>';
    return;
  }
  
  try {
    const cart = await apiRequest('/cart');
    
    if (!cart.items || cart.items.length === 0) {
      cartContainer.innerHTML = '<p>Your cart is empty.</p>';
      if (cartTotal) cartTotal.textContent = '₹0.00';
      return;
    }
    
    let total = 0;
    cartContainer.innerHTML = cart.items.map(item => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      return `
        <div class="cart-item" data-food-id="${item.foodId}">
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <p>₹${item.price.toFixed(2)} each</p>
          </div>
          <div class="cart-item-controls">
            <button class="btn-quantity" onclick="updateQuantity('${item.foodId}', ${item.quantity - 1})">-</button>
            <span class="item-quantity">${item.quantity}</span>
            <button class="btn-quantity" onclick="updateQuantity('${item.foodId}', ${item.quantity + 1})">+</button>
            <button class="btn-remove" onclick="removeFromCart('${item.foodId}')">Remove</button>
          </div>
          <div class="cart-item-total">₹${itemTotal.toFixed(2)}</div>
        </div>
      `;
    }).join('');
    
    if (cartTotal) cartTotal.textContent = `₹${total.toFixed(2)}`;
  } catch (error) {
    cartContainer.innerHTML = '<p>Error loading cart.</p>';
    console.error(error);
  }
}

// Update quantity in cart
async function updateQuantity(foodId, newQuantity) {
  if (newQuantity < 1) {
    await removeFromCart(foodId);
    return;
  }
  
  try {
    await apiRequest(`/cart/${foodId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity: newQuantity })
    });
    loadCart();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

// Remove item from cart
async function removeFromCart(foodId) {
  try {
    await apiRequest(`/cart/${foodId}`, {
      method: 'DELETE'
    });
    loadCart();
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

// Place order
async function placeOrder() {
  if (!isLoggedIn()) {
    showMessage('Please login first', 'error');
    return;
  }
  
  const address = document.getElementById('delivery-address')?.value;
  
  if (!address || address.trim() === '') {
    showMessage('Please enter your delivery address', 'error');
    return;
  }
  
  try {
    const result = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({ address })
    });
    showMessage('Order placed successfully!', 'success');
    window.location.href = `/order-confirmation.html?orderId=${result.orderId}`;
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

// Load order confirmation
async function loadOrderConfirmation() {
  const urlParams = new URLSearchParams(window.location.search);
  const orderId = urlParams.get('orderId');
  const orderDetails = document.getElementById('order-details');
  
  if (!orderDetails) return;
  
  if (!orderId) {
    orderDetails.innerHTML = '<p>No order information found.</p>';
    return;
  }
  
  try {
    const order = await apiRequest(`/orders/${orderId}`);
    
    let itemsHtml = '';
    let total = 0;
    order.items.forEach(item => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      itemsHtml += `
        <div class="order-item">
          <span>${item.name} x ${item.quantity}</span>
          <span>₹${itemTotal.toFixed(2)}</span>
        </div>
      `;
    });
    
    orderDetails.innerHTML = `
      <div class="order-summary">
        <h3>Order #${order._id.slice(-8)}</h3>
        <p><strong>Status:</strong> ${order.status}</p>
        <p><strong>Date:</strong> ${new Date(order.orderDate).toLocaleString()}</p>
        <p><strong>Delivery Address:</strong> ${order.address}</p>
        <div class="order-items">
          <h4>Items Ordered:</h4>
          ${itemsHtml}
        </div>
        <div class="order-total">
          <strong>Total Amount:</strong> ₹${total.toFixed(2)}
        </div>
        <p class="thank-you">Thank you for your order!</p>
        <a href="/" class="btn btn-primary">Continue Shopping</a>
      </div>
    `;
  } catch (error) {
    orderDetails.innerHTML = '<p>Error loading order details.</p>';
  }
}

// Load order history
async function loadOrderHistory() {
  const ordersContainer = document.getElementById('orders-container');
  
  if (!ordersContainer) return;
  
  if (!isLoggedIn()) {
    ordersContainer.innerHTML = '<p>Please login to view your orders.</p>';
    return;
  }
  
  try {
    const orders = await apiRequest('/orders');
    
    if (orders.length === 0) {
      ordersContainer.innerHTML = '<p>You haven\'t placed any orders yet.</p><a href="/" class="btn btn-primary">Start Shopping</a>';
      return;
    }
    
    ordersContainer.innerHTML = orders.map(order => {
      const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
      return `
        <div class="order-card">
          <div class="order-header">
            <span class="order-id">Order #${order._id.slice(-8)}</span>
            <span class="order-status ${order.status.toLowerCase()}">${order.status}</span>
          </div>
          <div class="order-body">
            <p><strong>Date:</strong> ${new Date(order.orderDate).toLocaleDateString()}</p>
            <p><strong>Items:</strong> ${itemCount} items</p>
            <p><strong>Total:</strong> ₹${order.totalAmount.toFixed(2)}</p>
          </div>
          <div class="order-footer">
            <a href="/order-confirmation.html?orderId=${order._id}" class="btn btn-small">View Details</a>
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    ordersContainer.innerHTML = '<p>Error loading orders.</p>';
  }
}

// Handle registration form
async function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirm-password').value;
  
  // Validation
  if (password !== confirmPassword) {
    showMessage('Passwords do not match', 'error');
    return;
  }
  
  if (password.length < 6) {
    showMessage('Password must be at least 6 characters', 'error');
    return;
  }
  
  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password })
    });
    
    setAuthData(data.token, data.user);
    showMessage('Registration successful!', 'success');
    window.location.href = '/';
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

// Handle login form
async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    setAuthData(data.token, data.user);
    showMessage('Login successful!', 'success');
    window.location.href = '/';
  } catch (error) {
    showMessage(error.message, 'error');
  }
}

// Initialize page based on current HTML
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
  
  const page = window.location.pathname;
  
  if (page === '/' || page === '/index.html') {
    loadFoodItems();
  } else if (page === '/cart.html') {
    loadCart();
  } else if (page === '/order-confirmation.html') {
    loadOrderConfirmation();
  } else if (page === '/orders.html') {
    loadOrderHistory();
  } else if (page === '/register.html') {
    const form = document.getElementById('register-form');
    if (form) form.addEventListener('submit', handleRegister);
  } else if (page === '/login.html') {
    const form = document.getElementById('login-form');
    if (form) form.addEventListener('submit', handleLogin);
  }
});