import { FORMAT, FORMAT_VERSION } from './model'
import type { CardStyle, Field, FieldType, FieldValue, Id, Item, ItemImage, ListTheme, Tier, TierList } from './model'
import { PALETTES, paletteColor } from './themes'

export function newId(): Id {
  return Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => n.toString(36).padStart(2, '0')).join('').slice(0, 10)
}

export const DEFAULT_CARD: CardStyle = {
  shape: 'square', label: 'overlay', arrange: 'auto', fill: '', frame: true, badge: '',
}

export const DEFAULT_THEME: ListTheme = {
  preset: 'auto', background: '', surface: '', line: '', text: '',
  pattern: 'dots', font: 'dm-sans', labelStyle: 'block',
  labelWidth: 96, lineWidth: 2, radius: 14, rowGap: 8, cardGap: 8, cardSize: 88,
}

export const EMPTY_VALUE: Record<FieldType, FieldValue> = {
  rating: 0, number: null, text: '', select: '', tags: [], date: '', link: '', boolean: false,
}

export function createField(type: FieldType, name: string, extra: Partial<Field> = {}): Field {
  return { id: newId(), name, type, default: EMPTY_VALUE[type], options: [], max: 5, unit: '', ...extra }
}

export function createImage(asset: string, extra: Partial<ItemImage> = {}): ItemImage {
  return { asset, fit: 'cover', x: 0.5, y: 0.5, zoom: 1, ...extra }
}

export function createTier(label: string, color: string, extra: Partial<Tier> = {}): Tier {
  return { id: newId(), label, description: '', color, items: [], ...extra }
}

/** Item novo já com os valores padrão da lista. */
export function createItem(list: Pick<TierList, 'fields'>, extra: Partial<Item> = {}): Item {
  const values = Object.fromEntries(list.fields.map((field) => [field.id, structuredClone(field.default)]))
  return {
    id: newId(), name: '', subtitle: '', emoji: '', notes: '', images: [], style: {}, ...extra,
    values: { ...values, ...extra.values },
  }
}

export interface Template {
  id: string
  name: string
  hint: string
  tiers: string[]
  palette: string
  fields: () => Field[]
}

export const TEMPLATES: Template[] = [
  { id: 'classica', name: 'Clássica', hint: 'S, A, B, C, D', tiers: ['S', 'A', 'B', 'C', 'D'], palette: 'horta', fields: () => [createField('rating', 'Nota')] },
  { id: 'opiniao', name: 'Opinião', hint: 'Amo, gosto, tanto faz, passo', tiers: ['Amo', 'Gosto', 'Tanto faz', 'Passo'], palette: 'horta', fields: () => [] },
  { id: 'fila', name: 'Fila', hint: 'Quero, vendo, terminei, larguei', tiers: ['Quero', 'Em andamento', 'Terminei', 'Larguei'], palette: 'mare', fields: () => [createField('rating', 'Nota'), createField('date', 'Terminei em'), createField('link', 'Onde achar')] },
  { id: 'notas', name: 'Notas', hint: 'De 10 a 6 ou menos', tiers: ['10', '9', '8', '7', '6 ou menos'], palette: 'mata', fields: () => [createField('number', 'Nota')] },
  { id: 'branco', name: 'Em branco', hint: 'Uma tier, o resto é com você', tiers: ['Nova tier'], palette: 'horta', fields: () => [] },
]

export function createList(title = 'Minha tier list', template: Template = TEMPLATES[0]!): TierList {
  const now = new Date().toISOString()
  const palette = PALETTES.find((entry) => entry.id === template.palette) ?? PALETTES[0]!
  return {
    format: FORMAT, version: FORMAT_VERSION, id: newId(), title, description: '', createdAt: now, updatedAt: now,
    tiers: template.tiers.map((label, index) => createTier(label, paletteColor(palette, index, template.tiers.length))),
    pool: [], items: {}, fields: template.fields(),
    card: { ...DEFAULT_CARD }, theme: { ...DEFAULT_THEME },
  }
}
