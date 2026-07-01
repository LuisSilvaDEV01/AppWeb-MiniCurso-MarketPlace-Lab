# ⚠️ AVISO — AMBIENTE DE LABORATÓRIO

Esta aplicação foi criada **propositalmente com vulnerabilidades de segurança** para fins educacionais.

## Uso permitido

| Contexto | Permitido? |
|----------|------------|
| Localhost no PC do aluno (Fase 2 — correção) | ✅ Sim |
| Deploy online **com senha** e **só durante a turma** (Fase 1) | ✅ Sim, com cuidado |
| Docker local / Codespaces isolado | ✅ Sim |
| Internet pública sem proteção | ❌ Não |
| Produção / dados reais | ❌ Não |

## NÃO FAÇA ISSO

- ❌ Não deixe URL pública sem senha (`LAB_AUTH_*`)
- ❌ Não mantenha o deploy ativo após o minicurso
- ❌ Não coloque dados reais de usuários
- ❌ Não reutilize padrões deste código em projetos reais

## FAÇA ISSO

- ✅ **Fase 1:** alunos acessam o link online só para diagnosticar
- ✅ **Fase 2:** alunos clonam o repo e corrigem no PC local
- ✅ Use senha HTTP Basic Auth no deploy online
- ✅ Suspenda o serviço (Render) após a turma
- ✅ Use apenas contas de teste do seed

## Fluxo recomendado

```
Deploy online (instrutor)  →  Diagnóstico (alunos)  →  Suspende deploy
git clone (alunos)         →  Correção local        →  Fim do lab
```

Veja [docs/DEPLOY.md](docs/DEPLOY.md) e [docs/CHECKLIST-INSTRUTOR.md](docs/CHECKLIST-INSTRUTOR.md).

**Autor:** Minicurso — Desenvolvimento Seguro de Aplicações Web com IA
