/** Transforma qualquer JSON numa lista válida: conserta o que dá, descarta o resto e conta o que fez. */
import { DEFAULT_CARD, DEFAULT_THEME, EMPTY_VALUE, newId } from './defaults'
import { FORMAT, FORMAT_VERSION } from './model'
import type { CardArrange, CardLabel, CardShape, CardStyle, Field, FieldType, FieldValue, Id, Item, ItemImage, ListTheme, Tier, TierList } from './model'
import { normalizeHex } from './color'
import { PALETTES, paletteColor } from './themes'

type Raw = Record<string, unknown>

export class FormatError extends Error {}

const isObject = (value: unknown): value is Raw => typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : typeof value === 'number' ? String(value) : fallback
const array = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const clamp = (value: unknown, min: number, max: number, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
const color = (value: unknown, fallback = ''): string => normalizeHex(text(value)) ?? fallback
const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: NoInfer<T>): T =>
  options.includes(value as T) ? (value as T) : fallback

const FIELD_TYPES = Object.keys(EMPTY_VALUE) as FieldType[]

export function normalizeValue(type: FieldType, value: unknown, max = 5): FieldValue {
  switch (type) {
    case 'rating': return clamp(typeof value === 'string' ? Number(value) : value, 0, max, 0)
    case 'number': {
      const number = typeof value === 'string' && value.trim() ? Number(value.replace(',', '.')) : value
      return typeof number === 'number' && Number.isFinite(number) ? number : null
    }
    case 'boolean': return value === true
    case 'tags': return array(typeof value === 'string' ? value.split(',') : value).map((tag) => text(tag).trim()).filter(Boolean)
    case 'date': return /^\d{4}-\d{2}-\d{2}$/.test(text(value)) ? text(value) : ''
    default: return text(value)
  }
}

function normalizeField(raw: unknown): Field[] {
  if (!isObject(raw)) return []
  const type = oneOf(raw.type, FIELD_TYPES, 'text')
  const max = Math.round(clamp(raw.max, 1, 10, 5))
  return [{
    ...raw, id: text(raw.id) || newId(), name: text(raw.name, 'Campo'), type, max,
    default: normalizeValue(type, raw.default, max),
    options: array(raw.options).map((option) => text(option)).filter(Boolean),
    unit: text(raw.unit),
  }]
}

function normalizeCard(raw: unknown): Partial<CardStyle> {
  if (!isObject(raw)) return {}
  const card: Partial<CardStyle> = { ...raw }
  if ('shape' in raw) card.shape = oneOf<CardShape>(raw.shape, ['square', 'portrait', 'landscape', 'circle'], DEFAULT_CARD.shape)
  if ('label' in raw) card.label = oneOf<CardLabel>(raw.label, ['none', 'below', 'overlay'], DEFAULT_CARD.label)
  if ('arrange' in raw) card.arrange = oneOf<CardArrange>(raw.arrange, ['auto', 'cover', 'columns', 'grid', 'diagonal'], DEFAULT_CARD.arrange)
  if ('fill' in raw) card.fill = color(raw.fill)
  if ('frame' in raw) card.frame = raw.frame !== false
  if ('badge' in raw) card.badge = text(raw.badge)
  return card
}

function normalizeTheme(raw: unknown): ListTheme {
  const d = DEFAULT_THEME
  if (!isObject(raw)) return { ...d }
  return {
    ...raw,
    preset: text(raw.preset, d.preset),
    background: color(raw.background), surface: color(raw.surface), line: color(raw.line), text: color(raw.text),
    pattern: oneOf(raw.pattern, ['none', 'dots', 'grid', 'lines'], d.pattern),
    font: oneOf(raw.font, ['dm-sans', 'bricolage', 'fraunces', 'jetbrains'], d.font),
    labelStyle: oneOf(raw.labelStyle, ['block', 'badge', 'plain'], d.labelStyle),
    labelWidth: clamp(raw.labelWidth, 56, 200, d.labelWidth),
    lineWidth: clamp(raw.lineWidth, 0, 4, d.lineWidth),
    radius: clamp(raw.radius, 0, 28, d.radius),
    rowGap: clamp(raw.rowGap, 0, 24, d.rowGap),
    cardGap: clamp(raw.cardGap, 0, 24, d.cardGap),
    cardSize: clamp(raw.cardSize, 48, 180, d.cardSize),
  }
}

function normalizeImage(raw: unknown): ItemImage[] {
  const source = typeof raw === 'string' ? { asset: raw } : raw
  if (!isObject(source) || !text(source.asset)) return []
  return [{
    ...source, asset: text(source.asset).replace(/^images\//, ''), fit: oneOf(source.fit, ['cover', 'contain'], 'cover'),
    x: clamp(source.x, 0, 1, 0.5), y: clamp(source.y, 0, 1, 0.5), zoom: clamp(source.zoom, 1, 5, 1),
  }]
}

function normalizeItem(raw: unknown, id: Id, fields: Field[]): Item | null {
  const source = typeof raw === 'string' ? { name: raw } : raw
  if (!isObject(source)) return null
  const given = isObject(source.values) ? source.values : {}
  const values: Item['values'] = {}
  for (const field of fields) {
    values[field.id] = field.id in given ? normalizeValue(field.type, given[field.id], field.max) : structuredClone(field.default)
  }
  return {
    ...source, id, name: text(source.name), subtitle: text(source.subtitle), emoji: text(source.emoji), notes: text(source.notes),
    images: array(source.images).flatMap(normalizeImage), values, style: normalizeCard(source.style),
  }
}

export interface Normalized { list: TierList; warnings: string[] }

export function normalizeList(input: unknown): Normalized {
  if (!isObject(input) || (!('items' in input) && !('tiers' in input))) {
    throw new FormatError('Este arquivo não é uma tier list.')
  }
  const warnings: string[] = []
  const version = clamp(input.version, 0, Number.MAX_SAFE_INTEGER, FORMAT_VERSION)
  if (version > FORMAT_VERSION) warnings.push('O arquivo veio de uma versão mais nova do TierIt. Algumas coisas podem não aparecer.')

  const fields = array(input.fields).flatMap(normalizeField)
  const items: Record<Id, Item> = {}
  const entries: [string, unknown][] = Array.isArray(input.items)
    ? input.items.map((raw) => [(isObject(raw) && text(raw.id)) || newId(), raw])
    : Object.entries(isObject(input.items) ? input.items : {})
  for (const [id, raw] of entries) {
    const item = normalizeItem(raw, id, fields)
    if (item) items[id] = item
  }

  // Cada item aparece em um lugar só. Quem não está em lugar nenhum vai para o banco.
  const seen = new Set<Id>()
  let missing = 0
  const take = (raw: unknown): Id[] => array(raw).flatMap((entry) => {
    const id = text(entry)
    if (!Object.hasOwn(items, id)) { missing++; return [] }
    if (seen.has(id)) return []
    seen.add(id)
    return [id]
  })
  const rawTiers = array(input.tiers).filter(isObject)
  const tierIds = new Set<Id>()
  const tiers: Tier[] = rawTiers.map((raw, index) => {
    let id = text(raw.id) || newId()
    if (tierIds.has(id) || id === 'pool') id = newId()
    tierIds.add(id)
    return {
      ...raw, id, label: text(raw.label, `Tier ${index + 1}`), description: text(raw.description),
      color: color(raw.color, paletteColor(PALETTES[0]!, index, rawTiers.length)), items: take(raw.items),
    }
  })
  const pool = take(input.pool)
  pool.push(...Object.keys(items).filter((id) => !seen.has(id)))
  if (missing) warnings.push(`${missing} ${missing === 1 ? 'item citado não existe' : 'itens citados não existem'} no arquivo.`)

  const now = new Date().toISOString()
  const card = { ...DEFAULT_CARD, ...normalizeCard(input.card) }
  if (card.badge && !fields.some((field) => field.id === card.badge)) card.badge = ''
  return {
    warnings,
    list: {
      ...input, format: FORMAT, version: Math.max(version, FORMAT_VERSION), id: text(input.id) || newId(),
      title: text(input.title) || 'Tier list sem nome', description: text(input.description),
      createdAt: text(input.createdAt) || now, updatedAt: text(input.updatedAt) || now,
      tiers, pool, items, fields, card, theme: normalizeTheme(input.theme),
    },
  }
}
