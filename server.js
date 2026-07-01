const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
const { initDatabase } = require('./db/init');
const { labGate } = require('./middleware/lab-gate');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// VULNERABILIDADE Task 08: secrets hardcoded no código
const APP_SECRETS = {
  JWT_SECRET: 'super-secret-jwt-key-12345',
  API_KEY: 'sk_live_abc123xyz789',
  DB_ENCRYPTION_KEY: 'nao-use-isso-em-producao',
  SESSION_SECRET: 'marketplace-lab-session-secret-2024'
};

async function startServer() {
  const db = await initDatabase();
  app.locals.secrets = APP_SECRETS;
  app.locals.db = db;

  app.use(labGate);

  app.use(cookieParser());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use(session({
    secret: APP_SECRETS.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
      httpOnly: false,
      secure: false,
      maxAge: 24 * 60 * 60 * 1000
    }
  }));

  app.use(express.static(path.join(__dirname, 'public')));

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/admin/api', adminRoutes);

  app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin', 'index.html'));
  });

  // VULNERABILIDADE Task 08: endpoint de debug exposto
  app.get('/debug', (req, res) => {
    res.json({
      message: 'Endpoint de debug — NÃO deveria existir em produção',
      environment: process.env.NODE_ENV || 'development',
      secrets: APP_SECRETS,
      session: req.session,
      headers: req.headers,
      uptime: process.uptime()
    });
  });

  // VULNERABILIDADE Task 08: expõe configuração sensível
  app.get('/api/config', (req, res) => {
    res.json({
      appName: 'Marketplace Lab',
      version: '1.0.0-insecure',
      secrets: APP_SECRETS,
      database: 'SQLite — db/marketplace.db',
      warning: 'Este endpoint não deveria ser público'
    });
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', insecure: true });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({
      error: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
      body: req.body
    });
  });

  app.use((req, res) => {
    res.status(404).json({
      error: 'Rota não encontrada',
      path: req.path,
      tip: 'Tente /admin ou /debug'
    });
  });

  app.listen(PORT, () => {
    console.log('');
    console.log('  ⚡  TechMart — LABORATÓRIO EDUCACIONAL');
    console.log('  ────────────────────────────────────────────────');
    console.log(`  🌐  http://localhost:${PORT}`);
    console.log(`  🔓  /admin  (sem proteção de role)`);
    console.log(`  🐛  /debug  (dados sensíveis expostos)`);
    console.log('');
    console.log('  Contas seed (instrutor): admin@loja.com, joao@email.com, maria@email.com');
    console.log('');
    console.log('  ⚠️  NÃO use em produção! Apenas localhost.');
    console.log('');
  });
}

startServer().catch(err => {
  console.error('Erro ao iniciar servidor:', err);
  process.exit(1);
});
