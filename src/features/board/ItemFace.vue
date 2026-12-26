<script setup lang="ts">
/** Só o desenho do cartão. O gêmeo dele no canvas é `drawCard`, em `features/export/renderer.ts`. */
import { computed } from 'vue'
import { list, theme } from '@/app/store'
import { assets } from '@/data/images'
import { mix, readableOn } from '@/domain/color'
import { arrange, BELOW_BLEED, BELOW_HEIGHT, cardRadius, cardSize, fitText, labelBelow, labelPlacement, labelStrip } from '@/domain/geometry'
import type { Item } from '@/domain/model'
import { cardStyleOf, formatValue } from '@/domain/operations'

const props = defineProps<{ item: Item; height: number }>()

const style = computed(() => cardStyleOf(list.value, props.item))
const images = computed(() => props.item.images.filter((image) => assets.has(image.asset)))
const hasFace = computed(() => images.value.length > 0 || !!props.item.emoji)
const label = computed(() => labelPlacement(style.value, props.item.name, hasFace.value))
const size = computed(() => cardSize(style.value.shape, props.height))
const fill = computed(() => style.value.fill || mix(theme.value.surface, theme.value.text, 0.07))
const stroke = computed(() => (style.value.frame ? theme.value.lineWidth : 0))

const slots = computed(() => arrange(style.value.arrange, images.value.length, style.value.shape).map((slot, index) => {
  const image = images.value[index]!
  const pct = (n: number) => `${n * 100}%`
  const gap = stroke.value / 2
  // Metade da linha para cada lado de um encontro entre imagens.
  const inset = [slot.y > 0, slot.x + slot.w < 0.999, slot.y + slot.h < 0.999, slot.x > 0].map((inner) => (inner && !slot.clip ? `${gap}px` : '0px')).join(' ')
  const clip = slot.clip?.map(([x, y], corner) => {
    const edge = corner === 0 || corner === 3 ? (slot.x > 0 ? gap : 0) : slot.x + slot.w < 0.999 ? -gap : 0
    return `calc(${pct((x - slot.x) / slot.w)} + ${edge}px) ${pct(y)}`
  })
  return {
    key: `${image.asset}-${index}`,
    url: assets.get(image.asset)!.url,
    box: { left: pct(slot.x), top: pct(slot.y), width: pct(slot.w), height: pct(slot.h), clipPath: clip ? `polygon(${clip.join(',')})` : `inset(${inset})` },
    image: {
      objectFit: image.fit, objectPosition: `${pct(image.x)} ${pct(image.y)}`,
      transformOrigin: `${pct(image.x)} ${pct(image.y)}`, transform: image.zoom === 1 ? undefined : `scale(${image.zoom})`,
    },
  }
}))

const badge = computed(() => {
  const field = list.value.fields.find((entry) => entry.id === style.value.badge)
  const value = field && props.item.values[field.id]
  if (!field || !value) return ''
  if (field.type === 'rating') return `★ ${value}`
  if (field.type === 'boolean') return field.name
  if (field.type === 'link') return ''
  return Array.isArray(value) ? (value[0] ?? '') : formatValue(field, value)
})
const inner = computed(() => ({ w: size.value.w - stroke.value * 2, h: size.value.h - stroke.value * 2 }))
const strip = computed(() => (label.value === 'overlay' ? labelStrip(props.item.name, inner.value.w - 8, size.value.h) : undefined))
const below = computed(() => (label.value === 'below' ? labelBelow(props.item.name, size.value.w) : undefined))
const title = computed(() => fitText(props.item.name || 'Sem nome', inner.value.w - 10, inner.value.h - 8, 12, 22))
</script>

<template>
  <div class="face" :style="{ width: `${size.w}px`, fontFamily: theme.family }">
    <div
      class="frame" :class="style.shape"
      :style="{
        height: `${size.h}px`, borderWidth: `${stroke}px`, borderColor: theme.line, background: slots.length > 1 && stroke ? theme.line : fill,
        borderRadius: style.shape === 'circle' ? '50%' : `${cardRadius(theme)}px`,
      }"
    >
      <!-- A imagem ocupa o que sobra acima da faixa: o nome nunca cobre o pé dela. -->
      <div class="picture" :style="{ bottom: `${strip?.height ?? 0}px` }">
        <div v-for="slot in slots" :key="slot.key" class="slot" :style="{ ...slot.box, background: fill }">
          <img :src="slot.url" alt="" draggable="false" decoding="async" :style="slot.image" />
        </div>
        <span v-if="!slots.length && item.emoji" class="emoji" :style="{ fontSize: `${(inner.h - (strip?.height ?? 0)) * 0.62}px` }">{{ item.emoji }}</span>
        <span v-else-if="!slots.length" class="name" :style="{ fontSize: `${title.size}px`, color: readableOn(fill) }"><span v-for="(line, index) in title.lines" :key="index">{{ line }}</span></span>
      </div>
      <span
        v-if="strip" class="overlay"
        :style="{ height: `${strip.height}px`, fontSize: `${strip.size}px`, background: theme.surface, color: theme.text, borderTop: `${stroke}px solid ${theme.line}` }"
      ><span v-for="(line, index) in strip.lines" :key="index">{{ line }}</span></span>
    </div>
    <span v-if="badge" class="badge num" :class="{ round: style.shape === 'circle' }" :style="{ background: theme.text, color: theme.surface }">{{ badge }}</span>
    <!-- Fora do quadro (no banco) o fundo é o do app: quem está em volta diz a cor em `--card-ink`. -->
    <span
      v-if="below" class="below" :style="{ height: `${BELOW_HEIGHT}px`, marginInline: `-${BELOW_BLEED}px`, fontSize: `${below.size}px`, color: `var(--card-ink, ${theme.text})` }"
    ><span v-for="(line, index) in below.lines" :key="index">{{ line }}</span></span>
  </div>
</template>

<style scoped>
.face { position: relative; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.frame { position: relative; overflow: hidden; border-style: solid; }
.picture { position: absolute; inset: 0; display: grid; place-items: center; overflow: hidden; }
.slot { position: absolute; overflow: hidden; }
.slot img { width: 100%; height: 100%; pointer-events: none; }
.emoji { line-height: 1; }
.name { max-width: 100%; max-height: 100%; text-align: center; font-weight: 700; line-height: 1.12; letter-spacing: -.02em; white-space: nowrap; }
.name span { display: block; }
.overlay {
  position: absolute; inset: auto 0 0; padding: 0 4px; display: grid; align-content: center; text-align: center; line-height: 15px; font-weight: 600; letter-spacing: -.02em;
}
.overlay span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.below { display: block; padding-top: 4px; text-align: center; line-height: 16px; font-weight: 600; letter-spacing: -.015em; }
.below span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.badge {
  position: absolute; top: -5px; right: -5px; max-width: calc(100% + 4px); height: 20px; padding: 0 6px; border-radius: 6px; overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; font-size: 12px; line-height: 20px; font-weight: 700; letter-spacing: -.01em;
}
.badge.round { top: 0; right: 0; }
</style>
