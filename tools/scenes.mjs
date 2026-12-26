// Estados da interface que valem captura e auditoria. Tela nova pede cena nova aqui.

export const VIEWPORTS = {
  320: { width: 320, height: 640, touch: true },
  360: { width: 360, height: 780, touch: true },
  430: { width: 430, height: 932, touch: true },
  768: { width: 768, height: 1024, touch: true },
  1024: { width: 1024, height: 768 },
  1280: { width: 1280, height: 800 },
  1600: { width: 1600, height: 1000 },
}

const card = (page, name) => page.locator('[data-item]').filter({ hasText: name }).or(page.getByRole('button', { name })).first()
/** Menu de cima, ou barra de baixo no celular. */
const press = async (page, name) => { await page.getByRole('button', { name, exact: true }).first().click() }
const more = async (page, name) => { await press(page, 'Mais opções'); await page.getByRole('menuitem', { name }).click() }
const openItem = async (page, name, touch) => { if (touch) await card(page, name).tap(); else await card(page, name).dblclick() }

export const SCENES = {
  quadro: async () => {},
  vazio: async (page) => { await more(page, 'Minhas listas'); await page.getByRole('button', { name: /Clássica/ }).click() },
  ficha: async (page, { touch }) => { await openItem(page, 'Pastel e caldo', touch) },
  'ficha-fim': async (page, { touch }) => {
    await openItem(page, 'Pastel e caldo', touch)
    await page.getByRole('button', { name: /Estilo deste item/ }).click()
    await page.locator('aside .body').evaluate((body) => { body.scrollTop = body.scrollHeight })
  },
  tiers: async (page) => { await press(page, 'Personalizar') },
  tema: async (page) => { await press(page, 'Personalizar'); await page.getByText('Tema', { exact: true }).click() },
  'tema-fim': async (page) => {
    await press(page, 'Personalizar')
    await page.getByText('Tema', { exact: true }).click()
    await page.getByRole('button', { name: 'Argila' }).click()
    await page.locator('aside .body').evaluate((body) => { body.scrollTop = body.scrollHeight })
  },
  // Lista escura no app claro, com o nome fora do cartão.
  'mar-circulo': async (page) => {
    await press(page, 'Personalizar')
    await page.getByText('Tema', { exact: true }).click()
    await page.getByRole('button', { name: 'Mar', exact: true }).click()
    await page.getByText('Placa', { exact: true }).click()
    await page.getByText('Cartão', { exact: true }).click()
    await page.getByTitle('Círculo').click()
    await page.keyboard.press('Escape')
  },
  'classico-retrato': async (page) => {
    await press(page, 'Personalizar')
    await page.getByText('Tema', { exact: true }).click()
    await page.getByRole('button', { name: 'Clássico', exact: true }).click()
    await page.getByText('Faixa', { exact: true }).click()
    await page.getByText('Cartão', { exact: true }).click()
    await page.getByText('Embaixo', { exact: true }).click()
    await page.getByTitle('Retrato').click()
  },
  cartao: async (page) => { await press(page, 'Personalizar'); await page.getByText('Cartão', { exact: true }).click() },
  campos: async (page) => { await press(page, 'Personalizar'); await page.getByText('Campos', { exact: true }).click(); await page.getByRole('button', { name: /^Tipo/ }).click() },
  menu: async (page, { touch }) => { if (touch) await press(page, 'Mais opções'); else await card(page, 'Coxinha').click({ button: 'right' }) },
  'menu-tier': async (page, { touch }) => { const tier = page.getByRole('button', { name: 'Tier A: opções' }); if (touch) await tier.tap(); else await tier.click() },
  selecao: async (page, { touch }) => { if (!touch) { await card(page, 'Coxinha').click(); await card(page, 'Pudim').click({ modifiers: ['Control'] }) } },
  adicionar: async (page) => { await press(page, 'Adicionar') },
  exportar: async (page) => { await press(page, 'Exportar'); await page.locator('dialog .preview img').waitFor() },
  listas: async (page) => { await more(page, 'Minhas listas') },
  ajustes: async (page) => { await more(page, 'Ajustes') },
  classificar: async (page, { touch }) => { if (touch) await press(page, 'Classificar'); else await page.keyboard.press('c') },
  comandos: async (page) => { await page.keyboard.press('Control+k') },
  atalhos: async (page) => { await page.keyboard.press('?') },
  extremos: async (page) => {
    // Nome enorme, sem nome, emoji, muitas tiers, rótulo longo.
    const list = {
      title: 'Uma lista com um título comprido de propósito para ver como ele quebra em telas pequenas',
      tiers: [{ label: 'Extraordinariamente bom', items: ['a', 'b', 'c'] }, { label: '', items: [] }, { label: 'Ok, mas nem tanto', items: ['d'] }, { label: '10', items: [] }],
      items: { a: { name: 'Supercalifragilisticexpialidocious' }, b: { name: 'O Senhor dos Anéis: A Sociedade do Anel, versão estendida' }, c: {}, d: { name: 'Pizza', emoji: '🍕' }, ...Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`x${i}`, { name: `Item ${i + 1}` }])) },
    }
    await page.evaluate((text) => {
      const data = new DataTransfer()
      data.items.add(new File([text], 'x.tierlist'))
      document.body.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }))
    }, JSON.stringify(list))
    await page.getByText('Supercalifragilisticexpialidocious').first().waitFor()
  },
}

export async function openPage(browser, url, viewport, theme, zoom = 1) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height }, hasTouch: !!viewport.touch, isMobile: !!viewport.touch, colorScheme: theme === 'noite' ? 'dark' : 'light',
    deviceScaleFactor: zoom, reducedMotion: 'reduce', locale: 'pt-BR', serviceWorkers: 'block',
  })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await page.goto(url)
  await page.locator('[data-item]').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  return { page, errors, close: () => context.close() }
}
