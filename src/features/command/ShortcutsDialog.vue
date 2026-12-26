<script setup lang="ts">
import { actions, showKeys } from '@/app/actions'
import TDialog from '@/design/components/TDialog.vue'

const emit = defineEmits<{ close: [] }>()
const extra = [
  { label: 'Mandar para a tier 1 a 9', keys: ['1…9'] },
  { label: 'Devolver ao banco', keys: ['0'] },
  { label: 'Andar pelos itens', keys: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'] },
  { label: 'Mover o item', keys: ['Alt+ArrowLeft', 'Alt+ArrowUp', 'Alt+ArrowDown', 'Alt+ArrowRight'] },
  { label: 'Selecionar', keys: [' '] },
  { label: 'Cancelar, fechar', keys: ['Escape'] },
]
const groups = [
  { name: 'No quadro', entries: extra },
  ...(['Itens', 'Lista', 'Arquivo', 'Ver'] as const).map((name) => ({ name, entries: actions.filter((action) => action.group === name && action.keys).map((action) => ({ label: action.label, keys: action.keys! })) })),
]
</script>

<template>
  <TDialog title="Atalhos do teclado" :width="760" @close="emit('close')">
    <div class="body">
      <section v-for="group in groups" :key="group.name" class="group">
        <h3 class="label">{{ group.name }}</h3>
        <dl><div v-for="entry in group.entries" :key="entry.label"><dt>{{ entry.label }}</dt><dd><kbd v-for="keys in entry.keys" :key="keys">{{ showKeys(keys) }}</kbd></dd></div></dl>
      </section>
    </div>
  </TDialog>
</template>

<style scoped>
.body { columns: 2; column-gap: var(--s8); overflow-y: auto; padding: var(--s2) var(--s5) var(--s6); }
.group { break-inside: avoid; margin-bottom: var(--s5); }
dl { margin: var(--s1) 0 0; }
dl div { display: flex; align-items: center; justify-content: space-between; gap: var(--s3); min-height: 34px; border-bottom: 1px solid var(--line-soft); }
dt { font-size: 14px; line-height: 20px; }
dd { display: flex; gap: 4px; margin: 0; }
@media (max-width: 699px) { .body { columns: 1; } }
</style>
