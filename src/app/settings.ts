import { computed, reactive, ref, watch, watchEffect } from 'vue'
import { applyCursors, type CursorStyle } from '@/design/cursors'

export interface Settings {
  appearance: 'system' | 'papel' | 'noite'
  cursor: CursorStyle
  scrollbar: 'tactile' | 'thin' | 'system'
  motion: 'system' | 'full' | 'reduced'
  contextMenu: boolean
  poolSide: 'bottom' | 'side'
  poolOpen: boolean
  haptics: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  appearance: 'system', cursor: 'paper', scrollbar: 'tactile', motion: 'system',
  contextMenu: true, poolSide: 'bottom', poolOpen: true, haptics: true,
}

const KEY = 'tierit:settings'

function read(): Settings {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export const settings = reactive(read())

watch(settings, (value) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    // Sem espaço ou em modo restrito: vale só para esta visita.
  }
})

function media(query: string) {
  const list = window.matchMedia(query)
  const matches = ref(list.matches)
  list.addEventListener('change', (event) => { matches.value = event.matches })
  return matches
}

const systemDark = media('(prefers-color-scheme: dark)')
const systemReduced = media('(prefers-reduced-motion: reduce)')
export const isCoarse = media('(pointer: coarse)')
/** Abaixo disso o painel vira folha e a barra de ações desce para o polegar. */
export const isNarrow = media('(max-width: 899px)')

export const isDark = computed(() => (settings.appearance === 'system' ? systemDark.value : settings.appearance === 'noite'))
export const reducedMotion = computed(() => (settings.motion === 'system' ? systemReduced.value : settings.motion === 'reduced'))

export function applySettings(): void {
  watchEffect(() => {
    const root = document.documentElement
    root.dataset.theme = isDark.value ? 'noite' : 'papel'
    root.dataset.scrollbar = settings.scrollbar
    root.dataset.motion = settings.motion
    applyCursors(settings.cursor)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark.value ? '#1A1F1B' : '#F4EFE4')
  })
}

export function vibrate(pattern: number | number[] = 8): void {
  if (settings.haptics && isCoarse.value) navigator.vibrate?.(pattern)
}
