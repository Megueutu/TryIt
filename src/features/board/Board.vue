<script setup lang="ts">
import { Plus } from '@lucide/vue'
import { computed, useTemplateRef } from 'vue'
import { insertTier } from '@/app/actions'
import { clearSelection, commit, list, theme, ui } from '@/app/store'
import { mix } from '@/domain/color'
import { tiersShown } from './drag'
import { watchBoardWidth } from './scale'
import TierRow from './TierRow.vue'

defineProps<{ matches: Set<string> | null }>()

const inner = useTemplateRef('inner')
watchBoardWidth(inner)

const tiers = computed(tiersShown)
const pattern = computed(() => {
  const ink = mix(theme.value.background, theme.value.line, 0.24)
  const soft = mix(theme.value.background, theme.value.line, 0.13)
  switch (theme.value.pattern) {
    case 'dots': return { backgroundImage: `radial-gradient(circle at 8px 8px, ${ink} 1px, transparent 1.4px)`, backgroundSize: '16px 16px' }
    case 'grid': return { backgroundImage: `linear-gradient(${soft} 1px, transparent 1px), linear-gradient(90deg, ${soft} 1px, transparent 1px)`, backgroundSize: '24px 24px' }
    case 'lines': return { backgroundImage: `linear-gradient(transparent 23px, ${soft} 23px)`, backgroundSize: '24px 24px' }
    default: return {}
  }
})

function rename(event: Event) {
  const title = (event.target as HTMLTextAreaElement).value.replace(/\n/g, ' ')
  commit('renomear lista', (draft) => { draft.title = title }, 'title')
}
</script>

<template>
  <div class="scroll" data-scroll data-board :style="{ backgroundColor: theme.background, ...pattern }" @pointerdown.self="clearSelection">
    <div ref="inner" class="inner" @pointerdown.self="clearSelection">
      <header class="title" :style="{ color: theme.text, fontFamily: theme.family }">
        <h1 class="sr-only">{{ list.title || 'Tier list sem nome' }}</h1>
        <textarea
          id="list-title" class="name" rows="1" :value="list.title" placeholder="Dê um nome à lista" aria-label="Nome da lista" spellcheck="false"
          @input="rename" @keydown.enter.prevent="($event.target as HTMLElement).blur()"
        />
        <p v-if="list.description" class="description">{{ list.description }}</p>
      </header>
      <TransitionGroup tag="div" name="tiers" @leave="(_, done) => done()" class="tiers" :style="{ gap: `${theme.rowGap}px` }" @pointerdown.self="clearSelection">
        <TierRow v-for="tier in tiers" :key="tier.id" :tier="tier" :matches="matches" />
      </TransitionGroup>
      <button type="button" class="add" :style="{ color: theme.text, borderColor: theme.line, borderRadius: `${theme.radius}px`, marginTop: `${Math.max(8, theme.rowGap)}px` }" @click="insertTier(list.tiers.length)">
        <Plus :size="18" aria-hidden="true" /> Adicionar tier
      </button>
      <p v-if="matches && !matches.size" class="none" :style="{ color: theme.text }">Nenhum item com “{{ ui.search }}”.</p>
    </div>
  </div>
</template>

<style scoped>
.scroll { flex: 1; min-width: 0; min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-gutter: stable; background-attachment: local; }
.inner { max-width: 1240px; margin-inline: auto; padding: var(--s5) var(--s6) var(--s10); }
.title { margin-bottom: var(--s3); }
.name {
  display: block; width: calc(100% + 16px); margin: 0 -8px; padding: 2px 8px; border: 0; border-radius: var(--r-md); background: none; resize: none; field-sizing: content; color: inherit; font-family: inherit;
  font-size: 30px; line-height: 38px; font-weight: 800; letter-spacing: -.04em; min-height: 42px;
}
.name::placeholder { color: inherit; opacity: .5; }
.name:focus { outline: 2px dashed currentColor; outline-offset: -2px; }
@media (hover: hover) { .name:hover:not(:focus) { background: color-mix(in srgb, currentColor 7%, transparent); } }
.description { max-width: 68ch; opacity: .8; text-wrap: pretty; white-space: pre-line; }
.tiers { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }
.add {
  display: flex; align-items: center; justify-content: center; gap: var(--s2); width: 100%; min-height: 48px; border: 2px dashed; opacity: .86;
  font-size: 14px; font-weight: 600; transition: opacity var(--fast), background-color var(--fast);
}
.add:hover, .add:focus-visible { opacity: 1; background: color-mix(in srgb, currentColor 6%, transparent); }
.none { margin-top: var(--s4); text-align: center; font-weight: 500; }
.tiers-move { transition: transform var(--base) var(--ease); }
.tiers-leave-active { display: none; }
.tiers-enter-active { transition: opacity var(--base), transform var(--base) var(--ease); }
.tiers-enter-from { opacity: 0; transform: translateY(-8px); }

@media (max-width: 899px) {
  .scroll { scrollbar-gutter: auto; }
  .inner { padding: var(--s3) var(--s3) var(--s6); }
  .name { font-size: 24px; line-height: 32px; min-height: 44px; padding-block: 6px; }
}
</style>
