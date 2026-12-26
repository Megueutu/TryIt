# TierIt: especificação

> Documento vivo. Visual em [`DESIGN.md`](../DESIGN.md), arquitetura em [`tech.md`](tech.md), motivos em [`decisions.md`](decisions.md).

## 1. Visão

Montar tier list de qualquer coisa numa página só. A lista é um arquivo seu e cada item é um objeto que dá para analisar, não uma figurinha.

## 2. Glossário

| Termo | Definição |
|---|---|
| **Lista** | O documento inteiro: tiers, itens, campos, tema. Vira um arquivo `.tierlist`. |
| **Tier** | Linha do quadro, com rótulo, cor e itens em ordem. |
| **Banco** | Itens ainda sem tier. |
| **Item** | O que está sendo avaliado: nome, subtítulo, emoji, imagens, campos, notas. |
| **Campo** | Informação que todo item da lista tem, definida pela lista: nota, número, texto, escolha, etiquetas, data, link, sim/não. |
| **Padrão** | O que um item novo recebe: valores de campo e estilo de cartão. |
| **Ficha** | O item aberto, com tudo dentro e prévia ao vivo. |

## 3. Tela

1. **Barra de cima:** marca, título editável, desfazer e refazer, estado do salvamento, Personalizar, Exportar, mais.
2. **Quadro:** as tiers.
3. **Banco:** fixo embaixo (ou ao lado, em tela larga), com adicionar e busca. Recolhe.
4. **Painel:** à direita no computador, folha no celular. Mostra a ficha do item ou a personalização.
5. **Camadas:** exportar, biblioteca, ajustes, paleta de comandos, atalhos.

No celular a barra de baixo tem Adicionar, Personalizar e Exportar.

## 4. O que dá para fazer

**Itens.** Entrar por arquivo, soltar na página, colar imagem, colar nomes (um por linha), endereço de imagem ou item vazio. Arrastar um ou vários. Mandar com `1` a `9`. Duplicar, apagar, ordenar por nome ou campo, sortear.

**Ficha.** Prévia do cartão enquanto edita. Imagens: adicionar, reordenar, enquadrar (foco e zoom), escolher arranjo. Campos da lista. Notas. Estilo só deste item.

**Personalizar a lista.** Tiers (rótulo, cor, ordem, descrição, paletas), tema (prontos ou cor a cor, textura, fonte, contorno, raio, espaços), cartão (formato, tamanho, nome, arranjo, encaixe, selo), campos (tipos, padrões, o que aparece no cartão).

**Classificar um por um.** Os itens do banco aparecem grandes, um de cada vez, e você escolhe a tier.

**Exportar.** PNG, JPG, WebP, `.tierlist`, texto. Copiar ou compartilhar a imagem.

**Ajustes do app.** Aparência, cursor, barra de rolagem, movimento, menu de contexto, posição do banco, vibração, dados locais.

## 5. Limites

- Só português do Brasil por enquanto.
- Imagem importada é reduzida para no máximo 1600px. GIF pequeno continua animado no quadro e sai parado na exportação.
- Imagem por endereço depende do site de origem permitir.
- Sem conta, sem sincronizar entre aparelhos: o arquivo cumpre esse papel.

## 6. Fora de escopo

Backend, login, galeria pública, votação em grupo.
