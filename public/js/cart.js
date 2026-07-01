const Cart = {
  get() {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  },

  save(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
  },

  add(product) {
    const cart = this.get();
    const existing = cart.find(item => item.productId === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        category: product.category,
        qty: 1
      });
    }
    this.save(cart);
  },

  remove(productId) {
    const cart = this.get().filter(item => item.productId !== productId);
    this.save(cart);
  },

  updateQty(productId, qty) {
    const cart = this.get();
    const item = cart.find(i => i.productId === productId);
    if (item) {
      item.qty = Math.max(1, qty);
      this.save(cart);
    }
  },

  clear() {
    localStorage.removeItem('cart');
    updateCartBadge();
  },

  total() {
    return this.get().reduce((sum, item) => sum + item.price * item.qty, 0);
  }
};
