# Ponte de deploy

O Workers Builds da Cloudflare foi configurado na época do TryIT para rodar `npm run deploy -w @tryit/api`. Este pacote só existe para esse comando continuar funcionando: ele publica a pasta `dist/` da raiz.

O `wrangler` tem versão fixa de propósito: a mais nova exige um Node que a máquina de build da Cloudflare pode não ter, e a publicação falha. O `.node-version` da raiz pede o Node 24. Suba os dois juntos e confira a publicação.

Quando o comando no painel virar `npx wrangler deploy`, apague esta pasta e o campo `workspaces` do `package.json`.
