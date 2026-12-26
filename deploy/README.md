# Ponte de deploy

O Workers Builds da Cloudflare foi configurado na época do TryIT para rodar `npm run deploy -w @tryit/api`. Este pacote só existe para esse comando continuar funcionando: ele publica a pasta `dist/` da raiz.

O `wrangler` tem versão fixa de propósito: solta, ela muda sozinha, e a mais nova já exige Node 22.19. O `.node-version` da raiz pede o Node 24. Suba os dois juntos e confira a publicação.

Quando o comando no painel virar `npx wrangler deploy`, apague esta pasta e o campo `workspaces` do `package.json`.
