# TierIt: arquitetura

> Produto em [`spec.md`](spec.md), arquivo em [`format.md`](format.md), motivos em [`decisions.md`](decisions.md).

## Camadas

```
app ⇄ features ──► data ──► domain
        └────► design
```

A seta diz quem pode importar quem. `app` e `features` se conhecem (a casca monta as partes, as partes usam o estado). `domain` não importa ninguém: nem Vue, nem DOM, nem `fetch`. A única exceção em `design` é o `TDialog`, que lê de `app` se há menu aberto e se a pessoa pediu menos movimento.

| Camada | Regra |
|---|---|
| `domain` | Funções puras sobre `TierList`. Operações alteram o rascunho recebido. Tudo com teste. |
| `data` | Fronteira com o mundo: arquivo, banco, imagem. O que entra passa por `normalize()`. |
| `design` | Componentes sem regra de negócio e variáveis CSS. |
| `app` | O estado, as ações e a casca da página. |
| `features` | Uma pasta por parte da tela. |

## Estado

Um documento só: `list` em `src/app/store.ts`.

```ts
commit('mover tier', (draft) => moveTier(draft, id, index))
```

`commit(rótulo, mudança, chave?)` aplica, grava no histórico e agenda o salvamento. A `chave` junta mudanças seguidas do mesmo controle, para que digitar um nome vire um desfazer só.

O que não faz parte da lista (painel aberto, seleção, busca) mora em `ui` e `selection`. Preferência da pessoa (aparência, cursor, rolagem) mora em `settings.ts` e nunca entra no arquivo.

## Persistência

| Onde | O quê |
|---|---|
| IndexedDB `lists` | Uma linha por lista, sem as imagens |
| IndexedDB `assets` | Imagens pelo hash do conteúdo. Listas iguais dividem a mesma imagem |
| `localStorage` | Ajustes, última lista aberta e o rascunho de quem fechou a página no meio do salvamento |

Salva 400ms depois da última mudança. Imagem sem dono é apagada ao abrir a página.

## Arraste

`src/features/board/drag.ts`, com Pointer Events. Mouse arrasta depois de 5px; toque, depois de segurar 220ms (antes disso é rolagem). Segurar e soltar parado abre o menu.

Durante o gesto a lista não muda: `idsShown()` e `tiersShown()` mostram como ficaria, e o FLIP do `TransitionGroup` anima. O `commit` só acontece ao soltar.

Dois cuidados que já custaram defeito:

- Posição de cartão é lida com `offset*`, não com `getBoundingClientRect()`, que devolve o meio da animação.
- O cartão muda de pai no DOM ao trocar de tier. Por isso o `body` captura o ponteiro.

## Exportação

`src/features/export/renderer.ts` desenha num canvas com as mesmas contas do quadro (`src/domain/geometry.ts`): arranjo das imagens, enquadramento, quebra de texto, faixa do nome. Nada de fotografar o DOM.

Mudou a aparência do cartão ou da tier, mude nos dois lados e compare: `npm run shots -- --scene=quadro,exportar`.

## Sem internet

`public/sw.js`: página pela rede com cópia guardada; arquivos com hash pelo cache. O manifesto associa `.tierlist` ao app instalado.

## Dependências

| Pacote | Por quê |
|---|---|
| `vue` | Já era a base do repositório |
| `fflate` | ZIP pequeno e sem dependência. O `.tierlist` é um ZIP |
| `idb` | IndexedDB com promessas |
| `@lucide/vue` | Ícones, um a um |
| `@fontsource-variable/*` | Fontes no próprio site, sem pedir nada ao Google |

Arraste, seletor de cor, menus, diálogos e estado são nossos: cada biblioteca avaliada trazia mais código e uma aparência para desfazer.

TypeScript fica na 6.0 até o `vue-tsc` aceitar a 7.

## Testes

| Comando | Cobre |
|---|---|
| `npm test` | Domínio e formato do arquivo |
| `npm run e2e` | Fluxos no navegador, com mouse, teclado e toque de verdade |
| `npm run audit` | Vazamento, alvo de toque, contraste, nome acessível, texto cortado, em 7 larguras |
| `npm run shots` | Capturas para o olho |

Os três últimos usam o build de `dist/`: rode `npm run build` antes.

## Publicação

Push na `main` dispara o Workers Builds da Cloudflare, que publica `dist/` como arquivos estáticos (`wrangler.jsonc`). Não há servidor. O Worker ainda se chama `tryit`; veja [`deploy/README.md`](../deploy/README.md).
