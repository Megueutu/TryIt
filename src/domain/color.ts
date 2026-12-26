export interface Rgb { r: number; g: number; b: number }
export interface Hsv { h: number; s: number; v: number }

export function normalizeHex(input: string): string | null {
  const raw = input.trim().replace(/^#/, '')
  if (/^[\da-f]{3}$/i.test(raw)) return `#${[...raw].map((c) => c + c).join('')}`.toUpperCase()
  return /^[\da-f]{6}$/i.test(raw) ? `#${raw.toUpperCase()}` : null
}

export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt((normalizeHex(hex) ?? '#000000').slice(1), 16)
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 }
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0')).join('')}`.toUpperCase()
}

export function hexToHsv(hex: string): Hsv {
  const { r, g, b } = hexToRgb(hex)
  const max = Math.max(r, g, b)
  const delta = max - Math.min(r, g, b)
  let h = 0
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6
    else if (max === g) h = (b - r) / delta + 2
    else h = (r - g) / delta + 4
  }
  return { h: (h * 60 + 360) % 360, s: max ? delta / max : 0, v: max / 255 }
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))
  }
  return rgbToHex({ r: channel(5), g: channel(3), b: channel(1) })
}

export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex)
  const [lr, lg, lb] = [r, g, b].map((n) => {
    const c = n / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

export const INK = '#252D28'
export const PAPER = '#FFFDF6'

/** Tinta ou papel, o que se ler melhor sobre a cor. Em tom médio, usa a versão extrema dos dois. */
export function readableOn(color: string): string {
  const best = (a: string, b: string) => (contrast(color, a) >= contrast(color, b) ? a : b)
  const choice = best(INK, PAPER)
  return contrast(color, choice) >= 4.5 ? choice : best('#000000', '#FFFFFF')
}

export function mix(a: string, b: string, amount: number): string {
  const [x, y] = [hexToRgb(a), hexToRgb(b)]
  const at = (p: number, q: number) => p + (q - p) * amount
  return rgbToHex({ r: at(x.r, y.r), g: at(x.g, y.g), b: at(x.b, y.b) })
}
