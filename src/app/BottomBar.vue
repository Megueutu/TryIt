<script setup lang="ts">
import { ImageDown, ListOrdered, Palette, Plus } from '@lucide/vue'
import { openAdd } from './actions'
import { customize, list, ui } from './store'
</script>

<template>
  <nav class="bottom" aria-label="Ações principais">
    <button type="button" class="tab" @click="openAdd()"><Plus :size="22" aria-hidden="true" />Adicionar</button>
    <button type="button" class="tab" :disabled="!list.pool.length" @click="ui.dialog = 'rank'"><ListOrdered :size="22" aria-hidden="true" />Classificar</button>
    <button type="button" class="tab" @click="customize()"><Palette :size="22" aria-hidden="true" />Personalizar</button>
    <button type="button" class="tab" @click="ui.dialog = 'export'"><ImageDown :size="22" aria-hidden="true" />Exportar</button>
  </nav>
</template>

<style scoped>
.bottom { grid-area: bottom; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); padding: 4px calc(4px + var(--safe-r)) calc(4px + var(--safe-b)) calc(4px + var(--safe-l)); background: var(--surface); border-top: 1px solid var(--line-soft); }
.tab { display: grid; justify-items: center; align-content: center; gap: 2px; min-height: 52px; border-radius: var(--r-md); font-size: 13px; line-height: 18px; font-weight: 600; letter-spacing: -.01em; transition: background-color var(--fast); }
.tab:active { background: var(--surface-press); }
.tab:disabled { opacity: .45; }
</style>
