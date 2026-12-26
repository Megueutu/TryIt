<script setup lang="ts">
import { RotateCcw } from '@lucide/vue'
import { computed } from 'vue'
import { commit, list, theme } from '@/app/store'
import TSegmented from '@/design/components/TSegmented.vue'
import TSlider from '@/design/components/TSlider.vue'
import type { CardArrange, CardStyle, Item } from '@/domain/model'
import { readingOrder } from '@/domain/operations'
import ItemFace from '@/features/board/ItemFace.vue'
import StyleControls from '@/features/item/StyleControls.vue'

function set(key: keyof CardStyle, value: CardStyle[keyof CardStyle]) {
  commit('mudar cartões', (draft) => { Object.assign(draft.card, { [key]: value }) }, `card:${key}`)
}
const arrange = computed({ get: () => list.value.card.arrange, set: (value: CardArrange) => set('arrange', value) })
const themed = (key: 'cardSize' | 'cardGap') => computed({
  get: () => list.value.theme[key],
  set: (value: number) => commit('mudar cartões', (draft) => { draft.theme[key] = value }, `theme:${key}`),
})
const cardSize = themed('cardSize')
const cardGap = themed('cardGap')

/** Amostra com itens de verdade, dando preferência a quem tem imagem. Sem estilo próprio, para mostrar o padrão. */
const sample = computed(() => {
  const items = readingOrder(list.value).map((id) => list.value.items[id]!).sort((a, b) => Math.min(2, b.images.length) - Math.min(2, a.images.length))
  return items.slice(0, 3).map((item): Item => ({ ...item, style: {} }))
})
const own = computed(() => Object.values(list.value.items).filter((item) => Object.keys(item.style).length).length)
</script>

<template>
  <div v-if="sample.length" class="preview" :style="{ background: theme.background }"><ItemFace v-for="item in sample" :key="item.id" :item="item" :height="Math.min(84, cardSize)" /></div>
  <p class="caption">Vale para todos os itens, menos os que têm estilo próprio.</p>
  <TSlider v-model="cardSize" label="Tamanho" :min="48" :max="180" :step="4" unit="px" />
  <TSlider v-model="cardGap" label="Espaço entre cartões" :min="0" :max="24" unit="px" />
  <StyleControls :value="list.card" @change="set" />
  <TSegmented v-model="arrange" label="Quando há várias imagens" :options="[{ value: 'auto', label: 'Auto' }, { value: 'cover', label: 'Só a 1ª' }, { value: 'columns', label: 'Colunas' }, { value: 'grid', label: 'Mosaico' }, { value: 'diagonal', label: 'Corte' }]" />
  <button v-if="own" type="button" class="btn wide" @click="commit('igualar cartões', (draft) => { for (const item of Object.values(draft.items)) item.style = {} })">
    <RotateCcw /> Igualar {{ own }} {{ own === 1 ? 'item com estilo próprio' : 'itens com estilo próprio' }}
  </button>
</template>

<style scoped>
.preview { display: flex; align-items: center; justify-content: center; gap: var(--s2); min-height: 132px; padding: var(--s3); overflow: hidden; border-radius: var(--r-lg); box-shadow: inset 0 0 0 1px var(--line-soft); }
</style>
