import { computed, onBeforeUnmount, onMounted, ref, type ShallowRef } from 'vue'
import { theme } from '@/app/store'

const width = ref(960)

/** Em tela estreita, cartão e rótulo encolhem juntos. O arquivo guarda o tamanho cheio. */
export const metrics = computed(() => {
  const k = Math.min(1, Math.max(0.8, width.value / 720))
  return {
    card: Math.round(theme.value.cardSize * k),
    label: Math.max(56, Math.round(theme.value.labelWidth * (k < 1 ? k * 0.86 : 1))),
  }
})

export function watchBoardWidth(element: Readonly<ShallowRef<HTMLElement | null>>): void {
  const observer = new ResizeObserver(([entry]) => { width.value = entry!.contentRect.width })
  onMounted(() => { if (element.value) observer.observe(element.value) })
  onBeforeUnmount(() => observer.disconnect())
}
