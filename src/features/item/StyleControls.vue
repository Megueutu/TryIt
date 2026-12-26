<script setup lang="ts">
/** Controles do cartão. Servem para o padrão da lista e para um item só. */
import { Circle, RectangleHorizontal, RectangleVertical, Square } from '@lucide/vue'
import { computed } from 'vue'
import { list, theme } from '@/app/store'
import TColor from '@/design/components/TColor.vue'
import TSegmented from '@/design/components/TSegmented.vue'
import TSelect from '@/design/components/TSelect.vue'
import TSwitch from '@/design/components/TSwitch.vue'
import { mix } from '@/domain/color'
import type { CardStyle } from '@/domain/model'

const props = defineProps<{ value: CardStyle }>()
const emit = defineEmits<{ change: [key: keyof CardStyle, value: CardStyle[keyof CardStyle]] }>()

function field<K extends keyof CardStyle>(key: K) {
  return computed({ get: () => props.value[key], set: (value) => emit('change', key, value) })
}
const shape = field('shape')
const label = field('label')
const fill = field('fill')
const frame = field('frame')
const badge = field('badge')
const badges = computed(() => [{ value: '', label: 'Nenhum' }, ...list.value.fields.filter((entry) => entry.type !== 'link').map((entry) => ({ value: entry.id, label: entry.name }))])
</script>

<template>
  <TSegmented
    v-model="shape" label="Formato"
    :options="[{ value: 'square', label: 'Quadrado', icon: Square, iconOnly: true }, { value: 'portrait', label: 'Retrato', icon: RectangleVertical, iconOnly: true }, { value: 'landscape', label: 'Paisagem', icon: RectangleHorizontal, iconOnly: true }, { value: 'circle', label: 'Círculo', icon: Circle, iconOnly: true }]"
  />
  <TSegmented v-model="label" label="Nome no cartão" :options="[{ value: 'overlay', label: 'Na faixa' }, { value: 'below', label: 'Embaixo' }, { value: 'none', label: 'Sem nome' }]" />
  <TSelect v-model="badge" label="Selo no canto" :options="badges" />
  <TColor v-model="fill" label="Fundo do cartão" :fallback="mix(theme.surface, theme.text, 0.07)" class="flush" />
  <TSwitch v-model="frame" label="Contorno" />
</template>

<style scoped>
.flush { margin-inline: -10px; }
</style>
