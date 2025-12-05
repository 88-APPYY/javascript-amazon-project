// 全局状态管理模块

// 状态管理器类
class StateManager {
  constructor() {
    this.state = {
      cart: [],
      user: null,
      products: []
    };
    
    this.listeners = {};
    this.loadState();
  }
  
  // 加载本地存储的状态
  loadState() {
    const savedCart = localStorage.getItem('cart');
    const savedUser = localStorage.getItem('currentUser');
    const savedProducts = localStorage.getItem('products');
    
    if (savedCart) {
      this.state.cart = JSON.parse(savedCart);
    }
    
    if (savedUser) {
      this.state.user = JSON.parse(savedUser);
    }
    
    if (savedProducts) {
      this.state.products = JSON.parse(savedProducts);
    }
  }
  
  // 保存状态到本地存储
  saveState() {
    localStorage.setItem('cart', JSON.stringify(this.state.cart));
    if (this.state.user) {
      localStorage.setItem('currentUser', JSON.stringify(this.state.user));
    }
    localStorage.setItem('products', JSON.stringify(this.state.products));
  }
  
  // 获取状态
  getState() {
    return { ...this.state };
  }
  
  // 设置状态
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.saveState();
    this.notifyListeners();
  }
  
  // 更新状态（部分更新）
  updateState(partialState) {
    this.state = { ...this.state, ...partialState };
    this.saveState();
    this.notifyListeners();
  }
  
  // 订阅状态变化
  subscribe(listenerId, callback) {
    this.listeners[listenerId] = callback;
  }
  
  // 取消订阅
  unsubscribe(listenerId) {
    delete this.listeners[listenerId];
  }
  
  // 通知所有订阅者状态变化
  notifyListeners() {
    const currentState = this.getState();
    Object.values(this.listeners).forEach(callback => {
      callback(currentState);
    });
  }
  
  // 购物车相关方法
  getCart() {
    return [...this.state.cart];
  }
  
  addToCart(product, quantity = 1) {
    const existingItem = this.state.cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.state.cart.push({ ...product, quantity });
    }
    
    this.saveState();
    this.notifyListeners();
  }
  
  updateCartItemQuantity(productId, quantity) {
    const item = this.state.cart.find(item => item.id === productId);
    
    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(productId);
      } else {
        item.quantity = quantity;
        this.saveState();
        this.notifyListeners();
      }
    }
  }
  
  removeFromCart(productId) {
    this.state.cart = this.state.cart.filter(item => item.id !== productId);
    this.saveState();
    this.notifyListeners();
  }
  
  clearCart() {
    this.state.cart = [];
    this.saveState();
    this.notifyListeners();
  }
  
  getCartTotal() {
    return this.state.cart.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }
  
  getCartItemCount() {
    return this.state.cart.reduce((count, item) => {
      return count + item.quantity;
    }, 0);
  }
  
  // 用户相关方法
  getUser() {
    return this.state.user ? { ...this.state.user } : null;
  }
  
  setUser(user) {
    this.state.user = user;
    this.saveState();
    this.notifyListeners();
  }
  
  clearUser() {
    this.state.user = null;
    localStorage.removeItem('currentUser');
    this.notifyListeners();
  }
  
  isLoggedIn() {
    return this.state.user !== null;
  }
  
  // 产品相关方法
  getProducts() {
    return [...this.state.products];
  }
  
  setProducts(products) {
    this.state.products = products;
    this.saveState();
    this.notifyListeners();
  }
  
  getProductById(id) {
    return this.state.products.find(product => product.id === id);
  }
  
  // 搜索和筛选产品
  searchProducts(query, category = 'all', sortBy = 'featured') {
    let filtered = [...this.state.products];
    
    // 按关键词搜索
    if (query) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(lowerQuery) ||
        product.description.toLowerCase().includes(lowerQuery)
      );
    }
    
    // 按分类筛选
    if (category && category !== 'all') {
      filtered = filtered.filter(product => product.category === category);
    }
    
    // 排序
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'featured':
      default:
        // 保持原始顺序
        break;
    }
    
    return filtered;
  }
}

// 创建全局状态管理器实例
const stateManager = new StateManager();

// 导出状态管理器
if (typeof module !== 'undefined' && module.exports) {
  module.exports = stateManager;
}

// 全局变量，方便在HTML中直接使用
window.stateManager = stateManager;

// 工具函数
const StateUtils = {
  // 格式化价格
  formatPrice(price) {
    return `$${price.toFixed(2)}`;
  },
  
  // 格式化星级评分
  formatRating(rating) {
    return rating.toFixed(1);
  },
  
  // 获取星级图片路径
  getStarImagePath(rating) {
    const ratingInt = Math.round(rating);
    return `images/ratings/rating-${ratingInt}.png`;
  },
  
  // 生成产品HTML
  generateProductHTML(product) {
    return `
      <div class="product-container">
        <div class="product-image-container">
          <img class="product-image" src="${product.image}" alt="${product.name}">
        </div>
        <div class="product-name limit-text-to-2-lines">${product.name}</div>
        <div class="product-rating-container">
          <img class="product-rating-stars" src="${this.getStarImagePath(product.rating)}" alt="${product.rating} stars">
          <div class="product-rating-count link-primary">${product.reviews} reviews</div>
        </div>
        <div class="product-price">${this.formatPrice(product.price)}</div>
        <div class="product-quantity-container">
          <select class="product-quantity">
            <option selected value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
          </select>
        </div>
        <button class="add-to-cart-button button-primary" data-product-id="${product.id}">
          Add to Cart
        </button>
      </div>
    `;
  },
  
  // 生成购物车项目HTML
  generateCartItemHTML(item) {
    const subtotal = item.price * item.quantity;
    return `
      <div class="cart-item-container" data-product-id="${item.id}">
        <div class="delivery-date">Delivery date: ${this.getDeliveryDate()}</div>
        <div class="cart-item-details-grid">
          <img class="product-image" src="${item.image}" alt="${item.name}">
          <div class="cart-item-details">
            <div class="product-name">${item.name}</div>
            <div class="product-price">${this.formatPrice(item.price)}</div>
            <div class="product-quantity">
              <span>Quantity: </span>
              <select class="quantity-selector" data-product-id="${item.id}">
                ${this.generateQuantityOptions(item.quantity)}
              </select>
              <span class="update-link link-primary" data-product-id="${item.id}">Update</span>
              <span class="delete-link link-primary" data-product-id="${item.id}">Delete</span>
            </div>
          </div>
          <div class="product-subtotal">
            <div class="subtotal-label">Subtotal</div>
            <div class="subtotal-value">${this.formatPrice(subtotal)}</div>
          </div>
        </div>
      </div>
    `;
  },
  
  // 生成数量选项
  generateQuantityOptions(selectedQuantity) {
    let options = '';
    for (let i = 1; i <= 20; i++) {
      options += `<option value="${i}" ${i === selectedQuantity ? 'selected' : ''}>${i}</option>`;
    }
    return options;
  },
  
  // 获取配送日期（3天后）
  getDeliveryDate() {
    const today = new Date();
    const deliveryDate = new Date(today);
    deliveryDate.setDate(today.getDate() + 3);
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return deliveryDate.toLocaleDateString('en-US', options);
  },
  
  // 显示成功消息
  showSuccessMessage(message) {
    const messageEl = document.createElement('div');
    messageEl.className = 'success-message';
    messageEl.textContent = message;
    messageEl.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background-color: #28a745;
      color: white;
      padding: 16px 24px;
      border-radius: 4px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(messageEl);
    
    // 3秒后自动移除
    setTimeout(() => {
      messageEl.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => {
        messageEl.remove();
      }, 300);
    }, 3000);
  },
  
  // 显示错误消息
  showErrorMessage(message) {
    const messageEl = document.createElement('div');
    messageEl.className = 'error-message';
    messageEl.textContent = message;
    messageEl.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background-color: #dc3545;
      color: white;
      padding: 16px 24px;
      border-radius: 4px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(messageEl);
    
    // 3秒后自动移除
    setTimeout(() => {
      messageEl.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => {
        messageEl.remove();
      }, 300);
    }, 3000);
  },
  
  // 显示加载状态
  showLoading(element) {
    element.innerHTML = `
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Loading...</p>
      </div>
    `;
  },
  
  // 初始化动画样式
  initAnimations() {
    if (!document.querySelector('#state-animations')) {
      const style = document.createElement('style');
      style.id = 'state-animations';
      style.textContent = `
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(100%);
            opacity: 0;
          }
        }
        
        .loading-spinner {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px;
        }
        
        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #e77600;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }
  }
};

// 导出工具函数
window.StateUtils = StateUtils;

// 初始化
StateUtils.initAnimations();
