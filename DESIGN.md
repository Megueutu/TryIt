# TierIt: DESIGN.md

> Fonte da verdade visual. O código espelha este arquivo em `src/design/tokens.css`. Mudou aqui, mude lá, e vice-versa.
> Direção: **Papel e tinta**. Herdada do TryIT: papel creme, contorno de tinta de 2px, sálvia como cor de ação e botões que afundam. Aqui ela vira uma bancada de papel onde você empilha cartões.

## 1. Princípios

1. **Tinta contorna, papel preenche.** A forma vem da linha de 2px, não de sombra nem de degradê.
2. **Sombra é espessura.** O que se aperta tem 3px de lateral e afunda ao toque. Nada de desfoque.
3. **A cor é das tiers.** A interface usa papel, tinta e sálvia. Cor forte só no quadro, onde ela significa posição.
4. **O quadro é a página.** Nada de texto de apresentação ou explicação acima dele.
5. **O que você vê é o que sai.** Quadro e imagem exportada usam a mesma geometria e o mesmo tema.

## 2. Cor

### 2.1 Interface
| Token | Papel (claro) | Noite (escuro) | Uso |
|---|---|---|---|
| `--bg` | `#F4EFE4` | `#1A1F1B` | Fundo da página |
| `--surface` | `#FFFDF6` | `#242A25` | Painéis, menus, botões |
| `--surface-muted` | `#EEE9DD` | `#2F3730` | Campos, trilhos, hover |
| `--surface-press` | `#E2DCCC` | `#3B443C` | Pressionado, selecionado |
| `--text` | `#252D28` | `#F3EEE1` | Texto principal |
| `--text-2` | `#59635C` | `#B4BDB3` | Metadados |
| `--line` | `#303B33` | `#5F6E63` | Contorno de 2px |
| `--line-soft` | `#D5CEBD` | `#38413A` | Divisor interno de 1px |
| `--edge` | `#303B33` | `#0C0F0D` | Lateral dos botões |
| `--action` | `#B6CAA9` | `#B6CAA9` | Botão principal, ligado, seleção |
| `--on-action` | `#252D28` | `#1A211C` | Texto sobre a sálvia |
| `--focus` | `#446F59` | `#B6CAA9` | Anel de foco de 3px |
| `--danger` | `#A63D2F` | `#F0A08F` | Texto de ação destrutiva |

Contraste mínimo: 4.5:1 em texto, 3:1 em contorno de controle e ícone.

### 2.2 Paleta das tiers ("Horta", padrão)
| S | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| `#E9A08F` | `#F0BE86` | `#F2DC93` | `#B6CAA9` | `#A5C4C9` | `#B9B7D6` | `#D3CBBB` |

A cor do texto do rótulo é calculada (tinta ou papel, o que contrastar mais). Outras paletas moram em `src/domain/themes.ts`.

## 3. Tipografia

DM Sans na interface inteira. As fontes da lista (Bricolage Grotesque, Fraunces, JetBrains Mono) só mudam o quadro.

| Token | Tamanho / linha / peso / espaçamento |
|---|---|
| `wordmark` | 22 / 24 / 800 / -0.06em |
| `title-l` | 22 / 28 / 700 / -0.03em |
| `title-m` | 17 / 24 / 700 / -0.02em |
| `body` | 15 / 22 / 450 / 0 |
| `label` | 14 / 20 / 600 / -0.005em |
| `caption` | 13 / 18 / 500 / 0, `--text-2` |

- 13px é o piso na interface. Campo de texto usa 16px em tela de toque, senão o iOS dá zoom.
- Número que muda usa `tabular-nums`.
- Rótulo de tier: peso 800, tamanho calculado para caber, de 13 a 30px.

## 4. Espaço, raio, tamanho

- Grade de 4: `4 8 12 16 20 24 32 40`.
- Raios: `sm 6` (cartão pequeno, etiqueta), `md 10` (botão, campo), `lg 14` (painel, tier), `xl 20` (folha, diálogo), `full`. Raio de dentro = raio de fora menos o espaço entre eles.
- Controle: 40px com mouse, 48px com toque (`pointer: coarse`). Alvo de toque nunca menor que 44px.
- Ícones: Lucide, traço 2, 18px em botão, 16px em menu.
- Áreas seguras: barra de cima, barra de baixo, folhas e avisos somam `env(safe-area-inset-*)`.

## 5. Superfícies

| Superfície | Receita |
|---|---|
| Painel | `--surface`, borda 2px `--line`, raio `lg` |
| Botão | painel com raio `md` + lateral `0 3px 0 --edge`; ativo desce 2px e a lateral vira 1px |
| Botão principal | igual, com `--action`. Um por área visível |
| Botão fantasma | sem borda; hover `--surface-muted` |
| Campo | `--surface-muted`, borda 2px transparente; foco pinta a borda com `--focus` |
| Flutuante (menu, dica, aviso) | painel + lateral `0 4px 0` tinta a 18% |
| Folha (celular) | painel colado embaixo, raio `xl` em cima, alça de arraste |
| Cartão erguido | escala 1.06, inclina com a velocidade, lateral de 10px a 16% |

## 6. Movimento

| Token | Valor | Uso |
|---|---|---|
| `--fast` | 120ms `ease-out` | hover, pressionar |
| `--base` | 220ms `cubic-bezier(.2,.8,.2,1)` | painel, menu, cartões se ajeitando |
| `--spring` | 420ms, mola em `linear()` | pousar cartão, abrir folha |

Movimento explica de onde veio e para onde foi. Nada em laço decorativo. Com `prefers-reduced-motion` ou "Movimento: reduzido", tudo vira troca direta.

## 7. Toque da casa

- **Cursor** próprio, desenhado em tinta e papel (seta, mão, pegar, segurar, texto). Dá para trocar por "do sistema".
- **Barra de rolagem** própria: polegar de tinta com contorno de papel. Opções: tátil, fina, do sistema.
- **Menu de contexto** próprio em item, tier, banco e fundo. `Shift` + botão direito abre o do navegador. No celular, toque longo abre como folha.
- Aviso: no computador ocupa o vazio ao lado da marca; no celular, logo abaixo da barra de cima. Nunca em cima de botão.
- Nome no cartão: faixa de 24px, ou 36px quando o nome pede duas linhas. A imagem fica acima da faixa, nunca atrás dela. Texto que não cabe nem no tamanho mínimo termina em reticências.
- Dica, seletor, controle deslizante, cor, interruptor, diálogo e aviso são nossos. Nada de `alert`, `confirm` ou `<select>` cru.

## 8. Não fazer

- Sombra desfocada, vidro, degradê, brilho.
- Etiqueta em maiúsculas espaçadas acima de título; borda colorida só de um lado; emoji como ícone da interface.
- Ação que só existe em hover, só no arraste ou só no menu de contexto.
- Dois botões principais disputando a mesma área.
- Confirmar o que dá para desfazer. Apague e ofereça "Desfazer".
