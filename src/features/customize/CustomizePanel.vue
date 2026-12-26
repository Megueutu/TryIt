<script setup lang="ts">
import { X } from '@lucide/vue'
import { ui } from '@/app/store'
import TSegmented from '@/design/components/TSegmented.vue'
import { vTip } from '@/design/tip'
import CardTab from './CardTab.vue'
import FieldsTab from './FieldsTab.vue'
import ThemeTab from './ThemeTab.vue'
import TiersTab from './TiersTab.vue'
</script>

<template>
  <header class="head">
    <h2 class="title-m grow">Personalizar</h2>
    <button v-tip="{ text: 'Fechar', shortcut: 'Esc' }" type="button" class="btn icon ghost" @click="ui.panel = null"><X /></button>
  </header>
  <div class="tabs">
    <TSegmented v-model="ui.tab" label="Seção" hide-label :options="[{ value: 'tiers', label: 'Tiers' }, { value: 'theme', label: 'Tema' }, { value: 'card', label: 'Cartão' }, { value: 'fields', label: 'Campos' }]" />
  </div>
  <div :key="ui.tab" class="body">
    <TiersTab v-if="ui.tab === 'tiers'" />
    <ThemeTab v-else-if="ui.tab === 'theme'" />
    <CardTab v-else-if="ui.tab === 'card'" />
    <FieldsTab v-else />
  </div>
</template>

<style scoped>
.head { display: flex; align-items: center; flex: none; padding: var(--s2) var(--s2) var(--s1) var(--s4); }
.tabs { flex: none; padding: 0 var(--s4) var(--s3); }
.body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; grid-auto-rows: max-content; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--s5); padding: var(--s1) var(--s4) var(--s8); }
@media (max-width: 899px) { .head { padding-top: 0; } }
</style>
