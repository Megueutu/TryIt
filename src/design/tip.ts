import type { Directive } from 'vue'
import { anchorOf, place } from './popover'

let bubble: HTMLDivElement | undefined
let timer = 0
let owner: Element | undefined

function hide() {
  clearTimeout(timer)
  owner = undefined
  if (bubble?.matches(':popover-open')) bubble.hidePopover()
}

function show(target: Element, text: string, shortcut?: string) {
  if (!text || !target.isConnected) return
  if (!bubble) {
    bubble = document.createElement('div')
    bubble.className = 'tip'
    bubble.popover = 'manual'
    // O nome acessível já está no botão. A dica é só visual.
    bubble.ariaHidden = 'true'
    document.body.append(bubble)
  }
  bubble.textContent = text
  if (shortcut) {
    const key = document.createElement('kbd')
    key.textContent = shortcut
    bubble.append(key)
  }
  owner = target
  bubble.showPopover()
  place(bubble, anchorOf(target), 'center', 8)
}

interface TipValue { text: string; shortcut?: string }
const values = new WeakMap<Element, TipValue>()

/** `v-tip="'Texto'"` ou `v-tip="{ text, shortcut }"`. Também dá o nome acessível de botão só com ícone. */
export const vTip: Directive<HTMLElement, string | TipValue> = {
  mounted(element, { value }) {
    update(element, value)
    const current = () => values.get(element)!
    element.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return
      clearTimeout(timer)
      timer = window.setTimeout(() => show(element, current().text, current().shortcut), 450)
    })
    element.addEventListener('focus', () => {
      if (element.matches(':focus-visible')) show(element, current().text, current().shortcut)
    })
    for (const name of ['pointerleave', 'pointerdown', 'blur', 'click']) element.addEventListener(name, hide)
  },
  updated: (element, { value }) => update(element, value),
  unmounted: (element) => { if (owner === element) hide() },
}

function update(element: HTMLElement, value: string | TipValue) {
  const tip = typeof value === 'string' ? { text: value } : value
  values.set(element, tip)
  if (!element.textContent?.trim()) element.ariaLabel = tip.text
}
