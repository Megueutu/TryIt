import type { Page } from '@playwright/test'
import { card, expect, middle, names, pool, test, tier } from './helpers'

/** Dedo de verdade: eventos de toque pelo protocolo do navegador. */
async function finger(page: Page) {
  const client = await page.context().newCDPSession(page)
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: { x: number; y: number }[]) => client.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  return {
    down: (x: number, y: number) => send('touchStart', [{ x, y }]),
    up: () => send('touchEnd', []),
    async move(from: { x: number; y: number }, to: { x: number; y: number }, steps = 8) {
      for (let step = 1; step <= steps; step++) {
        await send('touchMove', [{ x: from.x + ((to.x - from.x) * step) / steps, y: from.y + ((to.y - from.y) * step) / steps }])
        await page.waitForTimeout(16)
      }
    },
  }
}

test('segura e arrasta do banco para a tier', async ({ page }) => {
  const touch = await finger(page)
  const from = await middle(card(page, 'Tapioca'))
  const to = await middle(card(page, 'Churros'))
  await touch.down(from.x, from.y)
  await page.waitForTimeout(300)
  // Devagar de propósito: o cartão muda de lugar no DOM no meio do gesto, que não pode cair.
  await touch.move(from, { x: to.x, y: to.y + 105 }, 20)
  await page.waitForTimeout(400)
  // O quadro pode ter rolado ao cruzar a borda: mede o alvo de novo.
  const target = await middle(card(page, 'Churros'))
  await touch.move({ x: to.x, y: to.y + 105 }, { x: target.x - 30, y: target.y }, 20)
  await touch.up()
  await expect.poll(() => names(tier(page, 'B'))).toEqual(['Tapioca', 'Churros', 'Guaraná'])
})

test('passar o dedo rola a página, não arrasta', async ({ page }) => {
  const touch = await finger(page)
  const from = await middle(card(page, 'Pudim'))
  await touch.down(from.x, from.y)
  await touch.move(from, { x: from.x, y: from.y - 140 })
  await touch.up()
  expect(await names(tier(page, 'A'))).toEqual(['Pão de queijo', 'Açaí', 'Pudim'])
  await expect.poll(() => page.locator('[data-scroll]').evaluate((element) => element.scrollTop)).toBeGreaterThan(0)
})

test('toque abre a ficha e a tier muda por botão', async ({ page }) => {
  await card(page, 'Paçoca').tap()
  const panel = page.getByRole('complementary', { name: 'Ficha do item' })
  await expect(panel).toBeVisible()
  await panel.getByRole('button', { name: 'Mover para S', exact: true }).tap()
  await panel.getByRole('button', { name: 'Fechar' }).tap()
  await expect.poll(() => names(tier(page, 'S'))).toContain('Paçoca')
})

test('segurar parado abre o menu do item', async ({ page }) => {
  const touch = await finger(page)
  const at = await middle(card(page, 'Coxinha'))
  await touch.down(at.x, at.y)
  await page.waitForTimeout(320)
  await touch.up()
  await expect(page.getByRole('menuitem', { name: /Duplicar/ })).toBeVisible()
  await page.getByRole('menuitem', { name: /Duplicar/ }).tap()
  await expect(card(page, 'Coxinha')).toHaveCount(2)
})

test('alça puxada para baixo fecha o painel', async ({ page }) => {
  await page.getByRole('button', { name: 'Personalizar' }).tap()
  const panel = page.getByRole('complementary', { name: 'Personalizar' })
  await expect(panel).toBeVisible()
  const title = panel.getByRole('heading', { name: 'Personalizar' })
  await title.click({ trial: true })
  const touch = await finger(page)
  const at = await middle(title)
  await touch.down(at.x, at.y)
  await touch.move(at, { x: at.x, y: at.y + 260 })
  await touch.up()
  await expect(panel).toHaveCount(0)
})

test('nada vaza para os lados', async ({ page }) => {
  await expect(pool(page)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
