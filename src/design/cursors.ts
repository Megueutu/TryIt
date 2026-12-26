/** Cursores desenhados no traço da casa. Viram variáveis CSS, então não têm atraso nenhum. */
export type CursorStyle = 'paper' | 'sage' | 'clay' | 'system'

const FILL: Record<Exclude<CursorStyle, 'system'>, string> = { paper: '#FFFDF6', sage: '#B6CAA9', clay: '#E9A08F' }

const HAND_TAIL = 'v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L6 14z'

interface Shape { body: string; detail?: string; hot: [number, number]; fallback: string }

// Desenhados numa grade de 24 e pintados em 28px.
const SHAPES: Record<string, Shape> = {
  default: { body: 'M4 2.5v16.2l4.4-3.9 3 6.7 3.2-1.4-3-6.6 5.9-.5z', hot: [5, 3], fallback: 'default' },
  pointer: {
    body: 'M6 14V4a2 2 0 0 1 4 0v5a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L6 14z',
    detail: 'M10 9v2.5M14 10v2M18 11v1.5', hot: [10, 3], fallback: 'pointer',
  },
  grab: {
    body: `M6 14V6a2 2 0 0 1 4 0V4a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0${HAND_TAIL}`,
    detail: 'M10 6v5M14 6v5M18 8v3', hot: [14, 14], fallback: 'grab',
  },
  grabbing: {
    body: 'M2 14a2 2 0 0 1 4 0V9a2 2 0 0 1 4 0V8a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v3a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z',
    detail: 'M10 9v2M14 9v2M18 11v1', hot: [14, 14], fallback: 'grabbing',
  },
}

function svg(content: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`)}")`
}

export function applyCursors(style: CursorStyle, root: HTMLElement = document.documentElement): void {
  const names = [...Object.keys(SHAPES), 'text']
  if (style === 'system') {
    for (const name of names) root.style.removeProperty(`--cursor-${name}`)
    return
  }
  const fill = FILL[style]
  const ink = '#252D28'
  // Halo claro por fora para o contorno não sumir em fundo escuro.
  const halo = '#FFFDF6'
  for (const [name, { body, detail = '', hot, fallback }] of Object.entries(SHAPES)) {
    const image = svg(
      `<path d="${body}" stroke="${halo}" stroke-width="3.6"/><path d="${body}" fill="${fill}" stroke="${ink}" stroke-width="1.7"/><path d="${detail}" stroke="${ink}" stroke-width="1.5"/>`,
    )
    root.style.setProperty(`--cursor-${name}`, `${image} ${hot[0]} ${hot[1]}, ${fallback}`)
  }
  const beam = 'M9 3.5c1.8 0 3 .8 3 2.4 0-1.6 1.2-2.4 3-2.4M12 5.9v12.2M9 20.5c1.8 0 3-.8 3-2.4 0 1.6 1.2 2.4 3 2.4'
  root.style.setProperty('--cursor-text', `${svg(`<path d="${beam}" stroke="${halo}" stroke-width="4"/><path d="${beam}" stroke="${ink}" stroke-width="1.8"/>`)} 14 14, text`)
}
