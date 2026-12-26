<script setup lang="ts">
import { X } from '@lucide/vue'
import { computed, ref, useId } from 'vue'

const props = defineProps<{ label: string; suggestions?: string[]; placeholder?: string }>()
const tags = defineModel<string[]>({ required: true })
const draft = ref('')
const id = useId()
const unused = computed(() => (props.suggestions ?? []).filter((tag) => !tags.value.includes(tag)))

function add(raw: string) {
  const fresh = raw.split(',').map((tag) => tag.trim()).filter((tag) => tag && !tags.value.includes(tag))
  if (fresh.length) tags.value = [...tags.value, ...new Set(fresh)]
  draft.value = ''
}
function key(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ',') { event.preventDefault(); add(draft.value) }
  else if (event.key === 'Backspace' && !draft.value) tags.value = tags.value.slice(0, -1)
}
</script>

<template>
  <div class="stack">
    <label :for="id" class="label">{{ label }}</label>
    <div class="box input">
      <span v-for="tag in tags" :key="tag" class="tag">
        <span class="truncate">{{ tag }}</span>
        <button type="button" :aria-label="`Tirar ${tag}`" @click="tags = tags.filter((entry) => entry !== tag)"><X :size="14" /></button>
      </span>
      <input :id="id" v-model="draft" :placeholder="tags.length ? '' : (placeholder ?? 'Digite e aperte Enter')" @keydown="key" @blur="add(draft)" />
    </div>
    <div v-if="unused.length" class="row wrap">
      <button v-for="tag in unused" :key="tag" type="button" class="suggestion" @click="add(tag)">{{ tag }}</button>
    </div>
  </div>
</template>

<style scoped>
.box { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 6px var(--s2); cursor: var(--cursor-text, text); }
.box:focus-within { border-color: var(--focus); background: var(--surface); }
.box input { flex: 1; min-width: 72px; min-height: 24px; padding: 0 4px; background: none; border: 0; outline: 0; }
.tag { display: inline-flex; align-items: center; max-width: 100%; padding-left: 8px; border-radius: var(--r-sm); background: var(--action); color: var(--on-action); font-size: 13px; line-height: 24px; font-weight: 600; }
.tag button { position: relative; width: 24px; height: 24px; display: grid; place-items: center; flex: none; }
.suggestion { min-height: 32px; padding: 0 10px; border: 1px dashed var(--line); border-radius: var(--r-sm); font-size: 13px; font-weight: 500; color: var(--text-2); }
@media (pointer: coarse) {   .box { padding-block: 4px; } .box input { min-height: 36px; } .tag { line-height: 38px; } .tag button { width: 44px; height: 38px; } .suggestion { min-height: 44px; } }
</style>
