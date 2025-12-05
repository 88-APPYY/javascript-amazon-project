// 购物车管理模块 - 使用全局状态管理器

// 从购物车获取商品（使用全局状态）
function getCart() {
  try {
    return stateManager.getCart();
  } catch (error) {
    console.error('Failed to get cart:', error);
    return [];
  }
}

// 添加商品到购物车
function addToCart(product, quantity = 1) {
  try {
    stateManager.addToCart(product, quantity);
  } catch (error) {
    StateUtils.showErrorMessage('Failed to add product to cart');
    console.error('Add to cart error:', error);
  }
}

// 更新商品数量
function updateQuantity(productId, quantity) {
  try {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      stateManager.updateCartItemQuantity(productId, quantity - stateManager.getCartItemQuantity(productId));
    }
  } catch (error) {
    StateUtils.showErrorMessage('Failed to update quantity');
    console.error('Update quantity error:', error);
  }
}

// 从购物车移除商品
function removeFromCart(productId) {
  try {
    stateManager.removeFromCart(productId);
  } catch (error) {
    StateUtils.showErrorMessage('Failed to remove item');
    console.error('Remove item error:', error);
  }
}

// 获取购物车商品总数
function getCartTotalItems() {
  try {
    return stateManager.getCartItemCount();
  } catch (error) {
    console.error('Failed to get cart total items:', error);
    return 0;
  }
}

// 获取购物车总价
function getCartTotalPrice() {
  try {
    return stateManager.getCartTotal();
  } catch (error) {
    console.error('Failed to get cart total price:', error);
    return 0;
  }
}

// 更新导航栏购物车数量显示
function updateCartCount() {
  try {
    const cartCount = document.getElementById('cart-quantity');
    if (cartCount) {
      const totalItems = getCartTotalItems();
      cartCount.textContent = totalItems;
    }
  } catch (error) {
    console.error('Failed to update cart count:', error);
  }
}

// 清空购物车
function clearCart() {
  try {
    stateManager.clearCart();
  } catch (error) {
    StateUtils.showErrorMessage('Failed to clear cart');
    console.error('Clear cart error:', error);
  }
}

// 导出函数供其他模块使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getCart,
    saveCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    getCartTotalItems,
    getCartTotalPrice,
    updateCartCount,
    clearCart
  };
}