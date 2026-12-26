<script setup lang="ts" generic="T extends string | number">
import { type Component, useId } from 'vue'

export interface SegmentOption<V> { value: V; label: string; icon?: Component; iconOnly?: boolean }

defineProps<{ options: SegmentOption<T>[]; label: string; hideLabel?: boolean }>()
const value = defineModel<T>({ required: true })
const name = useId()
</script>

<template>
  <fieldset class="stack">
    <legend class="label" :class="hideLabel ? 'sr-only' : 'legend'">{{ label }}</legend>
    <div class="segments">
      <label v-for="option in options" :key="option.value" class="segment" :title="option.iconOnly ? option.label : undefined">
        <input v-model="value" type="radio" class="sr-only" :name="name" :value="option.value" :aria-label="option.label" />
        <component :is="option.icon" v-if="option.icon" :size="18" aria-hidden="true" />
        <span v-if="!option.iconOnly" class="truncate">{{ option.label }}</span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.legend { margin-bottom: var(--s2); }
.segments { display: flex; gap: 2px; padding: 3px; background: var(--surface-muted); border-radius: var(--r-md); }
.segment {
  position: relative; flex: 1 1 auto; min-width: 0; min-height: calc(var(--control) - 6px); padding: 0 var(--s2);
  display: flex; align-items: center; justify-content: center; gap: 6px;
  border-radius: 7px; font-size: 14px; line-height: 20px; font-weight: 600; color: var(--text-2); transition: background-color var(--fast), color var(--fast);
}
.segment svg { flex: none; }
@media (max-width: 359px) { .segment { padding-inline: var(--s1); } }
.segment:has(:checked) { background: var(--surface); color: var(--text); box-shadow: 0 0 0 var(--stroke) var(--line); }
.segment:has(:focus-visible) { outline: 3px solid var(--focus); outline-offset: 2px; }
@media (hover: hover) { .segment:hover { color: var(--text); } }
</style>
