/** Mudanças na lista. Recebem a lista e a alteram no lugar: chame sempre de dentro de `commit()`. */
import { createItem, createTier, newId } from './defaults'
import { POOL } from './model'
import type { CardStyle, Field, FieldValue, Id, Item, PlaceId, Tier, TierList } from './model'
import { type Palette, paletteColor } from './themes'

export function itemsAt(list: TierList, place: PlaceId): Id[] | undefined {
  return place === POOL ? list.pool : list.tiers.find((tier) => tier.id === place)?.items
}

export function placeOf(list: TierList, id: Id): PlaceId {
  return list.tiers.find((tier) => tier.items.includes(id))?.id ?? POOL
}

/** Ordem de leitura do quadro: tiers de cima para baixo, depois o banco. */
export function readingOrder(list: TierList): Id[] {
  return [...list.tiers.flatMap((tier) => tier.items), ...list.pool]
}

/**
 * Leva os itens para `place`, juntos e na ordem de leitura.
 * `index` conta sem os itens que estão saindo do lugar. Sem `index`, vai para o fim.
 */
export function moveItems(list: TierList, ids: Id[], place: PlaceId, index?: number): void {
  const target = itemsAt(list, place)
  if (!target) return
  const moving = new Set(ids)
  const ordered = readingOrder(list).filter((id) => moving.has(id))
  for (const group of [...list.tiers.map((tier) => tier.items), list.pool]) {
    for (let i = group.length - 1; i >= 0; i--) if (moving.has(group[i]!)) group.splice(i, 1)
  }
  const at = index === undefined ? target.length : Math.max(0, Math.min(index, target.length))
  target.splice(at, 0, ...ordered)
}

export function addItems(list: TierList, items: Item[], place: PlaceId = POOL): void {
  const target = itemsAt(list, place) ?? list.pool
  for (const item of items) {
    list.items[item.id] = item
    target.push(item.id)
  }
}

export function removeItems(list: TierList, ids: Id[]): void {
  const gone = new Set(ids)
  for (const tier of list.tiers) tier.items = tier.items.filter((id) => !gone.has(id))
  list.pool = list.pool.filter((id) => !gone.has(id))
  for (const id of gone) delete list.items[id]
}

/** Copia cada item para logo depois do original. Devolve os ids novos. */
export function duplicateItems(list: TierList, ids: Id[]): Id[] {
  return ids.flatMap((id) => {
    const source = list.items[id]
    const group = itemsAt(list, placeOf(list, id))
    if (!source || !group) return []
    const copy: Item = { ...JSON.parse(JSON.stringify(source)), id: newId() }
    list.items[copy.id] = copy
    group.splice(group.indexOf(id) + 1, 0, copy.id)
    return [copy.id]
  })
}

/** Um item por linha. Aceita marcador de lista, numeração e "nome | subtítulo". */
export function itemsFromText(list: TierList, text: string): Item[] {
  return text.split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim())
    .filter(Boolean)
    .map((line) => {
      const [name = '', ...rest] = line.split('|').map((part) => part.trim())
      return createItem(list, { name, subtitle: rest.join(' | ') })
    })
}

export function addTier(list: TierList, index = list.tiers.length, label = 'Nova tier', color = '#D3CBBB'): Tier {
  const tier = createTier(label, color)
  list.tiers.splice(index, 0, tier)
  return tier
}

/** Apaga a tier. Os itens dela voltam para o começo do banco. */
export function removeTier(list: TierList, id: Id): void {
  const index = list.tiers.findIndex((tier) => tier.id === id)
  if (index < 0) return
  const [tier] = list.tiers.splice(index, 1)
  list.pool.unshift(...tier!.items)
}

export function moveTier(list: TierList, id: Id, to: number): void {
  const from = list.tiers.findIndex((tier) => tier.id === id)
  if (from < 0) return
  const [tier] = list.tiers.splice(from, 1)
  list.tiers.splice(Math.max(0, Math.min(to, list.tiers.length)), 0, tier!)
}

export function applyPalette(list: TierList, palette: Palette): void {
  list.tiers.forEach((tier, index) => { tier.color = paletteColor(palette, index, list.tiers.length) })
}

export function returnAllToPool(list: TierList): void {
  list.pool.push(...list.tiers.flatMap((tier) => tier.items))
  for (const tier of list.tiers) tier.items = []
}

const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' })

function isEmpty(value: FieldValue | undefined): boolean {
  return value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)
}

/** Nome sobe (A a Z). Número, nota, data e sim/não descem. Vazio fica por último. */
export function sortItems(list: TierList, place: PlaceId, by: 'name' | Id): void {
  const group = itemsAt(list, place)
  if (!group) return
  const field = list.fields.find((entry) => entry.id === by)
  const nameOf = (id: Id) => list.items[id]?.name ?? ''
  group.sort((a, b) => {
    if (!field) return collator.compare(nameOf(a), nameOf(b))
    const [x, y] = [list.items[a]?.values[field.id], list.items[b]?.values[field.id]]
    if (isEmpty(x) || isEmpty(y)) return Number(isEmpty(x)) - Number(isEmpty(y))
    if (['rating', 'number', 'boolean'].includes(field.type)) return Number(y) - Number(x)
    if (field.type === 'date') return String(y).localeCompare(String(x))
    return collator.compare(String(x), String(y))
  })
}

export function shuffleItems(list: TierList, place: PlaceId, random: () => number = Math.random): void {
  const group = itemsAt(list, place)
  if (!group) return
  for (let i = group.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[group[i], group[j]] = [group[j]!, group[i]!]
  }
}

/** Espalha todos os itens com valor pelas tiers, do maior para o menor, em faixas iguais de valor. */
export function distributeByField(list: TierList, fieldId: Id): number {
  // Nota zero é "ainda não avaliei".
  const isRating = list.fields.find((field) => field.id === fieldId)?.type === 'rating'
  const scored = readingOrder(list)
    .map((id) => ({ id, value: list.items[id]?.values[fieldId] }))
    .filter((entry): entry is { id: Id; value: number } => typeof entry.value === 'number' && !(isRating && !entry.value))
  if (!scored.length || !list.tiers.length) return 0
  const values = scored.map((entry) => entry.value)
  const [min, max] = [Math.min(...values), Math.max(...values)]
  const last = list.tiers.length - 1
  const targets = scored.sort((a, b) => b.value - a.value).map(({ id, value }) => ({
    id, tier: max === min ? 0 : Math.min(last, Math.floor(((max - value) / (max - min)) * list.tiers.length)),
  }))
  for (const { id, tier } of targets) moveItems(list, [id], list.tiers[tier]!.id)
  return targets.length
}

export function addField(list: TierList, field: Field): void {
  list.fields.push(field)
  for (const item of Object.values(list.items)) item.values[field.id] = structuredClone(field.default)
}

export function removeField(list: TierList, id: Id): void {
  list.fields = list.fields.filter((field) => field.id !== id)
  if (list.card.badge === id) list.card.badge = ''
  for (const item of Object.values(list.items)) {
    delete item.values[id]
    if (item.style.badge === id) delete item.style.badge
  }
}

export function cardStyleOf(list: Pick<TierList, 'card'>, item: Pick<Item, 'style'>): CardStyle {
  return { ...list.card, ...item.style }
}

/** Guarda no item só o que foge do padrão da lista. */
export function setItemStyle<K extends keyof CardStyle>(list: TierList, item: Item, key: K, value: CardStyle[K]): void {
  if (list.card[key] === value) delete item.style[key]
  else item.style[key] = value
}

/** Cópia vazia para usar de modelo: mesmos itens, todos no banco. */
export function cloneList(list: TierList, options: { title: string; keepPlaces: boolean }): TierList {
  const now = new Date().toISOString()
  const copy: TierList = { ...JSON.parse(JSON.stringify(list)), id: newId(), title: options.title, createdAt: now, updatedAt: now }
  if (!options.keepPlaces) returnAllToPool(copy)
  return copy
}

/** Valor pronto para mostrar. Vazio vira texto vazio. */
export function formatValue(field: Field, value: FieldValue | undefined): string {
  if (isEmpty(value)) return ''
  switch (field.type) {
    case 'rating': return value ? `${value}/${field.max}` : ''
    case 'number': return `${Number(value).toLocaleString('pt-BR')}${field.unit ? ` ${field.unit}` : ''}`
    case 'boolean': return value ? 'Sim' : 'Não'
    case 'tags': return (value as string[]).join(', ')
    case 'date': {
      const [y, m, d] = String(value).split('-')
      return d ? `${d}/${m}/${y}` : String(value)
    }
    default: return String(value)
  }
}

export function usedAssets(list: TierList): Set<string> {
  return new Set(Object.values(list.items).flatMap((item) => item.images.map((image) => image.asset)))
}
