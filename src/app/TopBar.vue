<script setup lang="ts">
import { Check, CloudAlert, Ellipsis, ImageDown, LayoutGrid, LoaderCircle, Palette, Redo2, Undo2 } from '@lucide/vue'
import { computed } from 'vue'
import { vTip } from '@/design/tip'
import { moreMenu } from '@/features/menu/menus'
import { action, showKeys } from './actions'
import Logo from './Logo.vue'
import { menu, openMenu } from './menu'
import { isNarrow } from './settings'
import { steps, ui } from './store'

const saveText = computed(() => ({ saved: 'Salvo neste navegador', saving: 'Salvando', error: 'Não salvou. Baixe o arquivo' })[ui.save])
const more = (event: Event) => openMenu(moreMenu(isNarrow.value), event.currentTarget as HTMLElement, { title: 'TierIt', align: 'end' })
</script>

<template>
  <header class="top">
    <button type="button" class="brand" aria-label="TierIt: minhas listas" @click="ui.dialog = 'library'"><Logo /><span>TierIt</span></button>
    <span v-tip="saveText" class="save" :class="ui.save" role="status" :aria-label="saveText">
      <LoaderCircle v-if="ui.save === 'saving'" :size="16" /><CloudAlert v-else-if="ui.save === 'error'" :size="16" /><Check v-else :size="16" />
    </span>
    <span class="grow" />
    <button v-tip="{ text: steps.undo ? `Desfazer ${steps.undo}` : 'Desfazer', shortcut: showKeys('Mod+Z') }" type="button" class="btn icon ghost" :disabled="!steps.undo" @click="action('undo').run()"><Undo2 /></button>
    <button v-tip="{ text: steps.redo ? `Refazer ${steps.redo}` : 'Refazer', shortcut: showKeys('Mod+Shift+Z') }" type="button" class="btn icon ghost" :disabled="!steps.redo" @click="action('redo').run()"><Redo2 /></button>
    <template v-if="!isNarrow">
      <span class="divider" />
      <button type="button" class="btn ghost" @click="ui.dialog = 'library'"><LayoutGrid /> Minhas listas</button>
      <button type="button" class="btn" :aria-pressed="ui.panel === 'customize'" @click="action('customize').run()"><Palette /> Personalizar</button>
      <button type="button" class="btn primary" @click="ui.dialog = 'export'"><ImageDown /> Exportar</button>
    </template>
    <button type="button" class="btn icon ghost" aria-label="Mais opções" aria-haspopup="menu" :aria-expanded="menu.open && menu.title === 'TierIt'" @click="more"><Ellipsis /></button>
  </header>
</template>

<style scoped>
.top { grid-area: top; display: flex; align-items: center; gap: var(--s2); padding: calc(var(--s2) + var(--safe-t)) calc(var(--s4) + var(--safe-r)) var(--s2) calc(var(--s4) + var(--safe-l)); min-height: 60px; background: var(--surface); border-bottom: var(--stroke) solid var(--line); }
.brand { display: flex; align-items: center; gap: 10px; min-height: var(--control); border-radius: var(--r-md); }
.brand span { font-size: 22px; line-height: 24px; font-weight: 800; letter-spacing: -.06em; }
.save { display: grid; place-items: center; width: 28px; height: 28px; color: var(--text-2); }
.save.error { color: var(--danger); }
.save.saving svg { animation: spin 900ms linear infinite; }
@keyframes spin { to { transform: rotate(1turn); } }
.divider { width: 1px; height: 24px; background: var(--line-soft); }
@media (max-width: 899px) { .top { gap: 0; padding: calc(6px + var(--safe-t)) 6px 6px 12px; min-height: 0; } }
</style>
