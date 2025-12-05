// 用户认证模块

// 获取当前登录用户
function getCurrentUser() {
  const userJson = localStorage.getItem('currentUser');
  return userJson ? JSON.parse(userJson) : null;
}

// 设置当前登录用户
function setCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

// 清除当前登录用户
function clearCurrentUser() {
  localStorage.removeItem('currentUser');
}

// 检查用户是否已登录
function isLoggedIn() {
  return getCurrentUser() !== null;
}

// 注册新用户
function registerUser(email, password, name) {
  // 获取现有用户
  const users = getUsers();
  
  // 检查邮箱是否已存在
  if (users.find(user => user.email === email)) {
    throw new Error('Email already registered');
  }
  
  // 创建新用户
  const newUser = {
    id: Date.now(),
    email: email,
    password: password, // 注意：实际项目中需要加密密码
    name: name,
    createdAt: new Date().toISOString()
  };
  
  // 保存用户
  users.push(newUser);
  saveUsers(users);
  
  return newUser;
}

// 用户登录
function loginUser(email, password) {
  const users = getUsers();
  const user = users.find(user => user.email === email && user.password === password);
  
  if (!user) {
    throw new Error('Invalid email or password');
  }
  
  // 设置为当前用户
  setCurrentUser(user);
  
  return user;
}

// 用户登出
function logoutUser() {
  clearCurrentUser();
}

// 获取所有用户
function getUsers() {
  const usersJson = localStorage.getItem('users');
  return usersJson ? JSON.parse(usersJson) : [];
}

// 保存所有用户
function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

// 初始化用户数据（添加一些示例用户）
function initUsers() {
  if (!localStorage.getItem('users')) {
    const sampleUsers = [
      {
        id: 1,
        email: 'user@example.com',
        password: 'password123',
        name: 'John Doe',
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        email: 'customer@amazon.com',
        password: 'amazon123',
        name: 'Jane Smith',
        createdAt: new Date().toISOString()
      }
    ];
    saveUsers(sampleUsers);
  }
}

// 显示登录模态框
function showLoginModal() {
  const modal = createModal('Login', `
    <form id="login-form">
      <div class="form-group">
        <label for="login-email">Email</label>
        <input type="email" id="login-email" required>
      </div>
      <div class="form-group">
        <label for="login-password">Password</label>
        <input type="password" id="login-password" required>
      </div>
      <div class="form-actions">
        <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn-primary">Sign in</button>
      </div>
    </form>
    <div style="margin-top: 16px; text-align: center;">
      <span>New to Amazon? </span>
      <a href="#" onclick="showRegisterModal(); return false;">Create your Amazon account</a>
    </div>
  `);
  
  document.body.appendChild(modal);
  
  // 绑定登录表单提交事件
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    handleLogin();
  });
}

// 显示注册模态框
function showRegisterModal() {
  const modal = createModal('Create account', `
    <form id="register-form">
      <div class="form-group">
        <label for="register-name">Your name</label>
        <input type="text" id="register-name" required>
      </div>
      <div class="form-group">
        <label for="register-email">Email</label>
        <input type="email" id="register-email" required>
      </div>
      <div class="form-group">
        <label for="register-password">Password</label>
        <input type="password" id="register-password" required minlength="6">
        <small style="color: #666; display: block; margin-top: 4px;">At least 6 characters</small>
      </div>
      <div class="form-group">
        <label for="register-confirm-password">Re-enter password</label>
        <input type="password" id="register-confirm-password" required>
      </div>
      <div class="form-actions">
        <button type="button" class="btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn-primary">Create your Amazon account</button>
      </div>
    </form>
  `);
  
  document.body.appendChild(modal);
  
  // 绑定注册表单提交事件
  document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    handleRegister();
  });
}

// 创建模态框
function createModal(title, content) {
  const modal = document.createElement('div');
  modal.className = 'auth-modal';
  modal.innerHTML = `
    <div class="auth-modal-overlay" onclick="closeModal()"></div>
    <div class="auth-modal-content">
      <div class="auth-modal-header">
        <h2>${title}</h2>
        <button class="auth-modal-close" onclick="closeModal()">&times;</button>
      </div>
      <div class="auth-modal-body">
        ${content}
      </div>
    </div>
  `;
  return modal;
}

// 关闭模态框
function closeModal() {
  const modal = document.querySelector('.auth-modal');
  if (modal) {
    modal.remove();
  }
}

// 处理登录
function handleLogin() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  
  try {
    const user = loginUser(email, password);
    closeModal();
    updateUserSection();
    alert(`Welcome back, ${user.name}!`);
  } catch (error) {
    alert(error.message);
  }
}

// 处理注册
function handleRegister() {
  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const confirmPassword = document.getElementById('register-confirm-password').value;
  
  // 验证密码匹配
  if (password !== confirmPassword) {
    alert('Passwords do not match');
    return;
  }
  
  try {
    const user = registerUser(email, password, name);
    closeModal();
    // 自动登录新用户
    setCurrentUser(user);
    updateUserSection();
    alert(`Welcome to Amazon, ${user.name}! Your account has been created successfully.`);
  } catch (error) {
    alert(error.message);
  }
}

// 更新用户区域显示
function updateUserSection() {
  const userSection = document.getElementById('user-section');
  
  if (isLoggedIn()) {
    const user = getCurrentUser();
    userSection.innerHTML = `
      <div class="user-info">
        <div class="user-greeting">Hello, ${user.name}</div>
        <div class="user-email">${user.email}</div>
        <div class="user-menu">
          <a href="#" onclick="showAccountMenu(); return false;">Account & Lists</a>
          <a href="#" onclick="handleLogout(); return false;">Sign out</a>
        </div>
      </div>
    `;
  } else {
    userSection.innerHTML = `
      <div class="user-greeting">Hello, Sign in</div>
      <div class="user-actions">
        <a href="#" class="sign-in-link" onclick="showLoginModal(); return false;">Sign in</a>
        <span class="separator">|</span>
        <a href="#" class="create-account-link" onclick="showRegisterModal(); return false;">Create account</a>
      </div>
    `;
  }
}

// 显示账户菜单
function showAccountMenu() {
  alert('Account menu features would be implemented here.\n\nThis includes:\n- Your Orders\n- Your Account\n- Your Wish List\n- Your Recommendations\n- etc.');
}

// 处理登出
function handleLogout() {
  if (confirm('Are you sure you want to sign out?')) {
    logoutUser();
    updateUserSection();
    alert('You have been signed out successfully.');
  }
}

// 添加认证模态框的样式
function addAuthModalStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .auth-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .auth-modal-overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
    }
    
    .auth-modal-content {
      position: relative;
      background-color: white;
      border-radius: 8px;
      width: 100%;
      max-width: 400px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    }
    
    .auth-modal-header {
      padding: 20px 24px;
      border-bottom: 1px solid #e7e7e7;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .auth-modal-header h2 {
      margin: 0;
      font-size: 28px;
      font-weight: 400;
      color: #111;
    }
    
    .auth-modal-close {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #767676;
      padding: 0;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .auth-modal-close:hover {
      color: #111;
    }
    
    .auth-modal-body {
      padding: 24px;
    }
    
    .form-group {
      margin-bottom: 16px;
    }
    
    .form-group label {
      display: block;
      margin-bottom: 4px;
      font-size: 14px;
      font-weight: 700;
      color: #111;
    }
    
    .form-group input {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 3px;
      font-size: 14px;
      box-sizing: border-box;
    }
    
    .form-group input:focus {
      outline: none;
      border-color: #e77600;
      box-shadow: 0 0 0 3px rgba(231, 118, 0, 0.1);
    }
    
    .form-actions {
      display: flex;
      gap: 12px;
      margin-top: 20px;
    }
    
    .btn-primary, .btn-secondary {
      padding: 10px 20px;
      border: 1px solid;
      border-radius: 3px;
      font-size: 14px;
      cursor: pointer;
      flex: 1;
    }
    
    .btn-primary {
      background: linear-gradient(to bottom, #f7dfa5, #f0c14b);
      border-color: #a88734 #9c7e31 #846a29;
      color: #111;
      font-weight: 500;
    }
    
    .btn-primary:hover {
      background: linear-gradient(to bottom, #f5d78e, #eeba36);
    }
    
    .btn-secondary {
      background: linear-gradient(to bottom, #f7f8fa, #e7e9ec);
      border-color: #adb1b8 #a2a6ac #8d9096;
      color: #111;
    }
    
    .btn-secondary:hover {
      background: linear-gradient(to bottom, #e7eaf0, #d7d9dd);
    }
    
    @media (max-width: 480px) {
      .auth-modal-content {
        margin: 10px;
      }
      
      .auth-modal-header {
        padding: 16px 20px;
      }
      
      .auth-modal-header h2 {
        font-size: 24px;
      }
      
      .auth-modal-body {
        padding: 20px;
      }
    }
  `;
  document.head.appendChild(style);
}

// 初始化认证模块
function initAuth() {
  initUsers();
  addAuthModalStyles();
  updateUserSection();
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuth);
} else {
  initAuth();
}
