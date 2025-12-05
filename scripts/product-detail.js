// Global variables
let currentProduct = null;

// DOM elements
const mainProductImage = document.getElementById('mainProductImage');
const productTitle = document.getElementById('productTitle');
const productRatingStars = document.getElementById('productRatingStars');
const productRatingCount = document.getElementById('productRatingCount');
const productPrice = document.getElementById('productPrice');
const productDescription = document.getElementById('productDescription');
const productSpecsList = document.getElementById('productSpecsList');
const quantitySelect = document.getElementById('quantitySelect');
const addToCartButton = document.getElementById('addToCartButton');
const addedToCart = document.getElementById('addedToCart');
const reviewsContainer = document.getElementById('reviewsContainer');
const cartQuantity = document.getElementById('cartQuantity');
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');

// Initialize the page
function init() {
  // Load cart from local storage
  loadCart();
  
  // Get the selected product ID from session storage
  const productId = sessionStorage.getItem('selectedProductId');
  
  if (productId) {
    // Find the product in the products array
    currentProduct = products.find(product => product.id === productId);
    
    if (currentProduct) {
      // Load product data
      loadProductData();
      
      // Load product reviews
      loadProductReviews();
    } else {
      // Product not found, redirect to home page
      window.location.href = 'amazon.html';
    }
  } else {
    // No product ID found, redirect to home page
    window.location.href = 'amazon.html';
  }
  
  // Add event listeners
  addToCartButton.addEventListener('click', handleAddToCart);
  searchButton.addEventListener('click', handleSearch);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  });
}

// Load product data
function loadProductData() {
  // Set product title
  productTitle.textContent = currentProduct.name;
  
  // Set product rating
  productRatingStars.src = `images/ratings/rating-${Math.round(currentProduct.rating.stars * 2)}.png`;
  productRatingStars.alt = `${currentProduct.rating.stars} stars`;
  productRatingCount.textContent = `${currentProduct.rating.count} reviews`;
  
  // Set product price
  productPrice.textContent = `$${(currentProduct.priceCents / 100).toFixed(2)}`;
  
  // Set product description (we'll use the name as a placeholder for now)
  // In a real application, you would have a separate description field
  productDescription.textContent = `This is a high-quality ${currentProduct.name.toLowerCase()}. It has received excellent reviews from our customers.`;
  
  // Set product specifications (placeholder data)
  const specs = [
    `Brand: Amazon Basics`,
    `Model: ${currentProduct.id.substring(0, 8)}`,
    `Weight: 1.5 lbs`,
    `Dimensions: 10 x 8 x 4 inches`,
    `Warranty: 1 year`
  ];
  
  specs.forEach(spec => {
    const li = document.createElement('li');
    li.textContent = spec;
    productSpecsList.appendChild(li);
  });
  
  // Load product images
  loadProductImages();
}

// Load product images
function loadProductImages() {
  // For now, we'll just use the main image
  // In a real application, you would have multiple images for each product
  mainProductImage.src = currentProduct.image;
  mainProductImage.alt = currentProduct.name;
  
  // Add thumbnail image
  const thumbnailContainer = document.querySelector('.thumbnail-images');
  const thumbnail = document.createElement('img');
  thumbnail.className = 'thumbnail-image active';
  thumbnail.src = currentProduct.image;
  thumbnail.alt = currentProduct.name;
  thumbnail.addEventListener('click', () => {
    // Update main image
    mainProductImage.src = currentProduct.image;
    
    // Update active thumbnail
    document.querySelectorAll('.thumbnail-image').forEach(img => {
      img.classList.remove('active');
    });
    thumbnail.classList.add('active');
  });
  thumbnailContainer.appendChild(thumbnail);
}

// Load product reviews
function loadProductReviews() {
  // For now, we'll use placeholder reviews
  // In a real application, you would have a separate reviews array
  const reviews = [
    {
      author: 'John Doe',
      rating: 5,
      date: '2023-10-15',
      text: 'This product is amazing! It exceeded all my expectations. The quality is top-notch and it\'s exactly what I needed.'
    },
    {
      author: 'Jane Smith',
      rating: 4,
      date: '2023-10-10',
      text: 'Good product overall. It works well and is good value for money. The only minor issue is that it\'s a bit heavier than I expected.'
    },
    {
      author: 'Bob Johnson',
      rating: 5,
      date: '2023-09-28',
      text: 'I love this product! It\'s well-made and durable. I\'ve been using it for a few weeks now and it\'s still in perfect condition.'
    },
    {
      author: 'Sarah Williams',
      rating: 3,
      date: '2023-09-20',
      text: 'The product is okay, but it\'s not as good as I thought it would be. The quality is decent, but there are a few design flaws that make it less convenient to use.'
    },
    {
      author: 'Mike Brown',
      rating: 5,
      date: '2023-09-15',
      text: 'Excellent product! I highly recommend it. It\'s well-designed, easy to use, and performs great. I\'m very satisfied with my purchase.'
    }
  ];
  
  // Render reviews
  reviews.forEach(review => {
    const reviewElement = createReviewElement(review);
    reviewsContainer.appendChild(reviewElement);
  });
}

// Create a review element
function createReviewElement(review) {
  const reviewItem = document.createElement('div');
  reviewItem.className = 'review-item';
  
  // Review header
  const reviewHeader = document.createElement('div');
  reviewHeader.className = 'review-header';
  
  const author = document.createElement('div');
  author.className = 'review-author';
  author.textContent = review.author;
  
  const rating = document.createElement('div');
  rating.className = 'review-rating';
  
  const ratingStars = document.createElement('img');
  ratingStars.src = `images/ratings/rating-${Math.round(review.rating * 2)}.png`;
  ratingStars.alt = `${review.rating} stars`;
  
  rating.appendChild(ratingStars);
  reviewHeader.appendChild(author);
  reviewHeader.appendChild(rating);
  
  // Review date
  const reviewDate = document.createElement('div');
  reviewDate.className = 'review-date';
  reviewDate.textContent = new Date(review.date).toLocaleDateString();
  
  // Review text
  const reviewText = document.createElement('div');
  reviewText.className = 'review-text';
  reviewText.textContent = review.text;
  
  // Assemble the review item
  reviewItem.appendChild(reviewHeader);
  reviewItem.appendChild(reviewDate);
  reviewItem.appendChild(reviewText);
  
  return reviewItem;
}

// Handle add to cart
function handleAddToCart() {
  const quantity = parseInt(quantitySelect.value);
  
  addToCart(currentProduct, quantity);
  showAddedToCartMessage();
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
function showAddedToCartMessage() {
  addedToCart.classList.add('show');
  
  // Hide message after 2 seconds
  setTimeout(() => {
    addedToCart.classList.remove('show');
  }, 2000);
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