// Auditoria visual automática: o checklist do DESIGN.md que dá para medir.
// npm run audit -- --size=360 --scene=ficha
import { parseArgs } from 'node:util'
import { chromium } from '@playwright/test'
import { openPage, SCENES, VIEWPORTS } from './scenes.mjs'
import { pool, serve } from './serve.mjs'

const { values } = parseArgs({ options: { scene: { type: 'string' }, size: { type: 'string' }, theme: { type: 'string' } } })
const scenes = values.scene?.split(',') ?? Object.keys(SCENES)
const sizes = values.size?.split(',') ?? Object.keys(VIEWPORTS)
const jobs = sizes.flatMap((size) => scenes.flatMap((scene) =>
  // O tema escuro só muda cor: basta um tamanho de cada tipo.
  (values.theme?.split(',') ?? (size === '360' || size === '1280' ? ['papel', 'noite'] : ['papel'])).map((theme) => ({ size, scene, theme }))))

/** Roda dentro da página. */
function inspect(touch) {
  const found = []
  const say = (rule, element, detail) => found.push({ rule, detail, where: `${element.tagName.toLowerCase()}${element.className && typeof element.className === 'string' ? `.${element.className.trim().split(/\s+/).join('.')}` : ''} “${(element.ariaLabel || element.textContent || '').trim().slice(0, 40)}”` })
  const modal = [...document.querySelectorAll('dialog:modal')].at(-1)
  const menu = document.querySelector('[role=menu]')
  const root = menu ?? modal ?? document.body
  const visible = (element) => {
    if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || element.closest('.sr-only, [aria-hidden=true]')) return false
    const rect = element.getBoundingClientRect()
    if (!rect.width || !rect.height) return false
    // Só conta o que está mesmo à mostra: fora da tela, rolado ou coberto não vale.
    const x = Math.min(innerWidth - 1, Math.max(0, rect.x + rect.width / 2))
    const y = Math.min(innerHeight - 1, Math.max(0, rect.y + rect.height / 2))
    const top = document.elementFromPoint(x, y)
    return !!top && (element.contains(top) || top.contains(element))
  }

  if (document.documentElement.scrollWidth > innerWidth) say('vazamento', document.documentElement, `página com ${document.documentElement.scrollWidth}px em ${innerWidth}px`)
  for (const element of root.querySelectorAll('*')) {
    if (!(element instanceof HTMLElement)) continue
    const style = getComputedStyle(element)
    if (/auto|scroll/.test(style.overflowY) && element.scrollWidth > element.clientWidth + 1 && !/auto|scroll/.test(style.overflowX.replace('auto', style.overflowX === 'auto' && style.overflowY === 'auto' ? '' : 'auto')) && !element.matches('textarea')) say('vazamento', element, `rola de lado: ${element.scrollWidth} em ${element.clientWidth}`)
  }

  for (const element of root.querySelectorAll('button, a[href], input, textarea, [role=button], [role=option], [role=slider], label:has(input)')) {
    if (!visible(element) || element.disabled) continue
    const rect = element.getBoundingClientRect()
    const label = element.ariaLabel || element.textContent.trim() || element.getAttribute('aria-labelledby') || element.labels?.length || element.placeholder || element.title || element.querySelector('input')?.ariaLabel
    if (!label) say('sem nome', element, 'leitor de tela não sabe o que é')
    // A alça tem 24px, mas o cabeçalho logo abaixo puxa junto.
    if (!touch || element.matches('p a, .grip')) continue
    // Etiqueta com campo dentro: o alvo é a etiqueta.
    if (element.matches('input') && element.closest('label')) continue
    const [w, h] = [Math.round(rect.width), Math.round(rect.height)]
    if ((h < 44 && !element.matches('.star, .hue')) || (w < 44 && !element.matches('.star, .swatch, .preset'))) if (Math.min(w, h) < 36 || (w < 44 && h < 44)) say('alvo pequeno', element, `${w}×${h}`)
  }

  const rgb = (value) => { const m = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0]; return value.startsWith('color(srgb') ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1] }
  const luminance = ([r, g, b]) => { const f = (n) => { const c = n / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const over = (top, base) => top.slice(0, 3).map((n, i) => n * top[3] + base[i] * (1 - top[3]))
  function backdrop(element) {
    const layers = []
    for (let node = element; node; node = node.parentElement) {
      const color = rgb(getComputedStyle(node).backgroundColor)
      if (color[3] > 0) layers.push(color)
      if (color[3] === 1) break
    }
    return layers.reverse().reduce((base, layer) => over(layer, base), [255, 255, 255])
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement
    if (!walker.currentNode.textContent.trim() || seen.has(element) || !visible(element) || (element.closest('svg, .face, option') && !element.closest('.below'))) continue
    seen.add(element)
    const style = getComputedStyle(element)
    const size = Number.parseFloat(style.fontSize)
    if (size < 12) say('texto miúdo', element, `${size}px`)
    if (element.scrollWidth > element.clientWidth + 1 && style.overflowX === 'hidden' && style.textOverflow !== 'ellipsis') say('texto cortado', element, `${element.scrollWidth} em ${element.clientWidth}`)
    if (element.closest(':disabled')) continue
    let opacity = 1
    for (let node = element; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity)
    const base = backdrop(element)
    const color = rgb(style.color)
    const [a, b] = [luminance(over([color[0], color[1], color[2], color[3] * opacity], base)), luminance(base)]
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    const large = size >= 24 || (size >= 18.6 && Number(style.fontWeight) >= 700)
    if (ratio < (large ? 3 : 4.5)) say('contraste', element, `${ratio.toFixed(2)}:1`)
  }
  return found
}

const server = await serve()
const browser = await chromium.launch()
const report = new Map()
const add = (key, place) => report.set(key, [...(report.get(key) ?? []), place])
await pool(jobs, async ({ size, scene, theme }) => {
  const viewport = VIEWPORTS[size]
  const place = `${scene}@${size}${theme === 'noite' ? ' noite' : ''}`
  const { page, errors, close } = await openPage(browser, server.url, viewport, theme)
  try {
    await SCENES[scene](page, viewport)
    await page.waitForTimeout(120)
    for (const { rule, where, detail } of await page.evaluate(inspect, !!viewport.touch)) add(`${rule}: ${where} (${detail})`, place)
  } catch (error) {
    add(`cena quebrou: ${error.message.split('\n')[0]}`, place)
  }
  for (const error of errors) add(`erro no console: ${error}`, place)
  await close()
})
await browser.close()
await server.close()

for (const [problem, places] of [...report].sort()) console.log(`${problem}\n    ${places.slice(0, 6).join(', ')}${places.length > 6 ? ` e mais ${places.length - 6}` : ''}`)
console.log(report.size ? `\n${report.size} defeitos em ${jobs.length} telas` : `Nenhum defeito em ${jobs.length} telas`)
process.exit(report.size ? 1 : 0)
