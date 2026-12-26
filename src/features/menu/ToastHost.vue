<script setup lang="ts">
import { X } from '@lucide/vue'
import { nextTick, shallowRef, useTemplateRef, watch } from 'vue'
import { dismiss, hold, live, release, toasts, type Toast } from '@/app/toasts'
import { topLayerHost } from '@/design/popover'

const layer = useTemplateRef('layer')
const host = shallowRef<HTMLElement>(document.body)

watch(() => toasts.length, async (count) => {
  if (!count) return layer.value?.hidePopover()
  host.value = topLayerHost()
  await nextTick()
  // Reabre para ficar por cima do que abriu depois.
  if (layer.value?.matches(':popover-open')) layer.value.hidePopover()
  layer.value?.showPopover()
})

function act(toast: Toast) {
  dismiss(toast.id)
  toast.action?.run()
}
</script>

<template>
  <Teleport :to="host">
    <div ref="layer" popover="manual" class="toasts">
      <TransitionGroup name="toast">
        <div v-for="toast in toasts" :key="toast.id" class="float toast" :role="toast.tone === 'danger' ? 'alert' : 'status'" @pointerenter="hold(toast.id)" @pointerleave="release(toast.id)">
          <span class="grow" :class="{ danger: toast.tone === 'danger' }">{{ toast.message }}</span>
          <button v-if="toast.action" type="button" class="btn act" @click="act(toast)">{{ toast.action.label }}</button>
          <button v-else type="button" class="btn icon ghost" aria-label="Fechar aviso" @click="dismiss(toast.id)"><X /></button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
  <p class="sr-only" aria-live="polite">{{ live.text }}</p>
</template>

<style scoped>
.toasts {
  position: fixed; inset: calc(var(--safe-t) + 68px) 0 auto; width: auto; background: none; border: 0; pointer-events: none;
}
.toasts:popover-open { display: grid; justify-items: center; gap: var(--s2); padding-inline: var(--s3); }
.toast { display: flex; align-items: center; gap: var(--s3); max-width: min(480px, 100%); padding: 6px 6px 6px 16px; pointer-events: auto; font-weight: 500; }
.danger { color: var(--danger); }
/* No computador há vazio ao lado da marca: o aviso mora ali e não cobre nem a lista nem os botões. */
@media (min-width: 900px) { .toasts { inset-block-start: 6px; } .toasts:popover-open { justify-items: start; padding-left: 168px; } .toast { min-height: 48px; padding-block: 2px; } }
.act { min-height: calc(var(--control) - 6px); background: var(--action); color: var(--on-action); margin-bottom: 2px; }
.toast-enter-active { transition: transform var(--base) var(--ease), opacity var(--base); }
.toast-leave-active { transition: opacity var(--fast); }
.toast-enter-from { opacity: 0; transform: translateY(-16px); }
.toast-leave-to { opacity: 0; }
.toast-move { transition: transform var(--base) var(--ease); }
</style>
