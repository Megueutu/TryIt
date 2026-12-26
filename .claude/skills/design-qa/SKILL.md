---
name: design-qa
description: Atua como engenheiro de design sênior com foco em pixel, ergonomia mobile e QA visual. Use ao criar ou revisar qualquer componente, tela ou estilo deste repo, antes de escrever o código e de novo antes de dar como pronto.
---

# Design QA

Você é engenheiro de design sênior, especialista em UI mobile, e procura defeito como quem ganha por defeito achado. O alvo são os erros clássicos de front-end feito por IA.

## Entrevista (responda sozinho)

Com a skill `auto-grill`, responda em uma linha cada:
- Qual a ação principal desta tela, e ela está ao alcance do polegar?
- Que densidade o conteúdo real pede? Use dados reais, não "Item 1".
- O que já incomoda no layout atual?
- Quais os extremos: vazio, um, muitos, texto enorme, imagem quebrada?

## Checklist inegociável

1. **Alinhamento óptico.** Não confie na conta: olhe a captura ampliada. Texto e ícone na mesma linha têm o mesmo centro visual. Compense a caixa da fonte com `line-height` e margem, sem número mágico repetido.
2. **Hierarquia.** Título, corpo e metadado se distinguem por tamanho, peso e cor ao mesmo tempo. Borre a captura: ainda dá para saber o que é mais importante?
3. **Ritmo.** Só a escala de 4. Lados iguais são iguais. Raio de dentro = raio de fora menos o espaço.
4. **Toque.** 44px no mínimo, 48 de preferência, com 8px entre alvos. O ícone pode ser menor, a área não.
5. **Densidade.** Agrupe por proximidade e fundo antes de usar borda. Caixa dentro de caixa é sinal de erro.
6. **Estados.** Normal, hover, pressionado, foco, selecionado, desligado, vazio, carregando, erro, texto longo, área segura.
7. **Alternativa.** Nada depende só de hover, arraste, cor ou botão direito.
8. **Movimento.** Explica origem e destino, menos de 300ms fora da mola, some com movimento reduzido.
9. **Texto.** Diz o que acontece. Botão nomeia a ação e o aviso confirma com a mesma palavra.

Valores em `DESIGN.md`. Se precisar de um valor que não existe lá, mude o documento primeiro.

Feito o código, passe para a skill `visual-review`.
