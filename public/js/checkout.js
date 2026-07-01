// VULNERABILIDADE Task 04: envia o price do localStorage para o servidor

async function checkout() {
  const cart = Cart.get();
  if (cart.length === 0) {
    UI.toast('Seu carrinho está vazio', 'error');
    return;
  }

  const street = document.getElementById('ship-street')?.value?.trim();
  const city = document.getElementById('ship-city')?.value?.trim();
  const zip = document.getElementById('ship-zip')?.value?.trim();

  const shippingAddress = [street, city, zip].filter(Boolean).join(' — ') || null;

  const items = cart.map(item => ({
    productId: item.productId,
    price: item.price,
    qty: item.qty
  }));

  const resultEl = document.getElementById('checkout-result');
  const btn = document.getElementById('checkout-btn');
  if (btn) { btn.disabled = true; btn.textContent = 'Processando...'; }

  try {
    const data = await API.createOrder(items, shippingAddress);
    Cart.clear();
    resultEl.innerHTML = `
      <div class="checkout-success">
        <div class="success-icon">✓</div>
        <h2>Pedido confirmado!</h2>
        <p>Pedido <strong>#${data.order.id}</strong> — Total: <strong>${formatPrice(data.order.total)}</strong></p>
        <p class="muted">Você receberá um e-mail com os detalhes da compra.</p>
        <div class="checkout-actions">
          <a href="/orders.html" class="btn btn-primary">Ver meus pedidos</a>
          <a href="/" class="btn btn-outline">Continuar comprando</a>
        </div>
      </div>`;
    document.getElementById('cart-layout')?.remove();
    updateCartBadge();
    UI.toast('Compra realizada com sucesso!');
  } catch (err) {
    if (btn) { btn.disabled = false; btn.textContent = 'Confirmar pagamento'; }
    resultEl.innerHTML = `<div class="alert alert-error">${err.error || 'Falha no checkout'}</div>`;
    UI.toast(err.error || 'Erro ao finalizar compra', 'error');
  }
}
