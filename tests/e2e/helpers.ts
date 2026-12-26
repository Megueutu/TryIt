import { expect, test as base, type Locator, type Page } from '@playwright/test'

/** Cada teste abre o site limpo, com a lista de exemplo, e falha se algo estourar no console. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    // Sem o seletor nativo, salvar vira download e o teste consegue ler o arquivo.
    await page.addInitScript(() => {
      for (const key of ['showSaveFilePicker', 'showOpenFilePicker']) Reflect.deleteProperty(window, key)
    })
    await page.goto('/')
    await card(page, 'Coxinha').waitFor()
    await use(page)
    expect(errors).toEqual([])
  },
})
export { expect }

export const card = (page: Page, name: string): Locator => page.locator(`[data-item][aria-label^="${name}"]`)
export const tier = (page: Page, label: string): Locator => page.locator('[data-tier]').filter({ has: page.getByRole('button', { name: `Tier ${label}: opções` }) })
export const pool = (page: Page): Locator => page.locator('[data-pool]')

/** Nomes na ordem em que aparecem, sem a parte dos campos. */
export const names = async (place: Locator): Promise<string[]> =>
  place.locator('[data-item]').evaluateAll((cards) => cards.map((element) => element.getAttribute('aria-label')!.split(',')[0]!))

export async function middle(target: Locator): Promise<{ x: number; y: number }> {
  const box = (await target.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

export async function menu(page: Page, name: string | RegExp): Promise<void> {
  await page.getByRole('button', { name: 'Mais opções' }).first().click()
  await page.getByRole('menuitem', { name }).click()
}

export const saved = (page: Page) => expect(page.getByRole('status', { name: 'Salvo neste navegador' })).toBeVisible()

/** O cartão solto pousa antes de a mudança valer. */
export const landed = (page: Page) => expect(page.locator('[data-ghost]')).toHaveCount(0)
