<script setup lang="ts">
import { Copy, CopyPlus, Download, Ellipsis, FolderOpen, Trash2 } from '@lucide/vue'
import { computed, onMounted, ref } from 'vue'
import { openMenu } from '@/app/menu'
import { duplicateList, flush, list, newList, openFile, pickAndOpen, removeList, switchTo } from '@/app/store'
import { fileName, packList, MIME } from '@/data/archive'
import { loadLists } from '@/data/db'
import { download, isListFile } from '@/data/files'
import { bytesOf, ensureAssets } from '@/data/images'
import TDialog from '@/design/components/TDialog.vue'
import { TEMPLATES } from '@/domain/defaults'
import type { TierList } from '@/domain/model'
import { usedAssets } from '@/domain/operations'
import { PALETTES, paletteColor } from '@/domain/themes'

const emit = defineEmits<{ close: [] }>()
const lists = ref<TierList[]>([])
const sorted = computed(() => lists.value.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt)))

async function refresh() { lists.value = await loadLists().catch(() => []) }
onMounted(async () => { await flush(); await refresh() })

const relative = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
function ago(iso: string): string {
  const minutes = Math.round((Date.parse(iso) - Date.now()) / 60_000)
  if (minutes > -1) return 'agora'
  if (minutes > -60) return relative.format(minutes, 'minute')
  if (minutes > -60 * 24) return relative.format(Math.round(minutes / 60), 'hour')
  if (minutes > -60 * 24 * 30) return relative.format(Math.round(minutes / 1440), 'day')
  return new Date(iso).toLocaleDateString('pt-BR')
}
const total = (entry: TierList) => Object.keys(entry.items).length
const widest = (entry: TierList) => Math.max(1, ...entry.tiers.map((tier) => tier.items.length))
const templateColors = (id: string) => {
  const template = TEMPLATES.find((entry) => entry.id === id)!
  const palette = PALETTES.find((entry) => entry.id === template.palette)!
  return template.tiers.map((_, index) => paletteColor(palette, index, template.tiers.length))
}

async function saveCopy(entry: TierList) {
  await ensureAssets(usedAssets(entry))
  download(new Blob([packList(entry, bytesOf(usedAssets(entry)))], { type: MIME }), fileName(entry.title))
}
function more(event: Event, entry: TierList, close: () => void) {
  openMenu([
    { label: 'Duplicar', icon: Copy, run: () => void duplicateList(entry, true).then(close) },
    { label: 'Usar como modelo', icon: CopyPlus, hint: 'itens de volta ao banco', run: () => void duplicateList(entry, false).then(close) },
    { label: 'Baixar .tierlist', icon: Download, run: () => void saveCopy(entry) },
    { kind: 'separator' },
    { label: 'Apagar', icon: Trash2, danger: true, run: () => void removeList(entry).then(refresh) },
  ], event.currentTarget as HTMLElement, { title: entry.title, align: 'end' })
}
function drop(event: DragEvent) {
  const file = [...(event.dataTransfer?.files ?? [])].find(isListFile)
  if (file) { event.preventDefault(); event.stopPropagation(); void openFile({ file }) }
}
</script>

<template>
  <TDialog v-slot="{ close }" title="Minhas listas" :width="760" @close="emit('close')">
    <div class="body" @drop="drop" @dragover.prevent>
      <section class="stack" aria-label="Começar">
        <h3 class="label">Começar uma nova</h3>
        <div class="templates">
          <button v-for="template in TEMPLATES" :key="template.id" type="button" class="template" @click="newList('Minha tier list', template).then(close)">
            <span class="mini" aria-hidden="true"><i v-for="(color, index) in templateColors(template.id)" :key="index" :style="{ background: color }" /></span>
            <span class="label">{{ template.name }}</span>
            <span class="caption">{{ template.hint }}</span>
          </button>
          <button type="button" class="template file" @click="pickAndOpen">
            <FolderOpen :size="24" aria-hidden="true" />
            <span class="label">Abrir arquivo</span>
            <span class="caption">.tierlist ou .json</span>
          </button>
        </div>
      </section>
      <section v-if="sorted.length" class="stack" aria-label="Guardadas neste navegador">
        <h3 class="label">Neste navegador</h3>
        <ul class="lists">
          <li v-for="entry in sorted" :key="entry.id" class="entry" :class="{ current: entry.id === list.id }">
            <button type="button" class="open" :aria-current="entry.id === list.id || undefined" @click="switchTo(entry.id).then(close)">
              <span class="bars" aria-hidden="true"><i v-for="tier in entry.tiers.slice(0, 6)" :key="tier.id" :style="{ background: tier.color, width: `${22 + (tier.items.length / widest(entry)) * 78}%` }" /></span>
              <span class="grow stack text">
                <span class="label truncate">{{ entry.title || 'Sem nome' }}</span>
                <span class="caption truncate">{{ total(entry) }} {{ total(entry) === 1 ? 'item' : 'itens' }} · {{ entry.id === list.id ? 'aberta' : ago(entry.updatedAt) }}</span>
              </span>
            </button>
            <button type="button" class="btn icon ghost" :aria-label="`Opções de ${entry.title}`" @click="more($event, entry, close)"><Ellipsis /></button>
          </li>
        </ul>
      </section>
    </div>
  </TDialog>
</template>

<style scoped>
.body { display: grid; grid-auto-rows: max-content; gap: var(--s6); overflow-y: auto; padding: var(--s2) var(--s5) calc(var(--s6) + var(--safe-b)); }
.templates { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s3); }
.template { display: grid; align-content: start; gap: 2px; padding: var(--s3); border: var(--stroke) solid var(--line); border-radius: var(--r-lg); background: var(--surface); box-shadow: 0 3px 0 var(--edge); transition: transform var(--fast), box-shadow var(--fast), background-color var(--fast); }
.template:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--edge); }
@media (hover: hover) { .template:hover { background: var(--surface-muted); } .open:hover { background: var(--surface-muted); } }
.mini { display: flex; flex-direction: column; gap: 2px; height: 48px; margin-bottom: var(--s2); }
.mini i { flex: 1; max-height: 16px; border-radius: 3px; }
.file svg { height: 48px; margin-bottom: var(--s2); }
.lists { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s1) var(--s3); margin-inline: -8px; }
.entry { display: flex; align-items: center; min-width: 0; border-radius: var(--r-md); }
.open { flex: 1; min-width: 0; display: flex; align-items: center; gap: var(--s3); min-height: 64px; padding: var(--s2); border-radius: var(--r-md); }
.current .open { background: var(--surface-muted); }
.text { gap: 0; }
.bars { flex: none; display: grid; gap: 1px; width: 56px; height: 44px; padding: 4px; border: var(--stroke) solid var(--line); border-radius: 8px; background: var(--bg); }
.bars i { border-radius: 2px; }
@media (max-width: 599px) {
  .body { padding-inline: var(--s4); }
  .templates { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s3) var(--s2); }
  .lists { grid-template-columns: minmax(0, 1fr); }
}
</style>
