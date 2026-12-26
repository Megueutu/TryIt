<script setup lang="ts">
/** Classificar um por um: o item grande, as tiers como botões. */
import { SkipForward, Undo2, X } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { sendTo } from '@/app/actions'
import { isNarrow } from '@/app/settings'
import { list, showItem, steps, theme, undo } from '@/app/store'
import TDialog from '@/design/components/TDialog.vue'
import { readableOn } from '@/domain/color'
import type { Id } from '@/domain/model'
import { formatValue } from '@/domain/operations'
import ItemFace from './ItemFace.vue'

const emit = defineEmits<{ close: [] }>()
const queue = ref<Id[]>([...list.value.pool])
const total = queue.value.length
const done = ref<Id[]>([])
const item = computed(() => (queue.value[0] ? list.value.items[queue.value[0]] : undefined))
/** Rótulos curtos cabem numa linha só; os longos se ajeitam em grade. */
const columns = computed(() => {
  const { tiers } = list.value
  return tiers.length <= 7 && tiers.every((tier) => tier.label.length <= 3) ? `repeat(${tiers.length}, minmax(0, 1fr))` : undefined
})
const facts = computed(() => list.value.fields.map((field) => ({ name: field.name, value: item.value ? formatValue(field, item.value.values[field.id]) : '' })).filter((fact) => fact.value).slice(0, 4))

function choose(tier: Id) {
  const id = queue.value.shift()
  if (!id) return
  sendTo([id], tier)
  done.value.push(id)
}
function skip() { if (queue.value.length > 1) queue.value.push(queue.value.shift()!) }
function back() {
  const id = done.value.pop()
  if (!id || !steps.undo) return
  undo()
  queue.value.unshift(id)
}
function key(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey ? event.key.toLowerCase() !== 'z' : event.altKey) return
  const tier = /^[1-9]$/.test(event.key) ? list.value.tiers[Number(event.key) - 1] : undefined
  if (tier) choose(tier.id)
  else if (event.key.toLowerCase() === 'z' || event.key === 'Backspace') back()
  else if (event.key === 'ArrowRight') skip()
  else return
  event.preventDefault()
}
onMounted(() => window.addEventListener('keydown', key))
onBeforeUnmount(() => window.removeEventListener('keydown', key))
</script>

<template>
  <TDialog v-slot="{ close }" title="Classificar um por um" :width="560" bare @close="emit('close')">
    <header class="head">
      <span class="label num grow">{{ item ? `${done.length + 1} de ${total}` : 'Pronto' }}</span>
      <button type="button" class="btn icon ghost" aria-label="Voltar um" :disabled="!done.length" @click="back"><Undo2 /></button>
      <button type="button" class="btn icon ghost" aria-label="Fechar" @click="close"><X /></button>
    </header>
    <div class="bar" role="progressbar" aria-label="Progresso" :aria-valuenow="done.length" aria-valuemin="0" :aria-valuemax="total"><span :style="{ scale: `${total ? done.length / total : 1} 1` }" /></div>
    <template v-if="item">
      <div class="stage" :style="{ background: theme.background }">
        <Transition name="deal" mode="out-in"><div :key="item.id"><ItemFace :item="{ ...item, style: { ...item.style, label: 'none' } }" :height="isNarrow ? 176 : 208" /></div></Transition>
      </div>
      <div class="info">
        <h2 class="title-l">{{ item.name || 'Sem nome' }}</h2>
        <p v-if="item.subtitle" class="caption">{{ item.subtitle }}</p>
        <p v-if="facts.length" class="caption facts"><span v-for="fact in facts" :key="fact.name">{{ fact.name }}: <b>{{ fact.value }}</b></span></p>
      </div>
      <div class="tiers" role="group" aria-label="Escolha a tier" :style="{ gridTemplateColumns: columns }">
        <button v-for="(tier, index) in list.tiers" :key="tier.id" type="button" class="tier" :style="{ background: tier.color, color: readableOn(tier.color) }" @click="choose(tier.id)">
          <span class="truncate">{{ tier.label }}</span><kbd v-if="!isNarrow && index < 9">{{ index + 1 }}</kbd>
        </button>
      </div>
      <footer class="foot">
        <button type="button" class="btn ghost" @click="showItem(item.id); close()">Abrir ficha</button>
        <button type="button" class="btn ghost" :disabled="queue.length < 2" @click="skip"><SkipForward /> Deixar para depois</button>
      </footer>
    </template>
    <div v-else class="finish">
      <h2 class="title-l">{{ total ? 'Tudo classificado' : 'O banco está vazio' }}</h2>
      <p class="caption">{{ total ? 'Confira o quadro e ajuste o que quiser.' : 'Adicione itens para classificar.' }}</p>
      <button type="button" class="btn primary" @click="close">Ver o quadro</button>
    </div>
  </TDialog>
</template>

<style scoped>
.head { display: flex; align-items: center; padding: var(--s2) var(--s2) var(--s2) var(--s5); }
.bar { height: 6px; background: var(--surface-muted); }
.bar span { display: block; height: 100%; background: var(--action); transform-origin: 0 50%; transition: scale var(--base) var(--ease); }
.stage { display: grid; place-items: center; min-height: 264px; padding: var(--s5); overflow: hidden; }
.info { display: grid; justify-items: center; gap: 2px; min-height: 84px; padding: var(--s4) var(--s5) var(--s2); text-align: center; }
.facts { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 var(--s3); }
.facts b { font-weight: 600; color: var(--text); }
.tiers { display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); gap: var(--s2); padding: var(--s2) var(--s5) var(--s3); }
.tier { display: flex; align-items: center; justify-content: center; gap: var(--s2); min-width: 0; min-height: 56px; padding: 0 var(--s2); border: var(--stroke) solid var(--line); border-radius: var(--r-md); box-shadow: 0 3px 0 var(--edge); font-size: 17px; font-weight: 800; letter-spacing: -.03em; transition: transform var(--fast), box-shadow var(--fast); }
.tier:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--edge); }
.tier kbd { background: rgb(255 253 246 / .55); color: #252d28; }
.foot { display: flex; justify-content: space-between; padding: 0 var(--s3) calc(var(--s3) + var(--safe-b)); }
.finish { display: grid; justify-items: center; gap: var(--s2); padding: var(--s10) var(--s5) calc(var(--s10) + var(--safe-b)); text-align: center; }
.finish .btn { margin-top: var(--s3); }
.deal-enter-active { transition: transform var(--base) var(--ease), opacity var(--fast); }
.deal-leave-active { transition: transform var(--fast) ease-in, opacity var(--fast); }
.deal-enter-from { opacity: 0; transform: translateY(24px) rotate(-3deg); }
.deal-leave-to { opacity: 0; transform: translateY(-32px) rotate(4deg); }
@media (max-width: 599px) { .stage { min-height: 224px; } .tiers { padding-inline: var(--s4); } .foot { padding-inline: var(--s1); } }
</style>
