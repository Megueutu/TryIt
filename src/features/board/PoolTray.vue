<script setup lang="ts">
import { ChevronDown, Ellipsis, ImagePlus, ListOrdered, Plus, Search, X } from '@lucide/vue'
import { computed, useTemplateRef } from 'vue'
import { openAdd } from '@/app/actions'
import { openMenu } from '@/app/menu'
import { isNarrow, settings } from '@/app/settings'
import { clearSelection, list, theme, ui } from '@/app/store'
import { vTip } from '@/design/tip'
import { POOL } from '@/domain/model'
import { poolMenu } from '@/features/menu/menus'
import { drag, idsShown } from './drag'
import ItemCard from './ItemCard.vue'
import { metrics } from './scale'

defineProps<{ matches: Set<string> | null }>()

const items = computed(() => idsShown(POOL, list.value.pool).map((id) => list.value.items[id]!).filter(Boolean))
const total = computed(() => Object.keys(list.value.items).length)
const side = computed(() => settings.poolSide === 'side' && !isNarrow.value)
const open = computed(() => settings.poolOpen || side.value)
const over = computed(() => drag.kind === 'items' && drag.place === POOL)
const height = computed(() => Math.min(metrics.value.card, isNarrow.value ? 80 : 96))
const search = useTemplateRef('search')

function clearSearch() {
  ui.search = ''
  search.value?.focus()
}
</script>

<template>
  <section class="pool" :class="{ side, over, open }" data-pool aria-label="Banco de itens">
    <header class="head">
      <button v-if="!side" type="button" class="toggle" :aria-expanded="open" aria-controls="pool-items" @click="settings.poolOpen = !settings.poolOpen">
        <ChevronDown :size="18" class="chevron" aria-hidden="true" />
        <span class="title-m">Banco</span>
        <span class="count num">{{ list.pool.length }}</span>
      </button>
      <h2 v-else class="title-m grow">Banco <span class="count num">{{ list.pool.length }}</span></h2>
      <div v-if="total" class="search">
        <Search :size="16" aria-hidden="true" />
        <input id="pool-search" ref="search" v-model="ui.search" type="search" class="input" placeholder="Buscar" aria-label="Buscar item" @keydown.esc.stop="ui.search = ''; search?.blur()" />
        <button v-if="ui.search" type="button" class="clear" aria-label="Limpar busca" @click="clearSearch"><X :size="16" /></button>
      </div>
      <button v-if="!isNarrow && total && !side" v-tip="{ text: 'Classificar um por um', shortcut: 'C' }" type="button" class="btn icon ghost" :disabled="!list.pool.length" @click="ui.dialog = 'rank'"><ListOrdered /></button>
      <button v-if="!isNarrow" type="button" class="btn" @click="openAdd()"><Plus /> Adicionar</button>
      <button type="button" class="btn icon ghost" aria-label="Opções do banco" aria-haspopup="menu" @click="openMenu(poolMenu(), $event.currentTarget as HTMLElement, { title: 'Banco', align: 'end' })"><Ellipsis /></button>
    </header>
    <div v-show="open" id="pool-items" class="body">
      <TransitionGroup tag="div" name="flip" @leave="(_, done) => done()" class="items" :data-zone="POOL" :style="{ gap: `${Math.max(8, theme.cardGap)}px` }" @pointerdown.self="clearSelection">
        <ItemCard v-for="item in items" :key="item.id" :item="item" :height="height" :dim="!!matches && !matches.has(item.id)" />
      </TransitionGroup>
      <div v-if="!items.length" class="empty">
        <template v-if="total"><p>Tudo classificado. Arraste de volta para cá o que quiser repensar.</p></template>
        <template v-else>
          <p>{{ isNarrow ? 'Nada aqui ainda. Toque em Adicionar para trazer imagens ou nomes.' : 'Solte imagens aqui, cole uma lista de nomes ou comece pelo botão.' }}</p>
          <button v-if="!isNarrow" type="button" class="btn primary" @click="openAdd()"><ImagePlus /> Adicionar itens</button>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pool { flex: none; display: flex; flex-direction: column; min-width: 0; background: var(--surface); border-top: var(--stroke) solid var(--line); transition: background-color var(--fast); }
.pool.over { background: color-mix(in srgb, var(--action) 34%, var(--surface)); }
.pool.side { width: 296px; border-top: 0; border-right: var(--stroke) solid var(--line); order: -1; }
.head { display: flex; align-items: center; gap: var(--s2); padding: var(--s2) var(--s4) var(--s2) var(--s3); min-height: 60px; }
.toggle { display: flex; align-items: center; gap: 6px; min-height: var(--control); padding: 0 10px 0 6px; border-radius: var(--r-md); margin-right: auto; }
@media (hover: hover) { .toggle:hover { background: var(--surface-muted); } }
.chevron { transition: transform var(--base) var(--ease); }
.pool:not(.open) .chevron { transform: rotate(180deg); }
.count { display: inline-block; min-width: 24px; padding: 0 7px; border-radius: var(--r-full); background: var(--surface-muted); font-size: 13px; line-height: 22px; font-weight: 700; letter-spacing: 0; text-align: center; color: var(--text-2); }
.search { position: relative; flex: 0 1 200px; min-width: 0; }
.search > svg { position: absolute; left: 10px; top: 50%; margin-top: -8px; color: var(--text-2); pointer-events: none; }
.search .input { padding-inline: 32px 8px; min-height: var(--control); }
.clear { position: absolute; right: 0; top: 0; bottom: 0; width: 34px; display: grid; place-items: center; color: var(--text-2); }
.body { position: relative; min-height: 0; }
.items { --card-ink: var(--text); position: relative; display: flex; flex-wrap: wrap; align-items: flex-start; align-content: flex-start; min-height: 104px; max-height: min(34dvh, 300px); overflow-y: auto; overscroll-behavior: contain; padding: 8px var(--s4) var(--s4); }
.side .head { flex-wrap: wrap; padding: var(--s3) var(--s3) var(--s2) var(--s4); }
.side .head h2 { order: -2; }
.side .head > .btn.icon { order: -1; }
.side .search { flex: 1 1 100%; }
.side .head > .btn:not(.icon) { flex: 1; }
.side .body { flex: 1; display: flex; }
.side .items { flex: 1; max-height: none; }
.empty {
  position: absolute; inset: 0 var(--s4) var(--s4); display: flex; flex-wrap: wrap; align-items: center; justify-content: center; align-content: center; gap: var(--s2) var(--s4); padding: var(--s2);
  border: 2px dashed var(--line-soft); border-radius: var(--r-md); text-align: center; color: var(--text-2); text-wrap: balance; pointer-events: none;
}
.empty .btn { pointer-events: auto; }
.flip-move { transition: transform var(--base) var(--ease) !important; }
.flip-leave-active { display: none; }
.flip-enter-active { transition: transform var(--base) var(--ease), opacity var(--fast); }
.flip-enter-from { opacity: 0; transform: scale(.9); }

@media (max-width: 899px) {
  .head { padding: 6px var(--s2) 6px 6px; min-height: 0; }
  .search { flex: 1 1 auto; max-width: 260px; }
  .items { flex-wrap: nowrap; min-height: 92px; overflow: auto hidden; padding: 6px var(--s3) var(--s3); scrollbar-width: none; }
  .empty { inset: 0 var(--s3) var(--s3); }
}
</style>
