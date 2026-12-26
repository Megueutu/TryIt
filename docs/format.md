# Formato `.tierlist`

> Versão 1. Tipos em `src/domain/model.ts`, leitura em `src/data/archive.ts`, conserto em `src/domain/normalize.ts`.

Um `.tierlist` é um ZIP comum. Dá para trocar a extensão para `.zip` e abrir.

```
pizzas.tierlist
├── tierlist.json      # a lista inteira, em JSON legível
└── images/            # uma cópia de cada imagem usada
    ├── 3f9a1c….webp
    └── b07e42….png
```

Um arquivo só com o JSON, sem ZIP, também abre com a mesma extensão. Serve para listas sem imagem escritas à mão, por script ou por IA.

MIME: `application/vnd.tierit.tierlist+zip`.

## `tierlist.json`

Só `items` ou `tiers` precisa existir. O que faltar recebe o padrão.

| Chave | Tipo | Conteúdo |
|---|---|---|
| `format` | `"tierit"` | Identifica o formato |
| `version` | número | Versão do formato |
| `id`, `createdAt`, `updatedAt` | texto | Identidade e datas ISO 8601 |
| `title`, `description` | texto | |
| `tiers` | lista | `{ id, label, description, color, items: [id] }`, de cima para baixo |
| `pool` | `[id]` | Itens sem tier |
| `items` | objeto | `{ [id]: Item }` |
| `fields` | lista | Campos que todo item tem |
| `card` | objeto | Estilo padrão dos cartões |
| `theme` | objeto | Tema do quadro |

### Item

| Chave | Tipo | Conteúdo |
|---|---|---|
| `name`, `subtitle`, `notes` | texto | |
| `emoji` | texto | Aparece grande quando não há imagem |
| `images` | lista | `{ asset, fit: "cover"\|"contain", x, y, zoom }`. `asset` é o nome em `images/`; `x` e `y` são o foco, de 0 a 1; `zoom` vai de 1 a 5 |
| `values` | objeto | `{ [id do campo]: valor }` |
| `style` | objeto | Parte de `card` que muda só neste item |

### Campo

`{ id, name, type, default, options, max, unit }`

| `type` | Valor |
|---|---|
| `rating` | número de 0 a `max` (até 10) |
| `number` | número ou `null` |
| `text`, `link` | texto |
| `select` | texto, um de `options` |
| `tags` | lista de textos |
| `date` | `"AAAA-MM-DD"` |
| `boolean` | `true` ou `false` |

### Cartão

`shape` (`square`, `portrait`, `landscape`, `circle`), `label` (`none`, `below`, `overlay`), `arrange` (`auto`, `cover`, `columns`, `grid`, `diagonal`), `fill` (cor ou `""`), `frame` (sim/não), `badge` (id de campo ou `""`).

### Tema

`preset` (`auto`, `papel`, `noite`, `salvia`, `argila`, `mar`, `caderno`, `ameixa`, `classico`), cores `background`, `surface`, `line`, `text` (`""` usa a do tema pronto), `pattern` (`none`, `dots`, `grid`, `lines`), `font` (`dm-sans`, `bricolage`, `fraunces`, `jetbrains`), `labelStyle` (`block`, `badge`, `plain`), e medidas em px: `labelWidth`, `lineWidth`, `radius`, `rowGap`, `cardGap`, `cardSize`.

## Regras de leitura

1. Cor é `#RRGGBB` ou `#RGB`. Inválida vira o padrão.
2. Número fora da faixa é trazido para dentro dela.
3. Item em dois lugares fica no primeiro. Item em nenhum vai para o banco.
4. Id citado que não existe em `items` é ignorado, com aviso.
5. Chave desconhecida é mantida e volta ao salvar.
6. Versão mais nova abre com aviso.
7. Conteúdo acima de 400 MB descompactado é recusado.
