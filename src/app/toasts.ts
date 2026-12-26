import { reactive } from 'vue'

export interface Toast {
  id: number
  message: string
  tone: 'normal' | 'danger'
  action?: { label: string; run: () => void }
}

export const toasts = reactive<Toast[]>([])
let next = 0
const timers = new Map<number, number>()

export function dismiss(id: number): void {
  clearTimeout(timers.get(id))
  timers.delete(id)
  const index = toasts.findIndex((toast) => toast.id === id)
  if (index >= 0) toasts.splice(index, 1)
}

export function hold(id: number): void { clearTimeout(timers.get(id)) }
export function release(id: number): void { timers.set(id, window.setTimeout(() => dismiss(id), 3000)) }

export function toast(message: string, options: { tone?: Toast['tone']; action?: Toast['action'] } = {}): void {
  const entry: Toast = { id: ++next, message, tone: options.tone ?? 'normal', action: options.action }
  // Um aviso por vez no celular, três no máximo: o mais novo é o que importa.
  while (toasts.length >= 2) dismiss(toasts[0]!.id)
  toasts.push(entry)
  timers.set(entry.id, window.setTimeout(() => dismiss(entry.id), options.action || options.tone === 'danger' ? 7000 : 3200))
}

/** Lido pelo leitor de tela: usado para contar onde um item foi parar. */
export const live = reactive({ text: '' })
export function announce(text: string): void { live.text = text }
