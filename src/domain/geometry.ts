import type { CardArrange, CardLabel, CardShape, CardStyle, Fit } from './model'

export interface Rect { x: number; y: number; w: number; h: number }
export interface Size { w: number; h: number }

const RATIO: Record<CardShape, number> = { square: 1, circle: 1, portrait: 3 / 4, landscape: 4 / 3 }

/** A altura é a mesma para todos, para a linha ficar reta. A largura muda com o formato. */
export function cardSize(shape: CardShape, height: number): Size {
  return { w: Math.round(height * RATIO[shape]), h: height }
}

/** Pedaço do cartão que uma imagem ocupa. `clip` são os cantos em fração, para cortes inclinados. */
export interface Slot extends Rect {
  clip?: [number, number][]
}

export const MAX_ON_CARD = 4

/** Divide o cartão entre as imagens. Valores de 0 a 1. */
export function arrange(kind: CardArrange, count: number, shape: CardShape): Slot[] {
  const n = Math.min(count, MAX_ON_CARD)
  if (n <= 0) return []
  if (n === 1 || kind === 'cover') return [{ x: 0, y: 0, w: 1, h: 1 }]

  if (kind === 'columns') return Array.from({ length: n }, (_, i) => ({ x: i / n, y: 0, w: 1 / n, h: 1 }))

  if (kind === 'diagonal') {
    const slant = 0.18
    return Array.from({ length: n }, (_, i) => {
      const top = (edge: number) => (edge === 0 || edge === n ? edge / n : edge / n + slant / 2)
      const bottom = (edge: number) => (edge === 0 || edge === n ? edge / n : edge / n - slant / 2)
      const x = Math.max(0, Math.min(bottom(i), top(i)))
      const right = Math.min(1, Math.max(bottom(i + 1), top(i + 1)))
      return {
        x, y: 0, w: right - x, h: 1,
        clip: [[top(i), 0], [top(i + 1), 0], [bottom(i + 1), 1], [bottom(i), 1]] as [number, number][],
      }
    })
  }

  // `auto` e `grid`: duas imagens seguem o lado maior; três dão destaque à primeira.
  if (n === 2) {
    return shape === 'portrait'
      ? [{ x: 0, y: 0, w: 1, h: 0.5 }, { x: 0, y: 0.5, w: 1, h: 0.5 }]
      : [{ x: 0, y: 0, w: 0.5, h: 1 }, { x: 0.5, y: 0, w: 0.5, h: 1 }]
  }
  if (n === 3) {
    return kind === 'grid' || shape === 'portrait'
      ? [{ x: 0, y: 0, w: 1, h: 0.5 }, { x: 0, y: 0.5, w: 0.5, h: 0.5 }, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }]
      : [{ x: 0, y: 0, w: 0.6, h: 1 }, { x: 0.6, y: 0, w: 0.4, h: 0.5 }, { x: 0.6, y: 0.5, w: 0.4, h: 0.5 }]
  }
  return [0, 1, 2, 3].map((i) => ({ x: (i % 2) / 2, y: Math.floor(i / 2) / 2, w: 0.5, h: 0.5 }))
}

/**
 * Onde desenhar a imagem inteira para ela cobrir (ou caber em) `box`.
 * O foco diz qual parte da sobra fica visível, como `object-position`.
 */
export function placeImage(image: Size, box: Size, fit: Fit, focus: { x: number; y: number }, zoom: number): Rect {
  if (!image.w || !image.h) return { x: 0, y: 0, w: box.w, h: box.h }
  const base = fit === 'cover'
    ? Math.max(box.w / image.w, box.h / image.h)
    : Math.min(box.w / image.w, box.h / image.h)
  const scale = base * zoom
  const w = image.w * scale
  const h = image.h * scale
  // `+ 0` tira o zero negativo.
  return { x: (box.w - w) * focus.x + 0, y: (box.h - h) * focus.y + 0, w, h }
}

const NARROW = /[\sijlftr.,:;'|!()[\]I1]/
const WIDE = /[mwMW@%—]/
/** Largura aproximada em DM Sans semibold. Pura de propósito: quadro e exportação precisam quebrar no mesmo lugar. */
export function textWidth(text: string, size: number): number {
  let units = 0
  for (const letter of text) units += NARROW.test(letter) ? 0.33 : WIDE.test(letter) ? 0.86 : /\p{Lu}/u.test(letter) ? 0.68 : /\p{Extended_Pictographic}/u.test(letter) ? 1.2 : 0.56
  return units * size
}

/** Quebra por palavra; só parte a palavra que não cabe sozinha. */
export function wrapText(text: string, width: number, size: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.trim().split(/\s+/)) {
    const joined = line ? `${line} ${word}` : word
    if (textWidth(joined, size) <= width) { line = joined; continue }
    if (line) lines.push(line)
    line = ''
    for (const letter of word) {
      if (line && textWidth(line + letter, size) > width) { lines.push(line); line = '' }
      line += letter
    }
  }
  if (line) lines.push(line)
  return lines
}

export interface FittedText { size: number; lines: string[] }

/** Maior tamanho em que o texto cabe na caixa sem partir palavra. No mínimo, parte e termina em reticências. */
export function fitText(text: string, width: number, height: number, min: number, max: number): FittedText {
  const longest = text.trim().split(/\s+/).reduce((a, b) => (textWidth(b, 1) > textWidth(a, 1) ? b : a), '')
  for (let size = max; size > min; size--) {
    if (textWidth(longest, size) > width) continue
    const lines = wrapText(text, width, size)
    if (lines.length * size * 1.12 <= height) return { size, lines }
  }
  const lines = wrapText(text, width, min)
  const room = Math.max(1, Math.floor(height / (min * 1.12)))
  if (lines.length <= room) return { size: min, lines }
  let last = lines[room - 1]!
  while (last && textWidth(`${last}…`, min) > width) last = last.slice(0, -1).trimEnd()
  return { size: min, lines: [...lines.slice(0, room - 1), `${last}…`] }
}

export interface FlowItem { w: number; h: number }

/** Quebra os cartões em linhas, como o `flex-wrap` do quadro. */
export function flow(items: FlowItem[], width: number, gap: number): { positions: { x: number; y: number }[]; height: number } {
  const positions: { x: number; y: number }[] = []
  let x = 0
  let y = 0
  let rowHeight = 0
  for (const item of items) {
    if (x > 0 && x + item.w > width) {
      x = 0
      y += rowHeight + gap
      rowHeight = 0
    }
    positions.push({ x, y })
    x += item.w + gap
    rowHeight = Math.max(rowHeight, item.h)
  }
  return { positions, height: y + rowHeight }
}

/* ——— Medidas do cartão, iguais no quadro e na imagem exportada ——— */

/** Nome embaixo do cartão: até duas linhas. */
export const BELOW_HEIGHT = 36
export const LABEL_FONT = 13
export const BADGE_HEIGHT = 20

/** Círculo cortaria a faixa, então o nome desce. Sem imagem nem emoji, o nome já é o próprio cartão. */
export function labelPlacement(style: Pick<CardStyle, 'label' | 'shape'>, name: string, hasFace: boolean): CardLabel {
  if (!name || !hasFace) return 'none'
  return style.label === 'overlay' && style.shape === 'circle' ? 'below' : style.label
}

export interface Strip extends FittedText { height: number }

/** Faixa do nome no pé do cartão: uma linha, ou duas quando o nome pede e o cartão aguenta. */
export function labelStrip(name: string, width: number, cardHeight: number): Strip {
  for (const size of [LABEL_FONT, LABEL_FONT - 1]) if (textWidth(name, size) <= width) return { size, lines: [name], height: 24 }
  const size = LABEL_FONT - 1
  if (cardHeight < 72) return { size, lines: [name], height: 24 }
  const [first = '', ...rest] = wrapText(name, width, size)
  return { size, lines: [first, rest.join(' ')], height: 36 }
}

/** Sobra de cada lado do nome embaixo do cartão, para a palavra que passa um triz da largura. */
export const BELOW_BLEED = 4

/** Nome embaixo do cartão: até duas linhas, menor antes de partir palavra. */
export function labelBelow(name: string, width: number): FittedText {
  const longest = Math.max(...name.trim().split(/\s+/).map((word) => textWidth(word, 1)))
  const size = longest * LABEL_FONT <= width ? LABEL_FONT : LABEL_FONT - 1
  const [first = '', ...rest] = wrapText(name, width, size)
  return { size, lines: rest.length ? [first, rest.join(' ')] : [first] }
}

/** Raio de dentro acompanha o de fora. */
export function cardRadius(theme: { radius: number; cardGap: number }): number {
  return theme.radius ? Math.max(6, theme.radius - theme.cardGap) : 0
}

export function rowPadding(theme: { cardGap: number }): number {
  return Math.max(6, theme.cardGap)
}
