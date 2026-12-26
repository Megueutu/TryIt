/** Desenha a lista em canvas. Mesma geometria do quadro (`domain/geometry.ts`), sem depender do DOM. */
import { assets } from '@/data/images'
import { mix, readableOn } from '@/domain/color'
import {
  arrange, BADGE_HEIGHT, BELOW_HEIGHT, cardRadius, cardSize, fitText, flow, LABEL_FONT, labelPlacement, labelStrip, placeImage, rowPadding, type Rect,
} from '@/domain/geometry'
import type { Id, Item, TierList } from '@/domain/model'
import { cardStyleOf, formatValue, usedAssets } from '@/domain/operations'
import type { ResolvedTheme } from '@/domain/themes'

export interface RenderOptions {
  width: number
  scale: number
  title: boolean
  pool: boolean
  transparent: boolean
  signature: boolean
}

type Ctx = CanvasRenderingContext2D
type Pictures = Map<string, HTMLImageElement>

const MARGIN = 28

/** O iOS recusa canvas acima disso; os outros aguentam bem mais. */
const MAX_AREA = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 16_000_000 : 120_000_000

async function loadPictures(names: Iterable<string>): Promise<Pictures> {
  const pictures: Pictures = new Map()
  await Promise.all([...names].map(async (name) => {
    const asset = assets.get(name)
    if (!asset) return
    const image = new Image()
    image.src = asset.url
    await image.decode().then(() => pictures.set(name, image), () => undefined)
  }))
  return pictures
}

/* ——— Texto ——— */

function setFont(ctx: Ctx, weight: number, size: number, family: string, tracking = 0): void {
  ctx.font = `${weight} ${size}px ${family}`
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${tracking * size}px`
}

/** Linha de base para o texto ficar centrado em `cy`, como a caixa de linha do CSS. */
function baseline(ctx: Ctx, cy: number): number {
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ctx.measureText('Hg')
  return cy + (up - down) / 2
}

function ellipsize(ctx: Ctx, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text
  const letters = [...text]
  while (letters.length && ctx.measureText(`${letters.join('').trimEnd()}…`).width > width) letters.pop()
  return `${letters.join('').trimEnd()}…`
}

function wrap(measure: (text: string) => number, text: string, width: number, maxLines = Infinity): string[] {
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/)) {
      const joined = line ? `${line} ${word}` : word
      if (measure(joined) <= width) { line = joined; continue }
      if (line) lines.push(line)
      line = ''
      // Palavra maior que a linha: quebra no meio.
      for (const letter of word) {
        if (line && measure(line + letter) > width) { lines.push(line); line = '' }
        line += letter
      }
    }
    lines.push(line)
  }
  if (lines.length <= maxLines) return lines
  return [...lines.slice(0, maxLines - 1), lines.slice(maxLines - 1).join(' ')]
}

function drawLines(ctx: Ctx, lines: string[], x: number, cy: number, lineHeight: number): void {
  const top = cy - ((lines.length - 1) * lineHeight) / 2
  lines.forEach((line, index) => ctx.fillText(line, x, baseline(ctx, top + index * lineHeight)))
}

/* ——— Formas ——— */

function shape(ctx: Ctx, { x, y, w, h }: Rect, radius: number): void {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, Math.max(0, Math.min(radius, w / 2, h / 2)))
}

/** Borda por dentro da caixa, como `box-sizing: border-box`. */
function outline(ctx: Ctx, box: Rect, radius: number, width: number, color: string): void {
  if (!width) return
  const half = width / 2
  shape(ctx, { x: box.x + half, y: box.y + half, w: box.w - width, h: box.h - width }, radius - half)
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

/* ——— Cartão ——— */

interface Card { item: Item; w: number; h: number; faceH: number }

function measureCard(list: TierList, item: Item, height: number): Card {
  const style = cardStyleOf(list, item)
  const size = cardSize(style.shape, height)
  const below = labelPlacement(style, item.name, item.images.length > 0 || !!item.emoji) === 'below'
  return { item, w: size.w, h: size.h + (below ? BELOW_HEIGHT : 0), faceH: size.h }
}

function drawCard(ctx: Ctx, list: TierList, theme: ResolvedTheme, pictures: Pictures, card: Card, x: number, y: number): void {
  const { item, w, faceH: h } = card
  const style = cardStyleOf(list, item)
  const images = item.images.filter((image) => pictures.has(image.asset))
  const label = labelPlacement(style, item.name, images.length > 0 || !!item.emoji)
  const stroke = style.frame ? theme.lineWidth : 0
  const fill = style.fill || mix(theme.surface, theme.text, 0.07)
  const radius = style.shape === 'circle' ? w / 2 : cardRadius(theme)
  const box = { x, y, w, h }

  ctx.save()
  shape(ctx, box, radius)
  ctx.clip()
  const slots = arrange(style.arrange, images.length, style.shape)
  ctx.fillStyle = slots.length > 1 && stroke ? theme.line : fill
  ctx.fillRect(x, y, w, h)

  // O conteúdo fica dentro da borda, igual ao quadro.
  const strip = label === 'overlay' ? labelStrip(item.name, w - stroke * 2 - 8, h) : undefined
  const inner = { x: x + stroke, y: y + stroke, w: w - stroke * 2, h: h - stroke * 2 - (strip?.height ?? 0) }
  slots.forEach((slot, index) => {
    const image = images[index]!
    const picture = pictures.get(image.asset)!
    const area = { x: inner.x + slot.x * inner.w, y: inner.y + slot.y * inner.h, w: slot.w * inner.w, h: slot.h * inner.h }
    const gap = stroke / 2
    const right = slot.x + slot.w < 0.999
    ctx.save()
    ctx.beginPath()
    if (slot.clip) {
      slot.clip.forEach(([cx, cy], corner) => {
        const edge = corner === 0 || corner === 3 ? (slot.x > 0 ? gap : 0) : right ? -gap : 0
        ctx[corner ? 'lineTo' : 'moveTo'](inner.x + cx * inner.w + edge, inner.y + cy * inner.h)
      })
      ctx.closePath()
    } else {
      const [l, t, r, b] = [slot.x > 0 ? gap : 0, slot.y > 0 ? gap : 0, right ? gap : 0, slot.y + slot.h < 0.999 ? gap : 0] as const
      ctx.rect(area.x + l, area.y + t, area.w - l - r, area.h - t - b)
    }
    ctx.clip()
    ctx.fillStyle = fill
    ctx.fillRect(area.x, area.y, area.w, area.h)
    const natural = { w: picture.naturalWidth || 1, h: picture.naturalHeight || 1 }
    const placed = placeImage(natural, area, image.fit, image, image.zoom)
    ctx.drawImage(picture, area.x + placed.x, area.y + placed.y, placed.w, placed.h)
    ctx.restore()
  })

  ctx.textAlign = 'center'
  const cx = x + w / 2
  if (!slots.length && item.emoji) {
    setFont(ctx, 400, inner.h * 0.62, theme.family)
    ctx.fillStyle = theme.text
    ctx.fillText(item.emoji, cx, baseline(ctx, inner.y + inner.h / 2))
  } else if (!slots.length) {
    const { size, lines } = fitText(item.name || 'Sem nome', inner.w - 10, inner.h - 8, 12, 22)
    setFont(ctx, 700, size, theme.family, -0.02)
    ctx.fillStyle = readableOn(fill)
    drawLines(ctx, lines, cx, y + h / 2, size * 1.12)
  }
  if (strip) {
    const top = y + h - stroke - strip.height
    ctx.fillStyle = theme.surface
    ctx.fillRect(x, top, w, strip.height + stroke)
    ctx.fillStyle = theme.line
    ctx.fillRect(x, top, w, stroke)
    setFont(ctx, 600, strip.size, theme.family, -0.02)
    ctx.fillStyle = theme.text
    drawLines(ctx, strip.lines.map((line) => ellipsize(ctx, line, w - stroke * 2 - 8)), cx, top + stroke + (strip.height - stroke) / 2, 15)
  }
  ctx.restore()
  outline(ctx, box, radius, stroke, theme.line)
  ctx.textAlign = 'center'

  if (label === 'below') {
    setFont(ctx, 600, LABEL_FONT, theme.family, -0.015)
    ctx.fillStyle = theme.text
    const lines = wrap((text) => ctx.measureText(text).width, item.name, w, 2).map((line) => ellipsize(ctx, line, w))
    lines.forEach((line, index) => ctx.fillText(line, cx, baseline(ctx, y + h + 4 + 8 + index * 16)))
  }

  const field = list.fields.find((entry) => entry.id === style.badge)
  const value = field && item.values[field.id]
  if (field && value && field.type !== 'link') {
    const text = field.type === 'rating' ? `★ ${value}` : field.type === 'boolean' ? field.name : Array.isArray(value) ? (value[0] ?? '') : formatValue(field, value)
    if (text) {
      setFont(ctx, 700, 12, theme.family, -0.01)
      const shown = ellipsize(ctx, text, w - 8)
      const width = ctx.measureText(shown).width + 12
      const round = style.shape === 'circle'
      const spot = { x: x + w - width + (round ? 0 : 5), y: y - (round ? 0 : 5), w: width, h: BADGE_HEIGHT }
      shape(ctx, spot, 6)
      ctx.fillStyle = theme.text
      ctx.fill()
      ctx.fillStyle = theme.surface
      ctx.fillText(shown, spot.x + width / 2, baseline(ctx, spot.y + BADGE_HEIGHT / 2))
    }
  }
}

/* ——— Página ——— */

function drawPattern(ctx: Ctx, theme: ResolvedTheme, w: number, h: number): void {
  const ink = mix(theme.background, theme.line, 0.24)
  const soft = mix(theme.background, theme.line, 0.13)
  ctx.fillStyle = theme.pattern === 'dots' ? ink : soft
  if (theme.pattern === 'dots') {
    ctx.beginPath()
    for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) { ctx.moveTo(x + 1.1, y); ctx.arc(x, y, 1.1, 0, Math.PI * 2) }
    ctx.fill()
  }
  if (theme.pattern === 'grid') for (let x = 0; x < w; x += 24) ctx.fillRect(x, 0, 1, h)
  if (theme.pattern === 'grid' || theme.pattern === 'lines') for (let y = theme.pattern === 'grid' ? 0 : 23; y < h; y += 24) ctx.fillRect(0, y, w, 1)
}

export interface Rendered { canvas: HTMLCanvasElement; scale: number }

export async function renderList(list: TierList, theme: ResolvedTheme, options: RenderOptions): Promise<Rendered> {
  const [pictures] = await Promise.all([
    loadPictures(usedAssets(list)),
    ...[600, 700, 800].map((weight) => document.fonts.load(`${weight} 20px ${theme.family}`)),
  ])
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  const measure = (text: string) => ctx.measureText(text).width

  const inner = options.width - MARGIN * 2
  const pad = rowPadding(theme)
  const { lineWidth: line } = theme

  // Primeiro mede tudo, depois desenha: o tamanho do canvas depende da soma.
  let y = MARGIN
  const steps: (() => void)[] = []

  if (options.title && list.title) {
    setFont(ctx, 800, 30, theme.family, -0.04)
    const lines = wrap(measure, list.title, inner)
    const top = y
    steps.push(() => {
      setFont(ctx, 800, 30, theme.family, -0.04)
      ctx.textAlign = 'left'
      ctx.fillStyle = theme.text
      lines.forEach((text, index) => ctx.fillText(text, MARGIN, baseline(ctx, top + 19 + index * 38)))
    })
    y += lines.length * 38
    if (list.description) {
      setFont(ctx, 450, 15, theme.family)
      const body = wrap(measure, list.description, Math.min(inner, 640))
      const start = y
      steps.push(() => {
        setFont(ctx, 450, 15, theme.family)
        ctx.textAlign = 'left'
        ctx.fillStyle = mix(theme.background, theme.text, 0.8)
        body.forEach((text, index) => ctx.fillText(text, MARGIN, baseline(ctx, start + 11 + index * 22)))
      })
      y += body.length * 22
    }
    y += 12
  }

  const layout = (ids: Id[], width: number) => {
    const cards = ids.flatMap((id) => (list.items[id] ? [measureCard(list, list.items[id]!, theme.cardSize)] : []))
    return { cards, ...flow(cards, width, theme.cardGap) }
  }

  for (const tier of list.tiers) {
    const { cards, positions, height } = layout(tier.items, inner - line * 2 - theme.labelWidth - pad * 2)
    const row = { x: MARGIN, y, w: inner, h: Math.max(theme.cardSize, height) + pad * 2 + line * 2 }
    steps.push(() => {
      const body = { x: row.x + line, y: row.y + line, w: row.w - line * 2, h: row.h - line * 2 }
      const head = { ...body, w: theme.labelWidth }
      ctx.save()
      shape(ctx, row, theme.radius)
      ctx.clip()
      ctx.fillStyle = theme.surface
      ctx.fillRect(row.x, row.y, row.w, row.h)
      let ink = readableOn(tier.color)
      if (theme.labelStyle === 'block') {
        ctx.fillStyle = tier.color
        ctx.fillRect(row.x, row.y, head.w + line, row.h)
        ctx.fillStyle = theme.line
        ctx.fillRect(head.x + head.w - line, row.y, line, row.h)
      } else if (theme.labelStyle === 'badge') {
        const plate = { x: head.x + 7, y: head.y + 7, w: head.w - 14, h: head.h - 14 }
        shape(ctx, plate, cardRadius(theme))
        ctx.fillStyle = tier.color
        ctx.fill()
        outline(ctx, plate, cardRadius(theme), line, theme.line)
      } else {
        ctx.fillStyle = tier.color
        ctx.fillRect(head.x, row.y, 6, row.h)
        ink = theme.text
      }
      const room = theme.labelWidth - (theme.labelStyle === 'badge' ? 28 : 14)
      const { size, lines } = fitText(tier.label, room, theme.cardSize + pad * 2 - 16, 13, 30)
      setFont(ctx, 800, size, theme.family, -0.03)
      ctx.textAlign = 'center'
      ctx.fillStyle = ink
      drawLines(ctx, lines, head.x + (head.w - (theme.labelStyle === 'block' ? line : 0)) / 2, head.y + head.h / 2, size * 1.12)
      ctx.restore()
      outline(ctx, row, theme.radius, line, theme.line)
      cards.forEach((card, index) => {
        const at = positions[index]!
        drawCard(ctx, list, theme, pictures, card, head.x + head.w + pad + at.x, body.y + pad + at.y)
      })
    })
    y += row.h + theme.rowGap
  }
  y -= list.tiers.length ? theme.rowGap : 0

  if (options.pool && list.pool.length) {
    y += 24
    const { cards, positions, height } = layout(list.pool, inner)
    const top = y
    steps.push(() => {
      setFont(ctx, 700, 17, theme.family, -0.02)
      ctx.textAlign = 'left'
      ctx.fillStyle = theme.text
      ctx.fillText('Sem tier', MARGIN, baseline(ctx, top + 12))
      cards.forEach((card, index) => drawCard(ctx, list, theme, pictures, card, MARGIN + positions[index]!.x, top + 36 + positions[index]!.y))
    })
    y += 36 + height
  }

  if (options.signature) {
    const top = y + 12
    steps.push(() => {
      setFont(ctx, 600, 13, theme.family, -0.01)
      ctx.textAlign = 'right'
      ctx.fillStyle = mix(theme.background, theme.text, 0.7)
      ctx.fillText('feito no TierIt', options.width - MARGIN, baseline(ctx, top + 9))
    })
    y += 30
  }

  const height = Math.ceil(y + MARGIN)
  const scale = Math.min(options.scale, Math.sqrt(MAX_AREA / (options.width * height)))
  canvas.width = Math.round(options.width * scale)
  canvas.height = Math.round(height * scale)
  ctx.scale(scale, scale)
  ctx.imageSmoothingQuality = 'high'
  if (!options.transparent) {
    ctx.fillStyle = theme.background
    ctx.fillRect(0, 0, options.width, height)
    drawPattern(ctx, theme, options.width, height)
  }
  for (const step of steps) step()
  return { canvas, scale }
}

export type ImageFormat = 'png' | 'jpg' | 'webp'
const MIME: Record<ImageFormat, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }

export function toBlob(canvas: HTMLCanvasElement, format: ImageFormat): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('A imagem ficou grande demais para este aparelho. Diminua a escala.'))), MIME[format], 0.92)
  })
}

/** Para colar em conversa: uma linha por tier. */
export function listAsText(list: TierList, withPool: boolean): string {
  const names = (ids: Id[]) => ids.map((id) => list.items[id]?.name || list.items[id]?.emoji || 'Sem nome').join(', ') || '—'
  const lines = list.tiers.map((tier) => `${tier.label}: ${names(tier.items)}`)
  if (withPool && list.pool.length) lines.push(`Sem tier: ${names(list.pool)}`)
  return [list.title, '', ...lines].join('\n')
}
