<script setup lang="ts">
import { ImagePlus, Plus } from '@lucide/vue'
import { computed, ref } from 'vue'
import { commit, list, showItem, ui } from '@/app/store'
import { toast } from '@/app/toasts'
import TDialog from '@/design/components/TDialog.vue'
import TSegmented from '@/design/components/TSegmented.vue'
import TSelect from '@/design/components/TSelect.vue'
import { isImageFile, pickFiles } from '@/data/files'
import { createImage, createItem } from '@/domain/defaults'
import { POOL } from '@/domain/model'
import { addItems, itemsFromText } from '@/domain/operations'
import { addImageItems, addNames, assetFromUrl } from './importing'

const emit = defineEmits<{ close: [] }>()
const place = ref(ui.addTo)
const names = ref('')
const url = ref('')
const grouping = ref<'each' | 'one'>('each')
const over = ref(false)
const busy = ref(false)
const places = computed(() => [{ value: POOL as string, label: 'Banco' }, ...list.value.tiers.map((tier) => ({ value: tier.id, label: `Tier ${tier.label}` }))])
const count = computed(() => itemsFromText(list.value, names.value).length)

async function take(files: File[], close: () => void) {
  const images = files.filter(isImageFile)
  if (!images.length) return
  busy.value = true
  const added = await addImageItems(images, place.value, grouping.value === 'one').finally(() => { busy.value = false })
  if (added) close()
}
async function submit(close: () => void) {
  if (url.value.trim()) {
    busy.value = true
    const asset = await assetFromUrl(url.value).finally(() => { busy.value = false })
    if (!asset) return
    commit('adicionar item', (draft) => addItems(draft, [createItem(draft, { images: [createImage(asset)] })], place.value))
  }
  const added = addNames(names.value, place.value)
  if (added) toast(added === 1 ? 'Item adicionado' : `${added} itens adicionados`)
  close()
}
function blank(close: () => void) {
  const item = createItem(list.value)
  commit('adicionar item', (draft) => addItems(draft, [item], place.value))
  showItem(item.id)
  close()
}
</script>

<template>
  <TDialog v-slot="{ close }" title="Adicionar itens" :width="520" @close="emit('close')">
    <form class="form" @submit.prevent="submit(close)">
      <div class="body">
        <button
          type="button" class="drop" :class="{ over }" :disabled="busy" @click="pickFiles('image/*', true).then((files) => take(files, close))"
          @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent.stop="over = false; take([...($event.dataTransfer?.files ?? [])], close)"
        >
          <ImagePlus :size="28" aria-hidden="true" />
          <span class="label">{{ busy ? 'Preparando imagens…' : 'Escolher imagens' }}</span>
          <span class="caption">ou solte aqui</span>
        </button>
        <TSegmented v-model="grouping" label="Várias imagens de uma vez" hide-label :options="[{ value: 'each', label: 'Um item por imagem' }, { value: 'one', label: 'Todas num item' }]" />
        <label class="stack">
          <span class="label">Ou escreva os nomes</span>
          <textarea v-model="names" class="input" rows="4" placeholder="Um por linha&#10;Nome | subtítulo" />
        </label>
        <label class="stack">
          <span class="label">Endereço de imagem</span>
          <input v-model="url" class="input" type="url" placeholder="https://" />
        </label>
        <TSelect v-model="place" label="Colocar em" :options="places" />
      </div>
      <footer class="foot">
        <button type="button" class="btn ghost" @click="blank(close)">Item em branco</button>
        <span class="grow" />
        <button type="submit" class="btn primary" :disabled="busy || (!count && !url.trim())"><Plus /> {{ count > 1 ? `Adicionar ${count}` : 'Adicionar' }}</button>
      </footer>
    </form>
  </TDialog>
</template>

<style scoped>
.form { display: flex; flex-direction: column; min-height: 0; }
.body { display: grid; grid-auto-rows: max-content; gap: var(--s4); overflow-y: auto; padding: var(--s2) var(--s5) var(--s4); }
.drop { display: grid; justify-items: center; align-content: center; gap: 2px; min-height: 128px; border: 2px dashed var(--line); border-radius: var(--r-lg); transition: background-color var(--fast); }
.drop svg { margin-bottom: var(--s1); }
.drop.over { background: var(--action); color: var(--on-action); }
@media (hover: hover) { .drop:hover { background: var(--surface-muted); } }
.foot { flex: none; display: flex; align-items: center; padding: var(--s3) var(--s5) calc(var(--s4) + var(--safe-b)) calc(var(--s5) - 14px); border-top: 1px solid var(--line-soft); }
@media (max-width: 599px) { .body { padding-inline: var(--s4); } .foot { padding-inline: calc(var(--s4) - 14px) var(--s4); } }
</style>
