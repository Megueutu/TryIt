/** Estado da página. Toda mudança na lista passa por `commit()`. */
import { computed, reactive, ref, shallowReactive, toRaw, watch } from 'vue'
import { MIME, packList, unpackList, fileName } from '@/data/archive'
import * as db from '@/data/db'
import { openListFile, saveListFile, type OpenedFile } from '@/data/files'
import { adoptAssets, bytesOf, ensureAssets } from '@/data/images'
import { loadFont } from '@/design/fonts'
import { createList, type Template } from '@/domain/defaults'
import { History } from '@/domain/history'
import { POOL, type Id, type PlaceId, type TierList } from '@/domain/model'
import { cloneList, readingOrder, usedAssets } from '@/domain/operations'
import { resolveTheme } from '@/domain/themes'
import { isDark } from './settings'
import { toast } from './toasts'

export const list = ref<TierList>(createList())
export const theme = computed(() => resolveTheme(list.value.theme, isDark.value))

export type Dialog = 'add' | 'export' | 'library' | 'settings' | 'shortcuts' | 'palette' | 'rank' | 'about'
export type CustomizeTab = 'tiers' | 'theme' | 'card' | 'fields'

export const ui = reactive({
  ready: false,
  panel: null as null | 'item' | 'customize',
  itemId: null as Id | null,
  tab: 'tiers' as CustomizeTab,
  dialog: null as Dialog | null,
  addTo: POOL as PlaceId,
  search: '',
  renamingTier: null as Id | null,
  save: 'saved' as 'saved' | 'saving' | 'error',
})

export const openItem = computed(() => (ui.panel === 'item' && ui.itemId ? list.value.items[ui.itemId] : undefined))

/* ——— Seleção ——— */

export const selection = shallowReactive(new Set<Id>())
let anchor: Id | null = null

export function select(id: Id, mode: 'only' | 'toggle' | 'range' = 'only'): void {
  if (mode === 'range' && anchor) {
    const order = readingOrder(list.value)
    const [a, b] = [order.indexOf(anchor), order.indexOf(id)].sort((x, y) => x - y) as [number, number]
    for (const entry of order.slice(Math.max(0, a), b + 1)) selection.add(entry)
    return
  }
  if (mode === 'toggle') {
    if (!selection.delete(id)) selection.add(id)
  } else {
    selection.clear()
    selection.add(id)
  }
  anchor = id
}

export function clearSelection(): void {
  selection.clear()
  anchor = null
}

/** Mexer num item selecionado mexe em todos os selecionados. */
export const targetsOf = (id: Id): Id[] => (selection.has(id) ? [...selection] : [id])

/* ——— Mudanças e histórico ——— */

const history = new History()
export const steps = reactive({ undo: undefined as string | undefined, redo: undefined as string | undefined })

function afterChange(): void {
  steps.undo = history.undoLabel
  steps.redo = history.redoLabel
  for (const id of selection) if (!list.value.items[id]) selection.delete(id)
  if (ui.itemId && !list.value.items[ui.itemId]) {
    ui.itemId = null
    if (ui.panel === 'item') ui.panel = null
  }
  scheduleSave()
}

/**
 * Altera a lista e registra um passo para desfazer.
 * `key` junta mudanças seguidas do mesmo controle (digitar, arrastar) num passo só.
 */
export function commit<T>(label: string, change: (draft: TierList) => T, key?: string): T {
  const before = JSON.stringify(toRaw(list.value))
  const result = change(list.value)
  history.record({ label, before, after: JSON.stringify(toRaw(list.value)), key })
  afterChange()
  return result
}

export function undo(): void {
  const step = history.undo()
  if (!step) return
  list.value = JSON.parse(step.before)
  afterChange()
}

export function redo(): void {
  const step = history.redo()
  if (!step) return
  list.value = JSON.parse(step.after)
  afterChange()
}

/** Faz, avisa e deixa desfazer no próprio aviso. */
export function commitWithUndo(label: string, message: string, change: (draft: TierList) => void): void {
  commit(label, change)
  const mark = steps.undo
  toast(message, { action: { label: 'Desfazer', run: () => { if (steps.undo === mark) undo() } } })
}

/* ——— Salvamento automático ——— */

let timer = 0
function scheduleSave(): void {
  ui.save = 'saving'
  clearTimeout(timer)
  timer = window.setTimeout(() => void flush(), 400)
}

export async function flush(): Promise<void> {
  clearTimeout(timer)
  if (ui.save !== 'saving') return
  const snapshot: TierList = { ...JSON.parse(JSON.stringify(toRaw(list.value))), updatedAt: new Date().toISOString() }
  try {
    await db.saveList(snapshot)
    ui.save = 'saved'
  } catch {
    ui.save = 'error'
    toast('Não deu para salvar no navegador. Baixe o arquivo para não perder nada.', { tone: 'danger' })
  }
}

/**
 * O IndexedDB não termina de gravar com a página fechando. O rascunho vai para o `localStorage`,
 * que grava na hora, e a próxima abertura o leva para o lugar certo.
 */
const DRAFT = 'tierit:draft'
function leave(): void {
  if (ui.save !== 'saving') return
  try {
    localStorage.setItem(DRAFT, JSON.stringify({ ...toRaw(list.value), updatedAt: new Date().toISOString() }))
  } catch {
    // Lista grande demais para o rascunho: resta o salvamento normal, logo abaixo.
  }
  void flush().then(() => localStorage.removeItem(DRAFT))
}
async function recoverDraft(): Promise<void> {
  const draft = localStorage.getItem(DRAFT)
  if (!draft) return
  localStorage.removeItem(DRAFT)
  await db.saveList(JSON.parse(draft))
}
document.addEventListener('visibilitychange', () => { if (document.hidden) leave() })
window.addEventListener('pagehide', leave)

/* ——— Abrir, criar, trocar ——— */

const LAST = 'tierit:last'
/** Arquivo do disco ligado a cada lista nesta visita, para o Ctrl+S gravar por cima. */
const handles = new Map<Id, FileSystemFileHandle>()

async function show(next: TierList): Promise<void> {
  await Promise.all([ensureAssets(usedAssets(next)), loadFont(next.theme.font)])
  list.value = next
  history.clear()
  clearSelection()
  Object.assign(ui, { panel: null, itemId: null, search: '', renamingTier: null, save: 'saved' })
  steps.undo = steps.redo = undefined
  try {
    localStorage.setItem(LAST, next.id)
  } catch {
    // Só não lembra qual lista estava aberta.
  }
}

export async function startList(next: TierList): Promise<void> {
  await flush()
  await show(next)
  ui.save = 'saving'
  await flush()
}

export const newList = (title: string, template: Template) => startList(createList(title, template))

export async function switchTo(id: Id): Promise<void> {
  if (id === list.value.id) return
  await flush()
  const next = await db.loadList(id)
  if (next) await show(next)
}

export async function duplicateList(source: TierList, keepPlaces: boolean): Promise<void> {
  await startList(cloneList(source, { title: keepPlaces ? `${source.title} (cópia)` : source.title, keepPlaces }))
  toast(keepPlaces ? 'Cópia aberta' : 'Mesmos itens, tudo de volta ao banco')
}

export async function removeList(target: TierList): Promise<void> {
  await db.deleteList(target.id)
  if (target.id === list.value.id) {
    ui.save = 'saved'
    const [next] = (await db.loadLists()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    if (next) await show(next)
    else await startList(createList())
  }
  toast(`“${target.title}” apagada`, {
    action: { label: 'Desfazer', run: () => void db.saveList(target).then(() => switchTo(target.id)) },
  })
}

export async function openFile({ file, handle }: OpenedFile): Promise<void> {
  try {
    const { list: next, assets, warnings } = unpackList(new Uint8Array(await file.arrayBuffer()))
    const failed = await adoptAssets(next, assets)
    if (failed) warnings.push(`${failed} ${failed === 1 ? 'imagem não abriu' : 'imagens não abriram'}.`)
    // Já existe aqui com o mesmo id e conteúdo próprio: entra como cópia, não por cima.
    const existing = await db.loadList(next.id)
    if (existing && existing.updatedAt > next.updatedAt) {
      next.id = createList().id
      next.title = `${next.title} (do arquivo)`
    }
    await startList(next)
    if (handle) handles.set(next.id, handle)
    ui.dialog = null
    toast(['Lista aberta.', ...warnings].join(' ').replace(/\.$/, warnings.length ? '.' : ''))
  } catch (cause) {
    toast(cause instanceof Error ? cause.message : 'O arquivo não abriu.', { tone: 'danger' })
  }
}

export async function pickAndOpen(): Promise<void> {
  const opened = await openListFile()
  if (opened) await openFile(opened)
}

export function listBlob(source: TierList = list.value): Blob {
  const plain: TierList = { ...toRaw(source), updatedAt: new Date().toISOString() }
  return new Blob([packList(plain, bytesOf(usedAssets(plain)))], { type: MIME })
}

export async function saveFile(asNew = false): Promise<void> {
  const { id, title } = list.value
  const result = await saveListFile(listBlob(), fileName(title), asNew ? undefined : handles.get(id))
  if (result.status === 'cancelled') return
  if (result.handle) handles.set(id, result.handle)
  toast(result.handle ? `Salvo em ${result.handle.name}` : `${fileName(title)} baixado`)
}

export async function boot(sample: () => Promise<TierList>): Promise<void> {
  try {
    await recoverDraft().catch(() => {})
    const lists = await db.loadLists()
    const last = localStorage.getItem(LAST)
    const next = lists.find((entry) => entry.id === last) ?? lists.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]
    if (next) await show(next)
    else await startList(await sample())
    const used = new Set(lists.flatMap((entry) => [...usedAssets(entry)]))
    for (const name of usedAssets(list.value)) used.add(name)
    await db.pruneAssets(used)
  } catch {
    toast('Este navegador não deixa guardar dados. Use Exportar para salvar o arquivo.', { tone: 'danger' })
    list.value = await sample().catch(() => createList())
  }
  ui.ready = true
}

watch(() => list.value.theme.font, (font) => void loadFont(font))
watch(() => list.value.title, (title) => { document.title = title ? `${title} · TierIt` : 'TierIt' }, { immediate: true })

export function showItem(id: Id): void {
  ui.itemId = id
  ui.panel = 'item'
}

export function customize(tab: CustomizeTab = ui.tab): void {
  ui.tab = tab
  ui.panel = 'customize'
}
