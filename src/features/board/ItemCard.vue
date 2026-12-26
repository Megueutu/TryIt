<script setup lang="ts">
import { computed } from 'vue'
import { isImageFile } from '@/data/files'
import { showItem, select, selection, ui } from '@/app/store'
import { openMenu } from '@/app/menu'
import type { Item } from '@/domain/model'
import { formatValue } from '@/domain/operations'
import { list } from '@/app/store'
import { addImagesTo } from '@/features/item/importing'
import { itemMenu } from '@/features/menu/menus'
import { drag, pressItem } from './drag'
import ItemFace from './ItemFace.vue'

const props = defineProps<{ item: Item; height: number; dim?: boolean }>()

const selected = computed(() => selection.has(props.item.id))
const lifted = computed(() => drag.kind === 'items' && drag.ids.includes(props.item.id))
const editing = computed(() => ui.panel === 'item' && ui.itemId === props.item.id)
const description = computed(() => [
  props.item.name || 'Item sem nome', props.item.subtitle,
  ...list.value.fields.map((field) => {
    const value = formatValue(field, props.item.values[field.id])
    return value && `${field.name}: ${value}`
  }),
].filter(Boolean).join(', '))

function down(event: PointerEvent) {
  const element = event.currentTarget as HTMLElement
  pressItem(event, props.item.id, {
    // Com algo já selecionado, tocar soma ou tira. Sem seleção, tocar abre.
    onTap: () => (selection.size ? select(props.item.id, 'toggle') : showItem(props.item.id)),
    onHold: () => openMenu(itemMenu(props.item.id), element, { title: props.item.name || 'Item sem nome' }),
  })
}

function click(event: MouseEvent) {
  if (event.ctrlKey || event.metaKey) select(props.item.id, 'toggle')
  else if (event.shiftKey) select(props.item.id, 'range')
  else if (event.detail === 0 || event.detail === 1) {
    // Com a ficha aberta, um clique já troca de item.
    if (ui.panel === 'item') showItem(props.item.id)
    select(props.item.id)
  }
}

function drop(event: DragEvent) {
  const files = [...(event.dataTransfer?.files ?? [])].filter(isImageFile)
  if (!files.length) return
  event.preventDefault()
  event.stopPropagation()
  void addImagesTo(props.item.id, files)
}
</script>

<template>
  <div
    class="card" role="button" tabindex="0" :data-item="item.id" :aria-label="description" :aria-pressed="selected"
    :class="{ selected, lifted, editing, dim }" @pointerdown="down" @click="click" @dblclick="showItem(item.id)" @dragstart.prevent
    @drop="drop" @dragover.prevent
  >
    <ItemFace :item="item" :height="height" />
  </div>
</template>

<style scoped>
.card {
  position: relative; flex: none; border-radius: 10px; touch-action: manipulation; cursor: var(--cursor-grab, grab); outline-offset: 3px;
  transition: transform var(--fast) ease-out, opacity var(--base);
}
.card.selected, .card.editing { outline: 3px solid var(--focus); }
.card.editing { outline-style: dashed; }
.card.dim { opacity: .22; }
.card.lifted { opacity: .3; outline: 2px dashed var(--line); }
@media (hover: hover) { .card:hover:not(.lifted) { transform: translateY(-2px); } }
</style>
