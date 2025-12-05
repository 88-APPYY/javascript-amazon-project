// 结账页面功能实现 - 使用全局状态管理器

// 初始化结账页面
function initCheckout() {
  try {
    loadCartItems();
    updateOrderSummary();
    setupPlaceOrderButton();
  } catch (error) {
    StateUtils.showErrorMessage('Failed to initialize checkout');
    console.error('Checkout initialization error:', error);
  }
}

// 加载购物车商品
function loadCartItems() {
  try {
    const cart = stateManager.getCart();
    const cartItemsContainer = document.getElementById('cart-items-container');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const cartItemCount = document.getElementById('cart-item-count');
    
    if (!cartItemsContainer || !emptyCartMessage || !cartItemCount) {
      console.error('Cart items container elements not found');
      return;
    }
    
    // 清空容器
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
      // 显示空购物车消息
      emptyCartMessage.style.display = 'block';
      cartItemCount.textContent = '0';
      return;
    }
    
    // 隐藏空购物车消息
    emptyCartMessage.style.display = 'none';
    cartItemCount.textContent = cart.length;
    
    // 加载购物车商品
    cart.forEach((item, index) => {
      const product = stateManager.getProductById(item.id);
      if (product) {
        const cartItemHTML = createCartItemHTML(product, item.quantity, index);
        cartItemsContainer.innerHTML += cartItemHTML;
      }
    });
    
    // 绑定事件
    bindCartItemEvents();
  } catch (error) {
    StateUtils.showErrorMessage('Failed to load cart items');
    console.error('Load cart items error:', error);
  }
}

// 获取产品信息（使用全局状态管理器）
function getProductById(productId) {
  try {
    return stateManager.getProductById(productId);
  } catch (error) {
    console.error('Failed to get product by ID:', error);
    return null;
  }
}

// 创建购物车商品HTML
function createCartItemHTML(product, quantity, index) {
  const subtotal = (product.price * quantity).toFixed(2);
  
  return `
    <div class="cart-item-container">
      <div class="delivery-date">
        Delivery date: ${getDeliveryDate()}
      </div>
      <div class="cart-item-details-grid">
        <img class="product-image" src="${product.image}" alt="${product.name}">
        <div class="cart-item-details">
          <div class="product-name">${product.name}</div>
          <div class="product-price">${StateUtils.formatPrice(product.price)}</div>
          <div class="product-quantity">
            <span>Quantity: <span class="quantity-label">${quantity}</span></span>
            <button class="update-quantity-button link-primary" data-index="${index}">Update</button>
            <button class="delete-quantity-button link-primary" data-index="${index}">Delete</button>
          </div>
        </div>
        <div class="product-subtotal">
          <div class="subtotal-label">Subtotal:</div>
          <div class="subtotal-value">${StateUtils.formatPrice(parseFloat(subtotal))}</div>
        </div>
        <div class="delivery-options">
          <div class="delivery-options-title">Choose a delivery option:</div>
          <div class="delivery-option">
            <input type="radio" checked class="delivery-option-input" name="delivery-option-${index}" data-shipping="0">
            <div>
              <div class="delivery-option-date">${getDeliveryDate(3)}</div>
              <div class="delivery-option-price">FREE Shipping</div>
            </div>
          </div>
          <div class="delivery-option">
            <input type="radio" class="delivery-option-input" name="delivery-option-${index}" data-shipping="4.99">
            <div>
              <div class="delivery-option-date">${getDeliveryDate(2)}</div>
              <div class="delivery-option-price">$4.99 - Shipping</div>
            </div>
          </div>
          <div class="delivery-option">
            <input type="radio" class="delivery-option-input" name="delivery-option-${index}" data-shipping="9.99">
            <div>
              <div class="delivery-option-date">${getDeliveryDate(1)}</div>
              <div class="delivery-option-price">$9.99 - Shipping</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 获取配送日期
function getDeliveryDate(daysFromNow = 3) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

// 绑定购物车商品事件
function bindCartItemEvents() {
  // 更新数量按钮
  document.querySelectorAll('.update-quantity-button').forEach(button => {
    button.addEventListener('click', (e) => {
      const index = parseInt(e.target.dataset.index);
      updateQuantity(index);
    });
  });
  
  // 删除商品按钮
  document.querySelectorAll('.delete-quantity-button').forEach(button => {
    button.addEventListener('click', (e) => {
      const index = parseInt(e.target.dataset.index);
      deleteItem(index);
    });
  });
  
  // 配送选项变更
  document.querySelectorAll('.delivery-option-input').forEach(input => {
    input.addEventListener('change', updateOrderSummary);
  });
}

// 更新商品数量
function updateQuantity(index) {
  try {
    const cart = stateManager.getCart();
    const item = cart[index];
    const product = getProductById(item.id);
    
    if (!product) {
      StateUtils.showErrorMessage('Product not found');
      return;
    }
    
    const newQuantity = prompt(`Enter new quantity for ${product.name}:`, item.quantity);
    
    if (newQuantity === null) return; // 用户取消
    
    const quantity = parseInt(newQuantity);
    
    if (isNaN(quantity) || quantity <= 0) {
      StateUtils.showErrorMessage('Please enter a valid quantity greater than 0.');
      return;
    }
    
    // 更新购物车
    stateManager.updateCartItemQuantity(item.id, quantity - item.quantity);
    loadCartItems();
    updateOrderSummary();
    updateCartCount();
    
    StateUtils.showSuccessMessage('Quantity updated successfully!');
  } catch (error) {
    StateUtils.showErrorMessage('Failed to update quantity');
    console.error('Update quantity error:', error);
  }
}

// 删除商品
function deleteItem(index) {
  try {
    const cart = stateManager.getCart();
    const item = cart[index];
    const product = getProductById(item.id);
    
    if (!product) {
      StateUtils.showErrorMessage('Product not found');
      return;
    }
    
    if (confirm(`Are you sure you want to remove ${product.name} from your cart?`)) {
      stateManager.removeFromCart(item.id);
      loadCartItems();
      updateOrderSummary();
      updateCartCount();
      
      StateUtils.showSuccessMessage('Item removed from cart!');
    }
  } catch (error) {
    StateUtils.showErrorMessage('Failed to delete item');
    console.error('Delete item error:', error);
  }
}

// 更新订单摘要
function updateOrderSummary() {
  try {
    const cart = stateManager.getCart();
    
    const summaryElements = [
      'summary-item-count', 'summary-items-total', 'summary-shipping', 
      'summary-subtotal', 'summary-tax', 'summary-total', 'place-order-button'
    ];
    
    summaryElements.forEach(id => {
      const element = document.getElementById(id);
      if (!element) {
        console.error(`Summary element ${id} not found`);
      }
    });
    
    if (cart.length === 0) {
      // 清空摘要
      document.getElementById('summary-item-count').textContent = '0';
      document.getElementById('summary-items-total').textContent = StateUtils.formatPrice(0);
      document.getElementById('summary-shipping').textContent = StateUtils.formatPrice(0);
      document.getElementById('summary-subtotal').textContent = StateUtils.formatPrice(0);
      document.getElementById('summary-tax').textContent = StateUtils.formatPrice(0);
      document.getElementById('summary-total').textContent = StateUtils.formatPrice(0);
      document.getElementById('place-order-button').disabled = true;
      return;
    }
    
    // 计算商品总价
    let itemsTotal = 0;
    cart.forEach(item => {
      const product = getProductById(item.id);
      if (product) {
        itemsTotal += product.price * item.quantity;
      }
    });
    
    // 计算运费
    let shippingTotal = 0;
    document.querySelectorAll('.delivery-option-input:checked').forEach(input => {
      shippingTotal += parseFloat(input.dataset.shipping) || 0;
    });
    
    // 计算税费 (10%)
    const taxRate = 0.10;
    const subtotal = itemsTotal + shippingTotal;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    
    // 更新UI
    document.getElementById('summary-item-count').textContent = cart.length;
    document.getElementById('summary-items-total').textContent = StateUtils.formatPrice(itemsTotal);
    document.getElementById('summary-shipping').textContent = StateUtils.formatPrice(shippingTotal);
    document.getElementById('summary-subtotal').textContent = StateUtils.formatPrice(subtotal);
    document.getElementById('summary-tax').textContent = StateUtils.formatPrice(tax);
    document.getElementById('summary-total').textContent = StateUtils.formatPrice(total);
    
    // 启用下单按钮
    document.getElementById('place-order-button').disabled = false;
  } catch (error) {
    console.error('Failed to update order summary:', error);
  }
}

// 设置下单按钮
function setupPlaceOrderButton() {
  try {
    const placeOrderButton = document.getElementById('place-order-button');
    
    if (!placeOrderButton) {
      console.error('Place order button not found');
      return;
    }
    
    placeOrderButton.addEventListener('click', () => {
      try {
        const cart = stateManager.getCart();
        
        if (cart.length === 0) {
          StateUtils.showErrorMessage('Your cart is empty!');
          return;
        }
        
        // 验证表单
        if (!validateForm()) {
          return;
        }
        
        // 收集订单信息
        const orderInfo = collectOrderInfo();
        
        if (!orderInfo) {
          StateUtils.showErrorMessage('Failed to collect order information');
          return;
        }
        
        // 确认订单
        const total = document.getElementById('summary-total').textContent;
        const confirmMessage = `Please confirm your order:\n\n` +
                             `Total: ${total}\n` +
                             `Shipping to: ${orderInfo.fullName}\n` +
                             `${orderInfo.address}\n` +
                             `${orderInfo.city}, ${orderInfo.state} ${orderInfo.zip}\n\n` +
                             `Payment: **** **** **** ${orderInfo.cardNumber.slice(-4)}\n\n` +
                             'Proceed with order placement?';
        
        if (confirm(confirmMessage)) {
          // 模拟下单过程
          placeOrderButton.textContent = 'Processing...';
          placeOrderButton.disabled = true;
          
          setTimeout(() => {
            try {
              // 清空购物车
              stateManager.clearCart();
              loadCartItems();
              updateOrderSummary();
              updateCartCount();
              
              // 重置表单
              resetForm();
              
              // 显示成功消息
              StateUtils.showSuccessMessage('Order placed successfully! Thank you for your purchase!\n\n' +
                                            'Your order confirmation has been sent to your email.');
              
              // 重置按钮
              placeOrderButton.textContent = 'Place your order';
              
              // 跳转到首页
              setTimeout(() => {
                window.location.href = 'amazon.html';
              }, 1000);
            } catch (error) {
              StateUtils.showErrorMessage('Failed to process order');
              console.error('Order processing error:', error);
              placeOrderButton.textContent = 'Place your order';
              placeOrderButton.disabled = false;
            }
          }, 2000);
        }
      } catch (error) {
        StateUtils.showErrorMessage('Failed to process order');
        console.error('Order processing error:', error);
      }
    });
  } catch (error) {
    console.error('Failed to setup place order button:', error);
  }
}

// 验证表单
function validateForm() {
  try {
    // 验证配送地址
    const fullName = document.getElementById('full-name')?.value.trim() || '';
    const address = document.getElementById('address')?.value.trim() || '';
    const city = document.getElementById('city')?.value.trim() || '';
    const state = document.getElementById('state')?.value.trim() || '';
    const zip = document.getElementById('zip')?.value.trim() || '';
    const phone = document.getElementById('phone')?.value.trim() || '';
    
    // 验证支付信息
    const cardNumber = document.getElementById('card-number')?.value.trim() || '';
    const expiry = document.getElementById('expiry')?.value.trim() || '';
    const cvv = document.getElementById('cvv')?.value.trim() || '';
    const cardName = document.getElementById('card-name')?.value.trim() || '';
    
    // 检查必填字段
    if (!fullName || !address || !city || !state || !zip || !phone) {
      StateUtils.showErrorMessage('Please fill in all required shipping address fields.');
      return false;
    }
    
    if (!cardNumber || !expiry || !cvv || !cardName) {
      StateUtils.showErrorMessage('Please fill in all required payment information fields.');
      return false;
    }
    
    // 验证邮政编码格式
    const zipRegex = /^\d{5}(-\d{4})?$/;
    if (!zipRegex.test(zip)) {
      StateUtils.showErrorMessage('Please enter a valid ZIP code (e.g., 12345 or 12345-6789).');
      return false;
    }
    
    // 验证电话号码格式
    const phoneRegex = /^\d{10}$|^(\+\d{1,3}[- ]?)?\d{10}$/;
    if (!phoneRegex.test(phone.replace(/\D/g, ''))) {
      StateUtils.showErrorMessage('Please enter a valid phone number.');
      return false;
    }
    
    // 验证卡号格式 (16位数字)
    const cardNumberRegex = /^\d{16}$/;
    if (!cardNumberRegex.test(cardNumber.replace(/\s/g, ''))) {
      StateUtils.showErrorMessage('Please enter a valid 16-digit card number.');
      return false;
    }
    
    // 验证有效期格式 (MM/YY)
    const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!expiryRegex.test(expiry)) {
      StateUtils.showErrorMessage('Please enter a valid expiry date (MM/YY).');
      return false;
    }
    
    // 验证CVV格式 (3-4位数字)
    const cvvRegex = /^\d{3,4}$/;
    if (!cvvRegex.test(cvv)) {
      StateUtils.showErrorMessage('Please enter a valid CVV (3-4 digits).');
      return false;
    }
    
    // 验证卡片有效期
    const [month, year] = expiry.split('/');
    const currentYear = new Date().getFullYear() % 100;
    const currentMonth = new Date().getMonth() + 1;
    
    if (parseInt(year) < currentYear || 
        (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
      StateUtils.showErrorMessage('Card has expired. Please enter a valid expiry date.');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Form validation error:', error);
    StateUtils.showErrorMessage('Validation error occurred');
    return false;
  }
}

// 收集订单信息
function collectOrderInfo() {
  try {
    return {
      fullName: document.getElementById('full-name')?.value.trim() || '',
      address: document.getElementById('address')?.value.trim() || '',
      apartment: document.getElementById('apartment')?.value.trim() || '',
      city: document.getElementById('city')?.value.trim() || '',
      state: document.getElementById('state')?.value.trim() || '',
      zip: document.getElementById('zip')?.value.trim() || '',
      phone: document.getElementById('phone')?.value.trim() || '',
      cardNumber: document.getElementById('card-number')?.value.trim() || '',
      expiry: document.getElementById('expiry')?.value.trim() || '',
      cvv: document.getElementById('cvv')?.value.trim() || '',
      cardName: document.getElementById('card-name')?.value.trim() || ''
    };
  } catch (error) {
    console.error('Failed to collect order info:', error);
    return null;
  }
}

// 重置表单
function resetForm() {
  try {
    const formFields = [
      'full-name', 'address', 'apartment', 'city', 'state', 'zip', 'phone',
      'card-number', 'expiry', 'cvv', 'card-name'
    ];
    
    formFields.forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        element.value = '';
      }
    });
  } catch (error) {
    console.error('Failed to reset form:', error);
  }
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCheckout);
} else {
  initCheckout();
}
