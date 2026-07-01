const express = require('express');
const router = express.Router();

// VULNERABILIDADE Task 05: SQL Injection — query concatenada
// VULNERABILIDADE Task 06: senhas em texto plano
router.post('/login', (req, res) => {
  const db = req.app.locals.db;
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email e senha são obrigatórios' });
  }

  try {
    const query = `SELECT * FROM users WHERE email='${email}' AND password='${password}'`;
    const user = db.prepare(query).get();

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    req.session.userId = user.id;
    req.session.email = user.email;
    req.session.name = user.name;
    req.session.role = user.role;

    res.json({
      message: 'Login realizado',
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
      stack: err.stack,
      query: `SELECT * FROM users WHERE email='${email}' AND password='${password}'`
    });
  }
});

// VULNERABILIDADE Task 10: aceita campo "role" do body (mass assignment)
router.post('/register', (req, res) => {
  const db = req.app.locals.db;
  const { email, password, name, role } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email e senha são obrigatórios' });
  }

  try {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'Email já cadastrado' });
    }

    const userRole = role || 'user';
    const result = db.prepare(
      'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)'
    ).run(email, password, name || email.split('@')[0], userRole);

    res.status(201).json({
      message: 'Usuário criado',
      user: { id: result.lastInsertRowid, email, name: name || email.split('@')[0], role: userRole }
    });
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logout realizado' });
});

router.get('/me', (req, res) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  res.json({
    id: req.session.userId,
    email: req.session.email,
    name: req.session.name,
    role: req.session.role
  });
});

// VULNERABILIDADE Task 10: PATCH aceita role do cliente
router.patch('/me', (req, res) => {
  const db = req.app.locals.db;
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Não autenticado' });
  }

  const { name, email, role } = req.body;
  const updates = [];
  const values = [];

  if (name !== undefined) { updates.push('name = ?'); values.push(name); }
  if (email !== undefined) { updates.push('email = ?'); values.push(email); }
  if (role !== undefined) { updates.push('role = ?'); values.push(role); }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'Nenhum campo para atualizar' });
  }

  values.push(req.session.userId);
  db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);

  if (name) req.session.name = name;
  if (email) req.session.email = email;
  if (role) req.session.role = role;

  res.json({
    message: 'Perfil atualizado',
    user: {
      id: req.session.userId,
      email: req.session.email,
      name: req.session.name,
      role: req.session.role
    }
  });
});

module.exports = router;
