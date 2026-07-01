const express = require('express');
const router = express.Router();

const CATEGORY_LABELS = {
  fones: 'Fones',
  perifericos: 'Periféricos',
  notebooks: 'Notebooks',
  acessorios: 'Acessórios'
};

router.get('/', (req, res) => {
  const db = req.app.locals.db;
  const { category, q } = req.query;

  let products = db.prepare(
    'SELECT id, name, description, price, category, image FROM products ORDER BY name'
  ).all();

  if (category && category !== 'todos') {
    products = products.filter(p => p.category === category);
  }

  if (q) {
    const term = q.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(term) ||
      (p.description && p.description.toLowerCase().includes(term))
    );
  }

  res.json(products);
});

router.get('/categories', (req, res) => {
  const db = req.app.locals.db;
  const rows = db.prepare(
    'SELECT category, COUNT(*) as count FROM products GROUP BY category'
  ).all();
  res.json(rows.map(r => ({
    id: r.category,
    label: CATEGORY_LABELS[r.category] || r.category,
    count: r.count
  })));
});

router.get('/:id', (req, res) => {
  const db = req.app.locals.db;
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'Produto não encontrado', id: req.params.id });
  }

  const reviews = db.prepare(
    'SELECT id, author_name, content, rating, created_at FROM reviews WHERE product_id = ? ORDER BY created_at DESC'
  ).all(product.id);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + (r.rating || 5), 0) / reviews.length).toFixed(1)
    : null;

  res.json({ ...product, reviews, avgRating, reviewCount: reviews.length });
});

router.post('/', (req, res) => {
  const db = req.app.locals.db;
  const { name, description, price, category } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: 'Nome e preço são obrigatórios' });
  }

  const result = db.prepare(
    'INSERT INTO products (name, description, price, category) VALUES (?, ?, ?, ?)'
  ).run(name, description || '', parseFloat(price), category || 'geral');

  res.status(201).json({
    message: 'Produto criado',
    product: { id: result.lastInsertRowid, name, description, price: parseFloat(price), category }
  });
});

router.post('/:id/reviews', (req, res) => {
  const db = req.app.locals.db;
  const { author_name, content, rating } = req.body;
  const productId = req.params.id;

  if (!content) {
    return res.status(400).json({ error: 'Conteúdo da avaliação é obrigatório' });
  }

  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
  if (!product) {
    return res.status(404).json({ error: 'Produto não encontrado' });
  }

  const userId = req.session?.userId || null;
  const reviewRating = Math.min(5, Math.max(1, parseInt(rating, 10) || 5));

  const result = db.prepare(
    'INSERT INTO reviews (product_id, user_id, author_name, content, rating) VALUES (?, ?, ?, ?, ?)'
  ).run(productId, userId, author_name || 'Anônimo', content, reviewRating);

  res.status(201).json({
    message: 'Avaliação adicionada',
    review: { id: result.lastInsertRowid, author_name: author_name || 'Anônimo', content, rating: reviewRating }
  });
});

module.exports = router;
