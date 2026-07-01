const UI = {
  categoryMeta: {
    fones: { label: 'Fones', icon: '🎧', hue: '210' },
    perifericos: { label: 'Periféricos', icon: '⌨️', hue: '270' },
    notebooks: { label: 'Notebooks', icon: '💻', hue: '160' },
    acessorios: { label: 'Acessórios', icon: '🔌', hue: '30' }
  },

  getCategoryMeta(category) {
    return this.categoryMeta[category] || { label: 'Produto', icon: '📦', hue: '220' };
  },

  productImageHtml(product, size = 'card') {
    const meta = this.getCategoryMeta(product.category);
    const cls = size === 'detail' ? 'product-image product-image-lg' : 'product-image';
    return `<div class="${cls} cat-${product.category || 'geral'}" style="--hue:${meta.hue}">
      <span class="product-image-icon">${meta.icon}</span>
    </div>`;
  },

  renderStars(rating, interactive = false) {
    const r = Math.round(parseFloat(rating) || 0);
    let html = '<span class="stars">';
    for (let i = 1; i <= 5; i++) {
      html += `<span class="star ${i <= r ? 'filled' : ''}">${i <= r ? '★' : '☆'}</span>`;
    }
    html += '</span>';
    return html;
  },

  toast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 300);
    }, 2800);
  },

  orderTimeline(status) {
    const steps = [
      { key: 'pendente', label: 'Pedido recebido' },
      { key: 'pago', label: 'Pagamento confirmado' },
      { key: 'enviado', label: 'Em transporte' },
      { key: 'entregue', label: 'Entregue' }
    ];
    const order = ['pendente', 'pago', 'enviado', 'entregue'];
    const currentIdx = order.indexOf(status);
    const cancelled = status === 'cancelado';

    if (cancelled) {
      return '<div class="timeline"><div class="timeline-step cancelled active"><span class="dot"></span><span>Pedido cancelado</span></div></div>';
    }

    return `<div class="timeline">${steps.map((step, i) => {
      const done = i <= currentIdx;
      const active = i === currentIdx;
      return `<div class="timeline-step ${done ? 'done' : ''} ${active ? 'active' : ''}">
        <span class="dot"></span>
        <span>${step.label}</span>
      </div>`;
    }).join('')}</div>`;
  },

  formatDate(dateStr) {
    return new Date(dateStr).toLocaleString('pt-BR', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }
};
