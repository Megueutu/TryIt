# Roadmap

Estado do trabalho. Terminou, marque. Descobriu, acrescente. A skill `feature-loop` lê daqui.

## Pronto

- [x] Formato `.tierlist` com leitura tolerante e migração
- [x] Quadro com arraste por mouse, toque e teclado; seleção múltipla; desfazer
- [x] Item como objeto: várias imagens, campos da lista, notas, estilo próprio
- [x] Padrões por lista para itens novos
- [x] Personalização de tiers, tema, cartão, campos, cursor, rolagem, movimento
- [x] Classificar um por um
- [x] Exportar PNG, JPG, WebP, texto
- [x] Biblioteca local, modelos, salvamento automático, uso sem internet
- [x] Auditoria visual e testes de fluxo no CI

## Agora

- [ ] Nova identidade: 15 tentativas prontas em `labs/identity`, falta a escolha. Depois, `DESIGN.md`, `src/design` e exportação (ver [`identity.md`](identity.md))
- [ ] Duas abas na mesma lista: hoje a última a salvar vence. Avisar com `BroadcastChannel`
- [ ] Conferir em iPhone e Android de verdade: arraste, teclado aberto sobre a ficha, copiar imagem no Safari
- [ ] Leitor de tela de ponta a ponta (NVDA, VoiceOver)

## Depois

- [ ] Itens como objetos mais ricos: ligação entre itens, galeria em tela cheia, ficha para impressão
- [ ] Ver a mesma lista em tabela, com ordenação por campo
- [ ] Nota que decide a tier sozinha (4 a 5 estrelas = S)
- [ ] Comparar duas listas dos mesmos itens
- [ ] Classificar por duelo, um contra o outro
- [ ] Importar CSV
- [ ] Fonte enviada pela pessoa
- [ ] Inglês

## Fora do código

- [ ] Renomear o repositório para `TierIt` (Settings → General → Repository name)
- [ ] Na Cloudflare: a build de prévia das outras branches falha (a da `main` passa). O registro só aparece no painel. Consertar o comando ou desligar em Settings → Build → Branch control
- [ ] Na Cloudflare: renomear o Worker, trocar o comando de deploy para `npx wrangler deploy` e apagar `deploy/`
