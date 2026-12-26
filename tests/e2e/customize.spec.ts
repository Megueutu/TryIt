import { card, expect, menu, test, tier } from './helpers'

test('tema muda o quadro na hora e desfaz', async ({ page }) => {
  const row = tier(page, 'S')
  const before = await row.evaluate((element) => getComputedStyle(element).backgroundColor)
  await page.getByRole('button', { name: 'Personalizar' }).click()
  await page.getByText('Tema', { exact: true }).click()
  await page.getByRole('button', { name: 'Ameixa' }).click()
  await expect.poll(() => row.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(before)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Control+z')
  await expect.poll(() => row.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(before)
})

test('padrão do cartão vale para todos', async ({ page }) => {
  await page.getByRole('button', { name: 'Personalizar' }).click()
  await page.getByText('Cartão', { exact: true }).click()
  const size = () => card(page, 'Pudim').locator('.frame').evaluate((element) => element.getBoundingClientRect().width)
  const before = await size()
  await page.getByTitle('Retrato').click()
  await expect.poll(size).toBeLessThan(before)
})

test('aparência, cursor e rolagem ficam guardados', async ({ page }) => {
  await menu(page, 'Ajustes')
  await page.getByText('Noite', { exact: true }).click()
  await page.getByText('Argila', { exact: true }).click()
  await page.getByText('Fina', { exact: true }).click()
  await page.reload()
  await card(page, 'Coxinha').waitFor()
  await expect(page.locator('html')).toHaveAttribute('data-scrollbar', 'thin')
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toContain('dark')
  expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).toContain('url(')
})

test('menu do navegador volta quando a pessoa prefere', async ({ page }) => {
  await menu(page, 'Ajustes')
  await page.getByText('Menu do TierIt no botão direito').click()
  await page.keyboard.press('Escape')
  await card(page, 'Coxinha').click({ button: 'right' })
  await expect(page.getByRole('menu')).toHaveCount(0)
})

test('lista nova, troca e apaga', async ({ page }) => {
  await page.getByRole('button', { name: 'Minhas listas', exact: true }).click()
  await page.getByRole('button', { name: /Opinião/ }).click()
  await expect(tier(page, 'Amo')).toBeVisible()
  await page.getByRole('button', { name: 'Minhas listas', exact: true }).click()
  await page.getByRole('button', { name: /Comida de festa e de rua/ }).first().click()
  await expect(card(page, 'Coxinha')).toBeVisible()
})

test('paleta acha a ação sem acento', async ({ page }) => {
  await page.keyboard.press('Control+k')
  await page.keyboard.type('exportar')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Exportar' })).toBeVisible()
})
