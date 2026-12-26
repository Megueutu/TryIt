# TierIt: decisões

> Registro da auto-entrevista (skill `auto-grill`). Uma linha por decisão. Mudou de ideia? Acrescente uma linha nova apontando para a antiga.

## Produto

| # | Pergunta | Escolha | Por quê | Descartado |
|---|---|---|---|---|
| 1 | O que faz alguém trocar o TierMaker por isto? | Arquivo seu, item como objeto, exportação livre | Nenhum concorrente entrega os três | Galeria pública de modelos (pede backend) |
| 2 | Quantas páginas? | Uma. Biblioteca, ajustes e exportação são camadas sobre o quadro | Pedido explícito; o quadro nunca sai de vista | Página inicial de apresentação |
| 3 | O que aparece na primeira visita? | Uma lista de exemplo pronta e editável | Mostra item com campos e imagens sem explicar nada | Tela de boas-vindas, tour |
| 4 | Item é imagem ou objeto? | Objeto: nome, subtítulo, emoji, várias imagens, campos, notas, estilo próprio | Pedido explícito | Só imagem com legenda |
| 5 | Quem define os campos? | A lista. O item novo nasce com os valores padrão dela | "Padrões por tier list", e tudo vai no arquivo | Campos soltos por item |
| 6 | Item pode fugir do padrão visual? | Sim, guarda só o que difere e tem "Voltar ao padrão" | Mudar o padrão da lista continua valendo para o resto | Copiar o estilo inteiro para cada item |
| 7 | Como várias imagens cabem num cartão? | Arranjos: automático, capa, colunas, mosaico, diagonal. Cada imagem com foco e zoom | Adapta de 1 a 4 sem trabalho e deixa ajustar | Carrossel no quadro (não sai na exportação) |
| 8 | Clique faz o quê? | Mouse: clique seleciona, duplo abre. Toque: abre a ficha | Seleção múltipla é tarefa de mouse; no celular o toque precisa levar a algo | Clique abre sempre |
| 9 | Precisa salvar? | Salva sozinho no navegador. `Ctrl+S` grava o arquivo | Ninguém perde trabalho; o arquivo é para guardar e mandar | Só arquivo |
| 10 | Uma lista ou várias? | Várias, numa biblioteca local | Barato e esperado | — |

## Arquivo

| # | Pergunta | Escolha | Por quê | Descartado |
|---|---|---|---|---|
| 11 | O que é um `.tierlist`? | ZIP com `tierlist.json` e `images/` | Imagem em bytes puros, abre em qualquer descompactador, igual a `.docx` | JSON com base64 (33% maior, trava o editor de texto) |
| 12 | E JSON puro? | Também abre, com a mesma extensão | Dá para uma IA ou um script escrever uma lista | Exigir ZIP |
| 13 | Arquivo malfeito? | Conserta o que der, ignora o resto, diz o que fez | Melhor abrir 90% do que recusar | Rejeitar no primeiro erro |
| 14 | Chave desconhecida? | Preserva | Arquivo de versão futura não perde dado (mesma regra do frontmatter no Lineable) | Apagar |

## Interação

| # | Pergunta | Escolha | Por quê | Descartado |
|---|---|---|---|---|
| 15 | Biblioteca de arraste? | Própria, com Pointer Events | Vários cartões de uma vez, inclinação, teclado e toque longo no mesmo código | SortableJS |
| 16 | Onde fica o banco? | Fixo embaixo; no computador pode ir para o lado | Sempre ao alcance | Fim da página |
| 17 | Menu próprio atrapalha? | `Shift` + botão direito abre o nativo, campos de texto mantêm o nativo, dá para desligar | Não tira nada de ninguém | Bloquear sempre |
| 18 | Cursor por JavaScript? | Não. CSS `cursor: url()` com SVG | Sem atraso | Elemento seguindo o mouse |
| 19 | Confirmar ao apagar? | Não. Apaga e oferece "Desfazer". Exceção: apagar lista inteira também tem desfazer | Menos atrito e mais seguro | Diálogo "tem certeza?" |
| 20 | Editor cobre o quadro? | Computador: painel ao lado. Celular: folha que deixa o quadro à vista | Prévia real enquanto personaliza | Modal central |

## Exportação

| # | Pergunta | Escolha | Por quê | Descartado |
|---|---|---|---|---|
| 21 | Capturar o DOM ou desenhar? | Desenhar em canvas com a mesma geometria | Igual em todo navegador, escala livre, sem falha de fonte | `html-to-image` |
| 22 | O que se escolhe? | PNG, JPG ou WebP, escala, largura, título, banco, fundo transparente | O que muda o resultado; prévia é a imagem real | Vinte opções |
| 23 | Marca d'água? | Desligada. Liga quem quiser | Cobrar para tirar é a reclamação do concorrente | Ligada por padrão |

## Repositório

| # | Pergunta | Escolha | Por quê | Descartado |
|---|---|---|---|---|
| 24 | Manter monorepo? | Não. Um app na raiz | Sem API não há o que separar | `apps/web` |
| 25 | Trocar de framework? | Não. Vue 3, Vite e TypeScript ficam | Já estava no repo e serve | React |
| 26 | Renomear o Worker `tryit`? | Ainda não. O nome segue até trocar no painel da Cloudflare | O deploy automático está ligado a esse nome | Quebrar a publicação |
| 27 | Testar com o quê? | Vitest no domínio, Playwright nos fluxos, auditoria visual própria | O checklist de design vira script em vez de boa vontade | Snapshot de pixel (fonte muda entre sistemas) |

## Aprendido testando

| # | Pergunta | Escolha | Por quê | Descartado |
|---|---|---|---|---|
| 28 | E se a página fechar no meio do salvamento? | Rascunho no `localStorage` ao sair, recuperado na próxima abertura | O IndexedDB não termina de gravar com a página fechando | Salvar a cada tecla |
| 29 | Quem segura o ponteiro no arraste? | O `body` | O cartão muda de lugar no DOM ao trocar de tier e levava o gesto junto | Manter o cartão velho escondido |
| 30 | Rolar na borda durante o arraste? | Só depois de 250ms parado nela | Quem vem do banco cruza a borda de baixo sempre, e o quadro fugia | Rolar na hora |
| 31 | Quadro e exportação quebram texto igual? | Sim, com largura estimada no domínio | Medir em cada um dava quebras diferentes | `text-wrap` do CSS |
| 32 | Versão do `wrangler`? | Fixa em `deploy/package.json`, com Node 24 no `.node-version` | Solta, ela muda sozinha: a 4.177 já se recusa a rodar com Node 22.16. Precaução, não conserto | `npx wrangler@4` solto |

## Nova identidade (em aberto)

| # | Pergunta | Escolha | Por quê | Descartado |
|---|---|---|---|---|
| 33 | "Papel e tinta" fica? | Não. Segue no ar só até a próxima ser escolhida | Reprovada: tem cara de aplicativo, não de site | Ajustar cores da atual |
| 34 | Como comparar direções? | 15 tentativas com o mesmo conteúdo e o quadro funcionando, trocadas por um botão | Dá para julgar no celular, usando, e não só olhando | Pranchas estáticas, 15 links |
| 35 | O que muda entre elas? | O layout e a metáfora. Cor e fonte vêm depois | Trocar só a paleta daria 15 vezes o mesmo app | Um layout com 15 temas |
| 36 | O que o TierIt tem de só dele? | Um elenco que reage à tier: S de coroa, D chorando | É o que fez o GitByBit fechar o visual: personagem próprio | Ícones e fotos genéricas |
| 37 | Mexer no site já? | Não. O laboratório fica em `labs/`, fora do build | Push na `main` publica, e a escolha ainda é da pessoa | Trocar o site a cada tentativa |
