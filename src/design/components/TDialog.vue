<script setup lang="ts">
import { X } from '@lucide/vue'
import { onMounted, useTemplateRef } from 'vue'
import { menu } from '@/app/menu'
import { reducedMotion } from '@/app/settings'

const props = withDefaults(defineProps<{ title: string; width?: number; bare?: boolean }>(), { width: 560 })
const emit = defineEmits<{ close: [] }>()
const dialog = useTemplateRef('dialog')

onMounted(() => {
  dialog.value?.showModal()
  // Sem isso o navegador foca o botão de fechar.
  dialog.value?.focus()
})

let closing = false
async function close() {
  if (closing || !dialog.value) return
  closing = true
  if (!reducedMotion.value) {
    dialog.value.dataset.closing = ''
    await Promise.all(dialog.value.getAnimations().map((animation) => animation.finished)).catch(() => {})
  }
  emit('close')
}
function cancel(event: Event) {
  event.preventDefault()
  if (!menu.open) void close()
}
defineExpose({ close })
</script>

<template>
  <dialog ref="dialog" class="dialog" tabindex="-1" :class="{ bare: props.bare }" :aria-label="title" :style="{ '--width': `${width}px` }" @cancel="cancel" @pointerdown.self="close">
    <div class="sheet">
      <header v-if="!bare" class="head">
        <h2 class="title-m grow truncate">{{ title }}</h2>
        <slot name="actions" />
        <button type="button" class="btn icon ghost" aria-label="Fechar" @click="close"><X /></button>
      </header>
      <slot :close="close" />
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(var(--width), calc(100vw - 32px)); max-width: none; max-height: min(760px, calc(100dvh - 48px)); margin: auto; padding: 0;
  overflow: hidden; color: var(--text); background: var(--surface); border: var(--stroke) solid var(--line); border-radius: var(--r-xl); box-shadow: 0 6px 0 var(--shade);
  animation: rise var(--base) var(--ease);
}
.dialog:focus { outline: none; }
.dialog::backdrop { background: var(--scrim); animation: fade var(--base); }
.dialog[data-closing] { animation: rise var(--fast) ease-in reverse forwards; }
.dialog[data-closing]::backdrop { opacity: 0; transition: opacity var(--fast); }
.sheet { display: flex; flex-direction: column; max-height: inherit; }
.head { display: flex; align-items: center; gap: var(--s1); flex: none; padding: var(--s3) var(--s3) var(--s2) var(--s5); }
@keyframes rise { from { opacity: 0; transform: translateY(12px) scale(.985); } }
@keyframes fade { from { opacity: 0; } }

@media (max-width: 599px) {
  .dialog { width: 100vw; max-height: calc(100dvh - var(--safe-t) - 24px); margin: auto 0 0; border-width: var(--stroke) 0 0; border-radius: var(--r-xl) var(--r-xl) 0 0; box-shadow: none; animation-name: slide; }
  .dialog[data-closing] { animation-name: slide; }
  .head { padding-left: var(--s4); }
  @keyframes slide { from { transform: translateY(100%); } }
}
</style>
