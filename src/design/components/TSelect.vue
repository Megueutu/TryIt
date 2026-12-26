<script setup lang="ts" generic="T extends string">
import { Check, ChevronDown } from '@lucide/vue'
import { computed, nextTick, onBeforeUnmount, ref, useId, useTemplateRef } from 'vue'
import { anchorOf, place } from '../popover'

const props = defineProps<{ options: { value: T; label: string }[]; label: string; hideLabel?: boolean; placeholder?: string }>()
const value = defineModel<T>({ required: true })
const id = useId()
const open = ref(false)
const active = ref(0)
const trigger = useTemplateRef('trigger')
const panel = useTemplateRef('panel')
const current = computed(() => props.options.find((option) => option.value === value.value))

function outside(event: Event) {
  const target = event.target as Node
  if (!panel.value?.contains(target) && !trigger.value?.contains(target)) hide()
}

async function show() {
  open.value = true
  active.value = Math.max(0, props.options.findIndex((option) => option.value === value.value))
  await nextTick()
  if (!panel.value || !trigger.value) return
  panel.value.style.minWidth = `${trigger.value.offsetWidth}px`
  panel.value.showPopover()
  place(panel.value, anchorOf(trigger.value))
  reveal()
  window.addEventListener('pointerdown', outside, true)
  window.addEventListener('scroll', outside, true)
}

function hide() {
  open.value = false
  window.removeEventListener('pointerdown', outside, true)
  window.removeEventListener('scroll', outside, true)
}
onBeforeUnmount(hide)

function reveal() { panel.value?.children[active.value]?.scrollIntoView({ block: 'nearest' }) }

function pick(option: { value: T }) {
  value.value = option.value
  hide()
  trigger.value?.focus({ preventScroll: true })
}

function key(event: KeyboardEvent) {
  const last = props.options.length - 1
  if (!open.value) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) { event.preventDefault(); void show() }
    return
  }
  const moves: Record<string, number> = { ArrowDown: Math.min(last, active.value + 1), ArrowUp: Math.max(0, active.value - 1), Home: 0, End: last }
  if (event.key in moves) { active.value = moves[event.key]!; void nextTick(reveal) }
  else if (event.key === 'Enter' || event.key === ' ') pick(props.options[active.value]!)
  else if (event.key === 'Escape') hide()
  else if (event.key === 'Tab') return hide()
  else if (event.key.length === 1) {
    const hit = props.options.findIndex((option) => option.label.toLowerCase().startsWith(event.key.toLowerCase()))
    if (hit >= 0) { active.value = hit; void nextTick(reveal) }
    return
  } else return
  event.preventDefault()
  event.stopPropagation()
}
</script>

<template>
  <div class="stack">
    <span :id="`${id}-label`" class="label" :class="{ 'sr-only': hideLabel }">{{ label }}</span>
    <button
      :id="id" ref="trigger" type="button" class="input trigger" role="combobox" aria-haspopup="listbox"
      :aria-expanded="open" :aria-controls="`${id}-list`" :aria-labelledby="`${id}-label ${id}`"
      :aria-activedescendant="open ? `${id}-${active}` : undefined" @click="open ? hide() : show()" @keydown="key"
    >
      <span class="grow truncate" :class="{ empty: !current }">{{ current?.label ?? placeholder ?? 'Escolher' }}</span>
      <ChevronDown :size="18" aria-hidden="true" />
    </button>
    <ul v-if="open" :id="`${id}-list`" ref="panel" popover="manual" role="listbox" class="float list" :aria-labelledby="`${id}-label`">
      <li
        v-for="(option, index) in options" :id="`${id}-${index}`" :key="option.value" role="option" class="option"
        :class="{ active: index === active }" :aria-selected="option.value === value" @pointermove="active = index" @click="pick(option)"
      >
        <span class="grow truncate">{{ option.label }}</span>
        <Check v-if="option.value === value" :size="16" aria-hidden="true" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.trigger { display: flex; align-items: center; gap: var(--s2); text-align: left; cursor: var(--cursor-pointer, pointer); }
.trigger svg { flex: none; color: var(--text-2); }
.empty { color: var(--text-2); }
.list { position: fixed; max-height: 280px; overflow-y: auto; padding: 6px; max-width: calc(100vw - 16px); }
.option { display: flex; align-items: center; gap: var(--s2); min-height: 36px; padding: 0 10px; border-radius: var(--r-sm); font-weight: 500; }
.option.active { background: var(--surface-muted); }
@media (pointer: coarse) { .option { min-height: 48px; } }
</style>
