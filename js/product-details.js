// 产品详情页面功能

// 模拟产品评论数据
const productReviews = {
  "e43638ce-6aa0-4b85-b27f-e1d07eb678c6": [
    {
      id: 1,
      author: "John Doe",
      date: "2024-01-15",
      rating: 5,
      title: "Great socks!",
      text: "These socks are very comfortable and durable. I've been using them for months and they still look new."
    },
    {
      id: 2,
      author: "Jane Smith",
      date: "2024-01-10",
      rating: 4,
      title: "Good quality",
      text: "Nice socks, comfortable fit. The only reason I didn't give 5 stars is because they are a bit expensive."
    },
    {
      id: 3,
      author: "Mike Johnson",
      date: "2024-01-05",
      rating: 5,
      title: "Perfect for sports",
      text: "These socks are perfect for my morning runs. They provide great support and don't slip down."
    }
  ],
  "15b6fc6f-327a-4ec4-896f-486349e85a3d": [
    {
      id: 1,
      author: "Sarah Williams",
      date: "2024-01-20",
      rating: 4,
      title: "Good basketball",
      text: "Great basketball for intermediate players. Good grip and bounce."
    },
    {
      id: 2,
      author: "David Brown",
      date: "2024-01-18",
      rating: 5,
      title: "Excellent quality",
      text: "This basketball exceeded my expectations. It's well-made and performs great on the court."
    }
  ],
  "83d4ca15-0f35-48f5-b7a3-1ea210004f2e": [
    {
      id: 1,
      author: "Emily Davis",
      date: "2024-01-25",
      rating: 5,
      title: "Comfortable t-shirts",
      text: "These t-shirts are very soft and comfortable. The material is high quality and they wash well."
    },
    {
      id: 2,
      author: "Chris Wilson",
      date: "2024-01-22",
      rating: 4,
      title: "Good value",
      text: "Nice t-shirts for the price. The colors are vibrant and they fit true to size."
    }
  ]
};

// 模拟产品规格数据
const productSpecifications = {
  "e43638ce-6aa0-4b85-b27f-e1d07eb678c6": [
    "Material: 95% Cotton, 5% Spandex",
    "Pack Size: 6 Pairs",
    "Colors: Black and Gray",
    "Machine Washable",
    "Moisture Wicking"
  ],
  "15b6fc6f-327a-4ec4-896f-486349e85a3d": [
    "Size: Intermediate (28.5 inches)",
    "Material: Composite Leather",
    "Inflation: 7.5-8.5 PSI",
    "Suitable for Indoor/Outdoor Use",
    "Official Size and Weight"
  ],
  "83d4ca15-0f35-48f5-b7a3-1ea210004f2e": [
    "Material: 100% Cotton",
    "Pack Size: 2 Pack",
    "Colors: Teal",
    "Machine Washable",
    "Tagless Design",
    "Available Sizes: S, M, L, XL, XXL"
  ]
};

// 模拟产品描述数据
const productDescriptions = {
  "e43638ce-6aa0-4b85-b27f-e1d07eb678c6": "Our Black and Gray Athletic Cotton Socks are perfect for any activity. Made with a blend of cotton and spandex, these socks provide comfort, support, and durability. The moisture-wicking technology keeps your feet dry, making them ideal for sports, workouts, or everyday wear.",
  "15b6fc6f-327a-4ec4-896f-486349e85a3d": "This intermediate size basketball is designed for players looking to take their game to the next level. Made with composite leather, it offers excellent grip and bounce, perfect for both indoor and outdoor play.",
  "83d4ca15-0f35-48f5-b7a3-1ea210004f2e": "Our Adults Plain Cotton T-Shirt 2 Pack offers comfort and style. Made with 100% cotton, these t-shirts are soft, breathable, and perfect for everyday wear. The tagless design adds extra comfort, and they're available in multiple sizes."
};

// 获取URL参数
function getUrlParameter(name) {
  name = name.replace(/[[]/, '\\[').replace(/[]]/, '\\]');
  var regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
  var results = regex.exec(location.search);
  return results === null ? '' : decodeURIComponent(results[1].replace(/+/g, ' '));
}

// 使用全局状态管理器的工具函数获取星级图片路径
function getRatingImage(stars) {
  return StateUtils.getStarImagePath(stars);
}

// 加载产品详情
function loadProductDetails() {
  const productId = getUrlParameter('id');
  if (!productId) {
    StateUtils.showErrorMessage('Product ID not found');
    setTimeout(() => window.location.href = 'amazon.html', 2000);
    return;
  }

  const product = stateManager.getProductById(productId);
  if (!product) {
    StateUtils.showErrorMessage('Product not found');
    setTimeout(() => window.location.href = 'amazon.html', 2000);
    return;
  }

  try {
    // 填充产品信息
    document.getElementById('main-product-image').src = product.image;
    document.getElementById('product-name').textContent = product.name;
    document.getElementById('product-rating-stars').src = getRatingImage(product.rating.stars);
    document.getElementById('product-rating-count').textContent = `${product.rating.count} ratings`;
    document.getElementById('product-price').textContent = StateUtils.formatPrice(product.priceCents / 100);
  document.getElementById('product-description').textContent = productDescriptions[productId] || 'No description available';

  // 填充规格参数
  const specsList = document.getElementById('specifications-list');
  const specs = productSpecifications[productId] || [];
  specs.forEach(spec => {
    const li = document.createElement('li');
    li.textContent = spec;
    specsList.appendChild(li);
  });

  // 填充评论
  const reviewsList = document.getElementById('reviews-list');
  const reviews = productReviews[productId] || [];
  reviews.forEach(review => {
    const reviewDiv = document.createElement('div');
    reviewDiv.className = 'review-item';
    reviewDiv.innerHTML = `
      <div class="review-header">
        <img class="review-rating" src="${getRatingImage(review.rating)}" alt="${review.rating} stars">
        <span class="review-author">${review.author}</span>
        <span class="review-date">${review.date}</span>
      </div>
      <div class="review-title">${review.title}</div>
      <div class="review-text">${review.text}</div>
    `;
    reviewsList.appendChild(reviewDiv);
  });

  // 设置平均评分
  document.getElementById('average-rating').textContent = product.rating.stars.toFixed(1);
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', () => {
  loadProductDetails();
  updateCartCount();

  // 添加错误处理和事件监听
  const addToCartButton = document.getElementById('add-to-cart-button');
  const buyNowButton = document.getElementById('buy-now-button');
  
  if (addToCartButton && buyNowButton) {
    addToCartButton.addEventListener('click', () => {
      try {
        const quantity = parseInt(document.getElementById('quantity-select').value);
        stateManager.addToCart(product, quantity);
        updateCartCount();
        StateUtils.showSuccessMessage('Product added to cart!');
      } catch (error) {
        StateUtils.showErrorMessage('Failed to add product to cart');
        console.error('Add to cart error:', error);
      }
    });

    buyNowButton.addEventListener('click', () => {
      try {
        const quantity = parseInt(document.getElementById('quantity-select').value);
        stateManager.addToCart(product, quantity);
        window.location.href = 'checkout.html';
      } catch (error) {
        StateUtils.showErrorMessage('Failed to proceed to checkout');
        console.error('Buy now error:', error);
      }
    });
  } else {
    console.error('Add to cart buttons not found');
  }
});