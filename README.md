# Marketplace Lab — Minicurso de Desenvolvimento Seguro com IA

Aplicação web de marketplace **propositalmente insegura** para fins educacionais.

## ⚠️ Aviso

Esta aplicação contém vulnerabilidades de segurança **de propósito**. Leia [AVISO-LAB.md](AVISO-LAB.md).

---

## Fluxo do minicurso (2 fases)

| Fase | Onde | O que fazer |
|------|------|-------------|
| **1 — Diagnóstico** | App online (link do instrutor) | Explorar, executar as [10 tasks](docs/TASKS-DIAGNOSTICO.md), preencher fichas |
| **2 — Correção** | `git clone` no seu PC | Corrigir vulnerabilidades no código, testar em localhost |

```
Fase 1: abrir link → diagnosticar          Fase 2: git clone → consertar
```

---

## Para alunos

### Fase 1 — Diagnóstico (sem instalar nada)

O instrutor vai passar:
- Link da aplicação online
- Senha de acesso ao site (se houver)
- Contas de teste

Siga o roteiro: [docs/TASKS-DIAGNOSTICO.md](docs/TASKS-DIAGNOSTICO.md)

### Fase 2 — Correção (no seu PC)

```bash
git clone https://github.com/SEU-USUARIO/marketplace-lab.git
cd marketplace-lab
npm install
npm start
```

Acesse: **http://localhost:3000**

Corrija as vulnerabilidades e valide localmente. Use [docs/PROMPTS-IA.md](docs/PROMPTS-IA.md) para auxiliar.

---

## 3 formas de rodar

### 1. Local (Fase 2 — correção)

```bash
npm install
npm start
```

### 2. Docker (instrutor ou aluno)

```bash
docker compose up --build
```

Acesse: **http://localhost:3000** (sem senha — site aberto)

### 3. Deploy online (instrutor — Fase 1)

Guia completo: **[docs/DEPLOY.md](docs/DEPLOY.md)**

Resumo: deploy no **Render** com Docker + senha `LAB_AUTH_*`.

---

## Contas de teste (dentro da app)

| Email | Senha | Perfil |
|-------|-------|--------|
| admin@loja.com | admin123 | admin |
| joao@email.com | 123456 | user |
| maria@email.com | 123456 | user |

## Produtos de exemplo

| Produto | Preço |
|---------|-------|
| Fone Bluetooth | R$ 150,00 |
| Teclado Mecânico | R$ 350,00 |
| Notebook Pro 15 | R$ 2.500,00 |

---

## Documentação

| Arquivo | Público | Conteúdo |
|---------|---------|----------|
| [TASKS-DIAGNOSTICO.md](docs/TASKS-DIAGNOSTICO.md) | Alunos | 10 tasks hands-on |
| [FICHA-ACHADO.md](docs/FICHA-ACHADO.md) | Alunos | Template de relatório |
| [PROMPTS-IA.md](docs/PROMPTS-IA.md) | Alunos | Prompts para IA |
| [DEPLOY.md](docs/DEPLOY.md) | Instrutor | Deploy no Render/Docker |
| [CHECKLIST-INSTRUTOR.md](docs/CHECKLIST-INSTRUTOR.md) | Instrutor | Antes/durante/depois da aula |
| [GABARITO-INSTRUTOR.md](docs/GABARITO-INSTRUTOR.md) | Instrutor | Respostas (não distribuir antes) |

---

## Estrutura do projeto

```
├── server.js              → Servidor Express
├── Dockerfile             → Container para deploy
├── docker-compose.yml     → Rodar com Docker localmente
├── render.yaml            → Blueprint Render (opcional)
├── routes/                → Rotas da API (vulneráveis)
├── middleware/
│   ├── auth.js            → Autenticação fraca
│   └── lab-gate.js        → Senha opcional para deploy online
├── db/                    → SQLite (schema + seed)
├── public/                → Frontend HTML/CSS/JS
└── docs/                  → Material do minicurso
```

---

## Endpoints úteis para o lab

| URL | Descrição |
|-----|-----------|
| `/` | Vitrine de produtos |
| `/admin` | Painel admin (sem proteção) |
| `/debug` | Endpoint de debug (dados sensíveis) |
| `/api/config` | Configuração exposta |
| `/api/orders` | API de pedidos |
| `/admin/api/users` | Lista usuários com senhas |

---

## Variáveis de ambiente (deploy)

| Variável | Descrição |
|----------|-----------|
| `PORT` | Porta (Render define automaticamente) |
| `LAB_AUTH_USER` | Usuário HTTP Basic Auth (deploy online) |
| `LAB_AUTH_PASSWORD` | Senha HTTP Basic Auth (deploy online) |

---

## Licença

MIT — Uso educacional.
