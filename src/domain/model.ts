/** Modelo da lista. É exatamente o que vai para o `tierlist.json` dentro do arquivo. */

export const FORMAT = 'tierit'
export const FORMAT_VERSION = 1

export type Id = string

export type FieldType = 'rating' | 'number' | 'text' | 'select' | 'tags' | 'date' | 'link' | 'boolean'
export type FieldValue = string | number | boolean | string[] | null

export interface Field {
  id: Id
  name: string
  type: FieldType
  /** Valor que todo item novo recebe. */
  default: FieldValue
  /** Escolhas de `select` e sugestões de `tags`. */
  options: string[]
  /** Máximo de `rating`. */
  max: number
  /** Texto depois do número, como "min" ou "R$". */
  unit: string
}

export type Fit = 'cover' | 'contain'

export interface ItemImage {
  /** Nome do arquivo em `images/`. */
  asset: string
  fit: Fit
  /** Ponto de foco, de 0 a 1. */
  x: number
  y: number
  /** 1 = encaixe normal. */
  zoom: number
}

export type CardShape = 'square' | 'portrait' | 'landscape' | 'circle'
export type CardLabel = 'none' | 'below' | 'overlay'
export type CardArrange = 'auto' | 'cover' | 'columns' | 'grid' | 'diagonal'

export interface CardStyle {
  shape: CardShape
  label: CardLabel
  arrange: CardArrange
  /** Fundo atrás da imagem e do texto. Vazio usa a cor do tema. */
  fill: string
  frame: boolean
  /** Campo mostrado como selo no canto. Vazio não mostra. */
  badge: Id | ''
}

export interface Item {
  id: Id
  name: string
  subtitle: string
  /** Aparece grande quando não há imagem. */
  emoji: string
  notes: string
  images: ItemImage[]
  values: Record<Id, FieldValue>
  /** Só o que difere do padrão da lista. */
  style: Partial<CardStyle>
}

export interface Tier {
  id: Id
  label: string
  description: string
  color: string
  items: Id[]
}

export type Pattern = 'none' | 'dots' | 'grid' | 'lines'
export type FontId = 'dm-sans' | 'bricolage' | 'fraunces' | 'jetbrains'
export type LabelStyle = 'block' | 'badge' | 'plain'

export interface ListTheme {
  /** `auto` acompanha a aparência do app. */
  preset: string
  /** Vazio usa a cor do tema pronto. */
  background: string
  surface: string
  line: string
  text: string
  pattern: Pattern
  font: FontId
  labelStyle: LabelStyle
  labelWidth: number
  lineWidth: number
  radius: number
  rowGap: number
  cardGap: number
  cardSize: number
}

export interface TierList {
  format: typeof FORMAT
  version: number
  id: Id
  title: string
  description: string
  createdAt: string
  updatedAt: string
  tiers: Tier[]
  pool: Id[]
  items: Record<Id, Item>
  fields: Field[]
  card: CardStyle
  theme: ListTheme
}

/** Onde um item está: uma tier ou o banco. */
export const POOL = 'pool'
export type PlaceId = Id | typeof POOL
