// Captura as tentativas. Uso: node labs/identity/shots.mjs [nome,nome] [largura,largura] [pasta]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const TODAS = 'gibi,caderno,montanha,estante,figurinhas,cartazista,barco,fase,metro,jornal,suico,riso,zine,museu,fichario'
const nomes = (process.argv[2] || TODAS).split(',')
const larguras = (process.argv[3] || '390,1280').split(',').map(Number)
const pasta = process.argv[4] || '.shots/identity'
mkdirSync(pasta, { recursive: true })
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined
const nav = await chromium.launch({ proxy })
let defeitos = 0
await Promise.all(larguras.flatMap(w => nomes.map(async nome => {
  const ctx = await nav.newContext({ viewport: { width: w, height: w < 700 ? 844 : 800 }, ignoreHTTPSErrors: true, reducedMotion: 'reduce', hasTouch: w < 700 })
  const pag = await ctx.newPage()
  const erros = []
  pag.on('pageerror', e => erros.push(e.message))
  await pag.goto(`file://${fileURLToPath(new URL('./index.html', import.meta.url))}#${nome}`)
  await pag.waitForFunction(() => document.fonts.status === 'loaded' && [...document.fonts].some(f => f.status === 'loaded'), null, { timeout: 15000 }).catch(() => erros.push('fonte não carregou'))
  await pag.waitForTimeout(500)
  const achado = await pag.evaluate(() => {
    const r = [], W = document.documentElement.clientWidth, app = document.getElementById('app')
    if (document.documentElement.scrollWidth > W) r.push(`rola de lado: ${document.documentElement.scrollWidth}`)
    for (const b of app.querySelectorAll('button')) { const c = b.getBoundingClientRect(); if (c.width && (c.height < 43.5 || c.width < 43.5)) r.push(`alvo ${Math.round(c.width)}x${Math.round(c.height)} "${b.textContent.trim().slice(0, 20)}"`) }
    for (const e of app.querySelectorAll('*')) {
      if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue
      const s = getComputedStyle(e), c = e.getBoundingClientRect()
      if (parseFloat(s.fontSize) < 13) r.push(`texto ${s.fontSize} "${e.textContent.trim().slice(0, 20)}"`)
      if (!e.closest('.salas,.cabo') && (c.right > W + 1 || c.left < -1)) r.push(`vaza "${e.textContent.trim().slice(0, 20)}" ${Math.round(c.left)}-${Math.round(c.right)}`)
    }
    return [...new Set(r)]
  })
  await pag.screenshot({ path: `${pasta}/${nome}-${w}.png`, fullPage: true })
  const tudo = [...erros, ...achado]
  defeitos += tudo.length
  if (tudo.length) console.log(`${nome} ${w}: ${tudo.join(' | ')}`)
  await ctx.close()
})))
await nav.close()
console.log(defeitos ? `${defeitos} avisos` : 'nenhum aviso')
