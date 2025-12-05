// 产品列表功能模块

let currentProducts = [...products];
let displayedProducts = 0;
const productsPerPage = 12;

// 使用全局状态管理器的工具函数获取星级图片路径
function getRatingImage(stars) {
  return StateUtils.getStarImagePath(stars);
}

// 使用全局状态管理器的工具函数格式化价格
function formatPrice(cents) {
  return StateUtils.formatPrice(cents / 100);
}

// 创建产品HTML
function createProductHTML(product) {
  return `
    <div class="product-container" data-product-id="${product.id}">
      <div class="product-image-container" onclick="window.location.href='product-details.html?id=${product.id}'">
        <img class="product-image" src="${product.image}" alt="${product.name}">
      </div>
      <div class="product-name limit-text-to-2-lines" onclick="window.location.href='product-details.html?id=${product.id}'">
        ${product.name}
      </div>
      <div class="product-rating-container">
        <img class="product-rating-stars" src="${getRatingImage(product.rating.stars)}" alt="${product.rating.stars} stars">
        <div class="product-rating-count link-primary">
          ${product.rating.count}
        </div>
      </div>
      <div class="product-price">
        ${formatPrice(product.priceCents)}
      </div>
      <div class="product-quantity-container">
        <select class="quantity-select" data-product-id="${product.id}">
          <option selected value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
          <option value="6">6</option>
          <option value="7">7</option>
          <option value="8">8</option>
          <option value="9">9</option>
          <option value="10">10</option>
        </select>
      </div>
      <div class="product-spacer"></div>
      <div class="added-to-cart" data-product-id="${product.id}">
        <img src="images/icons/checkmark.png">
        Added
      </div>
      <button class="add-to-cart-button button-primary" data-product-id="${product.id}">
        Add to Cart
      </button>
    </div>
  `;
}

// 显示产品
function displayProducts(productsToDisplay, append = false) {
  const productsGrid = document.getElementById('products-grid');
  
  if (!append) {
    productsGrid.innerHTML = '';
    displayedProducts = 0;
  }
  
  const productsToShow = productsToDisplay.slice(displayedProducts, displayedProducts + productsPerPage);
  productsToShow.forEach(product => {
    productsGrid.innerHTML += createProductHTML(product);
  });
  
  displayedProducts += productsToShow.length;
  
  // 绑定添加到购物车事件
  bindAddToCartEvents();
  
  // 隐藏加载提示
  document.getElementById('loading').style.display = 'none';
}

// 应用搜索、筛选和排序
function applyFilters() {
  const searchQuery = document.getElementById('search-input').value;
  const category = document.getElementById('category-filter').value;
  const sortType = document.getElementById('sort-select').value;
  
  // 使用全局状态管理器进行产品筛选和排序
  let filtered = stateManager.filterProducts({
    searchTerm: searchQuery || '',
    category: category || '',
    priceRange: ''
  });
  filtered = stateManager.sortProducts(filtered, sortType || '');
  
  currentProducts = filtered;
  displayProducts(currentProducts, false);
}

// 绑定添加到购物车事件
function bindAddToCartEvents() {
  const buttons = document.querySelectorAll('.add-to-cart-button');
  buttons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.stopPropagation();
      const productId = button.dataset.productId;
      const quantitySelect = document.querySelector(`.quantity-select[data-product-id="${productId}"]`);
      const quantity = parseInt(quantitySelect.value);
      const product = products.find(p => p.id === productId);
      
      if (product) {
        addToCart(product, quantity);
        updateCartCount();
        
        // 显示添加成功提示
        const addedMessage = document.querySelector(`.added-to-cart[data-product-id="${productId}"]`);
        addedMessage.style.display = 'flex';
        setTimeout(() => {
          addedMessage.style.display = 'none';
        }, 3000);
      }
    });
  });
}

// 检查是否需要加载更多产品
function checkScroll() {
  const loading = document.getElementById('loading');
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight;
  const clientHeight = document.documentElement.clientHeight;
  
  if (scrollTop + clientHeight >= scrollHeight - 200 && displayedProducts < currentProducts.length) {
    loading.style.display = 'block';
    setTimeout(() => {
      displayProducts(currentProducts, true);
    }, 500);
  }
}

// 初始化页面
function init() {
  try {
    // 初始化购物车计数
    updateCartCount();
    
    // 显示初始产品
    displayProducts(products, false);
    
    // 设置事件监听器
    setupEventListeners();
  } catch (error) {
    StateUtils.showErrorMessage('Failed to initialize product list');
    console.error('Product list initialization error:', error);
  }
}

// 设置事件监听器
function setupEventListeners() {
  try {
    // 搜索按钮事件
    const searchButton = document.getElementById('search-button');
    if (searchButton) {
      searchButton.addEventListener('click', applyFilters);
    } else {
      console.error('Search button not found');
    }
    
    // 回车键搜索
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          applyFilters();
        }
      });
    } else {
      console.error('Search input not found');
    }
    
    // 筛选和排序事件
    const categoryFilter = document.getElementById('category-filter');
    if (categoryFilter) {
      categoryFilter.addEventListener('change', applyFilters);
    } else {
      console.error('Category filter not found');
    }
    
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', applyFilters);
    } else {
      console.error('Sort select not found');
    }
    
    // 滚动事件
    window.addEventListener('scroll', checkScroll);
  } catch (error) {
    console.error('Failed to setup event listeners:', error);
  }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', init);