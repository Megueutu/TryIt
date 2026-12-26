<script setup lang="ts">
import { ArrowDown, ArrowUp, Calendar, ChevronRight, Hash, Link, List, Plus, Star, Tag, ToggleLeft, Trash2, Type } from '@lucide/vue'
import { type Component, nextTick, ref } from 'vue'
import { openMenu } from '@/app/menu'
import { commit, commitWithUndo, list } from '@/app/store'
import TSlider from '@/design/components/TSlider.vue'
import TSwitch from '@/design/components/TSwitch.vue'
import TTags from '@/design/components/TTags.vue'
import { vTip } from '@/design/tip'
import { createField } from '@/domain/defaults'
import type { Field, FieldType } from '@/domain/model'
import { addField, removeField } from '@/domain/operations'
import FieldInput from '@/features/item/FieldInput.vue'

const TYPES: Record<FieldType, { label: string; name: string; icon: Component }> = {
  rating: { label: 'Nota em estrelas', name: 'Nota', icon: Star },
  number: { label: 'Número', name: 'Número', icon: Hash },
  text: { label: 'Texto', name: 'Texto', icon: Type },
  select: { label: 'Escolha', name: 'Categoria', icon: List },
  tags: { label: 'Etiquetas', name: 'Etiquetas', icon: Tag },
  date: { label: 'Data', name: 'Data', icon: Calendar },
  link: { label: 'Link', name: 'Link', icon: Link },
  boolean: { label: 'Sim ou não', name: 'Já provei', icon: ToggleLeft },
}
const open = ref<string | null>(null)

function add(event: Event) {
  openMenu((Object.keys(TYPES) as FieldType[]).map((type) => ({
    label: TYPES[type].label, icon: TYPES[type].icon, run: () => {
      const field = createField(type, TYPES[type].name)
      commit('criar campo', (draft) => addField(draft, field))
      open.value = field.id
      void nextTick(() => document.querySelector<HTMLInputElement>(`#field-${field.id}`)?.select())
    },
  })), event.currentTarget as HTMLElement, { title: 'Tipo do campo' })
}
function edit<K extends keyof Field>(field: Field, key: K, value: Field[K]) {
  commit('editar campo', (draft) => { draft.fields.find((entry) => entry.id === field.id)![key] = value }, `field-${key}:${field.id}`)
}
function move(index: number, step: number) {
  commit('mover campo', (draft) => { draft.fields.splice(index + step, 0, ...draft.fields.splice(index, 1)) })
}
</script>

<template>
  <p class="caption">Todo item da lista ganha estes campos. O valor padrão entra nos itens novos.</p>
  <ul v-if="list.fields.length" class="fields">
    <li v-for="(field, index) in list.fields" :key="field.id" class="field" :class="{ open: open === field.id }">
      <button type="button" class="summary" :aria-expanded="open === field.id" @click="open = open === field.id ? null : field.id">
        <component :is="TYPES[field.type].icon" :size="18" aria-hidden="true" />
        <span class="label grow truncate">{{ field.name || 'Sem nome' }}</span>
        <span class="caption">{{ TYPES[field.type].label }}</span>
        <ChevronRight :size="18" class="chevron" aria-hidden="true" />
      </button>
      <div v-if="open === field.id" class="detail">
        <label class="stack"><span class="label">Nome</span><input :id="`field-${field.id}`" class="input" :value="field.name" @input="edit(field, 'name', ($event.target as HTMLInputElement).value)" /></label>
        <TTags v-if="field.type === 'select' || field.type === 'tags'" label="Opções" :model-value="field.options" @update:model-value="edit(field, 'options', $event)" />
        <TSlider v-if="field.type === 'rating'" label="Estrelas" :min="3" :max="10" :model-value="field.max" @update:model-value="edit(field, 'max', $event)" />
        <label v-if="field.type === 'number'" class="stack"><span class="label">Unidade</span><input class="input" :value="field.unit" placeholder="min, km, reais" @input="edit(field, 'unit', ($event.target as HTMLInputElement).value)" /></label>
        <FieldInput :field="field" label="Valor padrão" :model-value="field.default" @update:model-value="edit(field, 'default', $event)" />
        <TSwitch
          v-if="field.type !== 'link'" label="Mostrar como selo no cartão" :model-value="list.card.badge === field.id"
          @update:model-value="commit('mudar selo', (draft) => { draft.card.badge = $event ? field.id : '' })"
        />
        <div class="row tools">
          <button v-tip="'Subir'" type="button" class="btn icon ghost" :disabled="!index" @click="move(index, -1)"><ArrowUp /></button>
          <button v-tip="'Descer'" type="button" class="btn icon ghost" :disabled="index === list.fields.length - 1" @click="move(index, 1)"><ArrowDown /></button>
          <span class="grow" />
          <button type="button" class="btn ghost danger" @click="commitWithUndo('apagar campo', `Campo “${field.name}” apagado de todos os itens`, (draft) => removeField(draft, field.id))"><Trash2 /> Apagar campo</button>
        </div>
      </div>
    </li>
  </ul>
  <button type="button" class="btn wide" aria-haspopup="menu" @click="add"><Plus /> Criar campo</button>
</template>

<style scoped>
.fields { display: grid; }
.field { border-bottom: 1px solid var(--line-soft); }
.summary { display: flex; align-items: center; gap: 10px; width: 100%; min-height: calc(var(--control) + 8px); }
.summary svg { flex: none; color: var(--text-2); }
.chevron { transition: rotate var(--base) var(--ease); }
.open .chevron { rotate: 90deg; }
.detail { display: grid; gap: var(--s4); padding: var(--s2) 0 var(--s4); }
.tools { margin-inline: -8px; }
</style>
