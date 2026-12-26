<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, useTemplateRef, watch } from 'vue'
import { list, theme } from '@/app/store'
import { reducedMotion } from '@/app/settings'
import { readableOn } from '@/domain/color'
import { drag, landing, pointer } from './drag'
import ItemFace from './ItemFace.vue'
import { metrics } from './scale'

const ghost = useTemplateRef('ghost')
const items = computed(() => (drag.kind === 'items' ? drag.ids.slice(0, 3).map((id) => list.value.items[id]!).filter(Boolean).reverse() : []))
const tier = computed(() => (drag.kind === 'tier' ? list.value.tiers.find((entry) => entry.id === drag.ids[0]) : undefined))

let frame = 0
let tilt = 0
let lastX = 0
function follow() {
  const element = ghost.value
  if (element && !drag.settling) {
    // Inclina com a velocidade e volta sozinho, como um cartão preso por um canto.
    const speed = pointer.x - lastX
    lastX = pointer.x
    tilt += (Math.max(-14, Math.min(14, speed * 1.1)) - tilt) * 0.18
    element.style.transform = `translate(${pointer.x - drag.size.w / 2}px, ${pointer.y - drag.size.h / 2}px) rotate(${reducedMotion.value ? 0 : tilt.toFixed(2)}deg) scale(1.06)`
  }
  frame = requestAnimationFrame(follow)
}

watch(() => drag.kind, async (kind) => {
  cancelAnimationFrame(frame)
  if (!kind) return
  tilt = 0
  lastX = pointer.x
  await nextTick()
  follow()
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

landing.play = async () => {
  const id = drag.ids[0]
  const target = drag.kind === 'tier'
    ? document.querySelector(`[data-tier="${CSS.escape(id!)}"] .name`)
    : document.querySelector(`[data-item="${CSS.escape(id!)}"]`)
  if (!ghost.value || !target) return
  const { x, y } = target.getBoundingClientRect()
  await ghost.value.animate([{}, { transform: `translate(${x}px, ${y}px) rotate(0deg) scale(1)` }], { duration: 170, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'forwards' }).finished
}
</script>

<template>
  <div v-if="drag.kind" ref="ghost" class="ghost" data-ghost aria-hidden="true" :style="{ width: `${drag.size.w}px`, height: `${drag.size.h}px` }">
    <div v-for="(item, index) in items" :key="item.id" class="card" :style="{ rotate: `${(index - items.length + 1) * -5}deg`, translate: `${(items.length - 1 - index) * 5}px 0` }">
      <ItemFace :item="item" :height="metrics.card" />
    </div>
    <span v-if="drag.kind === 'items' && drag.ids.length > 1" class="count num">{{ drag.ids.length }}</span>
    <div v-if="tier" class="tier" :style="{ background: tier.color, color: readableOn(tier.color), borderColor: theme.line, fontFamily: theme.family, borderRadius: `${theme.radius}px` }">{{ tier.label }}</div>
  </div>
</template>

<style scoped>
.ghost { position: fixed; inset: 0 auto auto 0; z-index: 60; pointer-events: none; will-change: transform; }
.card { position: absolute; inset: 0; transform-origin: 50% 90%; }
.card:last-of-type :deep(.frame), .tier { box-shadow: 0 10px 0 rgb(37 45 40 / .16); }
.count {
  position: absolute; left: -10px; top: -10px; min-width: 26px; height: 26px; padding: 0 7px; border-radius: 99px; background: var(--text); color: var(--surface);
  font-size: 13px; line-height: 26px; font-weight: 700; text-align: center;
}
.tier { display: grid; place-items: center; width: 100%; height: 100%; padding: var(--s1); border: 2px solid; font-size: 20px; line-height: 1.12; font-weight: 800; letter-spacing: -.03em; text-align: center; overflow: hidden; }
</style>
