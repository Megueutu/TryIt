---
name: identity-lab
description: Cria ou refaz tentativas de identidade visual do TierIt no laboratório em HTML. Use quando pedirem outra direção visual, mais opções, mistura de duas tentativas ou para mudar a cara do site.
---

# Laboratório de identidade

1. Leia `docs/identity.md` inteiro. O pedido da pessoa vence o documento: atualize-o primeiro se os dois brigarem.
2. Preencha a receita de 8 linhas para cada tentativa nova. Compare com as que já existem: se em preto e branco o layout é igual ao de outra, troque a metáfora, não a cor.
3. Escreva em `labs/identity/`. Cada tentativa é um arquivo em `skins/` que chama `Lab.skin({ id, nome, ideia, cores, fontes, css, html, item, ficha, depois })`, e só o CSS da que está na tela existe na página. Estado, itens, elenco e gesto moram em `lab.js`: não duplique. Arquivo novo entra na lista de `<script>` do `index.html`.
4. Capture em 390 e 1280 com `node labs/identity/shots.mjs` (aceita `nome,nome`) e olhe cada uma. Rode `node labs/identity/teste.mjs`. Dê a nota da seção "Como julgar" sem dó e refaça o que ficar abaixo de 8.
5. Publique a pasta como página privada, para a pessoa abrir no celular, e diga o que mudou em uma linha.

Não mexa em `src/` por causa de uma tentativa. A identidade só entra no site depois de escolhida.
