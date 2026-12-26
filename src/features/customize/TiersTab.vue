<script setup lang="ts">
import { ArrowDown, ArrowUp, Plus, Trash2 } from '@lucide/vue'
import { insertTier } from '@/app/actions'
import { commit, commitWithUndo, list, ui } from '@/app/store'
import TColor from '@/design/components/TColor.vue'
import { vTip } from '@/design/tip'
import type { Tier } from '@/domain/model'
import { applyPalette, moveTier, removeTier } from '@/domain/operations'
import { PALETTES } from '@/domain/themes'

function edit(tier: Tier, key: 'label' | 'color' | 'description', value: string) {
  commit('editar tier', (draft) => { draft.tiers.find((entry) => entry.id === tier.id)![key] = value }, `tier-${key}:${tier.id}`)
}
function add() {
  insertTier(list.value.tiers.length)
  ui.renamingTier = null
}
</script>

<template>
  <label class="stack">
    <span class="label">Descrição da lista</span>
    <textarea
      class="input" rows="2" :value="list.description" placeholder="Aparece embaixo do título"
      @input="commit('editar descrição', (draft) => { draft.description = ($event.target as HTMLTextAreaElement).value }, 'description')"
    />
  </label>

  <section class="stack" aria-label="Paletas">
    <h3 class="label">Paleta</h3>
    <div class="palettes">
      <button v-for="palette in PALETTES" :key="palette.id" type="button" class="palette" @click="commit(`usar paleta ${palette.name}`, (draft) => applyPalette(draft, palette))">
        <span class="bars" aria-hidden="true"><span v-for="color in palette.colors" :key="color" :style="{ background: color }" /></span>
        <span class="caption">{{ palette.name }}</span>
      </button>
    </div>
  </section>

  <section class="stack" aria-label="Tiers">
    <h3 class="label">Tiers</h3>
    <TransitionGroup tag="ul" name="list" class="tiers">
      <li v-for="(tier, index) in list.tiers" :key="tier.id" class="tier">
        <TColor compact :label="`Cor de ${tier.label}`" :model-value="tier.color" @update:model-value="edit(tier, 'color', $event)" />
        <input class="input grow" :value="tier.label" :aria-label="`Nome da tier ${index + 1}`" @input="edit(tier, 'label', ($event.target as HTMLInputElement).value)" />
        <div class="tools">
          <button v-tip="'Subir'" type="button" class="btn icon ghost" :disabled="!index" @click="commit('mover tier', (draft) => moveTier(draft, tier.id, index - 1))"><ArrowUp /></button>
          <button v-tip="'Descer'" type="button" class="btn icon ghost" :disabled="index === list.tiers.length - 1" @click="commit('mover tier', (draft) => moveTier(draft, tier.id, index + 1))"><ArrowDown /></button>
          <button v-tip="'Apagar tier'" type="button" class="btn icon ghost" @click="commitWithUndo('apagar tier', `Tier “${tier.label}” apagada`, (draft) => removeTier(draft, tier.id))"><Trash2 /></button>
        </div>
      </li>
    </TransitionGroup>
    <button type="button" class="btn wide" @click="add"><Plus /> Adicionar tier</button>
  </section>
</template>

<style scoped>
.palettes { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s2); }
.palette { display: grid; gap: 4px; padding: 6px; border-radius: var(--r-md); text-align: center; transition: background-color var(--fast); }
@media (hover: hover) { .palette:hover { background: var(--surface-muted); } }
.palette:active { background: var(--surface-press); }
.bars { display: flex; height: 28px; overflow: hidden; border: var(--stroke) solid var(--line); border-radius: 7px; }
.bars span { flex: 1; }
.tiers { display: grid; gap: var(--s1); margin-bottom: var(--s1); }
.tier { display: flex; align-items: center; gap: 2px; }
.tier .input { min-width: 60px; }
.tools { display: flex; flex: none; }
.tools .btn { width: 34px; }
.list-move { transition: transform var(--base) var(--ease); }
.list-leave-active { display: none; }
@media (pointer: coarse) { .tools .btn { width: 44px; } }
</style>
