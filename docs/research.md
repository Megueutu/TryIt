# TierIt: pesquisa

> Dezembro de 2026. O que existe, o que dá para aprender e o que virou decisão. Conclusões tiradas de listagens e documentação, sem teste com usuário.

## Sites e projetos de tier list

| Quem | O que faz bem | O que falta | Fonte |
|---|---|---|---|
| TierMaker | Virou o padrão: linhas de S a F, arrastar imagem, modelos da comunidade | Anúncios no site. No app, sem marca d'água, alta resolução e tamanho próprio são pagos | [app](https://tiermaker.com/app/), [sobre](https://tiermaker.com/about/) |
| Tiers (silverweed) | JSON com as imagens dentro, reabre em outra máquina | Item é só imagem | [repo](https://github.com/silverweed/tiers) |
| TierAway | Modelo com estrutura e imagens em um JSON só | Mesmo limite | [repo](https://github.com/cassiancc/TierAway) |
| OpenTierBoy | Sem login, sem rastreio, tudo local | Não achei formato de arquivo próprio | [ficha](https://alternativeto.net/software/opentierboy/about) |
| Visme, CapCut | Exportação bonita, muitos modelos | Editor genérico, download preso ao plano | [Visme](https://www.visme.co/tier-list-maker/) |

**O que ninguém entrega junto:** arquivo próprio que é seu, item com informação de verdade (campos, notas, várias imagens) e exportação em alta sem pagar. É aí que o TierIt entra.

## Problemas que vamos evitar

- **Banco longe das tiers.** Com muitos itens, arrastar do fim da página até o S cansa. O banco fica fixo embaixo.
- **Celular como sobra.** Arrastar briga com a rolagem. Toque longo ergue o cartão, e tocar no item mostra botões "Mover para S, A, B…".
- **Imagem cortada errado.** Cada imagem tem ponto de foco e zoom.
- **Perder tudo ao fechar a aba.** Salva sozinho.

## Arquivo próprio

- App instalado pode registrar extensão com `file_handlers` e receber por `launchQueue`. Só em navegador Chromium de computador. [MDN](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Associate_files_with_your_PWA), [Chrome](https://developer.chrome.com/docs/capabilities/web-apis/file-handling)
- Nos outros: abrir pelo botão ou soltar o arquivo na página, e salvar como download.

## Acessibilidade do arraste

- WCAG 2.5.7: tudo que se arrasta precisa também funcionar com clique ou toque simples. Teclado é um requisito à parte. [W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements)
- Decisão: menu "Mover para", botões na ficha e teclas `1` a `9`.

## Repositório para IA

- `CLAUDE.md` curto, porque ele entra em toda sessão. Procedimento longo vira skill, que carrega sob demanda.
- Laço de verificação empacotado em skill: a IA confere o próprio trabalho com teste e captura antes de seguir. [Anthropic](https://claude.com/blog/building-verification-loops-in-claude-code-with-skills)
- "Grill me", de Matt Pocock: a IA entrevista até fechar a árvore de decisões. Aqui ele responde a si mesmo e registra. [skill](https://www.aihero.dev/use-the-grill-me-skill-k029d)
