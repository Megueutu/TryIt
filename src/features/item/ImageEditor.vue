<script setup lang="ts">
import { ArrowLeft, ArrowRight, ImagePlus, Link, Maximize, Minimize, Trash2 } from '@lucide/vue'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { commit, list, theme } from '@/app/store'
import TSegmented from '@/design/components/TSegmented.vue'
import TSlider from '@/design/components/TSlider.vue'
import { vTip } from '@/design/tip'
import { isImageFile, pickFiles } from '@/data/files'
import { assets } from '@/data/images'
import { createImage } from '@/domain/defaults'
import { arrange, cardSize, labelPlacement, labelStrip, MAX_ON_CARD, placeImage } from '@/domain/geometry'
import type { CardArrange, Item, ItemImage } from '@/domain/model'
import { cardStyleOf, setItemStyle } from '@/domain/operations'
import { addImagesTo, assetFromUrl } from './importing'

const props = defineProps<{ item: Item }>()
const active = ref(0)
const url = ref<string | null>(null)
const image = computed(() => props.item.images[active.value])
const asset = computed(() => image.value && assets.get(image.value.asset))
const style = computed(() => cardStyleOf(list.value, props.item))
watch(() => props.item.images.length, (count, before) => { active.value = Math.max(0, count > before ? count - 1 : Math.min(active.value, count - 1)) })

/** A moldura tem a proporção do pedaço que esta imagem ocupa no cartão. */
const ratio = computed(() => {
  const size = cardSize(style.value.shape, theme.value.cardSize)
  const line = style.value.frame ? theme.value.lineWidth * 2 : 0
  const strip = labelPlacement(style.value, props.item.name, true) === 'overlay' ? labelStrip(props.item.name, size.w - line - 8, size.h).height : 0
  const [w, h] = [size.w - line, size.h - line - strip]
  const slot = arrange(style.value.arrange, props.item.images.length, style.value.shape)[active.value]
  return slot ? (slot.w * w) / (slot.h * h) : w / h
})

function edit(label: string, change: (images: ItemImage[], at: number) => void, key?: string) {
  commit(label, (draft) => change(draft.items[props.item.id]!.images, active.value), key && `${key}:${props.item.id}:${active.value}`)
}
const zoom = computed({
  get: () => image.value?.zoom ?? 1,
  set: (value) => edit('dar zoom', (images, at) => { images[at]!.zoom = value }, 'zoom'),
})
const arrangement = computed({
  get: () => style.value.arrange,
  set: (value: CardArrange) => commit('mudar arranjo', (draft) => setItemStyle(draft, draft.items[props.item.id]!, 'arrange', value)),
})

const frame = useTemplateRef('frame')
const shown = computed(() => (image.value ? {
  objectFit: image.value.fit, objectPosition: `${image.value.x * 100}% ${image.value.y * 100}%`,
  transformOrigin: `${image.value.x * 100}% ${image.value.y * 100}%`, transform: `scale(${image.value.zoom})`,
} : {}))

function shift(dx: number, dy: number, from: { x: number; y: number }) {
  if (!image.value || !asset.value || !frame.value) return
  const box = { w: frame.value.clientWidth, h: frame.value.clientHeight }
  const placed = placeImage(asset.value, box, image.value.fit, from, image.value.zoom)
  // Quanto a imagem sobra (ou falta) em cada eixo: é o curso do foco.
  const move = (start: number, delta: number, room: number) => (Math.abs(room) < 1 ? start : Math.min(1, Math.max(0, start + delta / room)))
  const [x, y] = [move(from.x, dx, box.w - placed.w), move(from.y, dy, box.h - placed.h)]
  edit('enquadrar imagem', (images, at) => Object.assign(images[at]!, { x, y }), 'focus')
}
function grab(event: PointerEvent) {
  if (!image.value || !frame.value) return
  const from = { x: image.value.x, y: image.value.y }
  frame.value.setPointerCapture(event.pointerId)
  frame.value.onpointermove = (next) => shift(next.clientX - event.clientX, next.clientY - event.clientY, from)
  frame.value.onpointerup = frame.value.onpointercancel = () => { frame.value!.onpointermove = null }
}
function nudge(event: KeyboardEvent) {
  const moves: Record<string, [number, number]> = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }
  const move = moves[event.key]
  if (!move || !image.value) return
  event.preventDefault()
  shift(...move, image.value)
}
function wheel(event: WheelEvent) { zoom.value = Math.min(5, Math.max(1, zoom.value * (event.deltaY < 0 ? 1.08 : 1 / 1.08))) }

function reorder(step: number) {
  const to = active.value + step
  edit('reordenar imagens', (images, at) => { images.splice(to, 0, ...images.splice(at, 1)) })
  active.value = to
}
const remove = () => edit('tirar imagem', (images, at) => { images.splice(at, 1) })
async function pick() { await addImagesTo(props.item.id, (await pickFiles('image/*', true)).filter(isImageFile)) }
async function addUrl() {
  const address = url.value?.trim()
  if (!address) { url.value = null; return }
  const name = await assetFromUrl(address)
  if (!name) return
  url.value = null
  commit('adicionar imagem', (draft) => draft.items[props.item.id]!.images.push(createImage(name)))
}
</script>

<template>
  <section class="images" aria-label="Imagens">
    <div class="strip">
      <button
        v-for="(entry, index) in item.images" :key="`${entry.asset}-${index}`" type="button" class="thumb" :class="{ extra: index >= MAX_ON_CARD || (style.arrange === 'cover' && index > 0) }"
        :aria-pressed="index === active" :aria-label="`Imagem ${index + 1} de ${item.images.length}`" @click="active = index"
      ><img :src="assets.get(entry.asset)?.url" alt="" /></button>
      <button type="button" class="thumb new" :class="{ wide: !item.images.length }" @click="pick"><ImagePlus :size="20" aria-hidden="true" /><span :class="{ 'sr-only': item.images.length }">Adicionar imagem</span></button>
      <button v-tip="'Usar endereço de imagem'" type="button" class="thumb new" :aria-expanded="url !== null" @click="url = url === null ? '' : null"><Link :size="18" /></button>
    </div>
    <form v-if="url !== null" class="row" @submit.prevent="addUrl">
      <input v-model="url" type="url" class="input" placeholder="https://site.com/imagem.png" aria-label="Endereço da imagem" autofocus />
      <button type="submit" class="btn">Usar</button>
    </form>

    <template v-if="image && asset">
      <TSegmented
        v-if="item.images.length > 1" v-model="arrangement" label="Arranjo no cartão"
        :options="[{ value: 'auto', label: 'Auto' }, { value: 'cover', label: 'Só a 1ª' }, { value: 'columns', label: 'Colunas' }, { value: 'grid', label: 'Mosaico' }, { value: 'diagonal', label: 'Corte' }]" hide-label
      />
      <div class="stage">
        <div
          ref="frame" class="crop" tabindex="0" role="application" aria-label="Enquadrar: arraste a imagem ou use as setas" :style="{ aspectRatio: ratio, width: `min(100%, ${Math.round(176 * ratio)}px)` }"
          @pointerdown="grab" @keydown="nudge" @wheel.prevent="wheel"
        ><img :src="asset.url" alt="" draggable="false" :style="shown" /></div>
      </div>
      <TSlider v-model="zoom" label="Zoom" :min="1" :max="5" :step="0.05" unit="×" />
      <div class="row tools">
        <button type="button" class="btn ghost" @click="edit('mudar encaixe', (images, at) => { images[at]!.fit = image!.fit === 'cover' ? 'contain' : 'cover' })">
          <component :is="image.fit === 'cover' ? Minimize : Maximize" />{{ image.fit === 'cover' ? 'Mostrar inteira' : 'Preencher' }}
        </button>
        <span class="grow" />
        <template v-if="item.images.length > 1">
          <button v-tip="'Mover para antes'" type="button" class="btn icon ghost" :disabled="active === 0" @click="reorder(-1)"><ArrowLeft /></button>
          <button v-tip="'Mover para depois'" type="button" class="btn icon ghost" :disabled="active === item.images.length - 1" @click="reorder(1)"><ArrowRight /></button>
        </template>
        <button v-tip="'Tirar imagem'" type="button" class="btn icon ghost danger" @click="remove"><Trash2 /></button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.images { display: grid; gap: var(--s3); min-width: 0; }
.strip { display: flex; flex-wrap: wrap; gap: var(--s2); }
.thumb { width: 52px; height: 52px; overflow: hidden; border-radius: var(--r-md); background: var(--surface-muted); }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.thumb.extra img { opacity: .45; }
.thumb[aria-pressed='true'] { outline: 3px solid var(--focus); outline-offset: 1px; }
.new { display: flex; align-items: center; justify-content: center; gap: var(--s2); border: 2px dashed var(--line); background: none; color: var(--text-2); font-size: 14px; font-weight: 600; }
.new.wide { flex: 1; }
@media (hover: hover) { .new:hover { background: var(--surface-muted); color: var(--text); } }
.stage { display: grid; place-items: center; padding: var(--s3); border-radius: var(--r-md); background: var(--surface-muted); }
.crop { position: relative; overflow: hidden; border-radius: var(--r-sm); background: var(--surface); touch-action: none; cursor: var(--cursor-grab, grab); box-shadow: 0 0 0 2px var(--line); }
.crop:active { cursor: var(--cursor-grabbing, grabbing); }
.crop img { width: 100%; height: 100%; pointer-events: none; }
.tools { margin-top: -4px; gap: 0; }
.tools .btn:first-child { padding-inline: 8px; }
</style>
