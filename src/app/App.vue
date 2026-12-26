<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Board from '@/features/board/Board.vue'
import DragLayer from '@/features/board/DragLayer.vue'
import { drag } from '@/features/board/drag'
import PoolTray from '@/features/board/PoolTray.vue'
import RankDialog from '@/features/board/RankDialog.vue'
import SelectionBar from '@/features/board/SelectionBar.vue'
import CommandPalette from '@/features/command/CommandPalette.vue'
import ShortcutsDialog from '@/features/command/ShortcutsDialog.vue'
import ExportDialog from '@/features/export/ExportDialog.vue'
import AddDialog from '@/features/item/AddDialog.vue'
import { handlePaste, takeFiles } from '@/features/item/importing'
import LibraryDialog from '@/features/library/LibraryDialog.vue'
import { boardMenu, itemMenu, poolMenu, tierMenu } from '@/features/menu/menus'
import MenuHost from '@/features/menu/MenuHost.vue'
import ToastHost from '@/features/menu/ToastHost.vue'
import AboutDialog from '@/features/settings/AboutDialog.vue'
import SettingsDialog from '@/features/settings/SettingsDialog.vue'
import BottomBar from './BottomBar.vue'
import { openMenu } from './menu'
import { isNarrow, settings } from './settings'
import { handleKey } from './shortcuts'
import SidePanel from './SidePanel.vue'
import { list, selection, theme, ui } from './store'
import TopBar from './TopBar.vue'

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/** Itens que batem com a busca. Sem busca, `null`: ninguém apaga. */
const matches = computed(() => {
  const query = fold(ui.search.trim())
  if (!query) return null
  return new Set(Object.values(list.value.items).filter((item) => fold([item.name, item.subtitle, item.notes, ...Object.values(item.values).flat().map(String)].join(' ')).includes(query)).map((item) => item.id))
})

/** A ficha já traz os mesmos botões: a barra só volta quando há mais gente selecionada. */
const selecting = computed(() => selection.size > 0 && !drag.kind && !(isNarrow.value && ui.panel) && !(ui.panel === 'item' && selection.size === 1 && ui.itemId && selection.has(ui.itemId)))

function context(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (!settings.contextMenu || event.shiftKey || target.closest('input, textarea, [contenteditable], a[href]')) return
  event.preventDefault()
  // Durante o arraste ou o toque longo num cartão, quem decide é o gesto.
  if (drag.kind || (event as PointerEvent).pointerType === 'touch' && target.closest('[data-item], .name')) return
  if (target.closest('dialog')) return
  const at = { x: event.clientX, y: event.clientY }
  const item = target.closest<HTMLElement>('[data-item]')?.dataset.item
  if (item) return openMenu(itemMenu(item), at, { title: list.value.items[item]?.name || 'Item sem nome' })
  const tier = target.closest<HTMLElement>('[data-tier]')?.dataset.tier
  if (tier) return openMenu(tierMenu(tier), at, { title: 'Tier' })
  if (target.closest('[data-pool]')) return openMenu(poolMenu(), at, { title: 'Banco' })
  openMenu(boardMenu(), at, { title: list.value.title })
}

/* ——— Arquivos soltos na página ——— */
const incoming = ref(false)
let depth = 0
const hasFiles = (event: DragEvent) => !!event.dataTransfer?.types.includes('Files')
function enter(event: DragEvent) { if (hasFiles(event)) { depth++; incoming.value = true } }
function leave(event: DragEvent) { if (hasFiles(event) && --depth <= 0) { depth = 0; incoming.value = false } }
function over(event: DragEvent) { if (hasFiles(event)) event.preventDefault() }
function drop(event: DragEvent) {
  depth = 0
  incoming.value = false
  if (event.defaultPrevented || !hasFiles(event)) return
  event.preventDefault()
  const place = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-tier]')?.dataset.tier : undefined
  void takeFiles([...event.dataTransfer!.files], place)
}
const paste = (event: ClipboardEvent) => { if (!document.querySelector('dialog:modal')) handlePaste(event, ui.panel === 'item' ? ui.itemId : null) }

const listeners = { keydown: handleKey, paste, contextmenu: context, dragenter: enter, dragleave: leave, dragover: over } as unknown as Record<string, EventListener>
onMounted(() => {
  for (const [name, listener] of Object.entries(listeners)) window.addEventListener(name, listener)
  // Na captura para limpar o aviso mesmo quando um cartão fica com o arquivo.
  window.addEventListener('drop', () => { depth = 0; incoming.value = false }, true)
  window.addEventListener('drop', drop)
})
onBeforeUnmount(() => { for (const [name, listener] of Object.entries(listeners)) window.removeEventListener(name, listener) })
</script>

<template>
  <div v-if="ui.ready" class="app">
    <TopBar />
    <main class="stage" :class="{ side: settings.poolSide === 'side' && !isNarrow }">
      <!-- A cor fica aqui também: o vão da barra de rolagem não pega o fundo de quem rola. -->
      <div class="board" :style="{ background: theme.background }">
        <Board :matches="matches" />
        <Transition name="bar"><SelectionBar v-if="selecting" /></Transition>
      </div>
      <PoolTray v-show="!(isNarrow && ui.panel)" :matches="matches" />
    </main>
    <SidePanel />
    <BottomBar v-if="isNarrow && !ui.panel" />
    <div v-if="isNarrow && ui.panel" class="spacer" aria-hidden="true" />
    <DragLayer />
    <div v-if="incoming" class="incoming" aria-hidden="true"><span class="float title-m">Solte para adicionar</span></div>

    <AddDialog v-if="ui.dialog === 'add'" @close="ui.dialog = null" />
    <ExportDialog v-else-if="ui.dialog === 'export'" @close="ui.dialog = null" />
    <LibraryDialog v-else-if="ui.dialog === 'library'" @close="ui.dialog = null" />
    <SettingsDialog v-else-if="ui.dialog === 'settings'" @close="ui.dialog = null" />
    <ShortcutsDialog v-else-if="ui.dialog === 'shortcuts'" @close="ui.dialog = null" />
    <CommandPalette v-else-if="ui.dialog === 'palette'" @close="ui.dialog = null" />
    <RankDialog v-else-if="ui.dialog === 'rank'" @close="ui.dialog = null" />
    <AboutDialog v-else-if="ui.dialog === 'about'" @close="ui.dialog = null" />
  </div>
  <MenuHost />
  <ToastHost />
</template>

<style scoped>
.app { height: 100dvh; display: grid; grid-template: 'top top' auto 'stage side' minmax(0, 1fr) 'bottom bottom' auto / minmax(0, 1fr) auto; overflow: hidden; }
.stage { grid-area: stage; display: flex; flex-direction: column; min-width: 0; min-height: 0; padding-inline: var(--safe-l) var(--safe-r); }
.stage.side { flex-direction: row; }
.board { position: relative; flex: 1; display: flex; min-width: 0; min-height: 0; }
.spacer { grid-area: bottom; height: calc(58dvh - 20px); }
.incoming { position: fixed; inset: var(--s2); z-index: 50; display: grid; place-items: center; border: 3px dashed var(--focus); border-radius: var(--r-xl); background: color-mix(in srgb, var(--action) 30%, transparent); pointer-events: none; }
.incoming span { padding: var(--s3) var(--s5); }
.bar-enter-active, .bar-leave-active { transition: transform var(--base) var(--ease), opacity var(--fast); }
.bar-enter-from, .bar-leave-to { opacity: 0; transform: translateY(16px); }
</style>
