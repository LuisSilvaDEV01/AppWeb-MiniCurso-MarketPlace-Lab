const Layout = {
  brand: 'TechMart',

  init(activePage = '') {
    const header = document.getElementById('site-header');
    const footer = document.getElementById('site-footer');
    if (header) header.innerHTML = this.header(activePage);
    if (footer) footer.innerHTML = this.footer();
    if (typeof updateCartBadge === 'function') updateCartBadge();
    if (typeof checkAuth === 'function') checkAuth();
  },

  header(active) {
    const isActive = (page) => active === page ? ' class="active"' : '';
    return `
    <header class="site-header">
      <div class="header-inner">
        <a href="/" class="logo">
          <span class="logo-icon">⚡</span>
          <span class="logo-text">${this.brand}</span>
        </a>
        <nav class="main-nav">
          <a href="/"${isActive('home')}>Produtos</a>
          <a href="/orders.html"${isActive('orders')}>Meus Pedidos</a>
          <a href="/profile.html"${isActive('profile')}>Minha Conta</a>
        </nav>
        <div class="header-actions">
          <a href="/cart.html" class="cart-link"${isActive('cart')}>
            <span class="cart-icon">🛒</span>
            <span class="cart-info">
              <span class="cart-label">Carrinho</span>
              <span id="header-cart-total" class="cart-total">R$ 0,00</span>
            </span>
            <span id="cart-count" class="cart-badge" style="display:none">0</span>
          </a>
          <span id="user-info" class="user-chip"></span>
          <a href="/login.html" id="login-link" class="btn btn-sm btn-primary">Entrar</a>
          <a href="#" id="logout-link" class="btn btn-sm btn-outline" style="display:none">Sair</a>
        </div>
      </div>
    </header>`;
  },

  footer() {
    return `
    <footer class="site-footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <strong>⚡ ${this.brand}</strong>
          <p>Tecnologia com os melhores preços. Entrega para todo o Brasil.</p>
        </div>
        <div class="footer-links">
          <a href="/">Produtos</a>
          <a href="/orders.html">Pedidos</a>
          <a href="/profile.html">Minha Conta</a>
        </div>
        <div class="footer-copy">
          © 2026 TechMart — Todos os direitos reservados
        </div>
      </div>
    </footer>`;
  }
};
