/** Todas as ações do app, uma vez só. Atalhos, paleta de comandos e menus leem daqui. */
import {
  ClipboardPaste, Copy, Download, FilePlus2, FolderOpen, ImageDown, Info, Keyboard, Layers, LayoutGrid, ListOrdered, ListPlus, Moon, PanelBottom,
  Palette, Plus, Redo2, RotateCcw, Rows3, Save, Search, Settings, Shuffle, SlidersHorizontal, Trash2, Undo2,
} from '@lucide/vue'
import type { Component } from 'vue'
import { POOL, type Id, type PlaceId } from '@/domain/model'
import { addTier, duplicateItems, moveItems, placeOf, readingOrder, removeItems, returnAllToPool, shuffleItems, sortItems } from '@/domain/operations'
import { PALETTES, paletteColor } from '@/domain/themes'
import type { Chip, MenuAction } from './menu'
import { isDark, settings } from './settings'
import {
  clearSelection, commit, commitWithUndo, customize, list, pickAndOpen, redo, saveFile, selection, showItem, steps, ui, undo,
} from './store'
import { announce, toast } from './toasts'

export interface Action {
  id: string
  label: string
  group: 'Itens' | 'Lista' | 'Arquivo' | 'Ver'
  icon: Component
  /** Formato: `Mod+Shift+K`. `Mod` é Ctrl, ou ⌘ no Mac. */
  keys?: string[]
  enabled?: () => boolean
  run: () => void
}

const isMac = /Mac|iPhone|iPad/.test(navigator.platform)
export function showKeys(keys: string): string {
  const parts = keys.split('+').map((key) => ({
    Mod: isMac ? '⌘' : 'Ctrl', Shift: isMac ? '⇧' : 'Shift', Alt: isMac ? '⌥' : 'Alt',
    ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Delete: 'Del', Escape: 'Esc', ' ': 'Espaço', Enter: 'Enter',
  })[key] ?? key)
  return parts.join(isMac ? '' : ' ')
}

/* ——— Itens ——— */

export const nameOf = (id: Id) => list.value.items[id]?.name || 'Item sem nome'
export const placeName = (place: PlaceId) => (place === POOL ? 'Banco' : list.value.tiers.find((tier) => tier.id === place)?.label ?? '')
const count = (ids: Id[]) => (ids.length === 1 ? `“${nameOf(ids[0]!)}”` : `${ids.length} itens`)

export function sendTo(ids: Id[], place: PlaceId, index?: number): void {
  if (!ids.length) return
  commit(`mover ${count(ids)}`, (draft) => moveItems(draft, ids, place, index))
  announce(`${count(ids)} em ${placeName(place)}`)
}

export function removeWithUndo(ids: Id[]): void {
  if (!ids.length) return
  const label = count(ids)
  commitWithUndo(`apagar ${label}`, ids.length === 1 ? `${label} apagado` : `${label} apagados`, (draft) => removeItems(draft, ids))
}

export function duplicate(ids: Id[]): void {
  const copies = commit(`duplicar ${count(ids)}`, (draft) => duplicateItems(draft, ids))
  clearSelection()
  for (const id of copies) selection.add(id)
}

/** Um botão por tier, mais o banco. O jeito de mover sem arrastar. */
export function placeChips(ids: Id[]): Chip[] {
  const places = new Set(ids.map((id) => placeOf(list.value, id)))
  const current = places.size === 1 ? [...places][0] : undefined
  return [
    ...list.value.tiers.map((tier) => ({ label: tier.label || '·', color: tier.color, active: current === tier.id, run: () => sendTo(ids, tier.id) })),
    { label: 'Banco', color: '', active: current === POOL, run: () => sendTo(ids, POOL) },
  ]
}

export function sortMenu(place: PlaceId): MenuAction[] {
  const by = (id: string, label: string) => ({
    label, run: () => commit(`ordenar ${placeName(place)}`, (draft) => sortItems(draft, place, id)),
  })
  return [
    by('name', 'Nome'),
    ...list.value.fields.map((field) => by(field.id, field.name)),
    { label: 'Sortear', icon: Shuffle, run: () => commit(`sortear ${placeName(place)}`, (draft) => shuffleItems(draft, place)) },
  ]
}

export function openAdd(place: PlaceId = POOL): void {
  ui.addTo = place
  ui.dialog = 'add'
}

export function insertTier(index: number): void {
  const palette = PALETTES[0]!
  const tier = commit('adicionar tier', (draft) => addTier(draft, index, 'Nova tier', paletteColor(palette, index, palette.colors.length)))
  ui.renamingTier = tier.id
}

export function selectAll(): void {
  for (const id of readingOrder(list.value)) selection.add(id)
}

/* ——— Registro ——— */

const hasSelection = () => selection.size > 0
const isEmpty = () => Object.keys(list.value.items).length === 0

export const actions: Action[] = [
  { id: 'add', label: 'Adicionar itens', group: 'Itens', icon: Plus, keys: ['A'], run: () => openAdd() },
  { id: 'rank', label: 'Classificar um por um', group: 'Itens', icon: ListOrdered, keys: ['C'], enabled: () => !isEmpty(), run: () => { ui.dialog = 'rank' } },
  { id: 'edit', label: 'Abrir item selecionado', group: 'Itens', icon: SlidersHorizontal, keys: ['Enter'], enabled: hasSelection, run: () => showItem([...selection][0]!) },
  { id: 'duplicate', label: 'Duplicar seleção', group: 'Itens', icon: Copy, keys: ['Mod+D'], enabled: hasSelection, run: () => duplicate([...selection]) },
  { id: 'remove', label: 'Apagar seleção', group: 'Itens', icon: Trash2, keys: ['Delete', 'Backspace'], enabled: hasSelection, run: () => removeWithUndo([...selection]) },
  { id: 'select-all', label: 'Selecionar tudo', group: 'Itens', icon: Layers, keys: ['Mod+A'], enabled: () => !isEmpty(), run: selectAll },
  { id: 'search', label: 'Buscar item', group: 'Itens', icon: Search, keys: ['Mod+F', '/'], run: () => { settings.poolOpen = true; requestAnimationFrame(() => document.querySelector<HTMLInputElement>('#pool-search')?.focus()) } },
  { id: 'paste', label: 'Colar imagem ou nomes', group: 'Itens', icon: ClipboardPaste, keys: ['Mod+V'], run: () => toast(`Copie uma imagem ou uma lista de nomes e use ${showKeys('Mod+V')} aqui.`) },

  { id: 'undo', label: 'Desfazer', group: 'Lista', icon: Undo2, keys: ['Mod+Z'], enabled: () => !!steps.undo, run: undo },
  { id: 'redo', label: 'Refazer', group: 'Lista', icon: Redo2, keys: ['Mod+Shift+Z', 'Mod+Y'], enabled: () => !!steps.redo, run: redo },
  { id: 'tier', label: 'Adicionar tier', group: 'Lista', icon: Rows3, keys: ['T'], run: () => insertTier(list.value.tiers.length) },
  { id: 'customize', label: 'Personalizar', group: 'Lista', icon: Palette, keys: ['P'], run: () => { if (ui.panel === 'customize') ui.panel = null; else customize() } },
  { id: 'fields', label: 'Editar campos dos itens', group: 'Lista', icon: ListPlus, run: () => customize('fields') },
  {
    id: 'reset', label: 'Devolver tudo ao banco', group: 'Lista', icon: RotateCcw, enabled: () => list.value.tiers.some((tier) => tier.items.length),
    run: () => commitWithUndo('devolver tudo ao banco', 'Tudo de volta ao banco', returnAllToPool),
  },

  { id: 'save', label: 'Salvar arquivo .tierlist', group: 'Arquivo', icon: Save, keys: ['Mod+S'], run: () => void saveFile() },
  { id: 'save-as', label: 'Salvar como outro arquivo', group: 'Arquivo', icon: Download, keys: ['Mod+Shift+S'], run: () => void saveFile(true) },
  { id: 'open', label: 'Abrir arquivo', group: 'Arquivo', icon: FolderOpen, keys: ['Mod+O'], run: () => void pickAndOpen() },
  { id: 'export', label: 'Exportar imagem', group: 'Arquivo', icon: ImageDown, keys: ['Mod+E', 'E'], run: () => { ui.dialog = 'export' } },
  { id: 'library', label: 'Minhas listas', group: 'Arquivo', icon: LayoutGrid, keys: ['L'], run: () => { ui.dialog = 'library' } },
  { id: 'new', label: 'Nova lista', group: 'Arquivo', icon: FilePlus2, keys: ['N'], run: () => { ui.dialog = 'library' } },

  { id: 'appearance', label: 'Alternar claro e escuro', group: 'Ver', icon: Moon, keys: ['D'], run: () => { settings.appearance = isDark.value ? 'papel' : 'noite' } },
  { id: 'pool', label: 'Mostrar ou esconder o banco', group: 'Ver', icon: PanelBottom, keys: ['B'], run: () => { settings.poolOpen = !settings.poolOpen } },
  { id: 'settings', label: 'Ajustes', group: 'Ver', icon: Settings, keys: ['Mod+,'], run: () => { ui.dialog = 'settings' } },
  { id: 'shortcuts', label: 'Atalhos do teclado', group: 'Ver', icon: Keyboard, keys: ['?'], run: () => { ui.dialog = 'shortcuts' } },
  { id: 'palette', label: 'Buscar comando', group: 'Ver', icon: Search, keys: ['Mod+K'], run: () => { ui.dialog = 'palette' } },
  { id: 'about', label: 'Sobre o TierIt', group: 'Ver', icon: Info, run: () => { ui.dialog = 'about' } },
]

const byId = new Map(actions.map((action) => [action.id, action]))
export const action = (id: string): Action => byId.get(id)!

/** Entrada de menu a partir de uma ação registrada. */
export function menuItem(id: string, label?: string): MenuAction {
  const entry = action(id)
  return {
    label: label ?? entry.label, icon: entry.icon, shortcut: entry.keys?.[0] && showKeys(entry.keys[0]),
    disabled: entry.enabled ? !entry.enabled() : false, run: entry.run,
  }
}
