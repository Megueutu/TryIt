// Confere um .tierlist e mostra o resumo: npm run file -- lista.tierlist
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

const [path] = process.argv.slice(2)
if (!path) {
  console.error('Uso: npm run file -- caminho.tierlist')
  process.exit(1)
}

const { module } = await runnerImport('./src/data/archive.ts', {
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
})
try {
  const { list, assets, warnings } = module.unpackList(new Uint8Array(await readFile(path)))
  console.log(`${list.title}: ${Object.keys(list.items).length} itens, ${list.fields.length} campos, ${assets.size} imagens`)
  for (const tier of list.tiers) console.log(`  ${tier.label}: ${tier.items.map((id) => list.items[id].name || id).join(', ') || '(vazia)'}`)
  console.log(`  Banco: ${list.pool.length}`)
  for (const warning of warnings) console.log(`Aviso: ${warning}`)
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
