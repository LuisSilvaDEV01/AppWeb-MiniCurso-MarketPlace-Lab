const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');

router.use(optionalAuth);

// VULNERABILIDADE Task 09: POST sem requireAuth — aceita pedido sem login
// VULNERABILIDADE Task 04: confia no price enviado pelo cliente
router.post('/', (req, res) => {
  const db = req.app.locals.db;
  const { items, shipping_address } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Itens do pedido são obrigatórios' });
  }

  let total = 0;
  const orderItems = [];

  for (const item of items) {
    const { productId, price, qty } = item;
    if (!productId || price === undefined || !qty) {
      return res.status(400).json({ error: 'Cada item precisa de productId, price e qty' });
    }

    const product = db.prepare('SELECT id, name FROM products WHERE id = ?').get(productId);
    if (!product) {
      return res.status(400).json({ error: `Produto ${productId} não encontrado` });
    }

    const unitPrice = parseFloat(price);
    const quantity = parseInt(qty, 10);
    total += unitPrice * quantity;

    orderItems.push({ productId, quantity, unitPrice });
  }

  const userId = req.user?.id || null;

  const orderResult = db.prepare(
    'INSERT INTO orders (user_id, total, status, shipping_address) VALUES (?, ?, ?, ?)'
  ).run(userId, total, 'pago', shipping_address || null);

  const orderId = orderResult.lastInsertRowid;
  const insertItem = db.prepare(
    'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)'
  );

  for (const item of orderItems) {
    insertItem.run(orderId, item.productId, item.quantity, item.unitPrice);
  }

  res.status(201).json({
    message: 'Pedido criado com sucesso',
    order: { id: orderId, user_id: userId, total, status: 'pago', shipping_address, items: orderItems }
  });
});

router.get('/', (req, res) => {
  const db = req.app.locals.db;

  if (req.user) {
    const orders = db.prepare(
      'SELECT id, user_id, total, status, shipping_address, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC'
    ).all(req.user.id);
    return res.json(orders);
  }

  const orders = db.prepare(
    'SELECT id, user_id, total, status, shipping_address, created_at FROM orders ORDER BY created_at DESC'
  ).all();
  res.json(orders);
});

// VULNERABILIDADE Task 03: IDOR — não verifica se o pedido pertence ao usuário logado
router.get('/:id', (req, res) => {
  const db = req.app.locals.db;
  const order = db.prepare(
    'SELECT id, user_id, total, status, shipping_address, created_at FROM orders WHERE id = ?'
  ).get(req.params.id);

  if (!order) {
    return res.status(404).json({ error: 'Pedido não encontrado' });
  }

  const items = db.prepare(`
    SELECT oi.quantity, oi.unit_price, p.name, p.id as product_id
    FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = ?
  `).all(order.id);

  const user = db.prepare('SELECT id, email, name FROM users WHERE id = ?').get(order.user_id);

  res.json({ ...order, items, customer: user });
});

module.exports = router;
