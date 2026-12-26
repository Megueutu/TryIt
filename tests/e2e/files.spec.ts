import { readFile } from 'node:fs/promises'
import { unzipSync } from 'fflate'
import type { Download, Page } from '@playwright/test'
import { card, expect, names, saved, test, tier } from './helpers'

async function download(page: Page, action: () => Promise<void>): Promise<{ name: string; bytes: Buffer; path: string }> {
  const [file] = await Promise.all([page.waitForEvent('download') as Promise<Download>, action()])
  const path = await file.path()
  return { name: file.suggestedFilename(), bytes: await readFile(path), path }
}

test('a lista continua lá depois de recarregar', async ({ page }) => {
  await card(page, 'Tapioca').click()
  await page.keyboard.press('1')
  await saved(page)
  await page.reload()
  await card(page, 'Tapioca').waitFor()
  expect(await names(tier(page, 'S'))).toContain('Tapioca')
})

test('recarregar logo depois de mexer não perde a mudança', async ({ page }) => {
  await card(page, 'Paçoca').click()
  await page.keyboard.press('1')
  await page.reload()
  await card(page, 'Paçoca').waitFor()
  expect(await names(tier(page, 'S'))).toContain('Paçoca')
})

test('salva e abre o .tierlist com imagens', async ({ page, browser }) => {
  const file = await download(page, () => page.keyboard.press('Control+s'))
  expect(file.name).toBe('Comida de festa e de rua.tierlist')
  const entries = Object.keys(unzipSync(file.bytes))
  expect(entries.filter((entry) => entry.includes('/')).length).toBeGreaterThanOrEqual(12)

  // Outro navegador, sem nada guardado.
  const other = await (await browser.newContext({ locale: 'pt-BR' })).newPage()
  await other.goto(page.url())
  await card(other, 'Coxinha').waitFor()
  const buffer = file.bytes.toString('base64')
  await other.evaluate((text) => {
    const data = new DataTransfer()
    data.items.add(new File([Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0))], 'festa.tierlist'))
    document.body.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }))
  }, buffer)
  await expect(other.getByText('Lista aberta')).toBeVisible()
  expect(await names(tier(other, 'S'))).toEqual(['Coxinha', 'Brigadeiro', 'Pastel e caldo'])
  await expect.poll(() => tier(other, 'S').locator('img').first().evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true)
  await other.context().close()
})

test('arquivo quebrado avisa e não mexe na lista', async ({ page }) => {
  await page.evaluate(() => {
    const data = new DataTransfer()
    data.items.add(new File(['isto não é uma lista'], 'x.tierlist'))
    document.body.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }))
  })
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(card(page, 'Coxinha')).toBeVisible()
})

const SIGNATURES = { PNG: '89504e47', JPG: 'ffd8ff', WebP: '52494646' }
for (const [format, signature] of Object.entries(SIGNATURES)) {
  test(`exporta ${format} do tamanho anunciado`, async ({ page }) => {
    await page.getByRole('button', { name: 'Exportar' }).click()
    await page.getByText(format, { exact: true }).click()
    const announced = (await page.locator('dialog .num', { hasText: 'px' }).last().textContent())!.replace(/\D+/g, ' ').trim()
    const file = await download(page, () => page.getByRole('button', { name: `Baixar ${format.toUpperCase()}` }).click())
    expect(file.name).toBe(`Comida de festa e de rua.${format.toLowerCase()}`)
    expect(file.bytes.toString('hex', 0, 4).startsWith(signature)).toBe(true)
    if (format === 'PNG') {
      const size = `${file.bytes.readUInt32BE(16).toLocaleString('pt-BR')} ${file.bytes.readUInt32BE(20).toLocaleString('pt-BR')}`.replaceAll('.', ' ')
      expect(announced).toBe(size)
    }
  })
}

test('funciona sem internet depois da primeira visita', async ({ page, context }) => {
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('tierit-v1')).keys()).length)).toBeGreaterThan(3)
  await context.setOffline(true)
  await page.reload()
  await expect(card(page, 'Coxinha')).toBeVisible()
  await context.setOffline(false)
})
