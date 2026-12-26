// Capturas para revisar no olho.
// npm run shots -- --scene=ficha,tema --size=360,1280 --theme=noite --zoom=2
import { mkdir } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { chromium } from '@playwright/test'
import { openPage, SCENES, VIEWPORTS } from './scenes.mjs'
import { pool, serve } from './serve.mjs'

const { values } = parseArgs({ options: { scene: { type: 'string' }, size: { type: 'string', default: '360,1280' }, theme: { type: 'string', default: 'papel,noite' }, zoom: { type: 'string', default: '1' } } })
const scenes = values.scene?.split(',') ?? Object.keys(SCENES)
const jobs = values.theme.split(',').flatMap((theme) => values.size.split(',').flatMap((size) => scenes.map((scene) => ({ theme, size, scene }))))

const server = await serve()
const browser = await chromium.launch()
await mkdir('.shots', { recursive: true })
let failures = 0
await pool(jobs, async ({ theme, size, scene }) => {
  const viewport = VIEWPORTS[size]
  const { page, errors, close } = await openPage(browser, server.url, viewport, theme, Number(values.zoom))
  try {
    await SCENES[scene](page, viewport)
    await page.waitForTimeout(150)
    await page.screenshot({ path: `.shots/${scene}-${size}-${theme}.png` })
  } catch (error) {
    errors.push(error.message.split('\n')[0])
  }
  for (const error of errors) { failures++; console.error(`${scene} ${size} ${theme}: ${error}`) }
  await close()
})
await browser.close()
await server.close()
console.log(failures ? `${failures} problemas` : `${jobs.length} capturas em .shots/`)
process.exit(failures ? 1 : 0)
