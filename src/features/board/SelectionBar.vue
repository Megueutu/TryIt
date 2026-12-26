<script setup lang="ts">
import { Copy, SlidersHorizontal, Trash2, X } from '@lucide/vue'
import { computed } from 'vue'
import { duplicate, placeChips, removeWithUndo } from '@/app/actions'
import { clearSelection, selection, showItem } from '@/app/store'
import { vTip } from '@/design/tip'
import { readableOn } from '@/domain/color'

const ids = computed(() => [...selection])
const chips = computed(() => placeChips(ids.value))
</script>

<template>
  <div class="bar float" role="toolbar" aria-label="Ações da seleção">
    <button v-tip="{ text: 'Limpar seleção', shortcut: 'Esc' }" type="button" class="btn icon ghost" @click="clearSelection"><X /></button>
    <span class="label num count">{{ ids.length }}<span class="word">&nbsp;{{ ids.length === 1 ? 'item' : 'itens' }}</span></span>
    <div class="chips" role="group" aria-label="Mover para">
      <button
        v-for="(chip, index) in chips" :key="index" v-tip="{ text: `Mover para ${chip.label}`, shortcut: index === chips.length - 1 ? '0' : index < 9 ? String(index + 1) : undefined }"
        type="button" class="chip" :aria-pressed="!!chip.active" :aria-label="`Mover para ${chip.label}`" :style="chip.color ? { background: chip.color, color: readableOn(chip.color) } : undefined" @click="chip.run()"
      ><span class="truncate">{{ chip.label }}</span></button>
    </div>
    <span class="divider" />
    <button v-if="ids.length === 1" v-tip="{ text: 'Abrir', shortcut: 'Enter' }" type="button" class="btn icon ghost" @click="showItem(ids[0]!)"><SlidersHorizontal /></button>
    <button v-tip="'Duplicar'" type="button" class="btn icon ghost" @click="duplicate(ids)"><Copy /></button>
    <button v-tip="{ text: 'Apagar', shortcut: 'Del' }" type="button" class="btn icon ghost danger" @click="removeWithUndo(ids)"><Trash2 /></button>
  </div>
</template>

<style scoped>
.bar { position: absolute; left: 50%; bottom: var(--s3); z-index: 20; translate: -50% 0; display: flex; align-items: center; gap: 2px; max-width: calc(100% - 24px); padding: 4px; }
.count { padding-right: var(--s2); white-space: nowrap; }
.chips { display: flex; gap: 6px; min-width: 0; padding: 4px; overflow-x: auto; scrollbar-width: none; }
.chip { flex: none; min-width: 34px; max-width: 120px; height: 32px; padding: 0 9px; border: var(--stroke) solid var(--line); border-radius: 8px; background: var(--surface); font-size: 14px; line-height: 20px; font-weight: 700; text-align: center; transition: transform var(--fast); }
.chip span { display: block; }
.chip[aria-pressed='true'] { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--focus); }
.chip:active { transform: translateY(1px); }
.divider { flex: none; width: 1px; height: 24px; margin-inline: 4px; background: var(--line-soft); }
@media (pointer: coarse) { .chip { min-width: 46px; height: 46px; } }
@media (max-width: 599px) { .word, .divider { display: none; } .count { padding-inline: 0 2px; } }
</style>
