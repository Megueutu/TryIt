import { card, expect, landed, menu, middle, names, pool, test, tier } from './helpers'

test('arrasta do banco para uma tier, na posição certa', async ({ page }) => {
  const from = await middle(card(page, 'Tapioca'))
  const to = await middle(card(page, 'Açaí'))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + 20, from.y - 20)
  await page.mouse.move(to.x - 30, to.y, { steps: 8 })
  await page.mouse.up()
  await landed(page)
  await expect.poll(() => names(tier(page, 'A'))).toEqual(['Pão de queijo', 'Tapioca', 'Açaí', 'Pudim'])
  await expect.poll(() => names(pool(page))).toEqual(['Paçoca', 'Caldo de cana'])

  await page.keyboard.press('Control+z')
  await expect.poll(() => names(pool(page))).toEqual(['Tapioca', 'Paçoca', 'Caldo de cana'])
  await page.keyboard.press('Control+Shift+z')
  await expect.poll(() => names(tier(page, 'A'))).toContain('Tapioca')
})

test('Esc no meio do arraste devolve o item', async ({ page }) => {
  const from = await middle(card(page, 'Coxinha'))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x, from.y + 220, { steps: 6 })
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await landed(page)
  expect(await names(tier(page, 'S'))).toEqual(['Coxinha', 'Brigadeiro', 'Pastel e caldo'])
  await expect(page.getByRole('banner').getByRole('button', { name: 'Desfazer' })).toBeDisabled()
})

test('arrasta a seleção inteira de uma vez', async ({ page }) => {
  await card(page, 'Coxinha').click()
  await card(page, 'Pudim').click({ modifiers: ['Control'] })
  const from = await middle(card(page, 'Pudim'))
  const to = await middle(card(page, 'Guaraná'))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x + 70, to.y, { steps: 8 })
  await page.mouse.up()
  await landed(page)
  await expect.poll(() => names(tier(page, 'B'))).toEqual(['Churros', 'Guaraná', 'Coxinha', 'Pudim'])
})

test('arrasta uma tier pelo rótulo', async ({ page }) => {
  const from = await middle(page.getByRole('button', { name: 'Tier S: opções' }))
  const to = await middle(page.getByRole('button', { name: 'Tier B: opções' }))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y + 30, { steps: 8 })
  await page.mouse.up()
  await landed(page)
  await expect.poll(() => page.locator('[data-tier]').evaluateAll((rows) => rows.map((row) => row.querySelector('.name')?.textContent))).toEqual(['A', 'B', 'S', 'C', 'D'])
})

test('número manda o item selecionado para a tier', async ({ page }) => {
  await card(page, 'Paçoca').click()
  await page.keyboard.press('5')
  await expect.poll(() => names(tier(page, 'D'))).toEqual(['Paçoca'])
  await page.keyboard.press('0')
  await expect.poll(() => names(tier(page, 'D'))).toEqual([])
})

test('setas andam e Alt com seta move', async ({ page }) => {
  await card(page, 'Coxinha').click()
  await page.keyboard.press('Alt+ArrowRight')
  await expect.poll(() => names(tier(page, 'S'))).toEqual(['Brigadeiro', 'Coxinha', 'Pastel e caldo'])
  await page.keyboard.press('ArrowRight')
  await expect(card(page, 'Pastel e caldo')).toBeFocused()
})

test('menu do botão direito move, duplica e apaga', async ({ page }) => {
  await card(page, 'Picolé').click({ button: 'right' })
  await page.getByRole('menuitemradio', { name: 'S', exact: true }).click()
  await expect.poll(() => names(tier(page, 'S'))).toContain('Picolé')
  await card(page, 'Picolé').click({ button: 'right' })
  await page.getByRole('menuitem', { name: /Apagar/ }).click()
  await expect(card(page, 'Picolé')).toHaveCount(0)
  await page.getByRole('button', { name: 'Desfazer', exact: true }).last().click()
  await expect(card(page, 'Picolé')).toHaveCount(1)
})

test('classifica um por um pelo teclado', async ({ page }) => {
  await page.keyboard.press('c')
  await page.keyboard.press('1')
  await page.keyboard.press('2')
  await page.keyboard.press('3')
  await page.keyboard.press('Escape')
  await expect.poll(() => names(pool(page))).toEqual([])
  expect(await names(tier(page, 'S'))).toContain('Tapioca')
  expect(await names(tier(page, 'B'))).toContain('Caldo de cana')
})

test('busca pelo valor de um campo e apaga o resto', async ({ page }) => {
  await page.getByPlaceholder('Buscar').fill('bebida')
  await expect(card(page, 'Guaraná')).not.toHaveClass(/dim/)
  await expect(card(page, 'Coxinha')).toHaveClass(/dim/)
})

test('devolve tudo ao banco', async ({ page }) => {
  await menu(page, /Devolver tudo/)
  await expect.poll(async () => (await names(pool(page))).length).toBe(12)
})
