<script setup lang="ts">
defineProps<{ label: string; hint?: string }>()
const on = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="switch">
    <span class="grow">
      <span class="label">{{ label }}</span>
      <span v-if="hint" class="caption hint">{{ hint }}</span>
    </span>
    <input v-model="on" type="checkbox" role="switch" class="sr-only" />
    <span class="track" aria-hidden="true"><span class="knob" /></span>
  </label>
</template>

<style scoped>
.switch { position: relative; display: flex; align-items: center; gap: var(--s3); min-height: var(--control); }
.hint { display: block; }
.track {
  flex: none; width: 44px; height: 26px; padding: 2px; border: var(--stroke) solid var(--line); border-radius: var(--r-full);
  background: var(--surface-muted); transition: background-color var(--fast);
}
.knob {
  display: block; width: 18px; height: 18px; border: var(--stroke) solid var(--line); border-radius: 50%; background: var(--surface);
  transition: transform var(--base) var(--ease);
}
input:checked + .track { background: var(--action); }
input:checked + .track .knob { transform: translateX(18px); }
input:focus-visible + .track { outline: 3px solid var(--focus); outline-offset: 2px; }
</style>
