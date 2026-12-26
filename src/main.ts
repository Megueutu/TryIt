import '@fontsource-variable/dm-sans/index.css'
import './design/tokens.css'
import './design/base.css'
import './design/tip.css'
import { createApp } from 'vue'
import App from './app/App.vue'
import { applySettings } from './app/settings'
import { boot, openFile } from './app/store'
import { createSample } from './features/library/sample'

applySettings()
createApp(App).mount('#app')
await boot(createSample)

/** App instalado: o sistema entrega aqui o `.tierlist` aberto com dois cliques. */
interface LaunchQueue { setConsumer: (consumer: (params: { files: FileSystemFileHandle[] }) => void) => void }
const queue = (window as unknown as { launchQueue?: LaunchQueue }).launchQueue
queue?.setConsumer(async ({ files: [handle] }) => {
  if (handle) await openFile({ file: await handle.getFile(), handle })
})

/** Na primeira visita os arquivos chegam antes do service worker. Guarda agora para já abrir sem internet na segunda. */
async function keepOffline(): Promise<void> {
  await navigator.serviceWorker.register('/sw.js')
  await navigator.serviceWorker.ready
  const loaded = performance.getEntriesByType('resource').map((entry) => entry.name).filter((url) => url.startsWith(`${location.origin}/assets/`))
  await (await caches.open('tierit-v1')).addAll(['/', ...new Set(loaded)])
}
if (import.meta.env.PROD && 'serviceWorker' in navigator) void keepOffline().catch(() => undefined)
