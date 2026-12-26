export interface Anchor { x: number; y: number; w: number; h: number }

export function anchorOf(target: Element | { x: number; y: number }): Anchor {
  if (target instanceof Element) {
    const { x, y, width, height } = target.getBoundingClientRect()
    return { x, y, w: width, h: height }
  }
  return { x: target.x, y: target.y, w: 0, h: 0 }
}

/** Posiciona perto da âncora sem sair da tela. Vira para cima quando falta espaço embaixo. */
export function place(panel: HTMLElement, anchor: Anchor, align: 'start' | 'end' | 'center' = 'start', gap = 6): void {
  const margin = 8
  const { offsetWidth: w, offsetHeight: h } = panel
  const [vw, vh] = [document.documentElement.clientWidth, window.innerHeight]
  const start = align === 'start' ? anchor.x : align === 'end' ? anchor.x + anchor.w - w : anchor.x + (anchor.w - w) / 2
  const x = Math.max(margin, Math.min(start, vw - w - margin))
  const below = anchor.y + anchor.h + gap
  const above = anchor.y - gap - h
  const fitsBelow = below + h <= vh - margin
  const y = fitsBelow ? below : above >= margin ? above : Math.max(margin, vh - h - margin)
  panel.style.left = `${Math.round(x)}px`
  panel.style.top = `${Math.round(y)}px`
  panel.style.transformOrigin = `${Math.round(anchor.x + anchor.w / 2 - x)}px ${fitsBelow ? 'top' : 'bottom'}`
}

/** Um diálogo modal deixa inerte tudo que está fora dele. O que flutua precisa morar dentro. */
export function topLayerHost(): HTMLElement {
  return [...document.querySelectorAll<HTMLElement>('dialog:modal')].at(-1) ?? document.body
}
