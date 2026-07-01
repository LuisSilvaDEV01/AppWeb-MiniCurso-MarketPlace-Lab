# Deploy — Marketplace Lab (Fase 1: Diagnóstico Online)

Guia para o **instrutor** subir a versão insegura na web, para os alunos diagnosticarem sem instalar nada.

> **Importante:** O deploy online é **somente para a Fase 1 (diagnóstico)**. A Fase 2 (correção) é feita com `git clone` no PC do aluno.

---

## Visão geral do fluxo

```
FASE 1 — Diagnóstico (online)          FASE 2 — Correção (local)
─────────────────────────────          ───────────────────────────
Instrutor faz deploy                   Aluno faz git clone
Aluno abre o link                      npm install && npm start
Executa as 10 tasks                    Corrige vulnerabilidades
Preenche fichas de achado              Testa em localhost
```

---

## Opção 1 — Docker (recomendado para testar antes do deploy)

### Pré-requisitos
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado

### Subir localmente com Docker

```bash
docker compose up --build
```

Acesse: **http://localhost:3000**

Sem senha de acesso ao site — o Docker sobe aberto, igual ao `npm start` local.

### Parar

```bash
docker compose down
```

### Sem senha de proteção

Edite `docker-compose.yml` e remova ou deixe vazios `LAB_AUTH_USER` e `LAB_AUTH_PASSWORD`.

---

## Opção 2 — Render (deploy online para a turma)

### Por que Render e não Vercel?

| | Render | Vercel |
|---|--------|--------|
| Express contínuo | ✅ Suportado | ❌ Precisa refatorar para serverless |
| Sessões | ✅ Funciona | ❌ Problemático |
| SQLite em arquivo | ✅ OK (disco efêmero) | ❌ Não persiste |
| Docker | ✅ Suportado | Limitado |

### Passo a passo

#### 1. Subir o código para o GitHub

```bash
git init
git add .
git commit -m "Marketplace Lab — versão insegura para minicurso"
git remote add origin https://github.com/SEU-USUARIO/marketplace-lab.git
git push -u origin main
```

#### 2. Criar conta no Render

1. Acesse [render.com](https://render.com) e crie uma conta
2. Conecte sua conta do GitHub

#### 3. Criar Web Service

1. **Dashboard** → **New +** → **Web Service**
2. Conecte o repositório `marketplace-lab`
3. Configure:

| Campo | Valor |
|-------|-------|
| Name | `marketplace-lab` |
| Region | Oregon (US West) ou mais próximo |
| Branch | `main` |
| Runtime | **Docker** |
| Instance Type | Free |

4. Em **Environment Variables**, adicione:

| Key | Value | Obrigatório |
|-----|-------|-------------|
| `NODE_ENV` | `production` | Sim |
| `LAB_AUTH_USER` | `turma` (ou outro) | Recomendado |
| `LAB_AUTH_PASSWORD` | senha forte (ex: `Lab2026!Seg`) | Recomendado |

5. Clique em **Create Web Service**

#### 4. Aguardar o deploy

O Render vai:
1. Clonar o repo
2. Buildar o Dockerfile
3. Subir o container
4. Gerar uma URL: `https://marketplace-lab-xxxx.onrender.com`

#### 5. Testar antes da aula

Abra a URL e verifique:
- [ ] Login com `joao@email.com` / `123456` funciona
- [ ] `/admin` abre sem ser admin (Task 01)
- [ ] `/debug` expõe secrets (Task 08)
- [ ] HTTP Basic Auth pede senha (se configurou `LAB_AUTH_*`)

### Resetar o ambiente entre turmas

No plano free do Render:
- **Manual Deploy** → **Deploy latest commit** (reinicia o serviço)
- O banco é recriado a cada restart (seed roda no boot)

Ou suspenda o serviço quando não estiver em uso:
- **Settings** → **Suspend Service**

---

## Opção 3 — Rodar local (Fase 2 e desenvolvimento)

```bash
npm install
npm start
```

Acesse: **http://localhost:3000**

Sem variáveis `LAB_AUTH_*` → sem senha de proteção (ideal para correção local).

---

## Variáveis de ambiente

| Variável | Descrição | Quando usar |
|----------|-----------|-------------|
| `PORT` | Porta do servidor (padrão: 3000) | Render define automaticamente |
| `NODE_ENV` | `production` em deploy | Deploy online |
| `LAB_AUTH_USER` | Usuário do HTTP Basic Auth | Deploy online (recomendado) |
| `LAB_AUTH_PASSWORD` | Senha do HTTP Basic Auth | Deploy online (recomendado) |

---

## Proteção do deploy online

A senha HTTP Basic (`LAB_AUTH_*`) protege o **acesso à aplicação**, mas **não corrige** as vulnerabilidades internas — isso é intencional para o lab.

**O que ela faz:**
- Impede que qualquer pessoa na internet ache e use o lab
- Restringe acesso à turma (você passa usuário/senha)

**O que ela NÃO faz:**
- Não impede SQL Injection, XSS, etc. dentro da app (é o objetivo do curso)

### O que passar para os alunos (Fase 1)

```
Link: https://marketplace-lab-xxxx.onrender.com
Senha de acesso ao site: turma / Lab2026!Seg

Contas dentro da app:
  joao@email.com / 123456
  maria@email.com / 123456
```

---

## GitHub Codespaces (alternativa à Render)

Se preferir não deixar URL pública:

1. No GitHub, abra o repo → **Code** → **Codespaces** → **Create codespace**
2. No terminal do Codespace:

```bash
npm install
npm start
```

3. Aba **Ports** → clique em **3000** → **Open in Browser**

Cada aluno pode ter seu Codespace (mais isolado, mas exige conta GitHub).

---

## Troubleshooting

### Render: deploy falhou no build
- Verifique se o `Dockerfile` está na raiz do repo
- Confira os logs em **Logs** no dashboard do Render

### Render: app dorme (free tier)
- Após ~15 min sem uso, o serviço hiberna
- Primeiro acesso pode levar 30–60 segundos para acordar
- Avise os alunos: “se demorar, aguarde e recarregue”

### Docker: porta 3000 em uso
```bash
# Altere no docker-compose.yml:
ports:
  - "3001:3000"
```

### Senha Basic Auth não aparece
- Confirme que `LAB_AUTH_USER` e `LAB_AUTH_PASSWORD` estão definidos
- Reinicie o serviço após adicionar variáveis

---

## Segurança — lembrete final

- ✅ Deploy online **somente** para Fase 1 (diagnóstico)
- ✅ Use `LAB_AUTH_*` em produção do lab
- ✅ Suspenda o serviço após a turma
- ❌ Não deixe URL pública sem senha
- ❌ Não use dados reais
- ❌ Não ensine correções no ambiente online (use clone local)

---

*Deploy — Marketplace Lab — Minicurso de Desenvolvimento Seguro com IA*
