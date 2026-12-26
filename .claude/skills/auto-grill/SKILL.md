---
name: auto-grill
description: Entrevista de projeto em que você mesmo responde. Use antes de construir algo com decisões em aberto (feature, tela, formato, fluxo) quando o usuário pediu autonomia ou deixou pontos com "etc", "e tudo mais", "do jeito que achar melhor". Troca a pergunta ao usuário por recomendação fundamentada e registrada.
---

# Auto-grill

É o "grill me" virado para dentro: você faz as perguntas difíceis e responde com a sua recomendação.

1. **Extraia o pedido literal.** Liste o que foi dito com todas as letras. Isso não se discute.
2. **Abra a árvore.** Para cada parte em aberto, escreva a pergunta que mudaria o que será construído. Siga cada resposta até as perguntas que dependem dela. Pare quando a próxima pergunta não mudar mais nada.
3. **Responda uma por uma.** Olhe primeiro o código, a `spec.md`, o `DESIGN.md` e o `decisions.md`. Pesquise se depender de fato externo. Escolha a opção que o usuário escolheria se visse as duas prontas, não a mais fácil.
4. **Ataque a resposta.** Pergunte: o que quebra no celular? Com 300 itens? Com nome de 80 letras? Sem imagem? Só com teclado? Com arquivo velho? Se a resposta não aguenta, troque.
5. **Registre** em `docs/decisions.md`: pergunta, escolha, motivo, o que foi descartado. Uma linha por decisão.
6. **Atualize** `docs/spec.md` e `docs/roadmap.md` e siga para a construção.

Só leve ao usuário o que for irreversível, custar dinheiro, expuser dados ou contrariar algo que ele disse.
