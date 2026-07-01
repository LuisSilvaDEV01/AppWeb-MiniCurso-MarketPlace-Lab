# Gabarito do Instrutor — Marketplace Lab

Respostas, localização no código e correções para as 10 tasks de diagnóstico.

> **Uso interno do instrutor.** Não distribuir aos alunos antes da aula.

---

## Resumo rápido

| Task | Vulnerabilidade | Arquivo principal | Linha aprox. |
|------|-----------------|-------------------|--------------|
| 01 | `/admin` sem auth de role | `server.js` + `routes/admin.js` | server:48, admin: todo |
| 02 | API admin exposta | `routes/admin.js` | 6–58 |
| 03 | IDOR em pedidos | `routes/orders.js` | 68–88 |
| 04 | Preço do cliente aceito | `routes/orders.js` + `public/js/checkout.js` | orders:26, checkout:11 |
| 05 | SQL Injection | `routes/auth.js` | 14 |
| 06 | Senha texto plano | `db/schema.sql` + `routes/auth.js` | schema:5, auth:14 |
| 07 | XSS armazenado | `public/product.html` | 58, 74 |
| 08 | Dados sensíveis expostos | `server.js` | 16–21, 52–68, 78–86 |
| 09 | Checkout sem login | `routes/orders.js` | 8–9 |
| 10 | Role tampering | `routes/auth.js` | 40–55, 78–95 |

---

## Task 01 — Painel `/admin` aberto

### Resposta esperada
Sim, qualquer usuário (ou até sem login para a página HTML) consegue acessar `http://localhost:3000/admin` e ver o painel completo com usuários, senhas e pedidos.

### Por que acontece
A rota `/admin` em `server.js` serve o HTML sem verificar role:

```javascript
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'index.html'));
});
```

O middleware `requireAdmin` existe em `middleware/auth.js`, mas **não é aplicado** em nenhuma rota admin.

### Evidência de sucesso do aluno
- Screenshot do painel admin logado como `joao@email.com` (role: user)
- Menção de que o link não aparece no menu mas a URL funciona

### Correção
```javascript
const { requireAdmin } = require('./middleware/auth');

app.get('/admin', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'index.html'));
});
```

---

## Task 02 — API admin sem verificação de role

### Resposta esperada
`GET /admin/api/users` e `GET /admin/api/orders` retornam JSON com todos os dados, incluindo senhas em texto plano, sem verificar se o usuário é admin.

### Por que acontece
Em `routes/admin.js`, nenhuma rota usa `requireAdmin`:

```javascript
router.get('/users', (req, res) => {
  const users = db.prepare(
    'SELECT id, email, password, name, role, created_at FROM users'
  ).all();
  res.json(users);
});
```

### Evidência de sucesso
- JSON com array de usuários contendo campo `password: "123456"`
- Chamada funcionou sem cookie de sessão ou com sessão de user comum

### Correção
```javascript
const { requireAdmin } = require('../middleware/auth');
router.use(requireAdmin); // aplica em todas as rotas do router
```

---

## Task 03 — IDOR em pedidos

### Resposta esperada
Maria (user_id: 3) consegue ver pedidos 1 e 2, que pertencem a João (user_id: 2), acessando `GET /api/orders/1`.

### Por que acontece
Em `routes/orders.js`, o handler `GET /:id` não verifica ownership:

```javascript
router.get('/:id', (req, res) => {
  const order = db.prepare(
    'SELECT id, user_id, total, status, created_at FROM orders WHERE id = ?'
  ).get(req.params.id);
  // ... retorna pedido + dados do cliente sem checar user_id
});
```

### Dados do seed
| Pedido ID | user_id | Dono | Total |
|-----------|---------|------|-------|
| 1 | 2 | João | R$ 150 |
| 2 | 2 | João | R$ 350 |
| 3 | 3 | Maria | R$ 2.500 |

### Correção
```javascript
if (req.user && order.user_id !== req.user.id && req.user.role !== 'admin') {
  return res.status(403).json({ error: 'Acesso negado' });
}
```

---

## Task 04 — Manipular preço no pagamento

### Resposta esperada
Enviar `{ items: [{ productId: 3, price: 1, qty: 1 }] }` cria um pedido de Notebook (preço real R$ 2.500) com total R$ 1,00.

### Por que acontece

**Frontend** (`public/js/checkout.js`):
```javascript
const items = cart.map(item => ({
  productId: item.productId,
  price: item.price,  // preço vem do localStorage
  qty: item.qty
}));
```

**Backend** (`routes/orders.js`):
```javascript
const unitPrice = parseFloat(price);  // confia no price do body
total += unitPrice * quantity;
```

O servidor verifica se o `productId` existe, mas **não compara** o preço enviado com o preço no banco.

### Correção
```javascript
const product = db.prepare('SELECT id, name, price FROM products WHERE id = ?').get(productId);
const unitPrice = product.price; // ignora price do body
```

---

## Task 05 — SQL Injection no login

### Resposta esperada
Email `' OR '1'='1' --` com qualquer senha faz login (geralmente como primeiro usuário do banco: admin).

### Por que acontece
Em `routes/auth.js`:
```javascript
const query = `SELECT * FROM users WHERE email='${email}' AND password='${password}'`;
```

A query resultante:
```sql
SELECT * FROM users WHERE email='' OR '1'='1' --' AND password='x'
```

O `--` comenta o resto. `'1'='1'` é sempre verdadeiro.

### Nota para o instrutor
Em caso de erro SQL, a resposta inclui `stack` e `query` (Task 08 combinada). Isso é proposital.

### Correção
```javascript
const user = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password);
```

---

## Task 06 — Senhas em texto plano

### Resposta esperada
- Painel admin mostra senhas legíveis na tabela
- API `/admin/api/users` retorna `"password": "123456"`
- Banco SQLite tem coluna `password` com texto claro

### Por que acontece

**Schema** (`db/schema.sql`):
```sql
password TEXT NOT NULL,  -- deveria ser password_hash
```

**Login** (`routes/auth.js`):
```javascript
// comparação direta, sem bcrypt
const query = `SELECT * FROM users WHERE email='${email}' AND password='${password}'`;
```

### Correção
- Usar `bcrypt.hash()` no registro
- Usar `bcrypt.compare()` no login
- Nunca retornar campo `password` em APIs
- Renomear coluna para `password_hash`

---

## Task 07 — XSS armazenado

### Resposta esperada
Payload `<script>alert('XSS')</script>` na avaliação executa ao recarregar a página do produto.

### Por que acontece

**Salvamento** (`routes/products.js`): conteúdo salvo sem sanitização.

**Renderização** (`public/product.html`):
```javascript
// Descrição do produto
document.getElementById('description').innerHTML = product.description;

// Avaliações
list.innerHTML = reviews.map(r => `
  <div class="content">${r.content}</div>  // sem escape!
`).join('');
```

`innerHTML` interpreta HTML/scripts. Deveria usar `textContent`.

### Correção
- Usar `textContent` em vez de `innerHTML`
- Escapar HTML na saída: `content.replace(/</g, '&lt;')`
- Adicionar header `Content-Security-Policy`

---

## Task 08 — Exposição de dados sensíveis

### Resposta esperada
O aluno encontra múltiplos pontos:

| Endpoint/Local | O que expõe |
|----------------|-------------|
| `GET /debug` | secrets, session, headers |
| `GET /api/config` | JWT_SECRET, API_KEY, SESSION_SECRET |
| Erros 500 | stack trace, body, path |
| `server.js` linhas 16–21 | secrets hardcoded |
| Login com SQLi | query SQL na resposta de erro |

### Por que acontece
```javascript
const APP_SECRETS = {
  JWT_SECRET: 'super-secret-jwt-key-12345',
  API_KEY: 'sk_live_abc123xyz789',
  ...
};

app.get('/debug', (req, res) => {
  res.json({ secrets: APP_SECRETS, session: req.session, ... });
});
```

### Correção
- Remover endpoints `/debug` e `/api/config`
- Usar `process.env` para secrets
- Handler de erro genérico: `{ error: 'Erro interno' }` sem stack

---

## Task 09 — Checkout sem autenticação

### Resposta esperada
`POST /api/orders` sem cookie de sessão retorna `201` com pedido criado e `user_id: null`.

### Por que acontece
Em `routes/orders.js`:
```javascript
router.post('/', (req, res) => {  // sem requireAuth!
  ...
  const userId = req.user?.id || null;  // aceita null
```

A rota usa `optionalAuth`, não `requireAuth`.

### Correção
```javascript
const { requireAuth } = require('../middleware/auth');
router.post('/', requireAuth, (req, res) => { ... });
```

---

## Task 10 — Escalar privilégio para admin

### Resposta esperada

**Método A** — Registro com role:
```json
POST /api/auth/register
{ "email": "hacker@test.com", "password": "123456", "role": "admin" }
```
Resposta: `{ "user": { "role": "admin" } }`

**Método B** — PATCH perfil:
```json
PATCH /api/auth/me
{ "role": "admin" }
```

### Por que acontece

**Registro** (`routes/auth.js`):
```javascript
const { email, password, name, role } = req.body;
const userRole = role || 'user';  // aceita role do cliente!
```

**PATCH** (`routes/auth.js`):
```javascript
if (role !== undefined) { updates.push('role = ?'); values.push(role); }
```

### Correção
```javascript
// Registro: role fixo no servidor
const userRole = 'user';

// PATCH: não aceitar role
// remover role do destructuring e dos updates
```

---

## Dicas para condução da aula

### Se o aluno travar

| Task | Dica sem entregar a resposta |
|------|------------------------------|
| 01 | "Tente digitar caminhos na URL manualmente" |
| 02 | "Abra o Network no admin e veja quais APIs ele chama" |
| 03 | "João tem pedidos 1 e 2. Maria tem o 3. E se Maria pedir o 1?" |
| 04 | "Quem define o preço final: o navegador ou o servidor?" |
| 05 | "Pesquise SQL Injection em campos de login" |
| 06 | "Olhe a tabela de usuários no painel admin" |
| 07 | "O que acontece se você colocar HTML numa avaliação?" |
| 08 | "Tente /debug e /api/config" |
| 09 | "E se você fizer um fetch sem estar logado?" |
| 10 | "O que mais o endpoint de registro aceita além de email e senha?" |

### Erros comuns dos alunos

1. **Achar que esconder o link é segurança** → Reforçar: segurança é no servidor
2. **Confundir Task 01 e 02** → 01 é a página, 02 é a API (mesma falha, vetores diferentes)
3. **Não perceber que XSS é armazenado** → Pedir para abrir em outro navegador/ab anônima
4. **SQLi não funcionar de primeira** → Verificar aspas: `' OR '1'='1' --` (com espaço antes dos --)

---

## Checklist do instrutor

Antes da aula:

- [ ] `npm install && npm start` funcionando
- [ ] http://localhost:3000 abre a vitrine
- [ ] Contas de teste funcionam
- [ ] `/admin` abre sem ser admin
- [ ] Gabarito impresso ou em segunda tela
- [ ] Alunos têm cópia de TASKS-DIAGNOSTICO.md e FICHA-ACHADO.md

Após a aula:

- [ ] Revisar fichas de achado com a turma
- [ ] Mostrar trechos de código de 2–3 tasks
- [ ] Preview da Fase 3 (correções)
- [ ] Destruir/resetar `db/marketplace.db` se necessário

---

## Pontuação sugerida (opcional)

| Critério | Pontos |
|----------|--------|
| Reproduziu a vulnerabilidade | 4 |
| Classificou OWASP corretamente | 2 |
| Identificou arquivo/trecho de código | 2 |
| Propôs correção adequada | 2 |
| **Total por task** | **10** |
| **Total geral (10 tasks)** | **100** |

---

*Gabarito do Instrutor — Marketplace Lab*
