---
name: tierlist-file
description: Cria, lê ou edita arquivos .tierlist (e a versão .json) do TierIt. Use quando pedirem uma tier list pronta sobre um assunto, para converter outra lista ou planilha, ou para mexer num arquivo existente.
---

# Arquivo .tierlist

O formato completo está em `docs/format.md`. O tipo é `TierList`, em `src/domain/model.ts`.

- **Criar do zero:** escreva só o JSON e salve como `nome.tierlist`. O app aceita JSON puro com essa extensão. Só `items` e `tiers` importam: o que faltar recebe o padrão.
- **Com imagens:** é um ZIP com `tierlist.json` e a pasta `images/`. `images[].asset` é o nome do arquivo na pasta.
- **Editar:** descompacte, mude o `tierlist.json` e compacte de novo sem mexer em chave que você não conhece.
- **Conferir:** `npm run file -- caminho.tierlist` valida e mostra o resumo.

Mínimo que abre:

```json
{
  "format": "tierit",
  "version": 1,
  "title": "Pizzas",
  "tiers": [{ "label": "S", "items": ["marguerita"] }, { "label": "A", "items": [] }],
  "pool": ["calabresa"],
  "items": {
    "marguerita": { "name": "Marguerita", "emoji": "🍕" },
    "calabresa": { "name": "Calabresa" }
  }
}
```
