<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(defineProps<{ label: string; min: number; max: number; step?: number; unit?: string }>(), { step: 1, unit: '' })
const value = defineModel<number>({ required: true })
const id = useId()
const fill = computed(() => `${((value.value - props.min) / (props.max - props.min)) * 100}%`)
const shown = computed(() => `${value.value.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}${props.unit}`)
</script>

<template>
  <div class="slider">
    <label :for="id" class="label grow truncate">{{ label }}</label>
    <output :for="id" class="caption num">{{ shown }}</output>
    <input :id="id" v-model.number="value" type="range" :min="min" :max="max" :step="step" :style="{ '--fill': fill }" />
  </div>
</template>

<style scoped>
.slider { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: var(--s2); min-width: 0; }
input {
  flex: 1 0 100%; width: 100%; height: 32px; margin: 0; appearance: none; background: none; touch-action: pan-y; border-radius: var(--r-md);
}
input::-webkit-slider-runnable-track {
  height: 8px; border-radius: 99px; background: linear-gradient(to right, var(--action) var(--fill), var(--surface-press) var(--fill));
}
input::-moz-range-track { height: 8px; border-radius: 99px; background: linear-gradient(to right, var(--action) var(--fill), var(--surface-press) var(--fill)); }
input::-webkit-slider-thumb {
  appearance: none; width: 22px; height: 22px; margin-top: -8px; border: var(--stroke) solid var(--line); border-radius: 50%;
  background: var(--surface); box-shadow: 0 2px 0 var(--edge); transition: transform var(--fast), box-shadow var(--fast);
}
input::-moz-range-thumb {
  box-sizing: border-box; width: 22px; height: 22px; border: var(--stroke) solid var(--line); border-radius: 50%; background: var(--surface); box-shadow: 0 2px 0 var(--edge);
}
input:active::-webkit-slider-thumb { transform: translateY(1px); box-shadow: 0 1px 0 var(--edge); }
@media (pointer: coarse) {
  input { height: 44px; }
  input::-webkit-slider-thumb { width: 28px; height: 28px; margin-top: -10px; }
  input::-moz-range-thumb { width: 28px; height: 28px; }
}
</style>
