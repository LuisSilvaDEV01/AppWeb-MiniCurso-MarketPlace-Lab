# Prompts de IA — Marketplace Lab

Prompts prontos para usar com ChatGPT, Claude, Cursor ou outra IA durante o minicurso.

---

## Prompts gerais

### 1. Varredura completa do repositório

```
Analise este repositório de uma aplicação web Node.js + Express + SQLite.
Liste todas as vulnerabilidades que encontrar, classificando pelo OWASP Top 10 2021.
Para cada uma, informe: arquivo, linha aproximada, como explorar e como corrigir.
```

### 2. Checklist de Broken Access Control

```
Esta é uma API REST de marketplace. Gere um checklist de testes manuais
focados em Broken Access Control (A01). Inclua testes para:
- rotas admin
- IDOR em recursos por ID
- escalação de privilégio
- operações sem autenticação
```

### 3. Revisão de autenticação

```
Revise os arquivos routes/auth.js e middleware/auth.js desta aplicação.
Identifique problemas em:
- armazenamento de senha
- SQL injection
- gestão de sessão
- mass assignment no registro
```

---

## Prompts por task

### Task 01 — Admin na URL

```
Por que uma rota /admin é insegura se o link não aparece no menu do site?
Explique o conceito de "security by obscurity" e como corrigir no Express.js.
```

### Task 02 — API admin

```
O endpoint GET /admin/api/users retorna todos os usuários com senhas.
Isso é um problema de Broken Access Control? Explique o ataque e mostre
como implementar middleware requireAdmin no Express.
```

### Task 03 — IDOR

```
No endpoint GET /api/orders/:id, qualquer usuário autenticado pode ver
qualquer pedido trocando o ID. Explique IDOR (Insecure Direct Object Reference),
dê um exemplo de ataque e mostre a correção em Node.js/SQLite.
```

### Task 04 — Manipulação de preço

```
O checkout envia o preço do produto no body do POST /api/orders e o servidor aceita.
Mostre como um atacante pode comprar um produto de R$ 2500 por R$ 1.
Depois, mostre a correção: o servidor deve buscar o preço no banco de dados.
```

### Task 05 — SQL Injection

```
O login usa esta query:
SELECT * FROM users WHERE email='${email}' AND password='${password}'

Explique por que é vulnerável a SQL Injection.
Mostre o payload ' OR '1'='1' -- e a correção com prepared statements.
```

### Task 06 — Senhas em texto plano

```
As senhas estão armazenadas em texto plano na coluna password da tabela users.
Explique os riscos e mostre como implementar bcrypt no registro e login com Node.js.
```

### Task 07 — XSS

```
A página product.html usa innerHTML para renderizar descrições e avaliações.
Explique XSS armazenado (Stored XSS), mostre um payload de teste e como corrigir
usando textContent e sanitização.
```

### Task 08 — Dados sensíveis

```
A aplicação tem endpoints /debug e /api/config que expõem secrets,
e o handler de erro retorna stack traces. Liste todos os problemas
de information disclosure e como corrigir cada um.
```

### Task 09 — Checkout sem login

```
O endpoint POST /api/orders aceita pedidos sem autenticação (user_id = null).
Por que isso é um problema? Mostre como adicionar middleware requireAuth no Express.
```

### Task 10 — Escalação de privilégio

```
O endpoint POST /api/auth/register aceita um campo "role" no body,
e PATCH /api/auth/me permite alterar o role. Explique mass assignment
e mostre como corrigir usando whitelist de campos no servidor.
```

---

## Prompts para a fase de correção (Fase 3)

### Correção guiada

```
Vou te passar uma vulnerabilidade encontrada no meu código.
Valide se a correção que proponho está correta e completa.
Não aceite correções apenas no frontend — a segurança deve ser no servidor.

Vulnerabilidade: [descreva]
Minha correção proposta: [cole o código]
```

### Priorização de correções

```
Encontrei estas 10 vulnerabilidades no meu marketplace [liste].
Ajude-me a priorizar as correções por risco (impacto x facilidade de exploração).
Sugira a ordem ideal de implementação.
```

### Geração de testes

```
Para a vulnerabilidade de IDOR em GET /api/orders/:id, gere testes
automatizados com Jest + Supertest que verifiquem:
1. Usuário A não acessa pedido do usuário B (403)
2. Usuário A acessa seu próprio pedido (200)
3. Admin acessa qualquer pedido (200)
```

---

## Prompts para discussão em grupo

### Validação crítica

```
A IA sugeriu esta correção para SQL Injection no meu login:
[cole a sugestão da IA]

Analise criticamente: a correção é suficiente? Há edge cases?
O que mais deveria ser feito além de prepared statements?
```

### Comparar abordagens

```
Para proteger rotas admin em Express, compare estas abordagens:
1. Middleware requireAdmin em cada rota
2. router.use(requireAdmin) no router admin
3. Verificação inline no handler

Qual é a melhor prática e por quê?
```

---

## Dicas para o instrutor

1. **Incentive validação:** A IA pode errar. O aluno deve reproduzir o achado na app.
2. **Peça evidências:** "Cole o trecho de código que a IA apontou e confirme no arquivo."
3. **Discuta limites:** IA é boa para encontrar padrões, mas não substitui teste manual.
4. **Use para correção:** Na Fase 3, a IA acelera patches — mas o aluno deve revisar.

---

*Prompts de IA — Marketplace Lab*
