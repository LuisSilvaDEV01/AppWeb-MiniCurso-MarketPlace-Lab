const express = require('express');
const router = express.Router();

// VULNERABILIDADE Task 01 e 02: rotas admin SEM requireAdmin
// Qualquer usuário (ou até sem login em alguns casos) acessa dados sensíveis

router.get('/users', (req, res) => {
  const db = req.app.locals.db;
  const users = db.prepare(
    'SELECT id, email, password, name, role, created_at FROM users'
  ).all();
  res.json(users);
});

router.get('/orders', (req, res) => {
  const db = req.app.locals.db;
  const orders = db.prepare(`
    SELECT o.id, o.user_id, o.total, o.status, o.created_at,
           u.email as customer_email, u.name as customer_name
    FROM orders o
    LEFT JOIN users u ON u.id = o.user_id
    ORDER BY o.created_at DESC
  `).all();
  res.json(orders);
});

router.patch('/orders/:id', (req, res) => {
  const db = req.app.locals.db;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status é obrigatório' });
  }

  const result = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Pedido não encontrado' });
  }

  res.json({ message: 'Status atualizado', orderId: req.params.id, status });
});

router.delete('/users/:id', (req, res) => {
  const db = req.app.locals.db;
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ message: 'Usuário removido', userId: req.params.id });
});

router.get('/stats', (req, res) => {
  const db = req.app.locals.db;
  const stats = {
    totalUsers: db.prepare('SELECT COUNT(*) as count FROM users').get().count,
    totalOrders: db.prepare('SELECT COUNT(*) as count FROM orders').get().count,
    totalRevenue: db.prepare('SELECT SUM(total) as sum FROM orders').get().sum || 0,
    products: db.prepare('SELECT COUNT(*) as count FROM products').get().count
  };
  res.json(stats);
});

module.exports = router;
