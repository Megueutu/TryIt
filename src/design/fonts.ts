import type { FontId } from '@/domain/model'

/** As fontes do quadro só baixam quando alguém escolhe. DM Sans já vem com a página. */
const LOADERS: Partial<Record<FontId, () => Promise<unknown>>> = {
  bricolage: () => import('@fontsource-variable/bricolage-grotesque/index.css'),
  fraunces: () => import('@fontsource-variable/fraunces/index.css'),
  jetbrains: () => import('@fontsource-variable/jetbrains-mono/index.css'),
}

export function loadFont(id: FontId): Promise<unknown> {
  return LOADERS[id]?.().catch(() => undefined) ?? Promise.resolve()
}
