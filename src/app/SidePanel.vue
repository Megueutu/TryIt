<script setup lang="ts">
/** Painel à direita no computador. No celular vira folha com alça: arraste para crescer ou fechar. */
import { computed, ref, watch } from 'vue'
import CustomizePanel from '@/features/customize/CustomizePanel.vue'
import ItemPanel from '@/features/item/ItemPanel.vue'
import { isNarrow } from './settings'
import { openItem, ui } from './store'

const SNAP = { half: 58, full: 92 }
const height = ref(SNAP.half)
const pulling = ref(false)
const style = computed(() => (isNarrow.value ? { height: `${height.value}dvh` } : undefined))

watch(() => ui.panel, () => { height.value = SNAP.half })

function toggle() { height.value = height.value === SNAP.full ? SNAP.half : SNAP.full }

/** A alça é fina, mas o cabeçalho inteiro puxa junto. */
function pull(event: PointerEvent) {
  const target = event.target as Element
  if (!isNarrow.value || !(target.closest('.grip') || (target.closest('.head') && !target.closest('button, input, a')))) return
  const start = { y: event.clientY, height: height.value }
  const element = event.currentTarget as HTMLElement
  element.setPointerCapture(event.pointerId)
  pulling.value = true
  let moved = false
  element.onpointermove = ({ clientY }) => {
    if (Math.abs(clientY - start.y) > 4) moved = true
    height.value = Math.min(SNAP.full, start.height + ((start.y - clientY) / window.innerHeight) * 100)
  }
  element.onpointerup = element.onpointercancel = () => {
    element.onpointermove = null
    pulling.value = false
    if (!moved) toggle()
    else if (height.value < SNAP.half - 14) ui.panel = null
    else height.value = height.value > (SNAP.half + SNAP.full) / 2 ? SNAP.full : SNAP.half
  }
}
</script>

<template>
  <Transition name="panel">
    <aside v-if="ui.panel" class="side" :class="{ pulling }" :style="style" @pointerdown="pull" :aria-label="ui.panel === 'item' ? 'Ficha do item' : 'Personalizar'">
      <button v-if="isNarrow" type="button" class="grip" aria-label="Mudar altura do painel" @click="$event.detail === 0 && toggle()"><span /></button>
      <ItemPanel v-if="ui.panel === 'item' && openItem" :key="openItem.id" :item="openItem" />
      <CustomizePanel v-else />
    </aside>
  </Transition>
</template>

<style scoped>
.side { grid-area: side; width: 384px; min-height: 0; display: flex; flex-direction: column; background: var(--surface); border-left: var(--stroke) solid var(--line); }
.panel-enter-active, .panel-leave-active { transition: margin-right var(--base) var(--ease), transform var(--base) var(--ease); }
.panel-enter-from, .panel-leave-to { margin-right: -384px; }

@media (max-width: 899px) {
  .side {
    position: fixed; inset: auto 0 0; z-index: 30; width: 100%; padding-bottom: var(--safe-b); border: solid var(--line); border-width: var(--stroke) 0 0;
    border-radius: var(--r-xl) var(--r-xl) 0 0; transition: height var(--base) var(--ease), transform var(--base) var(--ease); overflow: hidden;
  }
  .side.pulling { transition: none; }
  .side :deep(.head) { touch-action: none; }
  .grip { flex: none; display: grid; place-items: center; width: 100%; height: 24px; touch-action: none; }
  .grip span { width: 40px; height: 5px; border-radius: 99px; background: var(--line); opacity: .5; }
  .panel-enter-from, .panel-leave-to { margin: 0; transform: translateY(100%); }
}
</style>
