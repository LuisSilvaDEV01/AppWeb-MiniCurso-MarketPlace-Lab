# Checklist do Instrutor — Marketplace Lab

Use este checklist antes, durante e depois de cada turma.

---

## Antes da aula (1–2 dias antes)

### Deploy online (Fase 1)

- [ ] Código no GitHub (branch `main` com versão **insegura**)
- [ ] Deploy no Render criado e funcionando ([guia](DEPLOY.md))
- [ ] Variáveis `LAB_AUTH_USER` e `LAB_AUTH_PASSWORD` configuradas
- [ ] URL do deploy anotada: `https://__________________.onrender.com`
- [ ] Senha de acesso ao site anotada (Basic Auth): `____ / ____`

### Teste das 10 vulnerabilidades no ambiente online

- [ ] **Task 01** — `/admin` abre como user comum
- [ ] **Task 02** — `/admin/api/users` retorna senhas
- [ ] **Task 03** — IDOR: Maria vê pedido de João
- [ ] **Task 04** — Preço manipulado (Notebook por R$ 1)
- [ ] **Task 05** — SQLi no login (`' OR '1'='1' --`)
- [ ] **Task 06** — Senhas em texto plano visíveis
- [ ] **Task 07** — XSS em avaliação de produto
- [ ] **Task 08** — `/debug` e `/api/config` expõem secrets
- [ ] **Task 09** — Pedido sem login
- [ ] **Task 10** — Registro com `"role": "admin"`

### Material para os alunos

- [ ] Link do deploy + senha Basic Auth preparados (slide ou mensagem)
- [ ] [TASKS-DIAGNOSTICO.md](TASKS-DIAGNOSTICO.md) distribuído
- [ ] [FICHA-ACHADO.md](FICHA-ACHADO.md) distribuído (ou cópia editável)
- [ ] Link do repositório GitHub para Fase 2
- [ ] [GABARITO-INSTRUTOR.md](GABARITO-INSTRUTOR.md) revisado (não enviar aos alunos antes)

### Ambiente local (para você demonstrar Fase 2)

- [ ] `git clone` + `npm install` + `npm start` funcionando no seu PC
- [ ] (Opcional) Docker: `docker compose up --build` testado

---

## No dia da aula

### Abertura (10 min)

- [ ] Explicar: app **propositalmente insegura**, só para lab
- [ ] Passar link online + senha Basic Auth
- [ ] Passar contas de teste da app (`joao@email.com` / `123456`)
- [ ] Reforçar: **não usar padrões desta app em projetos reais**

### Fase 1 — Diagnóstico online (~2h)

| Bloco | Tasks | Tempo |
|-------|-------|-------|
| Aquecimento | 01, 02, 09 | ~40 min |
| Acesso e dados | 03, 06, 08 | ~40 min |
| Fraude e injection | 04, 05, 10 | ~50 min |
| XSS + revisão | 07 + fichas | ~30 min |

- [ ] Alunos conseguiram acessar o link (se Render free, avisar sobre cold start)
- [ ] Circular pela sala / chat para dúvidas
- [ ] Usar dicas do [GABARITO-INSTRUTOR.md](GABARITO-INSTRUTOR.md) se alguém travar

### Transição para Fase 2 (~10 min)

- [ ] Explicar: diagnóstico foi na app online; **correção será no código local**
- [ ] Passar link do repositório GitHub
- [ ] Mostrar estrutura: `routes/`, `middleware/`, `public/js/`
- [ ] Demonstrar `git clone` + `npm install` + `npm start` no seu PC

### Fase 2 — Correção local (pode ser na aula ou homework)

- [ ] Alunos clonam o repo
- [ ] Corrigem vulnerabilidades uma a uma
- [ ] Usam [PROMPTS-IA.md](PROMPTS-IA.md) para auxiliar
- [ ] Validam que o patch funciona em localhost

### Encerramento (10 min)

- [ ] Revisar 2–3 vulnerabilidades em grupo (mostrar código + correção)
- [ ] Coletar fichas de achado
- [ ] Combinar prazo da Fase 2 se for homework

---

## Depois da aula

### Desativar ambiente online

- [ ] **Render:** Settings → **Suspend Service** (ou delete o service)
- [ ] Anotar data de suspensão: ___________
- [ ] Confirmar que a URL não responde mais (ou só com senha, se manteve)

### Reset para próxima turma

- [ ] Se for reutilizar o mesmo deploy: **Manual Deploy** no Render (reinicia com seed limpo)
- [ ] Ou criar novo Web Service com senha diferente

### Avaliação (opcional)

- [ ] Revisar fichas de achado dos alunos
- [ ] Pontuar conforme critérios do gabarito (10 pts por task)
- [ ] Feedback sobre correções da Fase 2

---

## Credenciais — modelo para enviar aos alunos

Copie e preencha antes da aula:

```
═══════════════════════════════════════════
  MARKETPLACE LAB — FASE 1: DIAGNÓSTICO
═══════════════════════════════════════════

🔗 Link da aplicação:
   https://marketplace-lab-xxxx.onrender.com

🔐 Senha de acesso ao site (HTTP Basic Auth):
   Usuário: turma
   Senha:   Lab2026!Seg

👤 Contas dentro da aplicação:
   joao@email.com / 123456  (cliente)
   maria@email.com / 123456 (cliente)
   admin@loja.com / admin123 (admin — use só para comparar)

📋 Material:
   - 10 tasks: docs/TASKS-DIAGNOSTICO.md
   - Ficha de achado: docs/FICHA-ACHADO.md

⚠️  Esta aplicação é PROPOSITALMENTE insegura.
    Use apenas para o exercício do minicurso.

═══════════════════════════════════════════
  FASE 2: após o diagnóstico, faça git clone
  e corrija no seu PC (link será enviado).
═══════════════════════════════════════════
```

---

## Emergências

| Problema | Solução rápida |
|----------|----------------|
| Render fora do ar | Usar seu localhost + ngrok temporário, ou Codespaces |
| Aluno não instala Node (Fase 2) | GitHub Codespaces com `npm start` |
| App online “consertada” por engano | Redeploy do commit inseguro original |
| Senha Basic vazou | Trocar `LAB_AUTH_PASSWORD` no Render e redeploy |
| Cold start muito lento | Pedir para aguardar 60s e recarregar; ou upgrade pago |

---

*Checklist do Instrutor — Marketplace Lab*
