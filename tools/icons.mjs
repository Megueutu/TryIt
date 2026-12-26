// Gera os PNG do app a partir de public/icon.svg: npm run icons
import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const svg = await readFile('public/icon.svg', 'utf8')
const browser = await chromium.launch()
async function png(name, size, { square = false, inset = 0 } = {}) {
  const page = await browser.newPage({ viewport: { width: size, height: size } })
  const art = square ? svg.replace('rx="112"', 'rx="0"') : svg
  await page.setContent(`<style>body{margin:0;background:${square ? '#F4EFE4' : 'transparent'}}svg{display:block;width:${100 - inset * 2}%;margin:${inset}%}</style>${art}`)
  await page.screenshot({ path: `public/${name}.png`, omitBackground: !square })
  await page.close()
}
await png('icon-192', 192)
await png('icon-512', 512)
await png('icon-180', 180, { square: true })
await png('icon-maskable', 512, { square: true, inset: 8 })
await browser.close()
