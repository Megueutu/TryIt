import { shallowReactive, type Component } from 'vue'
import { type Anchor, anchorOf } from '@/design/popover'

export interface MenuAction {
  kind?: 'action'
  label: string
  icon?: Component
  shortcut?: string
  hint?: string
  danger?: boolean
  disabled?: boolean
  checked?: boolean
  run?: () => void
  /** Abre um segundo nível no mesmo lugar. */
  children?: () => MenuEntry[]
}

export interface Chip { label: string; color: string; active?: boolean; run: () => void }

export type MenuEntry =
  | MenuAction
  | { kind: 'separator' }
  | { kind: 'chips'; label: string; chips: Chip[] }
  | { kind: 'swatches'; label: string; colors: string[]; value: string; pick: (color: string) => void }
  | { kind: 'text'; label: string; value: string; input: (value: string) => void }

interface MenuState {
  open: boolean
  title: string
  entries: MenuEntry[]
  anchor: Anchor
  align: 'start' | 'end'
  trigger: HTMLElement | null
}

export const menu = shallowReactive<MenuState>({
  open: false, title: '', entries: [], anchor: { x: 0, y: 0, w: 0, h: 0 }, align: 'start', trigger: null,
})

export function openMenu(entries: MenuEntry[], at: Element | { x: number; y: number }, options: { title?: string; align?: 'start' | 'end' } = {}): void {
  // Clicar de novo no mesmo botão fecha.
  if (menu.open && at instanceof HTMLElement && menu.trigger === at) return closeMenu()
  const focused = document.activeElement
  Object.assign(menu, {
    open: true, entries, title: options.title ?? '', anchor: anchorOf(at), align: options.align ?? 'start',
    trigger: at instanceof HTMLElement ? at : focused instanceof HTMLElement ? focused : null,
  })
}

export function closeMenu(restoreFocus = false): void {
  if (!menu.open) return
  menu.open = false
  if (restoreFocus) menu.trigger?.focus({ preventScroll: true })
  menu.trigger = null
}
