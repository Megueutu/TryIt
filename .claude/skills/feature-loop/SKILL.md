---
name: feature-loop
description: Laço autônomo de desenvolvimento do TierIt. Use quando pedirem para continuar sozinho, "segue o roadmap", "vai fazendo" ou para trabalhar sem supervisão.
---

# Laço autônomo

Repita enquanto houver item e orçamento:

1. **Situar.** `git log --oneline -15`, `docs/roadmap.md` e `docs/decisions.md`. Rode `npm run check` para saber se o ponto de partida está são.
2. **Escolher.** Primeiro defeito conhecido, depois o primeiro item aberto da fase atual. Um por volta.
3. **Decidir.** Skill `auto-grill` se houver algo em aberto.
4. **Construir.** Domínio e teste primeiro, interface depois, com a skill `design-qa`.
5. **Provar.** `npm run check && npm run build && npm run e2e`. Interface mexida: skill `visual-review`.
6. **Entregar.** Commits pequenos no padrão do `CLAUDE.md`, push na `main`, conferir o CI.
7. **Realimentar.** Marque o item, escreva o que aprendeu e acrescente o que descobriu que falta. Quem ler o roadmap amanhã precisa conseguir continuar sem esta conversa.

Pare e avise se o mesmo problema resistir a três tentativas diferentes, se faltar acesso ou se o próximo passo for irreversível. Nunca desligue um teste para passar.
