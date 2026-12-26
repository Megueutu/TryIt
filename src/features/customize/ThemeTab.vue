<script setup lang="ts">
import { computed } from 'vue'
import { isDark } from '@/app/settings'
import { commit, list } from '@/app/store'
import TColor from '@/design/components/TColor.vue'
import TSegmented from '@/design/components/TSegmented.vue'
import TSelect from '@/design/components/TSelect.vue'
import TSlider from '@/design/components/TSlider.vue'
import type { FontId, ListTheme } from '@/domain/model'
import { FONTS, PRESETS } from '@/domain/themes'

function field<K extends keyof ListTheme>(key: K) {
  return computed({
    get: () => list.value.theme[key],
    set: (value) => commit('mudar tema', (draft) => { draft.theme[key] = value }, `theme:${key}`),
  })
}
const background = field('background')
const surface = field('surface')
const line = field('line')
const text = field('text')
const pattern = field('pattern')
const font = field('font')
const labelStyle = field('labelStyle')
const labelWidth = field('labelWidth')
const lineWidth = field('lineWidth')
const radius = field('radius')
const rowGap = field('rowGap')

const auto = computed(() => PRESETS.find((preset) => preset.id === (isDark.value ? 'noite' : 'papel'))!)
const active = computed(() => PRESETS.find((preset) => preset.id === list.value.theme.preset) ?? auto.value)
const options = computed(() => [{ ...auto.value, id: 'auto', name: 'Automático' }, ...PRESETS])
const fonts = (Object.keys(FONTS) as FontId[]).map((id) => ({ value: id, label: FONTS[id].name }))

function choose(id: string) {
  // Tema pronto começa limpo: cores trocadas à mão saem.
  commit('trocar tema', (draft) => Object.assign(draft.theme, { preset: id, background: '', surface: '', line: '', text: '' }))
}
</script>

<template>
  <div class="presets" role="group" aria-label="Temas prontos">
    <button v-for="preset in options" :key="preset.id" type="button" class="preset" :aria-pressed="list.theme.preset === preset.id" @click="choose(preset.id)">
      <span class="mini" aria-hidden="true" :style="{ background: preset.background }">
        <span v-for="(color, index) in ['#E9A08F', '#F2DC93', '#B6CAA9']" :key="color" :style="{ background: preset.surface, borderColor: preset.line }"><i :style="{ background: color, width: `${34 - index * 4}%` }" /></span>
      </span>
      <span class="caption">{{ preset.name }}</span>
    </button>
  </div>

  <section class="stack" aria-label="Cores">
    <h3 class="label">Cores</h3>
    <div class="colors">
      <TColor v-model="background" label="Fundo" :fallback="active.background" />
      <TColor v-model="surface" label="Tiers" :fallback="active.surface" />
      <TColor v-model="line" label="Contorno" :fallback="active.line" />
      <TColor v-model="text" label="Texto" :fallback="active.text" />
    </div>
  </section>

  <TSegmented v-model="pattern" label="Textura do fundo" :options="[{ value: 'dots', label: 'Pontos' }, { value: 'grid', label: 'Grade' }, { value: 'lines', label: 'Pauta' }, { value: 'none', label: 'Lisa' }]" />
  <TSelect v-model="font" label="Fonte" :options="fonts" />
  <TSegmented v-model="labelStyle" label="Rótulo da tier" :options="[{ value: 'block', label: 'Bloco' }, { value: 'badge', label: 'Placa' }, { value: 'plain', label: 'Faixa' }]" />

  <div class="sliders">
    <TSlider v-model="labelWidth" label="Largura do rótulo" :min="56" :max="200" :step="4" unit="px" />
    <TSlider v-model="lineWidth" label="Espessura do contorno" :min="0" :max="4" unit="px" />
    <TSlider v-model="radius" label="Cantos" :min="0" :max="28" unit="px" />
    <TSlider v-model="rowGap" label="Espaço entre tiers" :min="0" :max="24" unit="px" />
  </div>
</template>

<style scoped>
.presets { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s2); }
.preset { display: grid; gap: 4px; padding: 5px; border-radius: var(--r-md); text-align: center; transition: background-color var(--fast); }
.preset[aria-pressed='true'] { background: var(--surface-press); }
.preset[aria-pressed='true'] .caption { color: var(--text); font-weight: 600; }
@media (hover: hover) { .preset:hover { background: var(--surface-muted); } }
.mini { display: grid; gap: 3px; padding: 7px; border: 1px solid var(--line-soft); border-radius: 7px; }
.mini span { display: flex; height: 13px; overflow: hidden; border: 1.5px solid; border-radius: 4px; }
.colors { display: grid; margin-inline: -10px; }
.sliders { display: grid; gap: var(--s2); }
</style>
