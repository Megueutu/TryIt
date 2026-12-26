/** Arraste próprio, com Pointer Events: mouse na hora, toque depois de segurar. Leva um ou vários itens, ou uma tier. */
import { reactive } from 'vue'
import { sendTo } from '@/app/actions'
import { reducedMotion, vibrate } from '@/app/settings'
import { commit, list, targetsOf } from '@/app/store'
import type { Id, PlaceId, Tier } from '@/domain/model'
import { itemsAt, moveTier, placeOf, readingOrder } from '@/domain/operations'

export const drag = reactive({
  kind: null as null | 'items' | 'tier',
  ids: [] as Id[],
  place: null as PlaceId | null,
  index: 0,
  settling: false,
  /** Tamanho do cartão erguido. */
  size: { w: 0, h: 0 },
})

/** Posição viva do ponteiro, fora do reativo: a camada de arraste lê a cada quadro. */
export const pointer = { x: 0, y: 0 }

const MOUSE_SLOP = 5
const TOUCH_SLOP = 10
const HOLD = 220

/** Ids de um lugar enquanto se arrasta: sem quem saiu, com o espaço aberto onde vai cair. */
export function idsShown(place: PlaceId, ids: Id[]): Id[] {
  if (drag.kind !== 'items') return ids
  const moving = new Set(drag.ids)
  const rest = ids.filter((id) => !moving.has(id))
  if (drag.place !== place) return rest
  return [...rest.slice(0, drag.index), ...drag.ids, ...rest.slice(drag.index)]
}

export function tiersShown(): Tier[] {
  const { tiers } = list.value
  const moving = drag.kind === 'tier' ? tiers.find((tier) => tier.id === drag.ids[0]) : undefined
  if (!moving) return tiers
  const rest = tiers.filter((tier) => tier !== moving)
  return [...rest.slice(0, drag.index), moving, ...rest.slice(drag.index)]
}

/* ——— Onde vai cair ——— */

const inside = (rect: DOMRect, x: number, y: number) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom

function findZone(x: number, y: number): HTMLElement | undefined {
  const zones = [...document.querySelectorAll<HTMLElement>('[data-zone]')]
  // O banco fica por cima do quadro, então tem preferência.
  const pool = document.querySelector<HTMLElement>('[data-pool]')
  if (pool && inside(pool.getBoundingClientRect(), x, y)) return zones.find((zone) => pool.contains(zone))
  let best: { zone: HTMLElement; distance: number } | undefined
  for (const zone of zones) {
    if (pool?.contains(zone)) continue
    const rect = (zone.closest('[data-tier]') ?? zone).getBoundingClientRect()
    const distance = Math.max(rect.top - y, y - rect.bottom, 0)
    if (!best || distance < best.distance) best = { zone, distance }
  }
  return best?.zone
}

/** Posição de inserção. `null` quando o ponteiro está sobre o próprio espaço aberto. */
function findIndex(zone: HTMLElement, x: number, y: number): number | null {
  // `offset*` ignora a animação em curso. Com `getBoundingClientRect` o alvo tremeria.
  const base = zone.getBoundingClientRect()
  const px = x - base.left + zone.scrollLeft - zone.clientLeft
  const py = y - base.top + zone.scrollTop - zone.clientTop
  const moving = new Set(drag.ids)
  let index = 0
  for (const card of zone.querySelectorAll<HTMLElement>('[data-item]')) {
    const { offsetLeft: left, offsetTop: top, offsetWidth: w, offsetHeight: h } = card
    if (moving.has(card.dataset.item!)) {
      if (px >= left && px <= left + w && py >= top && py <= top + h) return null
      continue
    }
    if (py < top) return index
    if (py <= top + h + 4 && px < left + w / 2) return index
    index++
  }
  return index
}

function locate(): void {
  if (drag.kind === 'tier') {
    const rows = [...document.querySelectorAll<HTMLElement>('[data-tier]')]
    const board = rows[0]?.offsetParent?.getBoundingClientRect()
    if (!board) return
    const y = pointer.y - board.top
    drag.index = rows.filter((row) => row.dataset.tier !== drag.ids[0] && row.offsetTop + row.offsetHeight / 2 < y).length
    return
  }
  const zone = findZone(pointer.x, pointer.y)
  if (!zone) return
  const place = zone.dataset.zone!
  const index = findIndex(zone, pointer.x, pointer.y)
  if (index === null && drag.place === place) return
  if (drag.place !== place) vibrate(4)
  drag.place = place
  drag.index = index ?? 0
}

/* ——— Rolagem perto da borda ——— */

const EDGE = 56
/** Quem vem do banco cruza a borda de baixo. Só rola para quem fica nela. */
const EDGE_WAIT = 250
let edgeSince = 0

function autoScroll(): void {
  const board = document.querySelector<HTMLElement>('[data-scroll]')
  if (!board) return
  const rect = board.getBoundingClientRect()
  const across = pointer.x >= rect.left && pointer.x <= rect.right
  const up = across && pointer.y < rect.top + EDGE
  const down = across && pointer.y > rect.bottom - EDGE && pointer.y < rect.bottom + 8
  if (!up && !down) { edgeSince = 0; return }
  edgeSince ||= performance.now()
  if (performance.now() - edgeSince < EDGE_WAIT) return
  const speed = (gap: number) => Math.ceil(((EDGE - Math.max(0, gap)) / EDGE) * 14)
  if (up) board.scrollTop -= speed(pointer.y - rect.top)
  else board.scrollTop += speed(rect.bottom - pointer.y)
}

/* ——— Ciclo do gesto ——— */

interface Handlers { onTap?: () => void; onHold?: () => void }

let frame = 0
let suppressClick = false

function loop(): void {
  autoScroll()
  locate()
  frame = requestAnimationFrame(loop)
}

function begin(start: PointerEvent, onLift: () => void, { onTap, onHold }: Handlers): void {
  const touch = start.pointerType !== 'mouse'
  const element = start.currentTarget as HTMLElement
  const { clientX: startX, clientY: startY, pointerId } = start
  let lifted = false
  let moved = false
  let timer = 0

  function lift() {
    lifted = true
    // Ao trocar de tier o cartão sai do DOM e levaria o ponteiro junto. O body fica.
    try { document.body.setPointerCapture(pointerId) } catch { /* O dedo já saiu da tela. */ }
    onLift()
    pointer.x = startX
    pointer.y = startY
    document.documentElement.dataset.dragging = ''
    if (touch) vibrate(12)
    frame = requestAnimationFrame(loop)
  }

  function move(event: PointerEvent) {
    if (event.pointerId !== pointerId) return
    const distance = Math.hypot(event.clientX - startX, event.clientY - startY)
    if (!lifted) {
      if (distance <= (touch ? TOUCH_SLOP : MOUSE_SLOP)) return
      // No toque, mexer antes de segurar é rolagem.
      if (touch) return stop()
      lift()
    }
    if (distance > MOUSE_SLOP) moved = true
    pointer.x = event.clientX
    pointer.y = event.clientY
  }

  function end(event: PointerEvent) {
    if (event.pointerId !== pointerId) return
    const cancelled = event.type === 'pointercancel'
    stop()
    if (!lifted) {
      if (touch && !cancelled) { swallowClick(); onTap?.() }
      return
    }
    swallowClick()
    if (cancelled) reset()
    else if (!moved) { reset(); onHold?.() }
    else {
      pointer.x = event.clientX
      pointer.y = event.clientY
      void drop()
    }
  }

  function key(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !lifted) return
    event.preventDefault()
    event.stopImmediatePropagation()
    stop()
    swallowClick()
    reset()
  }

  // Fica no elemento tocado: se ele sair do lugar, o navegador ainda manda os eventos de toque para ele.
  function blockScroll(event: TouchEvent) { if (lifted && event.cancelable) event.preventDefault() }

  function stop() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', end)
    window.removeEventListener('keydown', key, true)
    element.removeEventListener('touchmove', blockScroll)
  }

  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
  window.addEventListener('keydown', key, true)
  element.addEventListener('touchmove', blockScroll, { passive: false })
  if (touch) timer = window.setTimeout(lift, HOLD)
}

/** O navegador ainda solta um clique depois do gesto. Ele não pode virar seleção. */
function swallowClick(): void {
  suppressClick = true
  setTimeout(() => { suppressClick = false }, 80)
}
window.addEventListener('click', (event) => {
  if (!suppressClick) return
  suppressClick = false
  event.stopPropagation()
  event.preventDefault()
}, true)

function reset(): void {
  delete document.documentElement.dataset.dragging
  Object.assign(drag, { kind: null, ids: [], place: null, index: 0, settling: false })
}

/** A camada de arraste registra aqui a animação de pouso. */
export const landing: { play: (() => Promise<void>) | null } = { play: null }

async function drop(): Promise<void> {
  locate()
  drag.settling = true
  delete document.documentElement.dataset.dragging
  if (!reducedMotion.value) await landing.play?.()
  const { kind, ids, place, index } = drag
  if (kind === 'tier') {
    const id = ids[0]!
    if (list.value.tiers.findIndex((tier) => tier.id === id) !== index) commit('mover tier', (draft) => moveTier(draft, id, index))
  } else if (place) {
    const group = itemsAt(list.value, place) ?? []
    if (!ids.every((id, offset) => group[index + offset] === id)) sendTo([...ids], place, index)
  }
  vibrate(6)
  reset()
}

export function pressItem(event: PointerEvent, id: Id, handlers: Handlers): void {
  if (event.button !== 0 || drag.kind) return
  const element = event.currentTarget as HTMLElement
  begin(event, () => {
    const moving = new Set(targetsOf(id))
    const place = placeOf(list.value, id)
    const rest = (itemsAt(list.value, place) ?? []).filter((entry) => !moving.has(entry) || entry === id)
    Object.assign(drag, {
      kind: 'items', ids: readingOrder(list.value).filter((entry) => moving.has(entry)), place, index: rest.indexOf(id),
      size: { w: element.offsetWidth, h: element.offsetHeight },
    })
  }, handlers)
}

export function pressTier(event: PointerEvent, id: Id, handlers: Handlers): void {
  if (event.button !== 0 || drag.kind) return
  const element = event.currentTarget as HTMLElement
  begin(event, () => {
    Object.assign(drag, {
      kind: 'tier', ids: [id], index: list.value.tiers.findIndex((tier) => tier.id === id),
      size: { w: element.offsetWidth, h: element.offsetHeight },
    })
  }, handlers)
}
