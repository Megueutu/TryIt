# Ponte de deploy

O Workers Builds da Cloudflare foi configurado na época do TryIT para rodar `npm run deploy -w @tryit/api`. Este pacote só existe para esse comando continuar funcionando: ele publica a pasta `dist/` da raiz.

Quando o comando no painel virar `npx wrangler deploy`, apague esta pasta e o campo `workspaces` do `package.json`.
