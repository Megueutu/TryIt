<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import { openMenu } from '@/app/menu'
import { clearSelection, commit, list, theme, ui } from '@/app/store'
import { readableOn } from '@/domain/color'
import { cardRadius, fitText, rowPadding } from '@/domain/geometry'
import type { Tier } from '@/domain/model'
import { tierMenu } from '@/features/menu/menus'
import { drag, idsShown, pressTier } from './drag'
import ItemCard from './ItemCard.vue'
import { metrics } from './scale'

const props = defineProps<{ tier: Tier; matches: Set<string> | null }>()

const items = computed(() => idsShown(props.tier.id, props.tier.items).map((id) => list.value.items[id]!).filter(Boolean))
const pad = computed(() => rowPadding(theme.value))
const height = computed(() => metrics.value.card + pad.value * 2)
const badge = computed(() => theme.value.labelStyle === 'badge')
const plain = computed(() => theme.value.labelStyle === 'plain')
const name = computed(() => fitText(props.tier.label, metrics.value.label - (badge.value ? 28 : 14), height.value - 16, 13, 30))
const over = computed(() => drag.kind === 'items' && drag.place === props.tier.id)
const lifted = computed(() => drag.kind === 'tier' && drag.ids[0] === props.tier.id)

const renaming = computed(() => ui.renamingTier === props.tier.id)
const input = useTemplateRef('input')
watch(renaming, async (on) => {
  if (!on) return
  await nextTick()
  input.value?.scrollIntoView({ block: 'nearest' })
  input.value?.focus()
  input.value?.select()
}, { immediate: true })

function rename(event: Event) {
  const label = (event.target as HTMLTextAreaElement).value.replace(/\s*\n\s*/g, ' ')
  commit('renomear tier', (draft) => { draft.tiers.find((tier) => tier.id === props.tier.id)!.label = label }, `tier-label:${props.tier.id}`)
}
const open = (event: Event) => openMenu(tierMenu(props.tier.id), event.currentTarget as HTMLElement, { title: `Tier ${props.tier.label}` })

function down(event: PointerEvent) {
  if (renaming.value) return
  const element = event.currentTarget as HTMLElement
  const show = () => openMenu(tierMenu(props.tier.id), element, { title: `Tier ${props.tier.label}` })
  pressTier(event, props.tier.id, { onTap: show, onHold: show })
}
</script>

<template>
  <section
    class="tier" :class="{ over, lifted }" :data-tier="tier.id" :aria-label="`Tier ${tier.label}`"
    :style="{
      minHeight: `${height + theme.lineWidth * 2}px`, background: theme.surface, borderColor: theme.line, borderWidth: `${theme.lineWidth}px`, borderRadius: `${theme.radius}px`,
      '--tier': tier.color,
    }"
  >
    <div class="head" :class="{ badge, plain }" :style="{ width: `${metrics.label}px`, borderColor: theme.line, borderRightWidth: badge || plain ? 0 : `${theme.lineWidth}px` }">
      <textarea
        v-if="renaming" ref="input" class="rename" :value="tier.label" rows="1" aria-label="Nome da tier"
        :style="{ color: plain ? theme.text : readableOn(tier.color), fontFamily: theme.family }" @input="rename" @blur="ui.renamingTier = null"
        @keydown.enter.prevent="ui.renamingTier = null" @keydown.esc.stop="ui.renamingTier = null"
      />
      <button
        v-else type="button" class="name" :title="tier.description || undefined" aria-haspopup="menu" :aria-label="`Tier ${tier.label}: opções`"
        :style="{
          color: plain ? theme.text : readableOn(tier.color), fontFamily: theme.family, fontSize: `${name.size}px`,
          borderColor: theme.line, borderWidth: badge ? `${theme.lineWidth}px` : 0, borderRadius: badge ? `${cardRadius(theme)}px` : 0,
        }" @pointerdown="down" @click="open" @dblclick.stop="ui.renamingTier = tier.id"
      ><span v-for="(line, index) in name.lines" :key="index">{{ line }}</span></button>
    </div>
    <TransitionGroup
      tag="div" name="flip" @leave="(_, done) => done()" class="items" :data-zone="tier.id" :style="{ gap: `${theme.cardGap}px`, padding: `${pad}px` }" @pointerdown.self="clearSelection"
    >
      <ItemCard v-for="item in items" :key="item.id" :item="item" :height="metrics.card" :dim="!!matches && !matches.has(item.id)" />
    </TransitionGroup>
  </section>
</template>

<style scoped>
.tier { position: relative; display: flex; border-style: solid; overflow: clip; transition: box-shadow var(--fast); }
.tier.over { box-shadow: 0 0 0 3px var(--tier); }
.tier.lifted { opacity: .45; }
.head { flex: none; display: flex; border: 0 solid; background: var(--tier); }
.head.badge, .head.plain { background: none; }
.head.badge { padding: 7px; }
.name {
  flex: 1; min-width: 0; display: grid; justify-items: center; align-content: center; padding: var(--s1); overflow: hidden; border: 0 solid;
  text-align: center; font-weight: 800; line-height: 1.12; letter-spacing: -.03em; cursor: var(--cursor-grab, grab); touch-action: manipulation; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.badge .name { background: var(--tier); }
.plain .name { box-shadow: inset 6px 0 0 var(--tier); }
.name span { white-space: nowrap; }
.name:focus-visible { outline-offset: -4px; outline-color: currentColor; }
.rename {
  flex: 1; min-width: 0; align-self: center; padding: var(--s1); border: 0; background: none; resize: none; text-align: center; field-sizing: content;
  font-size: 16px; line-height: 20px; font-weight: 800; outline: none; text-decoration: underline dashed 1px; text-underline-offset: 4px;
}
.items { position: relative; flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-content: flex-start; align-items: flex-start; }
.flip-move { transition: transform var(--base) var(--ease) !important; }
.flip-leave-active { display: none; }
.flip-enter-active { transition: transform var(--base) var(--ease), opacity var(--fast); }
.flip-enter-from { opacity: 0; transform: scale(.9); }
</style>
