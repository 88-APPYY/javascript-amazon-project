// Global variables
let cart = [];
let selectedShippingMethod = 'standard';

// DOM elements
const orderItemsContainer = document.getElementById('orderItems');
const subtotalAmountElement = document.getElementById('subtotalAmount');
const shippingAmountElement = document.getElementById('shippingAmount');
const taxAmountElement = document.getElementById('taxAmount');
const grandTotalAmountElement = document.getElementById('grandTotalAmount');
const submitOrderButton = document.getElementById('submitOrderButton');
const cartQuantity = document.getElementById('cartQuantity');
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');

// Shipping methods
const shippingMethods = {
  standard: {
    name: 'Standard Shipping',
    delivery: '3-5 business days',
    price: 0
  },
  express: {
    name: 'Express Shipping',
    delivery: '1-2 business days',
    price: 999
  }
};

// Initialize the page
function init() {
  // Load cart from local storage
  loadCart();
  
  // Render order items
  renderOrderItems();
  
  // Calculate and display order totals
  calculateOrderTotals();
  
  // Add event listeners
  addEventListeners();
}

// Load cart from local storage
function loadCart() {
  cart = JSON.parse(localStorage.getItem('cart')) || [];
  updateCartQuantity();
}

// Update cart quantity in header
function updateCartQuantity() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartQuantity.textContent = totalQuantity;
}

// Render order items
function renderOrderItems() {
  // Clear existing items
  orderItemsContainer.innerHTML = '';
  
  if (cart.length === 0) {
    // Cart is empty, redirect to cart page
    window.location.href = 'cart.html';
    return;
  }
  
  // Render each cart item
  cart.forEach(item => {
    const orderItemElement = createOrderItemElement(item);
    orderItemsContainer.appendChild(orderItemElement);
  });
}

// Create an order item element
function createOrderItemElement(item) {
  const orderItem = document.createElement('div');
  orderItem.className = 'order-item';
  
  // Item image
  const itemImage = document.createElement('img');
  itemImage.className = 'order-item-image';
  itemImage.src = item.image;
  itemImage.alt = item.name;
  
  // Item details
  const itemDetails = document.createElement('div');
  itemDetails.className = 'order-item-details';
  
  // Item title
  const itemTitle = document.createElement('div');
  itemTitle.className = 'order-item-title';
  itemTitle.textContent = item.name;
  
  // Item price
  const itemPrice = document.createElement('div');
  itemPrice.className = 'order-item-price';
  itemPrice.textContent = `$${(item.priceCents / 100).toFixed(2)}`;
  
  // Item quantity
  const itemQuantity = document.createElement('div');
  itemQuantity.className = 'order-item-quantity';
  itemQuantity.textContent = `Quantity: ${item.quantity}`;
  
  // Assemble item details
  itemDetails.appendChild(itemTitle);
  itemDetails.appendChild(itemPrice);
  itemDetails.appendChild(itemQuantity);
  
  // Assemble order item
  orderItem.appendChild(itemImage);
  orderItem.appendChild(itemDetails);
  
  return orderItem;
}

// Calculate order totals
function calculateOrderTotals() {
  // Calculate subtotal
  const subtotalCents = cart.reduce((sum, item) => sum + (item.priceCents * item.quantity), 0);
  
  // Calculate shipping
  const shippingCents = shippingMethods[selectedShippingMethod].price;
  
  // Calculate tax (assuming 10% tax rate)
  const taxRate = 0.1;
  const taxCents = Math.round(subtotalCents * taxRate);
  
  // Calculate grand total
  const grandTotalCents = subtotalCents + shippingCents + taxCents;
  
  // Update UI elements
  subtotalAmountElement.textContent = `$${(subtotalCents / 100).toFixed(2)}`;
  shippingAmountElement.textContent = shippingCents > 0 ? `$${(shippingCents / 100).toFixed(2)}` : 'Free';
  taxAmountElement.textContent = `$${(taxCents / 100).toFixed(2)}`;
  grandTotalAmountElement.textContent = `$${(grandTotalCents / 100).toFixed(2)}`;
}

// Add event listeners
function addEventListeners() {
  // Shipping method change
  const shippingMethodRadios = document.querySelectorAll('input[name="shippingMethod"]');
  shippingMethodRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      selectedShippingMethod = e.target.value;
      calculateOrderTotals();
    });
  });
  
  // Submit order button
  submitOrderButton.addEventListener('click', handleSubmitOrder);
  
  // Search functionality
  searchButton.addEventListener('click', handleSearch);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  });
}

// Handle submit order
function handleSubmitOrder() {
  // Validate form
  if (!validateForm()) {
    return;
  }
  
  // Create order object
  const order = {
    id: generateOrderId(),
    date: new Date().toISOString(),
    items: cart,
    shippingAddress: getShippingAddress(),
    shippingMethod: selectedShippingMethod,
    paymentMethod: getPaymentMethod(),
    subtotalCents: cart.reduce((sum, item) => sum + (item.priceCents * item.quantity), 0),
    shippingCents: shippingMethods[selectedShippingMethod].price,
    taxCents: Math.round(cart.reduce((sum, item) => sum + (item.priceCents * item.quantity), 0) * 0.1),
    status: 'pending'
  };
  
  // Save order to local storage
  saveOrder(order);
  
  // Clear cart
  localStorage.removeItem('cart');
  
  // Show success message and redirect to order confirmation page
  alert('Order placed successfully!');
  window.location.href = 'order-confirmation.html';
}

// Validate form
function validateForm() {
  // Validate shipping address
  const firstName = document.getElementById('firstName').value;
  const lastName = document.getElementById('lastName').value;
  const address = document.getElementById('address').value;
  const city = document.getElementById('city').value;
  const state = document.getElementById('state').value;
  const zipCode = document.getElementById('zipCode').value;
  
  if (!firstName || !lastName || !address || !city || !state || !zipCode) {
    alert('Please fill in all required shipping address fields.');
    return false;
  }
  
  // Validate payment information
  const paymentMethod = document.getElementById('paymentMethod').value;
  const cardNumber = document.getElementById('cardNumber').value;
  const expirationDate = document.getElementById('expirationDate').value;
  const cvv = document.getElementById('cvv').value;
  const cardName = document.getElementById('cardName').value;
  
  if (!paymentMethod || !cardNumber || !expirationDate || !cvv || !cardName) {
    alert('Please fill in all required payment information fields.');
    return false;
  }
  
  // Validate card number (basic check)
  if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) {
    alert('Please enter a valid 16-digit card number.');
    return false;
  }
  
  // Validate expiration date (basic check)
  if (!/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(expirationDate)) {
    alert('Please enter a valid expiration date (MM/YY).');
    return false;
  }
  
  // Validate CVV (basic check)
  if (!/^\d{3,4}$/.test(cvv)) {
    alert('Please enter a valid 3 or 4-digit CVV.');
    return false;
  }
  
  return true;
}

// Generate order ID
function generateOrderId() {
  return 'ORD' + Date.now() + Math.floor(Math.random() * 1000);
}

// Get shipping address
function getShippingAddress() {
  return {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    address: document.getElementById('address').value,
    address2: document.getElementById('address2').value,
    city: document.getElementById('city').value,
    state: document.getElementById('state').value,
    zipCode: document.getElementById('zipCode').value
  };
}

// Get payment method
function getPaymentMethod() {
  return {
    method: document.getElementById('paymentMethod').value,
    cardNumber: document.getElementById('cardNumber').value.replace(/\s/g, ''),
    expirationDate: document.getElementById('expirationDate').value,
    cvv: document.getElementById('cvv').value,
    cardName: document.getElementById('cardName').value
  };
}

// Save order to local storage
function saveOrder(order) {
  let orders = JSON.parse(localStorage.getItem('orders')) || [];
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));
}

// Handle search
function handleSearch() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  
  if (searchTerm !== '') {
    // Save search term to session storage
    sessionStorage.setItem('searchTerm', searchTerm);
  }
  
  // Redirect to home page
  window.location.href = 'amazon.html';
}

// Initialize the page when DOM is loaded
document.addEventListener('DOMContentLoaded', init);