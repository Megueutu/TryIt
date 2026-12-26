<script setup lang="ts">
import { Pipette, RotateCcw } from '@lucide/vue'
import { computed, nextTick, onBeforeUnmount, ref, useId, useTemplateRef, watch } from 'vue'
import { hexToHsv, hsvToHex, normalizeHex } from '@/domain/color'
import { PALETTES } from '@/domain/themes'
import { anchorOf, place } from '../popover'
import { vTip } from '../tip'

const props = defineProps<{
  label: string
  /** Cor usada quando o valor está vazio. Dá sentido ao botão de limpar. */
  fallback?: string
  compact?: boolean
}>()
const value = defineModel<string>({ required: true })

const id = useId()
const open = ref(false)
const trigger = useTemplateRef('trigger')
const panel = useTemplateRef('panel')
const area = useTemplateRef('area')
const shown = computed(() => value.value || props.fallback || '#FFFDF6')
const hsv = ref(hexToHsv(shown.value))
const text = ref(shown.value)

watch(shown, (color) => {
  text.value = color
  // O matiz se perde em cinza e preto: só recalcula se a cor veio de fora.
  if (hsvToHex(hsv.value) !== color) hsv.value = hexToHsv(color)
})

function set(change: Partial<typeof hsv.value>) {
  hsv.value = { ...hsv.value, ...change }
  value.value = hsvToHex(hsv.value)
}

function typeHex(event: Event) {
  const color = normalizeHex((event.target as HTMLInputElement).value)
  if (color) value.value = color
  else text.value = shown.value
}

function track(event: PointerEvent) {
  const box = area.value!.getBoundingClientRect()
  const move = ({ clientX, clientY }: PointerEvent) => set({
    s: Math.min(1, Math.max(0, (clientX - box.left) / box.width)), v: 1 - Math.min(1, Math.max(0, (clientY - box.top) / box.height)),
  })
  move(event)
  area.value!.setPointerCapture(event.pointerId)
  area.value!.onpointermove = move
  area.value!.onpointerup = area.value!.onpointercancel = () => { area.value!.onpointermove = null }
}

function areaKey(event: KeyboardEvent) {
  const step = event.shiftKey ? 0.1 : 0.02
  const { s, v } = hsv.value
  const clamp = (n: number) => Math.min(1, Math.max(0, n))
  const moves: Record<string, Partial<typeof hsv.value>> = {
    ArrowLeft: { s: clamp(s - step) }, ArrowRight: { s: clamp(s + step) }, ArrowUp: { v: clamp(v + step) }, ArrowDown: { v: clamp(v - step) },
  }
  if (!moves[event.key]) return
  event.preventDefault()
  event.stopPropagation()
  set(moves[event.key]!)
}

const Dropper = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper
async function dropper() {
  const result = await new Dropper!().open().catch(() => null)
  const color = result && normalizeHex(result.sRGBHex)
  if (color) value.value = color
}

function outside(event: Event) {
  const target = event.target as Node
  if (!panel.value?.contains(target) && !trigger.value?.contains(target)) hide()
}
function escape(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  event.preventDefault()
  event.stopPropagation()
  hide()
  trigger.value?.focus()
}
async function show() {
  open.value = true
  await nextTick()
  if (!panel.value || !trigger.value) return
  panel.value.showPopover()
  place(panel.value, anchorOf(trigger.value))
  window.addEventListener('pointerdown', outside, true)
}
function hide() {
  open.value = false
  window.removeEventListener('pointerdown', outside, true)
}
onBeforeUnmount(hide)
</script>

<template>
  <div class="color" :class="{ compact }" @keydown="open && escape($event)">
    <button
      :id="id" ref="trigger" v-tip="compact ? label : ''" type="button" class="trigger" aria-haspopup="dialog" :aria-expanded="open"
      :aria-label="`${label}: ${shown}`" @click="open ? hide() : show()"
    >
      <span class="swatch" :style="{ background: shown }" />
      <template v-if="!compact">
        <span class="label grow truncate">{{ label }}</span>
        <span class="caption num">{{ value ? shown : 'Do tema' }}</span>
      </template>
    </button>

    <div v-if="open" ref="panel" popover="manual" class="float picker" role="dialog" :aria-label="label">
      <div
        ref="area" class="area" tabindex="0" role="slider" aria-label="Saturação e brilho" :aria-valuenow="Math.round(hsv.s * 100)"
        :aria-valuetext="`Saturação ${Math.round(hsv.s * 100)}%, brilho ${Math.round(hsv.v * 100)}%`"
        :style="{ '--hue': `hsl(${hsv.h} 100% 50%)` }" @pointerdown="track" @keydown="areaKey"
      >
        <span class="dot" :style="{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: shown }" />
      </div>
      <input
        class="hue" type="range" min="0" max="359" step="1" aria-label="Matiz" :value="Math.round(hsv.h)"
        @input="set({ h: Number(($event.target as HTMLInputElement).value) })"
      />
      <div class="row">
        <input class="input num" :value="text" aria-label="Código da cor" maxlength="7" spellcheck="false" @change="typeHex" @keydown.enter="typeHex" />
        <button v-if="Dropper" v-tip="'Pegar da tela'" type="button" class="btn icon ghost" @click="dropper"><Pipette /></button>
        <button v-if="fallback !== undefined" v-tip="'Usar a do tema'" type="button" class="btn icon ghost" :disabled="!value" @click="value = ''"><RotateCcw /></button>
      </div>
      <div class="presets">
        <button
          v-for="color in PALETTES[0]!.colors.concat(PALETTES[5]!.colors)" :key="color" type="button" class="preset" :style="{ background: color }"
          :aria-label="color" :aria-pressed="color === shown" @click="value = color"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.trigger {
  display: flex; align-items: center; gap: 10px; width: 100%; min-height: var(--control); padding: 0 10px; border-radius: var(--r-md); text-align: left;
  transition: background-color var(--fast);
}
.swatch { flex: none; width: 26px; height: 26px; border: var(--stroke) solid var(--line); border-radius: var(--r-sm); }
.compact .trigger { width: var(--control); padding: 0; justify-content: center; }
@media (hover: hover) { .trigger:hover { background: var(--surface-muted); } }
.trigger[aria-expanded='true'] { background: var(--surface-press); }
.picker { position: fixed; width: 264px; padding: var(--s3); display: grid; gap: var(--s3); }
.area {
  position: relative; height: 140px; border-radius: var(--r-sm); touch-action: none; cursor: crosshair;
  background: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), var(--hue);
}
.dot { position: absolute; width: 20px; height: 20px; margin: -10px; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1.5px #252d28; pointer-events: none; }
.hue { width: 100%; height: 24px; margin: 0; appearance: none; background: none; }
.hue::-webkit-slider-runnable-track { height: 12px; border-radius: 99px; background: linear-gradient(to right in hsl longer hue, #f00, #f00); }
.hue::-moz-range-track { height: 12px; border-radius: 99px; background: linear-gradient(to right in hsl longer hue, #f00, #f00); }
.hue::-webkit-slider-thumb { appearance: none; width: 20px; height: 20px; margin-top: -4px; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1.5px #252d28; background: transparent; }
.hue::-moz-range-thumb { box-sizing: border-box; width: 20px; height: 20px; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1.5px #252d28; background: transparent; }
.presets { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.preset { aspect-ratio: 1; border-radius: var(--r-sm); box-shadow: inset 0 0 0 1px var(--shade); }
.preset[aria-pressed='true'] { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--line); }
@media (pointer: coarse) { .picker { width: min(336px, calc(100vw - 16px)); } .hue { height: 44px; } }
</style>
