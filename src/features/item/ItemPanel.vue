<script setup lang="ts">
import { ArrowDown, ArrowUp, ChevronRight, Copy, Ellipsis, ListPlus, RotateCcw, Trash2, X } from '@lucide/vue'
import { computed, nextTick, onMounted, ref, useTemplateRef } from 'vue'
import { duplicate, placeChips, removeWithUndo } from '@/app/actions'
import { openMenu } from '@/app/menu'
import { isNarrow } from '@/app/settings'
import { commit, customize, list, showItem, theme, ui } from '@/app/store'
import { vTip } from '@/design/tip'
import { readableOn } from '@/domain/color'
import type { CardStyle, FieldValue, Item } from '@/domain/model'
import { cardStyleOf, readingOrder, setItemStyle } from '@/domain/operations'
import ItemFace from '@/features/board/ItemFace.vue'
import FieldInput from './FieldInput.vue'
import ImageEditor from './ImageEditor.vue'
import StyleControls from './StyleControls.vue'

const props = defineProps<{ item: Item }>()

const style = computed(() => cardStyleOf(list.value, props.item))
const custom = computed(() => Object.keys(props.item.style).length > 0)
const chips = computed(() => placeChips([props.item.id]))
const order = computed(() => readingOrder(list.value))
const at = computed(() => order.value.indexOf(props.item.id))
const styleOpen = ref(custom.value)

type TextKey = 'name' | 'subtitle' | 'notes' | 'emoji'
const LABELS: Record<TextKey, string> = { name: 'nome', subtitle: 'subtítulo', notes: 'anotações', emoji: 'emoji' }
function text(key: TextKey, event: Event) {
  const { value } = event.target as HTMLInputElement
  commit(`editar ${LABELS[key]}`, (draft) => { draft.items[props.item.id]![key] = value }, `${key}:${props.item.id}`)
}
function setValue(field: string, name: string, value: FieldValue) {
  commit(`editar ${name}`, (draft) => { draft.items[props.item.id]!.values[field] = value }, `value:${field}:${props.item.id}`)
}
function setStyle(key: keyof CardStyle, value: CardStyle[keyof CardStyle]) {
  commit('mudar estilo do item', (draft) => setItemStyle(draft, draft.items[props.item.id]!, key, value as never), `style:${key}:${props.item.id}`)
}
/** Sugestões de etiqueta: as da lista mais as que outros itens já usam. */
function tagsFor(fieldId: string, options: string[]): string[] {
  const used = Object.values(list.value.items).flatMap((item) => { const value = item.values[fieldId]; return Array.isArray(value) ? value : [] })
  return [...new Set([...options, ...used])].slice(0, 12)
}

function more(event: Event) {
  openMenu([
    { label: 'Duplicar', icon: Copy, run: () => duplicate([props.item.id]) },
    { label: 'Voltar ao estilo da lista', icon: RotateCcw, disabled: !custom.value, run: () => commit('voltar ao estilo da lista', (draft) => { draft.items[props.item.id]!.style = {} }) },
    { kind: 'separator' },
    { label: 'Apagar', icon: Trash2, danger: true, run: () => removeWithUndo([props.item.id]) },
  ], event.currentTarget as HTMLElement, { title: props.item.name || 'Item sem nome', align: 'end' })
}

const nameInput = useTemplateRef('nameInput')
onMounted(async () => {
  // Item novo e sem nome: já começa digitando. No celular o teclado cobriria a folha.
  if (!props.item.name && !isNarrow.value) nameInput.value?.focus()
  await nextTick()
  document.querySelector(`[data-item="${CSS.escape(props.item.id)}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
})
</script>

<template>
  <header class="head">
    <button v-tip="'Item anterior'" type="button" class="btn icon ghost" :disabled="at <= 0" @click="showItem(order[at - 1]!)"><ArrowUp /></button>
    <button v-tip="'Próximo item'" type="button" class="btn icon ghost" :disabled="at >= order.length - 1" @click="showItem(order[at + 1]!)"><ArrowDown /></button>
    <span class="caption num grow">{{ at + 1 }} de {{ order.length }}</span>
    <button type="button" class="btn icon ghost" aria-label="Opções do item" aria-haspopup="menu" @click="more"><Ellipsis /></button>
    <button v-tip="{ text: 'Fechar', shortcut: 'Esc' }" type="button" class="btn icon ghost" @click="ui.panel = null"><X /></button>
  </header>
  <div class="body">
    <div class="preview" :style="{ background: theme.background, borderColor: theme.line }"><ItemFace :item="item" :height="isNarrow ? 104 : 132" /></div>

    <div class="chips" role="group" aria-label="Mover para">
      <button
        v-for="(chip, index) in chips" :key="index" type="button" class="chip" :aria-pressed="!!chip.active" :aria-label="`Mover para ${chip.label}`"
        :style="chip.color ? { background: chip.color, color: readableOn(chip.color) } : undefined" @click="chip.run()"
      ><span class="truncate">{{ chip.label }}</span></button>
    </div>

    <div class="stack">
      <div class="row">
        <input ref="nameInput" class="input name" :value="item.name" placeholder="Nome" aria-label="Nome" @input="text('name', $event)" />
        <input v-if="!item.images.length" class="input emoji" :value="item.emoji" placeholder="🙂" aria-label="Emoji" maxlength="8" @input="text('emoji', $event)" />
      </div>
      <input class="input" :value="item.subtitle" placeholder="Subtítulo" aria-label="Subtítulo" @input="text('subtitle', $event)" />
    </div>

    <ImageEditor :item="item" />

    <section v-if="list.fields.length" class="group" aria-label="Campos">
      <FieldInput
        v-for="field in list.fields" :key="field.id" :field="field" :suggestions="field.type === 'tags' ? tagsFor(field.id, field.options) : undefined"
        :model-value="item.values[field.id] ?? null" @update:model-value="setValue(field.id, field.name, $event)"
      />
    </section>
    <button type="button" class="btn ghost link" @click="customize('fields')"><ListPlus /> {{ list.fields.length ? 'Editar campos da lista' : 'Criar campos para os itens' }}</button>

    <label class="stack">
      <span class="label">Anotações</span>
      <textarea class="input" :value="item.notes" rows="3" placeholder="Por que ele está nessa posição?" @input="text('notes', $event)" />
    </label>

    <section class="group">
      <button type="button" class="disclosure" :aria-expanded="styleOpen" @click="styleOpen = !styleOpen">
        <ChevronRight :size="18" aria-hidden="true" /><span class="label grow">Estilo deste item</span>
        <span class="caption">{{ custom ? 'Próprio' : 'Igual ao da lista' }}</span>
      </button>
      <template v-if="styleOpen">
        <StyleControls :value="style" @change="setStyle" />
        <button v-if="custom" type="button" class="btn wide" @click="commit('voltar ao estilo da lista', (draft) => { draft.items[item.id]!.style = {} })"><RotateCcw /> Voltar ao estilo da lista</button>
      </template>
    </section>
  </div>
</template>

<style scoped>
.head { display: flex; align-items: center; flex: none; padding: var(--s2) var(--s2) var(--s1); }
.head .caption { padding-left: var(--s2); }
.body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; grid-auto-rows: max-content; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--s5); padding: var(--s1) var(--s4) var(--s8); }
.preview { display: grid; place-items: center; min-height: 184px; padding: var(--s4); border-radius: var(--r-lg); box-shadow: inset 0 0 0 1px var(--line-soft); }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: -4px; }
.chip { flex: 1 1 0; min-width: min-content; max-width: 100%; min-height: 36px; padding: 0 10px; border: var(--stroke) solid var(--line); border-radius: 8px; background: var(--surface); font-size: 14px; line-height: 20px; font-weight: 700; text-align: center; transition: transform var(--fast); }
.chip span { display: block; }
.chip[aria-pressed='true'] { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--focus); }
.chip:active { transform: translateY(1px); }
.name { font-weight: 700; font-size: 17px; }
.emoji { flex: none; width: 56px; padding: 0; text-align: center; font-size: 20px; }
.group { display: grid; gap: var(--s4); min-width: 0; }
.link { justify-self: start; margin: -8px 0 -4px -10px; padding-inline: 10px; color: var(--text-2); }
.disclosure { display: flex; align-items: center; gap: var(--s2); width: 100%; min-height: var(--control); border-top: 1px solid var(--line-soft); padding-top: var(--s2); }
.disclosure svg { transition: rotate var(--base) var(--ease); }
.disclosure[aria-expanded='true'] svg { rotate: 90deg; }
@media (pointer: coarse) { .chip { min-height: 48px; padding-inline: 8px; } }
@media (max-width: 899px) { .head { padding-top: 0; } .preview { min-height: 136px; padding: var(--s3); } }
</style>
