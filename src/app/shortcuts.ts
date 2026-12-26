/** Teclado: atalhos das ações, setas para andar no quadro, Alt+setas para mover, números para classificar. */
import { POOL, type Id, type PlaceId } from '@/domain/model'
import { itemsAt, moveItems, placeOf } from '@/domain/operations'
import { drag } from '@/features/board/drag'
import { actions, nameOf, placeName, sendTo } from './actions'
import { closeMenu, menu } from './menu'
import { clearSelection, commit, list, select, selection, targetsOf, ui } from './store'
import { announce } from './toasts'

function matches(event: KeyboardEvent, keys: string): boolean {
  const parts = keys.split('+')
  const key = parts.pop()!
  const mod = parts.includes('Mod')
  if ((event.ctrlKey || event.metaKey) !== mod || event.altKey) return false
  // "?" e "/" já dependem do Shift em alguns teclados.
  if (/^[a-z]$/i.test(key) && event.shiftKey !== parts.includes('Shift')) return false
  return event.key.toLowerCase() === key.toLowerCase()
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || target.matches('textarea, input:not([type=checkbox], [type=range], [type=radio])'))

const cardOf = (target: EventTarget | null): Id | undefined =>
  target instanceof Element ? target.closest<HTMLElement>('[data-item]')?.dataset.item : undefined

export function focusItem(id: Id): void {
  requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-item="${CSS.escape(id)}"]`)?.focus())
}

/** Vizinho na direção pedida, pela posição na tela. */
function neighbour(id: Id, direction: string): Id | undefined {
  const cards = [...document.querySelectorAll<HTMLElement>('[data-item]')]
  const from = cards.find((card) => card.dataset.item === id)
  if (!from) return undefined
  // Pelo `offset*`, não pela posição desenhada: logo depois de mover, os cartões ainda estão deslizando.
  const center = (card: HTMLElement) => {
    const base = card.offsetParent!.getBoundingClientRect()
    return { x: base.x + card.offsetLeft + card.offsetWidth / 2, y: base.y + card.offsetTop + card.offsetHeight / 2 }
  }
  const origin = center(from)
  let best: { id: Id; score: number } | undefined
  for (const card of cards) {
    if (card.dataset.item === id) continue
    const to = center(card)
    const [dx, dy] = [to.x - origin.x, to.y - origin.y]
    const [along, across] = direction === 'ArrowLeft' ? [-dx, dy] : direction === 'ArrowRight' ? [dx, dy] : direction === 'ArrowUp' ? [-dy, dx] : [dy, dx]
    if (along < 4) continue
    const horizontal = direction === 'ArrowLeft' || direction === 'ArrowRight'
    if (horizontal && Math.abs(across) > from.offsetHeight / 2) continue
    const score = along + Math.abs(across) * 2
    if (!best || score < best.score) best = { id: card.dataset.item!, score }
  }
  return best?.id
}

function nudge(id: Id, direction: string): void {
  const ids = targetsOf(id)
  const places: PlaceId[] = [...list.value.tiers.map((tier) => tier.id), POOL]
  const place = placeOf(list.value, id)
  if (direction === 'ArrowUp' || direction === 'ArrowDown') {
    const next = places[places.indexOf(place) + (direction === 'ArrowUp' ? -1 : 1)]
    if (next) sendTo(ids, next)
  } else {
    const moving = new Set(ids)
    const group = itemsAt(list.value, place)!
    const first = group.findIndex((entry) => moving.has(entry))
    const to = first + (direction === 'ArrowLeft' ? -1 : 1)
    if (to < 0 || to > group.length - ids.length) return
    commit(`mover “${nameOf(id)}”`, (draft) => moveItems(draft, ids, place, to), `nudge:${id}`)
    announce(`Posição ${to + 1} em ${placeName(place)}`)
  }
  focusItem(id)
}

export function handleKey(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.isComposing) return
  if (document.querySelector('dialog:modal') || menu.open || drag.kind) return
  const typing = isTyping(event.target)
  const card = cardOf(event.target)

  if (event.key === 'Escape') {
    if (typing) (event.target as HTMLElement).blur()
    else if (selection.size) clearSelection()
    else if (ui.panel) ui.panel = null
    return
  }

  if (!typing) {
    if (event.key.startsWith('Arrow')) {
      if (!card) return
      event.preventDefault()
      if (event.altKey) return nudge(card, event.key)
      const next = neighbour(card, event.key)
      if (next) {
        focusItem(next)
        if (event.shiftKey) { selection.add(card); selection.add(next) }
      }
      return
    }
    if (/^\d$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const ids = selection.size ? [...selection] : card ? [card] : []
      const place = event.key === '0' ? POOL : list.value.tiers[Number(event.key) - 1]?.id
      if (ids.length && place) {
        event.preventDefault()
        sendTo(ids, place)
        if (card) focusItem(card)
      }
      return
    }
    if (event.key === ' ' && card) {
      event.preventDefault()
      return select(card, 'toggle')
    }
  }

  for (const action of actions) {
    if (action.id === 'paste') continue
    const hit = action.keys?.find((keys) => matches(event, keys))
    if (!hit || (typing && !['Mod+S', 'Mod+K', 'Mod+O', 'Mod+E'].includes(hit))) continue
    // Enter e Delete valem para o cartão em foco, mesmo sem seleção.
    if (['edit', 'remove'].includes(action.id)) {
      if (event.target !== document.body && !card) continue
      if (card && !selection.has(card)) select(card)
    }
    if (action.enabled && !action.enabled()) return
    event.preventDefault()
    closeMenu()
    return action.run()
  }
}
