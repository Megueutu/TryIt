<script setup lang="ts">
import { Copy, Download, FileText, Save, Share2 } from '@lucide/vue'
import { computed, reactive, ref, shallowRef, watch } from 'vue'
import { list, saveFile, theme } from '@/app/store'
import { toast } from '@/app/toasts'
import { fileName } from '@/data/archive'
import { download } from '@/data/files'
import TDialog from '@/design/components/TDialog.vue'
import TSegmented from '@/design/components/TSegmented.vue'
import TSlider from '@/design/components/TSlider.vue'
import TSwitch from '@/design/components/TSwitch.vue'
import { type ImageFormat, listAsText, renderList, toBlob } from './renderer'

const emit = defineEmits<{ close: [] }>()
const KEY = 'tierit:export'
const defaults = { format: 'png' as ImageFormat, scale: 2, width: 1080, title: true, pool: false, transparent: false, signature: false }
function stored(): typeof defaults {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return { ...defaults } }
}
const options = reactive(stored())
const transparent = computed({ get: () => options.transparent && options.format !== 'jpg', set: (value) => { options.transparent = value } })
const resolved = computed(() => ({ ...options, transparent: transparent.value }))

const preview = shallowRef('')
const size = ref({ w: 0, h: 0 })
const busy = ref(false)
const failed = ref('')
let turn = 0

watch([resolved, list, theme], async () => {
  try { localStorage.setItem(KEY, JSON.stringify(options)) } catch { /* só não lembra da próxima vez */ }
  const mine = ++turn
  try {
    const { canvas } = await renderList(list.value, theme.value, { ...resolved.value, scale: Math.min(1.5, 1200 / options.width) })
    if (mine !== turn) return
    const ratio = canvas.height / canvas.width
    size.value = { w: Math.round(options.width * options.scale), h: Math.round(options.width * ratio * options.scale) }
    preview.value = canvas.toDataURL(options.format === 'jpg' ? 'image/jpeg' : 'image/png', 0.92)
    failed.value = ''
  } catch {
    if (mine === turn) failed.value = 'A prévia não saiu. Tente uma largura menor.'
  }
}, { immediate: true })

async function build(format: ImageFormat = options.format): Promise<Blob> {
  const { canvas, scale } = await renderList(list.value, theme.value, resolved.value)
  if (scale < options.scale) toast(`Este aparelho limita o tamanho. Saiu em ${scale.toFixed(1)}×.`)
  return toBlob(canvas, format)
}
async function run(work: () => Promise<void>) {
  if (busy.value) return
  busy.value = true
  try {
    await work()
  } catch (cause) {
    if (!(cause instanceof DOMException && cause.name === 'AbortError')) toast(cause instanceof Error ? cause.message : 'Não deu para gerar a imagem.', { tone: 'danger' })
  } finally {
    busy.value = false
  }
}

const save = () => run(async () => {
  const name = fileName(list.value.title, `.${options.format}`)
  download(await build(), name)
  toast(`${name} baixado`)
})
const canCopy = 'ClipboardItem' in window && !!navigator.clipboard?.write
const copy = () => run(async () => {
  // O Safari só aceita se a promessa entrar direto no ClipboardItem.
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': build('png') })])
  toast('Imagem copiada')
})
const canShare = !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] })
const share = () => run(async () => {
  const blob = await build()
  await navigator.share({ files: [new File([blob], fileName(list.value.title, `.${options.format}`), { type: blob.type })], title: list.value.title })
})
const copyText = () => run(async () => {
  await navigator.clipboard.writeText(listAsText(list.value, options.pool))
  toast('Lista copiada como texto')
})
</script>

<template>
  <TDialog v-slot="{ close }" title="Exportar" :width="960" @close="emit('close')">
    <div class="layout">
      <div class="preview" :class="{ checker: transparent }">
        <p v-if="failed" class="caption">{{ failed }}</p>
        <img v-else-if="preview" :src="preview" alt="Prévia da imagem exportada" />
      </div>
      <div class="options">
        <TSegmented v-model="options.format" label="Formato" :options="[{ value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WebP' }]" />
        <TSegmented v-model="options.scale" label="Resolução" :options="[{ value: 1, label: '1×' }, { value: 2, label: '2×' }, { value: 3, label: '3×' }]" />
        <TSlider v-model="options.width" label="Largura" :min="560" :max="1920" :step="20" unit="px" />
        <div>
          <TSwitch v-model="options.title" label="Título e descrição" />
          <TSwitch v-model="options.pool" label="Itens sem tier" />
          <TSwitch v-if="options.format !== 'jpg'" v-model="transparent" label="Fundo transparente" />
          <TSwitch v-model="options.signature" label="Assinatura do TierIt" />
        </div>
        <p class="caption num">{{ size.w.toLocaleString('pt-BR') }} × {{ size.h.toLocaleString('pt-BR') }} px</p>
        <div class="more">
          <button type="button" class="btn ghost" @click="saveFile(true); close()"><Save /> Salvar .tierlist</button>
          <button type="button" class="btn ghost" @click="copyText"><FileText /> Copiar texto</button>
        </div>
      </div>
    </div>
    <footer class="foot">
      <button v-if="canCopy" type="button" class="btn" :disabled="busy" @click="copy"><Copy /> Copiar</button>
      <button v-if="canShare" type="button" class="btn" :disabled="busy" @click="share"><Share2 /> Enviar</button>
      <button type="button" class="btn primary main" :disabled="busy" @click="save"><Download /> {{ busy ? 'Gerando…' : `Baixar ${options.format.toUpperCase()}` }}</button>
    </footer>
  </TDialog>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: minmax(0, 1fr) 296px; min-height: 0; flex: 1; border-block: 1px solid var(--line-soft); }
.preview { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-items: center; height: min(560px, calc(100dvh - 200px)); overflow: hidden; padding: var(--s5); background: var(--surface-muted); }
.preview img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: var(--r-sm); box-shadow: 0 0 0 1px var(--shade); }
.checker img { background: repeating-conic-gradient(#d8d5cc 0 25%, #fffdf6 0 50%) 0 0 / 20px 20px; }
.options { display: grid; grid-auto-rows: max-content; align-content: start; gap: var(--s4); padding: var(--s4) var(--s5); overflow-y: auto; }
.more { display: grid; justify-items: start; margin: -8px -14px 0; }
.foot { flex: none; display: flex; justify-content: flex-end; gap: var(--s3); padding: var(--s3) var(--s5) calc(var(--s4) + var(--safe-b)); }
@media (max-width: 799px) {
  .layout { grid-template-columns: minmax(0, 1fr); overflow-y: auto; }
  .preview { height: 34dvh; padding: var(--s3); }
  .options { overflow: visible; }
  .foot { padding-inline: var(--s4); }
  .main { flex: 1; }
}
</style>
