const API = {
  async request(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw { status: res.status, ...data };
    return data;
  },

  getProducts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/api/products${qs ? '?' + qs : ''}`);
  },

  getCategories() {
    return this.request('/api/products/categories');
  },

  getProduct(id) {
    return this.request(`/api/products/${id}`);
  },

  login(email, password) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },

  register(email, password, name) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    });
  },

  logout() {
    return this.request('/api/auth/logout', { method: 'POST' });
  },

  getMe() {
    return this.request('/api/auth/me');
  },

  updateProfile(data) {
    return this.request('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },

  createOrder(items, shippingAddress) {
    return this.request('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ items, shipping_address: shippingAddress })
    });
  },

  getOrders() {
    return this.request('/api/orders');
  },

  getOrder(id) {
    return this.request(`/api/orders/${id}`);
  },

  addReview(productId, authorName, content, rating) {
    return this.request(`/api/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ author_name: authorName, content, rating })
    });
  }
};

function formatPrice(value) {
  return `R$ ${parseFloat(value).toFixed(2).replace('.', ',')}`;
}

function updateCartBadge() {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const badge = document.getElementById('cart-count');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-flex' : 'none';
  }

  const headerTotal = document.getElementById('header-cart-total');
  if (headerTotal) {
    headerTotal.textContent = formatPrice(total);
  }
}

async function checkAuth() {
  const userChip = document.getElementById('user-info');
  const loginLink = document.getElementById('login-link');
  const logoutLink = document.getElementById('logout-link');
  const profileLink = document.querySelector('a[href="/profile.html"]');

  try {
    const user = await API.getMe();
    if (userChip) {
      userChip.innerHTML = `<span class="user-avatar">${user.name.charAt(0).toUpperCase()}</span> ${user.name}`;
    }
    if (loginLink) loginLink.style.display = 'none';
    if (logoutLink) logoutLink.style.display = 'inline-flex';
    if (profileLink) profileLink.style.display = 'inline';
    return user;
  } catch {
    if (userChip) userChip.innerHTML = '';
    if (loginLink) loginLink.style.display = 'inline-flex';
    if (logoutLink) logoutLink.style.display = 'none';
    return null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();

  document.body.addEventListener('click', async (e) => {
    if (e.target.id === 'logout-link' || e.target.closest('#logout-link')) {
      e.preventDefault();
      await API.logout();
      window.location.href = '/login.html';
    }
  });
});
