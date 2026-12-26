---
name: visual-review
description: Ciclo de revisão visual com capturas reais. Use depois de qualquer mudança de interface, ou quando pedirem para revisar, polir ou conferir responsividade. A mudança só está pronta quando uma rodada inteira não acha defeito.
---

# Revisão visual

Ler o CSS não é revisar. Só conta o que você viu renderizado.

1. `npm run build && npm run shots`. Cenas e tamanhos ficam em `tools/scenes.mjs`. Tela nova pede cena nova.
2. **Abra as imagens** de `.shots/` com a ferramenta de leitura. Comece pelo celular (360), depois 768, 1280 e 1600, no claro e no escuro. Amplie o que parecer suspeito (`npm run shots -- --scene=nome --zoom=3`).
3. **Liste os defeitos** com a skill `design-qa` na mão: onde, o que está errado, o que deveria ser. Se a lista saiu vazia de primeira, olhe de novo como alguém que quer reprovar.
4. `npm run audit`: vazamento horizontal, alvo pequeno, texto cortado, fonte miúda, contraste baixo, botão sem nome. Zero erros.
5. **Corrija a causa** no token ou no componente base, não na tela.
6. Repita até uma rodada limpa. Depois rode `npm run e2e`.
7. Anote no `docs/roadmap.md` o que ficou para depois, com motivo.

Mudança no quadro: compare também a captura do quadro com a imagem exportada, lado a lado.
