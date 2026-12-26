# TierIt

Site de uma página para montar tier lists, sem backend nem login. Cada lista é um arquivo `.tierlist` do usuário. Cada item é um objeto com imagens, campos e notas, não só uma figura.

Vue 3 + TypeScript + Vite. Dados no navegador (IndexedDB). Deploy estático na Cloudflare.

## Mapa

| Caminho | O que é |
|---|---|
| `src/domain` | Modelo, operações e geometria. Puro: sem Vue, sem DOM. Tudo aqui tem teste. |
| `src/data` | IndexedDB, imagens, leitura e escrita do `.tierlist`. |
| `src/design` | Tokens, componentes base, cursores. Espelha o `DESIGN.md`. |
| `src/app` | Estado, ações, atalhos, casca da página. |
| `src/features` | Quadro, item, personalização, exportação, biblioteca, ajustes, menus. |
| `tests` | `unit` (Vitest) e `e2e` (Playwright). |
| `tools` | Capturas de tela, auditoria visual, ícones. |
| `labs/identity` | 15 tentativas de identidade em HTML puro, fora do build. Ver `docs/identity.md`. |

Leia antes de mexer: [`docs/spec.md`](docs/spec.md) (produto), [`DESIGN.md`](DESIGN.md) (visual), [`docs/tech.md`](docs/tech.md) (arquitetura), [`docs/format.md`](docs/format.md) (arquivo). O estado do trabalho está em [`docs/roadmap.md`](docs/roadmap.md) e o porquê das escolhas em [`docs/decisions.md`](docs/decisions.md).

## Comandos

```sh
npm run dev      # servidor local
npm run check    # tipos + lint + testes de unidade
npm run build    # tipos + build em dist/
npm run e2e      # fluxos no navegador (usa o build)
npm run audit    # auditoria visual automática em 7 tamanhos de tela
npm run shots    # capturas em .shots/ para revisar no olho
```

## Fluxo

1. **Dúvida de produto ou design**: não pare para perguntar. Use a skill `auto-grill`, responda com a sua própria recomendação e registre em `docs/decisions.md`. Só pergunte se a ação for irreversível ou sair do que foi pedido.
2. **Mudança de interface**: só está pronta depois da skill `visual-review` (capturar, olhar, listar defeitos, corrigir, repetir) e de `npm run audit` sem erros.
3. **Trabalho contínuo**: a skill `feature-loop` pega o próximo item do roadmap e vai até o push.

## Git

- Commit direto na `main`, sem PR. Um commit por mudança lógica, pequeno.
- Mensagem convencional em inglês, minúscula, no imperativo, sem ponto final: `feat: add tier reordering`. Tipos: `feat fix refactor perf test docs build ci chore`.
- **Push na `main` publica em produção** (Cloudflare Workers Builds). Antes do push: `npm run check && npm run build`. Se mexeu na interface, também `npm run e2e` e `npm run audit`.
- Nunca reescreva o histórico da `main`.

## Regras de código

- Toda mudança na lista passa por `commit()` (`src/app/store.ts`). É o que garante desfazer e salvamento automático.
- Ação nova entra em `src/app/actions.ts` uma vez só. Menu de contexto, paleta de comandos e atalhos leem dali.
- O que aparece no quadro também aparece na exportação. Mudou `ItemCard.vue` ou `TierRow.vue`, mude `src/features/export/renderer.ts`. A geometria comum mora em `src/domain/geometry.ts`.
- Mudou o formato: suba `FORMAT_VERSION`, escreva a migração, o teste e atualize `docs/format.md`. Arquivo antigo abre sempre.
- Cor, espaço, raio e duração vêm de variável CSS. Valor solto em componente é defeito.
- Texto da interface em português do Brasil, curto, dizendo o que acontece.
- Dependência nova precisa se pagar: registre o motivo em `docs/tech.md`.
