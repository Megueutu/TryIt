<script setup lang="ts">
import { Moon, Monitor, Sun, Trash2 } from '@lucide/vue'
import { onMounted, ref } from 'vue'
import { openMenu } from '@/app/menu'
import { DEFAULT_SETTINGS, isCoarse, isNarrow, settings } from '@/app/settings'
import { startList } from '@/app/store'
import { toast } from '@/app/toasts'
import { wipe } from '@/data/db'
import TDialog from '@/design/components/TDialog.vue'
import TSegmented from '@/design/components/TSegmented.vue'
import TSwitch from '@/design/components/TSwitch.vue'
import { createList } from '@/domain/defaults'

const emit = defineEmits<{ close: [] }>()
const used = ref('')
onMounted(async () => {
  const usage = (await navigator.storage?.estimate?.())?.usage
  if (usage !== undefined) used.value = usage < 1e6 ? `${Math.max(1, Math.round(usage / 1e3))} KB` : `${(usage / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
})

function confirmWipe(event: Event, close: () => void) {
  // A única ação sem desfazer, então pede um segundo toque.
  openMenu([{ label: 'Apagar tudo mesmo', icon: Trash2, danger: true, run: () => void wipe().then(() => startList(createList())).then(() => { close(); toast('Tudo apagado deste navegador') }) }],
    event.currentTarget as HTMLElement, { title: 'Isso não dá para desfazer' })
}
</script>

<template>
  <TDialog v-slot="{ close }" title="Ajustes" :width="480" @close="emit('close')">
    <div class="body">
      <TSegmented v-model="settings.appearance" label="Aparência" :options="[{ value: 'system', label: 'Sistema', icon: Monitor }, { value: 'papel', label: 'Papel', icon: Sun }, { value: 'noite', label: 'Noite', icon: Moon }]" />
      <template v-if="!isCoarse">
        <TSegmented v-model="settings.cursor" label="Cursor" :options="[{ value: 'paper', label: 'Papel' }, { value: 'sage', label: 'Sálvia' }, { value: 'clay', label: 'Argila' }, { value: 'system', label: 'Do sistema' }]" />
        <TSegmented v-model="settings.scrollbar" label="Barra de rolagem" :options="[{ value: 'tactile', label: 'Tátil' }, { value: 'thin', label: 'Fina' }, { value: 'system', label: 'Do sistema' }]" />
      </template>
      <TSegmented v-model="settings.motion" label="Movimento" :options="[{ value: 'system', label: 'Sistema' }, { value: 'full', label: 'Completo' }, { value: 'reduced', label: 'Reduzido' }]" />
      <TSegmented v-if="!isNarrow" v-model="settings.poolSide" label="Banco de itens" :options="[{ value: 'bottom', label: 'Embaixo' }, { value: 'side', label: 'Ao lado' }]" />
      <div>
        <TSwitch v-if="!isCoarse" v-model="settings.contextMenu" label="Menu do TierIt no botão direito" hint="Shift + botão direito abre o do navegador" />
        <TSwitch v-if="isCoarse" v-model="settings.haptics" label="Vibrar ao mover" />
      </div>
      <section class="data">
        <p class="caption grow">Suas listas ficam só neste navegador{{ used ? `. Ocupam ${used}` : '' }}.</p>
        <div class="row wrap">
          <button type="button" class="btn" @click="Object.assign(settings, DEFAULT_SETTINGS)">Restaurar ajustes</button>
          <button type="button" class="btn danger" aria-haspopup="menu" @click="confirmWipe($event, close)"><Trash2 /> Apagar todas as listas</button>
        </div>
      </section>
    </div>
  </TDialog>
</template>

<style scoped>
.body { display: grid; grid-auto-rows: max-content; gap: var(--s5); overflow-y: auto; padding: var(--s2) var(--s5) calc(var(--s6) + var(--safe-b)); }
.data { display: grid; gap: var(--s3); padding-top: var(--s4); border-top: 1px solid var(--line-soft); }
.data .row { gap: var(--s3); }
@media (max-width: 599px) { .body { padding-inline: var(--s4); } }
</style>
