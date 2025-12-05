// Global variables
let cart = [];

// DOM elements
const cartItemsContainer = document.getElementById('cartItems');
const cartSummaryContainer = document.getElementById('cartSummary');
const subtotalAmountElement = document.getElementById('subtotalAmount');
const checkoutButton = document.getElementById('checkoutButton');
const cartQuantity = document.getElementById('cartQuantity');
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');

// Initialize the page
function init() {
  // Load cart from local storage
  loadCart();
  
  // Render cart items
  renderCartItems();
  
  // Update cart summary
  updateCartSummary();
  
  // Add event listeners
  checkoutButton.addEventListener('click', handleCheckout);
  searchButton.addEventListener('click', handleSearch);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  });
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

// Render cart items
function renderCartItems() {
  // Clear existing items
  cartItemsContainer.innerHTML = '';
  
  if (cart.length === 0) {
    // Show empty cart message
    showEmptyCart();
    return;
  }
  
  // Render each cart item
  cart.forEach(item => {
    const cartItemElement = createCartItemElement(item);
    cartItemsContainer.appendChild(cartItemElement);
  });
}

// Create a cart item element
function createCartItemElement(item) {
  const cartItem = document.createElement('div');
  cartItem.className = 'cart-item';
  cartItem.dataset.itemId = item.id;
  
  // Item image
  const itemImage = document.createElement('img');
  itemImage.className = 'cart-item-image';
  itemImage.src = item.image;
  itemImage.alt = item.name;
  
  // Item details
  const itemDetails = document.createElement('div');
  itemDetails.className = 'cart-item-details';
  
  // Item title
  const itemTitle = document.createElement('div');
  itemTitle.className = 'cart-item-title';
  itemTitle.textContent = item.name;
  
  // Item price
  const itemPrice = document.createElement('div');
  itemPrice.className = 'cart-item-price';
  itemPrice.textContent = `$${(item.priceCents / 100).toFixed(2)}`;
  
  // Item quantity
  const itemQuantity = document.createElement('div');
  itemQuantity.className = 'cart-item-quantity';
  
  const quantitySelect = document.createElement('select');
  quantitySelect.className = 'quantity-select';
  quantitySelect.dataset.itemId = item.id;
  
  // Add quantity options (1-10)
  for (let i = 1; i <= 10; i++) {
    const option = document.createElement('option');
    option.value = i;
    option.textContent = i;
    if (i === item.quantity) {
      option.selected = true;
    }
    quantitySelect.appendChild(option);
  }
  
  // Add event listener for quantity change
  quantitySelect.addEventListener('change', handleQuantityChange);
  
  itemQuantity.appendChild(quantitySelect);
  
  // Item actions
  const itemActions = document.createElement('div');
  itemActions.className = 'cart-item-actions';
  
  // Delete button
  const deleteButton = document.createElement('button');
  deleteButton.className = 'cart-item-action';
  deleteButton.textContent = 'Delete';
  deleteButton.dataset.itemId = item.id;
  deleteButton.addEventListener('click', handleDeleteItem);
  
  // Save for later button
  const saveButton = document.createElement('button');
  saveButton.className = 'cart-item-action';
  saveButton.textContent = 'Save for later';
  saveButton.dataset.itemId = item.id;
  saveButton.addEventListener('click', handleSaveForLater);
  
  itemActions.appendChild(deleteButton);
  itemActions.appendChild(saveButton);
  
  // Assemble item details
  itemDetails.appendChild(itemTitle);
  itemDetails.appendChild(itemPrice);
  itemDetails.appendChild(itemQuantity);
  itemDetails.appendChild(itemActions);
  
  // Assemble cart item
  cartItem.appendChild(itemImage);
  cartItem.appendChild(itemDetails);
  
  return cartItem;
}

// Show empty cart message
function showEmptyCart() {
  const emptyCart = document.createElement('div');
  emptyCart.className = 'empty-cart';
  
  const emptyCartIcon = document.createElement('img');
  emptyCartIcon.className = 'empty-cart-icon';
  emptyCartIcon.src = 'images/icons/cart-icon.png';
  emptyCartIcon.alt = 'Empty Cart';
  
  const emptyCartTitle = document.createElement('h2');
  emptyCartTitle.className = 'empty-cart-title';
  emptyCartTitle.textContent = 'Your Amazon Cart is empty';
  
  const emptyCartText = document.createElement('p');
  emptyCartText.className = 'empty-cart-text';
  emptyCartText.textContent = 'Browse our best sellers, deals, and new arrivals to find something you love.';
  
  const continueShoppingButton = document.createElement('button');
  continueShoppingButton.className = 'continue-shopping-button';
  continueShoppingButton.textContent = 'Continue Shopping';
  continueShoppingButton.addEventListener('click', () => {
    window.location.href = 'amazon.html';
  });
  
  // Assemble empty cart
  emptyCart.appendChild(emptyCartIcon);
  emptyCart.appendChild(emptyCartTitle);
  emptyCart.appendChild(emptyCartText);
  emptyCart.appendChild(continueShoppingButton);
  
  cartItemsContainer.appendChild(emptyCart);
  
  // Hide cart summary
  cartSummaryContainer.style.display = 'none';
}

// Update cart summary
function updateCartSummary() {
  if (cart.length === 0) {
    return;
  }
  
  // Calculate subtotal
  const subtotalCents = cart.reduce((sum, item) => sum + (item.priceCents * item.quantity), 0);
  const subtotal = subtotalCents / 100;
  
  // Update subtotal display
  subtotalAmountElement.textContent = `$${subtotal.toFixed(2)}`;
  
  // Update checkout button text with item count
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  checkoutButton.textContent = `Proceed to Checkout (${totalItems} item${totalItems > 1 ? 's' : ''})`;
  
  // Enable checkout button
  checkoutButton.disabled = false;
}

// Handle quantity change
function handleQuantityChange(e) {
  const itemId = e.target.dataset.itemId;
  const newQuantity = parseInt(e.target.value);
  
  // Update cart item quantity
  const itemIndex = cart.findIndex(item => item.id === itemId);
  if (itemIndex > -1) {
    cart[itemIndex].quantity = newQuantity;
    
    // Save cart to local storage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart summary
    updateCartSummary();
    
    // Update cart quantity in header
    updateCartQuantity();
  }
}

// Handle delete item
function handleDeleteItem(e) {
  const itemId = e.target.dataset.itemId;
  
  // Remove item from cart
  cart = cart.filter(item => item.id !== itemId);
  
  // Save cart to local storage
  localStorage.setItem('cart', JSON.stringify(cart));
  
  // Render cart items again
  renderCartItems();
  
  // Update cart summary
  updateCartSummary();
  
  // Update cart quantity in header
  updateCartQuantity();
}

// Handle save for later
function handleSaveForLater(e) {
  const itemId = e.target.dataset.itemId;
  
  // In a real application, you would implement save for later functionality
  // For now, we'll just show an alert
  alert('Save for later feature is not implemented yet');
}

// Handle checkout
function handleCheckout() {
  // Redirect to checkout page
  window.location.href = 'checkout.html';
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