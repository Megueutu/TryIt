<script setup lang="ts">
import { ExternalLink } from '@lucide/vue'
import { computed, useId } from 'vue'
import TSelect from '@/design/components/TSelect.vue'
import TStars from '@/design/components/TStars.vue'
import TSwitch from '@/design/components/TSwitch.vue'
import TTags from '@/design/components/TTags.vue'
import type { Field, FieldValue } from '@/domain/model'
import { normalizeValue } from '@/domain/normalize'

const props = defineProps<{ field: Field; label?: string; suggestions?: string[] }>()
const value = defineModel<FieldValue>({ required: true })
const id = useId()
const name = computed(() => props.label ?? props.field.name)
const link = computed(() => (/^https?:\/\/\S+$/i.test(String(value.value ?? '')) ? String(value.value) : ''))
const options = computed(() => [{ value: '', label: 'Nenhum' }, ...props.field.options.map((option) => ({ value: option, label: option }))])

function input(event: Event) {
  value.value = normalizeValue(props.field.type, (event.target as HTMLInputElement).value, props.field.max)
}
</script>

<template>
  <div v-if="field.type === 'rating'" class="stack tight">
    <div class="row"><span class="label grow truncate">{{ name }}</span><span class="caption num">{{ value ? `${value} de ${field.max}` : 'Sem nota' }}</span></div>
    <TStars :label="name" :max="field.max" :model-value="Number(value) || 0" @update:model-value="value = $event" />
  </div>
  <TSwitch v-else-if="field.type === 'boolean'" :label="name" :model-value="value === true" @update:model-value="value = $event" />
  <TSelect v-else-if="field.type === 'select'" :label="name" :options="options" :model-value="String(value ?? '')" @update:model-value="value = $event" />
  <TTags v-else-if="field.type === 'tags'" :label="name" :suggestions="suggestions ?? field.options" :model-value="Array.isArray(value) ? value : []" @update:model-value="value = $event" />
  <div v-else class="stack">
    <label :for="id" class="label truncate">{{ name }}</label>
    <div class="row box">
      <input
        :id="id" class="input" :class="{ num: field.type === 'number' }" :value="value ?? ''" :inputmode="field.type === 'number' ? 'decimal' : field.type === 'link' ? 'url' : undefined"
        :type="field.type === 'date' ? 'date' : 'text'" :placeholder="field.type === 'link' ? 'https://' : undefined" :style="field.unit ? { paddingRight: '56px' } : undefined"
        v-on="field.type === 'number' ? { change: input } : { input }"
      />
      <span v-if="field.type === 'number' && field.unit" class="unit caption">{{ field.unit }}</span>
      <a v-if="link" :href="link" target="_blank" rel="noopener noreferrer" class="btn icon ghost" :aria-label="`Abrir ${name} em outra aba`"><ExternalLink /></a>
    </div>
  </div>
</template>

<style scoped>
.tight { gap: 0; }
.box { position: relative; }
.unit { position: absolute; right: 12px; max-width: 44px; overflow: hidden; pointer-events: none; }
</style>
