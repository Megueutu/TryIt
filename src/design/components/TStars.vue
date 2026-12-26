<script setup lang="ts">
import { Star } from '@lucide/vue'

const props = defineProps<{ max: number; label: string }>()
const value = defineModel<number>({ required: true })

function key(event: KeyboardEvent) {
  const step = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 0
  if (!step) return
  event.preventDefault()
  value.value = Math.min(props.max, Math.max(0, value.value + step))
}
</script>

<template>
  <div class="stars" role="slider" tabindex="0" :aria-label="label" aria-valuemin="0" :aria-valuemax="max" :aria-valuenow="value" :aria-valuetext="value ? `${value} de ${max}` : 'Sem nota'" @keydown="key">
    <!-- Tocar na nota atual limpa. -->
    <button v-for="n in max" :key="n" type="button" tabindex="-1" class="star" :class="{ on: n <= value }" :aria-label="`${n} de ${max}`" @click="value = value === n ? 0 : n">
      <Star :size="max > 5 ? 18 : 22" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.stars { display: flex; margin-inline: -6px; border-radius: var(--r-md); }
.star { flex: 1 1 0; max-width: 44px; min-height: var(--control); display: grid; place-items: center; color: var(--text-2); }
.star svg { transition: transform var(--fast); }
.star.on { color: var(--text); }
.star.on svg { fill: #f2c14e; }
.star:active svg { transform: scale(.82); }
[data-theme='noite'] .star.on { color: #f2c14e; }
</style>
