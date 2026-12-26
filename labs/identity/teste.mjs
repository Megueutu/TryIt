// Confere o uso em todas as tentativas: toque, arraste, tier lotada e vazia. Uso: node labs/identity/teste.mjs [pasta]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const pasta = process.argv[2] || '.shots/identity'
mkdirSync(pasta, { recursive: true })
const nav = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined })
const url = `file://${fileURLToPath(new URL('./index.html', import.meta.url))}`
const TODOS = ['coxinha', 'queijo', 'brigadeiro', 'pastel', 'acai', 'guarana', 'picole', 'churros', 'pudim', 'tapioca', 'cana', 'pacoca']
const p0 = await nav.newPage(); await p0.goto(url)
const nomes = await p0.evaluate(() => [...document.querySelectorAll('#todas [data-fav]')].map(b => b.dataset.fav))
await p0.close()
let ruins = 0
const falha = m => { ruins++; console.log(m) }
await Promise.all(nomes.flatMap(nome => [360, 720].map(async w => {
  try {
    const ctx = await nav.newContext({ viewport: { width: w, height: 780 }, hasTouch: true, ignoreHTTPSErrors: true, reducedMotion: 'reduce' })
    const p = await ctx.newPage(); p.setDefaultTimeout(4000)
    p.on('pageerror', e => falha(`${nome}: ${e.message}`))
    await p.goto(`${url}#${nome}`); await p.waitForTimeout(900)
    const onde = id => p.evaluate(i => +document.querySelector(`#app [data-i="${i}"]`).closest('[data-t]').dataset.t, id)
    // toque no item e depois na tier
    await p.locator('#app [data-i=picole]').tap(); await p.locator('#app [data-t="2"] .leg').tap()
    if (await onde('picole') !== 2) falha(`${nome} ${w}: toque não moveu`)
    // arraste com mouse
    const a = p.locator('#app [data-i=picole]'), b = p.locator('#app [data-t="1"]')
    if (nome !== 'museu' && !(nome === 'cartazista' && w === 360)) { // no cartazista estreito o cartaz A sai da tela, e o mouse do teste não rola
      await p.evaluate(() => { scrollBy({ top: document.querySelector('#app [data-i=picole]').getBoundingClientRect().y - 590, behavior: 'instant' }) }); await p.waitForTimeout(500)
      const ca = await a.boundingBox(), cb = await b.boundingBox()
      await p.mouse.move(ca.x + ca.width / 2, ca.y + 20); await p.mouse.down(); await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height - 70, { steps: 6 }); await p.mouse.up()
      if (await onde('picole') !== 1) falha(`${nome} ${w}: arraste não moveu (foi para ${await onde('picole')})`)
    }
    const mede = (caso) => p.evaluate(c => {
      const W = document.documentElement.clientWidth, r = []
      if (document.documentElement.scrollWidth > W) r.push(`rola de lado ${document.documentElement.scrollWidth}`)
      for (const e of document.querySelectorAll('#app .it, #app .leg, #app .bt')) { const b = e.getBoundingClientRect(); if (!e.closest('.salas,.cabo') && (b.right > W + 2 || b.left < -2)) r.push(`vaza ${e.textContent.trim().slice(0, 14)} ${Math.round(b.left)}-${Math.round(b.right)}`); if (b.height < 43.5 || b.width < 43.5) r.push(`alvo ${Math.round(b.width)}x${Math.round(b.height)} ${e.textContent.trim().slice(0, 14)}`) }
      return r.length ? `${c}: ${[...new Set(r)].slice(0, 6).join(', ')}` : ''
    }, caso)
    for (const [caso, l] of [['normal', null], ['lotada', [TODOS, [], [], [], [], []]], ['banco', [[], [], [], [], [], TODOS]]]) {
      if (l) await p.evaluate(x => Lab.testar(x), l)
      await p.waitForTimeout(200)
      const m = await mede(caso); if (m) falha(`${nome} ${w} ${m}`)
      if (w === 360 || caso === 'normal') { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${pasta}/${nome}-${caso}-${w}.png`, fullPage: true }) }
    }
    await ctx.close()
  } catch (e) { falha(`${nome} ${w}: ${e.message.split('\n')[0]}`) }
})))
await nav.close()
console.log(ruins ? `${ruins} falhas` : `${nomes.length} tentativas sem falha`)
