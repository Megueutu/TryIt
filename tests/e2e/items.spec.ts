import { card, expect, names, pool, test, tier } from './helpers'

const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC', 'base64')
const image = (name: string) => ({ name, mimeType: 'image/png', buffer: PIXEL })

test('cria itens a partir de nomes colados', async ({ page }) => {
  await page.keyboard.press('a')
  await page.getByLabel('Ou escreva os nomes').fill('Esfiha | aberta\nKibe\n\nBolinha de queijo')
  await page.getByRole('button', { name: 'Adicionar 3' }).click()
  await expect.poll(() => names(pool(page))).toEqual(['Tapioca', 'Paçoca', 'Caldo de cana', 'Esfiha', 'Kibe', 'Bolinha de queijo'])
})

test('cria um item por imagem, ou um item com todas', async ({ page }) => {
  await page.keyboard.press('a')
  let chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: /Escolher imagens/ }).click()
  await (await chooser).setFiles([image('cuscuz.png'), image('beiju.png')])
  await expect.poll(() => names(pool(page))).toEqual(expect.arrayContaining(['Cuscuz', 'Beiju']))

  await page.keyboard.press('a')
  await page.getByText('Todas num item').click()
  chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: /Escolher imagens/ }).click()
  await (await chooser).setFiles([image('frente.png'), image('verso.png')])
  await expect(card(page, 'Frente').locator('.slot')).toHaveCount(2)
})

test('ficha edita com prévia ao vivo e junta a digitação num desfazer', async ({ page }) => {
  await card(page, 'Açaí').dblclick()
  const panel = page.getByRole('complementary', { name: 'Ficha do item' })
  const name = panel.getByLabel('Nome', { exact: true })
  await name.fill('')
  await name.pressSequentially('Açaí na tigela')
  await expect(card(page, 'Açaí na tigela')).toBeVisible()
  await expect(panel.locator('.face').first()).toContainText('Açaí')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Control+z')
  await expect(card(page, 'Açaí na tigela')).toHaveCount(0)
  await expect(card(page, 'Açaí')).toHaveCount(1)
})

test('campo novo da lista entra em todo item, com valor padrão nos próximos', async ({ page }) => {
  await page.getByRole('button', { name: 'Personalizar' }).click()
  await page.getByText('Campos', { exact: true }).click()
  await page.getByRole('button', { name: 'Criar campo' }).click()
  const menu = page.getByRole('menu')
  if (await menu.isVisible()) await menu.getByRole('menuitem', { name: /Texto/ }).first().click()
  await page.getByLabel('Nome', { exact: true }).fill('Cidade')
  await page.getByLabel('Valor padrão').fill('Recife')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await page.keyboard.press('a')
  await page.getByLabel('Ou escreva os nomes').fill('Bolo de rolo')
  await page.getByRole('button', { name: 'Adicionar', exact: true }).last().click()
  await expect(card(page, 'Bolo de rolo')).toHaveAttribute('aria-label', /Cidade: Recife/)
})

test('estilo próprio de um item não mexe nos outros', async ({ page }) => {
  await card(page, 'Pastel e caldo').dblclick()
  await page.getByRole('button', { name: /Estilo deste item/ }).click()
  await page.getByText('Sem nome', { exact: true }).click()
  await expect(card(page, 'Pastel e caldo').locator('.overlay')).toHaveCount(0)
  await expect(card(page, 'Brigadeiro').locator('.overlay')).toHaveCount(1)
})

test('tier nova, com nome e cor', async ({ page }) => {
  await page.keyboard.press('t')
  await page.keyboard.type('Nem pensar')
  await page.keyboard.press('Enter')
  await expect(tier(page, 'Nem pensar')).toBeVisible()
})
