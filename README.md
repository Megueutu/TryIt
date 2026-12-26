# TierIt

Monte tier list de qualquer coisa, numa página só. Sem conta, sem servidor: a lista é um arquivo seu.

- **Cada item é um objeto.** Várias imagens, nota, preço, etiquetas, o que você inventar. O que você define na lista vira padrão dos próximos itens.
- **Tudo muda de cara.** Tiers, cores, textura, fonte, formato do cartão, cursor, barra de rolagem, animação. A prévia é ao vivo.
- **Exporta** PNG, JPG, WebP, texto e `.tierlist`.
- **Funciona no dedo, no mouse e no teclado**, e sem internet depois de aberto.

## Rodar

Node.js 22.12 ou mais novo.

```sh
npm ci
npm run dev
```

| Comando | Faz |
|---|---|
| `npm run check` | Tipos, lint e testes de unidade |
| `npm run build` | Gera `dist/` |
| `npm run e2e` | Testes de fluxo no navegador |
| `npm run audit` | Auditoria visual em 7 larguras de tela |
| `npm run file -- lista.tierlist` | Confere um arquivo pelo terminal |

## O arquivo `.tierlist`

Um ZIP com `tierlist.json` e a pasta de imagens. Um JSON puro também abre, então dá para escrever uma lista à mão ou pedir para uma IA. Detalhes em [`docs/format.md`](docs/format.md).

## Desenvolver

Comece por [`CLAUDE.md`](CLAUDE.md): mapa do código, regras e fluxo, para gente e para IA. Produto em [`docs/spec.md`](docs/spec.md), visual em [`DESIGN.md`](DESIGN.md), arquitetura em [`docs/tech.md`](docs/tech.md), próximos passos em [`docs/roadmap.md`](docs/roadmap.md).

Push na `main` publica o site na Cloudflare.

## Licença

[Apache 2.0](LICENSE)
