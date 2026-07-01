// Proteção opcional para deploy online (HTTP Basic Auth)
// Ative definindo LAB_AUTH_USER e LAB_AUTH_PASSWORD nas variáveis de ambiente

function labGate(req, res, next) {
  const user = process.env.LAB_AUTH_USER;
  const pass = process.env.LAB_AUTH_PASSWORD;

  if (!user || !pass) {
    return next();
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith('Basic ')) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Marketplace Lab"');
    return res.status(401).send('Acesso restrito — use as credenciais fornecidas pelo instrutor.');
  }

  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const colon = decoded.indexOf(':');
  const givenUser = decoded.slice(0, colon);
  const givenPass = decoded.slice(colon + 1);

  if (givenUser === user && givenPass === pass) {
    return next();
  }

  res.setHeader('WWW-Authenticate', 'Basic realm="Marketplace Lab"');
  return res.status(401).send('Credenciais inválidas.');
}

module.exports = { labGate };
