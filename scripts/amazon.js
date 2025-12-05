// Global variables
let filteredProducts = [...products];
let currentPage = 1;
const productsPerPage = 12;

// DOM elements
const productsGrid = document.getElementById('productsGrid');
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const categoryFilter = document.getElementById('categoryFilter');
const sortFilter = document.getElementById('sortFilter');
const loadingIndicator = document.getElementById('loadingIndicator');
const cartQuantity = document.getElementById('cartQuantity');

// Initialize the page
function init() {
  // Load cart from local storage
  loadCart();
  
  // Render initial products
  renderProducts();
  
  // Add event listeners
  searchButton.addEventListener('click', handleSearch);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  });
  
  categoryFilter.addEventListener('change', handleFilter);
  sortFilter.addEventListener('change', handleSort);
  
  // Add scroll event listener for infinite scrolling
  window.addEventListener('scroll', handleScroll);
}

// Render products to the grid
function renderProducts() {
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const productsToRender = filteredProducts.slice(startIndex, endIndex);
  
  productsToRender.forEach(product => {
    const productElement = createProductElement(product);
    productsGrid.appendChild(productElement);
  });
  
  // Hide loading indicator
  loadingIndicator.style.display = 'none';
}

// Create a product element
function createProductElement(product) {
  const container = document.createElement('div');
  container.className = 'product-container';
  
  // Product image
  const imageContainer = document.createElement('div');
  imageContainer.className = 'product-image-container';
  const image = document.createElement('img');
  image.className = 'product-image';
  image.src = product.image;
  image.alt = product.name;
  imageContainer.appendChild(image);
  
  // Product name
  const name = document.createElement('div');
  name.className = 'product-name limit-text-to-2-lines';
  name.textContent = product.name;
  
  // Product rating
  const ratingContainer = document.createElement('div');
  ratingContainer.className = 'product-rating-container';
  const ratingStars = document.createElement('img');
  ratingStars.className = 'product-rating-stars';
  ratingStars.src = `images/ratings/rating-${Math.round(product.rating.stars * 2)}.png`;
  ratingStars.alt = `${product.rating.stars} stars`;
  const ratingCount = document.createElement('div');
  ratingCount.className = 'product-rating-count link-primary';
  ratingCount.textContent = product.rating.count;
  ratingContainer.appendChild(ratingStars);
  ratingContainer.appendChild(ratingCount);
  
  // Product price
  const price = document.createElement('div');
  price.className = 'product-price';
  price.textContent = `$${(product.priceCents / 100).toFixed(2)}`;
  
  // Product quantity
  const quantityContainer = document.createElement('div');
  quantityContainer.className = 'product-quantity-container';
  const quantitySelect = document.createElement('select');
  for (let i = 1; i <= 10; i++) {
    const option = document.createElement('option');
    option.value = i;
    option.textContent = i;
    if (i === 1) {
      option.selected = true;
    }
    quantitySelect.appendChild(option);
  }
  quantityContainer.appendChild(quantitySelect);
  
  // Product spacer
  const spacer = document.createElement('div');
  spacer.className = 'product-spacer';
  
  // Added to cart message
  const addedToCart = document.createElement('div');
  addedToCart.className = 'added-to-cart';
  const checkmark = document.createElement('img');
  checkmark.src = 'images/icons/checkmark.png';
  checkmark.alt = 'Checkmark';
  addedToCart.appendChild(checkmark);
  addedToCart.appendChild(document.createTextNode('Added'));
  
  // Add to cart button
  const addToCartButton = document.createElement('button');
  addToCartButton.className = 'add-to-cart-button button-primary';
  addToCartButton.textContent = 'Add to Cart';
  addToCartButton.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent product click event
    addToCart(product, parseInt(quantitySelect.value));
    showAddedToCartMessage(addedToCart);
  });
  
  // Assemble the product container
  container.appendChild(imageContainer);
  container.appendChild(name);
  container.appendChild(ratingContainer);
  container.appendChild(price);
  container.appendChild(quantityContainer);
  container.appendChild(spacer);
  container.appendChild(addedToCart);
  container.appendChild(addToCartButton);
  
  // Add click event to product container to navigate to detail page
  container.addEventListener('click', () => {
    navigateToProductDetail(product.id);
  });
  
  return container;
}

// Handle search
function handleSearch() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  
  if (searchTerm === '') {
    filteredProducts = [...products];
  } else {
    filteredProducts = products.filter(product => 
      product.name.toLowerCase().includes(searchTerm) || 
      product.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm))
    );
  }
  
  // Reset to first page and re-render
  currentPage = 1;
  productsGrid.innerHTML = '';
  renderProducts();
}

// Handle filter by category
function handleFilter() {
  const selectedCategory = categoryFilter.value;
  
  if (selectedCategory === 'all') {
    filteredProducts = [...products];
  } else {
    filteredProducts = products.filter(product => 
      product.keywords.some(keyword => keyword.toLowerCase() === selectedCategory.toLowerCase())
    );
  }
  
  // Reset search input
  searchInput.value = '';
  
  // Reset to first page and re-render
  currentPage = 1;
  productsGrid.innerHTML = '';
  renderProducts();
}

// Handle sort
function handleSort() {
  const sortOption = sortFilter.value;
  
  switch (sortOption) {
    case 'price-low':
      filteredProducts.sort((a, b) => a.priceCents - b.priceCents);
      break;
    case 'price-high':
      filteredProducts.sort((a, b) => b.priceCents - a.priceCents);
      break;
    case 'rating':
      filteredProducts.sort((a, b) => b.rating.stars - a.rating.stars);
      break;
    default:
      // Reset to default order
      filteredProducts = [...products];
  }
  
  // Reset to first page and re-render
  currentPage = 1;
  productsGrid.innerHTML = '';
  renderProducts();
}

// Handle scroll for infinite scrolling
function handleScroll() {
  if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 500) {
    // Load more products
    if (currentPage * productsPerPage < filteredProducts.length) {
      currentPage++;
      loadingIndicator.style.display = 'block';
      // Simulate loading delay
      setTimeout(() => {
        renderProducts();
      }, 1000);
    }
  }
}

// Add product to cart
function addToCart(product, quantity) {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  
  // Check if product already exists in cart
  const existingItemIndex = cart.findIndex(item => item.id === product.id);
  
  if (existingItemIndex > -1) {
    // Update quantity
    cart[existingItemIndex].quantity += quantity;
  } else {
    // Add new item
    cart.push({
      id: product.id,
      name: product.name,
      priceCents: product.priceCents,
      image: product.image,
      quantity: quantity
    });
  }
  
  // Save cart to local storage
  localStorage.setItem('cart', JSON.stringify(cart));
  
  // Update cart quantity in header
  updateCartQuantity();
}

// Load cart from local storage
function loadCart() {
  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  updateCartQuantity(cart);
}

// Update cart quantity in header
function updateCartQuantity(cart) {
  if (!cart) {
    cart = JSON.parse(localStorage.getItem('cart')) || [];
  }
  
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartQuantity.textContent = totalQuantity;
}

// Show added to cart message
function showAddedToCartMessage(element) {
  element.classList.add('show');
  
  // Hide message after 2 seconds
  setTimeout(() => {
    element.classList.remove('show');
  }, 2000);
}

// Navigate to product detail page
function navigateToProductDetail(productId) {
  // Save the selected product ID to session storage
  sessionStorage.setItem('selectedProductId', productId);
  
  // Navigate to product detail page
  window.location.href = 'product-detail.html';
}

// Initialize the page when DOM is loaded
document.addEventListener('DOMContentLoaded', init);