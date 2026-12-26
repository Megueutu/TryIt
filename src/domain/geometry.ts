import type { CardArrange, CardShape, Fit } from './model'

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

/** Tamanho de fonte para `text` caber em `width` sem quebrar palavra, entre `min` e `max`. */
export function fitFont(text: string, width: number, height: number, min = 13, max = 30): number {
  const words = text.trim().split(/\s+/)
  const longest = Math.max(1, ...words.map((word) => [...word].length))
  const lines = Math.max(1, Math.min(words.length, Math.ceil([...text].length / Math.max(longest, 8))))
  const byWidth = width / (longest * 0.64)
  const byHeight = height / (lines * 1.15)
  return Math.round(Math.max(min, Math.min(max, byWidth, byHeight)))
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
