<script setup lang="ts">
import { Search, SquareStack } from '@lucide/vue'
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import { actions, placeName, showKeys } from '@/app/actions'
import { list, showItem } from '@/app/store'
import TDialog from '@/design/components/TDialog.vue'
import { placeOf } from '@/domain/operations'

const emit = defineEmits<{ close: [] }>()
const query = ref('')
const active = ref(0)
const results = useTemplateRef('results')
const input = useTemplateRef('input')
onMounted(() => input.value?.focus())

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const found = computed(() => {
  const words = fold(query.value).split(/\s+/).filter(Boolean)
  const hit = (text: string) => { const folded = fold(text); return words.every((word) => folded.includes(word)) }
  const commands = actions.filter((action) => action.id !== 'palette' && (!action.enabled || action.enabled()) && hit(`${action.label} ${action.group}`))
    .map((action) => ({ id: action.id, label: action.label, icon: action.icon, side: action.keys?.[0] ? showKeys(action.keys[0]) : '', isKey: true, run: action.run }))
  const items = words.length ? Object.values(list.value.items).filter((item) => hit(`${item.name} ${item.subtitle}`)).slice(0, 8)
    .map((item) => ({ id: item.id, label: item.name || 'Sem nome', icon: SquareStack, side: placeName(placeOf(list.value, item.id)), isKey: false, run: () => showItem(item.id) })) : []
  return [...items, ...commands]
})
watch(query, () => { active.value = 0 })

function key(event: KeyboardEvent, close: () => void) {
  const { length } = found.value
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    active.value = length ? (active.value + (event.key === 'ArrowDown' ? 1 : -1) + length) % length : 0
    void nextTick(() => results.value?.querySelector('.active')?.scrollIntoView({ block: 'nearest' }))
  } else if (event.key === 'Enter') {
    event.preventDefault()
    run(found.value[active.value], close)
  }
}
function run(entry: { run: () => void } | undefined, close: () => void) {
  if (!entry) return
  close()
  // Espera o diálogo sair: a ação pode abrir outro.
  setTimeout(entry.run, 0)
}
</script>

<template>
  <TDialog v-slot="{ close }" title="Buscar comando" bare :width="560" @close="emit('close')">
    <div class="search">
      <Search :size="20" aria-hidden="true" />
      <input ref="input" v-model="query" placeholder="O que você quer fazer?" aria-label="Buscar comando ou item" role="combobox" aria-expanded="true" aria-controls="palette-list" :aria-activedescendant="`palette-${active}`" @keydown="key($event, () => emit('close'))" />
      <kbd>Esc</kbd>
    </div>
    <ul id="palette-list" ref="results" role="listbox" class="results" aria-label="Resultados">
      <li v-for="(entry, index) in found" :id="`palette-${index}`" :key="entry.id" role="option" class="result" :class="{ active: index === active }" :aria-selected="index === active" @pointermove="active = index" @click="run(entry, close)">
        <component :is="entry.icon" :size="18" aria-hidden="true" />
        <span class="grow truncate">{{ entry.label }}</span>
        <kbd v-if="entry.side && entry.isKey">{{ entry.side }}</kbd>
        <span v-else-if="entry.side" class="caption">{{ entry.side }}</span>
      </li>
      <li v-if="!found.length" class="none caption">Nada com “{{ query }}”.</li>
    </ul>
  </TDialog>
</template>

<style scoped>
.search { display: flex; align-items: center; gap: var(--s3); flex: none; padding: 0 var(--s4); border-bottom: 1px solid var(--line-soft); }
.search svg { flex: none; color: var(--text-2); }
.search input { flex: 1; min-width: 0; min-height: 60px; padding: 0; border: 0; outline: 0; background: none; font-size: 17px; font-weight: 500; }
.results { max-height: 400px; overflow-y: auto; padding: var(--s2); }
.result { display: flex; align-items: center; gap: var(--s3); min-height: 42px; padding: 0 var(--s3); border-radius: var(--r-md); font-weight: 500; }
.result svg { flex: none; color: var(--text-2); }
.result.active { background: var(--surface-muted); }
.none { padding: var(--s5); text-align: center; }
@media (pointer: coarse) { kbd { display: none; } .result { min-height: 48px; } }
</style>
