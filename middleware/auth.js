// Middleware de autenticação FRACO (propositalmente inseguro)
// Só verifica se existe sessão — NÃO verifica role de admin

function optionalAuth(req, res, next) {
  if (req.session && req.session.userId) {
    req.user = {
      id: req.session.userId,
      email: req.session.email,
      name: req.session.name,
      role: req.session.role
    };
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  req.user = {
    id: req.session.userId,
    email: req.session.email,
    name: req.session.name,
    role: req.session.role
  };
  next();
}

// NOTA: requireAdmin existe mas NÃO é usado nas rotas admin (vulnerabilidade Task 01/02)
function requireAdmin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Não autenticado' });
  }
  if (req.session.role !== 'admin') {
    return res.status(403).json({ error: 'Acesso negado — apenas administradores' });
  }
  next();
}

module.exports = { optionalAuth, requireAuth, requireAdmin };
