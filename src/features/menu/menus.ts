/** Conteúdo dos menus de contexto. As ações em si moram em `app/actions.ts`. */
import {
  ArrowDown, ArrowDownAZ, ArrowUp, CheckSquare, Copy, CornerDownLeft, Pencil, Plus, RotateCcw, Rows3, SlidersHorizontal, Sparkles, Star, Trash2,
} from '@lucide/vue'
import { duplicate, insertTier, menuItem, openAdd, placeChips, removeWithUndo, sortMenu } from '@/app/actions'
import type { MenuEntry } from '@/app/menu'
import { isCoarse, settings } from '@/app/settings'
import { clearSelection, commit, commitWithUndo, list, select, selection, showItem, targetsOf } from '@/app/store'
import { toast } from '@/app/toasts'
import type { Id } from '@/domain/model'
import { POOL } from '@/domain/model'
import { distributeByField, moveItems, moveTier, removeTier } from '@/domain/operations'
import { PALETTES } from '@/domain/themes'

export function itemMenu(id: Id): MenuEntry[] {
  const ids = targetsOf(id)
  const many = ids.length > 1
  return [
    { kind: 'chips', label: many ? `Mover ${ids.length} para` : 'Mover para', chips: placeChips(ids) },
    { kind: 'separator' },
    ...(many ? [] : [{ label: 'Abrir', icon: SlidersHorizontal, shortcut: 'Enter', run: () => showItem(id) }]),
    { label: 'Duplicar', icon: Copy, run: () => duplicate(ids) },
    selection.has(id)
      ? { label: many ? 'Limpar seleção' : 'Tirar da seleção', icon: CheckSquare, run: clearSelection }
      : { label: 'Selecionar', icon: CheckSquare, hint: isCoarse.value ? 'e toque nos outros' : undefined, run: () => select(id, 'toggle') },
    { kind: 'separator' },
    { label: many ? `Apagar ${ids.length} itens` : 'Apagar', icon: Trash2, danger: true, run: () => removeWithUndo(ids) },
  ]
}

export function tierMenu(id: Id): MenuEntry[] {
  const index = list.value.tiers.findIndex((tier) => tier.id === id)
  const tier = list.value.tiers[index]
  if (!tier) return []
  const edit = (label: string, change: Partial<typeof tier>, key: string) =>
    commit(label, (draft) => Object.assign(draft.tiers.find((entry) => entry.id === id)!, change), `${key}:${id}`)
  const move = (to: number) => commit('mover tier', (draft) => moveTier(draft, id, to))
  const empty = !tier.items.length
  return [
    { kind: 'text', label: 'Nome da tier', value: tier.label, input: (label) => edit('renomear tier', { label }, 'tier-label') },
    { kind: 'swatches', label: 'Cor', colors: PALETTES[0]!.colors, value: tier.color, pick: (color) => edit('mudar cor da tier', { color }, 'tier-color') },
    { kind: 'separator' },
    { label: 'Adicionar itens aqui', icon: Plus, run: () => openAdd(id) },
    { label: 'Ordenar itens', icon: ArrowDownAZ, disabled: tier.items.length < 2, children: () => sortMenu(id) },
    { label: 'Devolver itens ao banco', icon: RotateCcw, disabled: empty, run: () => commit('devolver itens ao banco', (draft) => moveItems(draft, [...tier.items], POOL)) },
    { kind: 'separator' },
    { label: 'Subir', icon: ArrowUp, disabled: index === 0, run: () => move(index - 1) },
    { label: 'Descer', icon: ArrowDown, disabled: index === list.value.tiers.length - 1, run: () => move(index + 1) },
    { label: 'Nova tier abaixo', icon: Rows3, run: () => insertTier(index + 1) },
    { kind: 'separator' },
    {
      label: 'Apagar tier', icon: Trash2, danger: true, hint: empty ? undefined : 'itens voltam ao banco',
      run: () => commitWithUndo('apagar tier', `Tier “${tier.label}” apagada`, (draft) => removeTier(draft, id)),
    },
  ]
}

function distributeMenu(): MenuEntry[] {
  return list.value.fields.filter((field) => field.type === 'rating' || field.type === 'number').map((field) => ({
    label: `Por ${field.name.toLowerCase()}`, icon: Star, run: () => {
      const moved = commit(`distribuir por ${field.name}`, (draft) => distributeByField(draft, field.id))
      toast(moved ? `${moved} ${moved === 1 ? 'item distribuído' : 'itens distribuídos'} por ${field.name.toLowerCase()}` : `Nenhum item tem ${field.name.toLowerCase()} ainda`)
    },
  }))
}

export function poolMenu(): MenuEntry[] {
  return [
    menuItem('add'), menuItem('rank'),
    { kind: 'separator' },
    { label: 'Ordenar', icon: ArrowDownAZ, disabled: list.value.pool.length < 2, children: () => sortMenu(POOL) },
    menuItem('select-all'),
    { kind: 'separator' },
    { label: settings.poolSide === 'side' ? 'Colocar embaixo' : 'Colocar ao lado', icon: CornerDownLeft, run: () => { settings.poolSide = settings.poolSide === 'side' ? 'bottom' : 'side' } },
    menuItem('pool', settings.poolOpen ? 'Recolher banco' : 'Mostrar banco'),
  ]
}

export function boardMenu(): MenuEntry[] {
  const distribute = distributeMenu()
  return [
    menuItem('undo'), menuItem('redo'),
    { kind: 'separator' },
    menuItem('add'), menuItem('tier'), menuItem('rank'),
    { label: 'Distribuir pelas tiers', icon: Sparkles, disabled: !distribute.length, children: () => distribute },
    menuItem('reset'),
    { kind: 'separator' },
    menuItem('customize'), menuItem('export'), menuItem('save'),
  ]
}

export function moreMenu(narrow: boolean): MenuEntry[] {
  return [
    menuItem('library'), menuItem('open'), menuItem('save'),
    { kind: 'separator' },
    ...(narrow ? [menuItem('search')] : [menuItem('palette')]),
    menuItem('rank'), menuItem('reset'),
    { label: 'Renomear lista', icon: Pencil, run: () => document.querySelector<HTMLTextAreaElement>('#list-title')?.focus() },
    { kind: 'separator' },
    menuItem('appearance'), menuItem('settings'),
    ...(narrow ? [] : [menuItem('shortcuts')]),
    menuItem('about'),
  ]
}
