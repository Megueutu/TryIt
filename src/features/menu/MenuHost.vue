<script setup lang="ts">
import { Check, ChevronLeft, ChevronRight, X } from '@lucide/vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { closeMenu, menu, type MenuAction, type MenuEntry } from '@/app/menu'
import { isNarrow } from '@/app/settings'
import { normalizeHex, readableOn } from '@/domain/color'
import { place, topLayerHost } from '@/design/popover'

const panel = useTemplateRef('panel')
const host = shallowRef<HTMLElement>(document.body)
/** Níveis abertos por cima do primeiro. */
const levels = ref<{ title: string; entries: MenuEntry[] }[]>([])
const entries = computed(() => (levels.value.at(-1)?.entries ?? menu.entries) as MenuEntry[])
const title = computed(() => levels.value.at(-1)?.title ?? menu.title)

async function settle(focus: boolean) {
  await nextTick()
  if (!panel.value) return
  if (!panel.value.matches(':popover-open')) panel.value.showPopover()
  if (!isNarrow.value) place(panel.value, menu.anchor, menu.align, menu.anchor.w ? 6 : 2)
  if (focus) panel.value.focus({ preventScroll: true })
}

watch(() => [menu.open, menu.entries], ([open]) => {
  levels.value = []
  if (!open) return
  host.value = topLayerHost()
  void settle(true)
})

function run(entry: MenuAction) {
  if (entry.disabled) return
  if (entry.children) {
    levels.value.push({ title: entry.label, entries: entry.children() })
    return void settle(true)
  }
  closeMenu(true)
  entry.run?.()
}
function back() { levels.value.pop(); void settle(true) }

function key(event: KeyboardEvent) {
  const typing = event.target instanceof HTMLInputElement
  if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); return closeMenu(true) }
  if (typing && event.key === 'Enter') return closeMenu(true)
  if (typing) return
  if (event.key === 'ArrowLeft' && levels.value.length) return back()
  if (event.key === 'Tab') { event.preventDefault() }
  const items = [...panel.value!.querySelectorAll<HTMLElement>('button:not(:disabled), input')]
  const at = items.indexOf(document.activeElement as HTMLElement)
  const step = event.key === 'ArrowDown' || (event.key === 'Tab' && !event.shiftKey) ? 1 : event.key === 'ArrowUp' || event.key === 'Tab' ? -1 : 0
  if (step) {
    event.preventDefault()
    items[(at + step + items.length) % items.length]?.focus()
  } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
    const letter = event.key.toLowerCase()
    items.slice(at + 1).concat(items).find((item) => item.textContent?.trim().toLowerCase().startsWith(letter))?.focus()
  }
}

function outside(event: Event) {
  const target = event.target as Node
  if (!menu.open || panel.value?.contains(target)) return
  // O próprio botão cuida de fechar.
  if (menu.trigger?.contains(target) && menu.trigger.ariaExpanded) return
  closeMenu()
}
const dismiss = () => { if (!isNarrow.value) closeMenu() }
onMounted(() => {
  window.addEventListener('pointerdown', outside, true)
  window.addEventListener('resize', dismiss)
  window.addEventListener('blur', dismiss)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', outside, true)
  window.removeEventListener('resize', dismiss)
  window.removeEventListener('blur', dismiss)
})
</script>

<template>
  <Teleport :to="host">
    <div v-if="menu.open && isNarrow" class="scrim" aria-hidden="true" />
    <div v-if="menu.open" ref="panel" popover="manual" class="float menu" :class="{ sheet: isNarrow }" role="menu" tabindex="-1" :aria-label="title || 'Menu'" @keydown="key" @contextmenu.prevent>
      <header v-if="levels.length || (isNarrow && title)" class="head">
        <button v-if="levels.length" type="button" class="btn icon ghost" aria-label="Voltar" @click="back"><ChevronLeft /></button>
        <span class="label grow truncate" :class="{ lead: !levels.length }">{{ title }}</span>
        <button v-if="isNarrow" type="button" class="btn icon ghost" aria-label="Fechar" @click="closeMenu(true)"><X /></button>
      </header>
      <template v-for="(entry, index) in entries" :key="index">
        <hr v-if="entry.kind === 'separator'" />
        <div v-else-if="entry.kind === 'chips'" class="block">
          <span class="caption">{{ entry.label }}</span>
          <div class="chips">
            <button
              v-for="(chip, at) in entry.chips" :key="at" type="button" role="menuitemradio" class="chip" :aria-checked="!!chip.active"
              :style="chip.color ? { background: chip.color, color: readableOn(chip.color) } : undefined" @click="run({ label: chip.label, run: chip.run })"
            ><span class="truncate">{{ chip.label }}</span></button>
          </div>
        </div>
        <div v-else-if="entry.kind === 'swatches'" class="block">
          <span class="caption">{{ entry.label }}</span>
          <div class="swatches">
            <button v-for="color in entry.colors" :key="color" type="button" class="swatch" :aria-label="color" :aria-pressed="color === entry.value" :style="{ background: color }" @click="entry.pick(color); closeMenu(true)" />
          </div>
          <input class="input num" :value="entry.value" aria-label="Código da cor" maxlength="7" spellcheck="false" @change="(event) => { const color = normalizeHex((event.target as HTMLInputElement).value); if (color) entry.pick(color) }" />
        </div>
        <div v-else-if="entry.kind === 'text'" class="block">
          <input class="input" :value="entry.value" :aria-label="entry.label" :placeholder="entry.label" @input="entry.input(($event.target as HTMLInputElement).value)" />
        </div>
        <button
          v-else type="button" class="item" :class="{ danger: entry.danger }" :disabled="entry.disabled"
          :role="entry.checked === undefined ? 'menuitem' : 'menuitemcheckbox'" :aria-checked="entry.checked" @click="run(entry)"
        >
          <component :is="entry.icon" v-if="entry.icon" :size="17" aria-hidden="true" />
          <span class="grow">{{ entry.label }}<span v-if="entry.hint" class="caption hint">{{ entry.hint }}</span></span>
          <Check v-if="entry.checked" :size="16" aria-hidden="true" />
          <ChevronRight v-if="entry.children" :size="16" aria-hidden="true" />
          <kbd v-else-if="entry.shortcut && !isNarrow">{{ entry.shortcut }}</kbd>
        </button>
      </template>
    </div>
  </Teleport>
</template>

<style scoped>
.menu { position: fixed; width: 268px; max-height: calc(100dvh - 16px); overflow-y: auto; overscroll-behavior: contain; padding: 6px; animation: pop var(--fast) var(--ease); }
.menu:focus { outline: none; }
@keyframes pop { from { opacity: 0; transform: scale(.95); } }
hr { height: 1px; margin: 6px 8px; border: 0; background: var(--line-soft); }
.item {
  display: flex; align-items: center; gap: 10px; width: 100%; min-height: 36px; padding: 6px 10px; border-radius: 8px;
  font-size: 14px; line-height: 20px; font-weight: 500;
}
.item svg { flex: none; color: var(--text-2); }
.item:focus { outline: none; background: var(--surface-muted); }
.item:active { background: var(--surface-press); }
.item:disabled { opacity: .45; }
.item.danger, .item.danger svg { color: var(--danger); }
.hint { display: block; font-weight: 450; }
.block { display: grid; gap: var(--s2); padding: 6px 8px 8px; }
.chips, .swatches { display: flex; flex-wrap: wrap; gap: 6px; }
.chip {
  min-width: 36px; max-width: 100%; height: 34px; padding: 0 9px; border: var(--stroke) solid var(--line); border-radius: 8px; background: var(--surface);
  font-size: 14px; line-height: 20px; font-weight: 700; text-align: center;
}
.chip[aria-checked='true'] { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--focus); }
.swatch { flex: 1; min-width: 26px; height: 30px; border-radius: 7px; box-shadow: inset 0 0 0 1px var(--shade); }
.swatch[aria-pressed='true'] { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--line); }
@media (hover: hover) { .item:hover:not(:disabled) { background: var(--surface-muted); } }
@media (pointer: coarse) { .item { min-height: 48px; font-size: 16px; } .chip { min-width: 48px; height: 48px; } .swatch { height: 44px; } }

.head { display: flex; align-items: center; gap: var(--s1); padding-bottom: 4px; }
.lead { padding-left: 10px; }
.scrim { position: fixed; inset: 0; z-index: 40; background: var(--scrim); animation: fade var(--base); }
@keyframes fade { from { opacity: 0; } }
.sheet {
  inset: auto 0 0; width: 100%; max-width: none; max-height: 82dvh; padding: var(--s2) var(--s2) calc(var(--s2) + var(--safe-b));
  border-width: var(--stroke) 0 0; border-radius: var(--r-xl) var(--r-xl) 0 0; box-shadow: none; animation: slide var(--base) var(--ease);
}
@keyframes slide { from { transform: translateY(100%); } }
</style>
