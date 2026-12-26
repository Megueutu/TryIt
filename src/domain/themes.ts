import type { FontId, ListTheme } from './model'

export interface Preset {
  id: string
  name: string
  background: string
  surface: string
  line: string
  text: string
  dark: boolean
}

export const PRESETS: Preset[] = [
  { id: 'papel', name: 'Papel', background: '#F4EFE4', surface: '#FFFDF6', line: '#303B33', text: '#252D28', dark: false },
  { id: 'noite', name: 'Noite', background: '#1A1F1B', surface: '#242A25', line: '#5F6E63', text: '#F3EEE1', dark: true },
  { id: 'salvia', name: 'Sálvia', background: '#C9D8BF', surface: '#F2F6EC', line: '#33473A', text: '#22312A', dark: false },
  { id: 'argila', name: 'Argila', background: '#E3BCA6', surface: '#FBEFE6', line: '#5A3226', text: '#3D211A', dark: false },
  { id: 'mar', name: 'Mar', background: '#17333D', surface: '#214450', line: '#79A6AE', text: '#EAF4F2', dark: true },
  { id: 'caderno', name: 'Caderno', background: '#FFFFFF', surface: '#FFFFFF', line: '#2B4C7E', text: '#1E2A3A', dark: false },
  { id: 'ameixa', name: 'Ameixa', background: '#2B1D2E', surface: '#3A2940', line: '#8E6E93', text: '#F5EAF1', dark: true },
  { id: 'classico', name: 'Clássico', background: '#0F0F10', surface: '#1B1B1D', line: '#000000', text: '#FFFFFF', dark: true },
]

export interface Palette {
  id: string
  name: string
  colors: string[]
}

export const PALETTES: Palette[] = [
  { id: 'horta', name: 'Horta', colors: ['#E9A08F', '#F0BE86', '#F2DC93', '#B6CAA9', '#A5C4C9', '#B9B7D6', '#D3CBBB'] },
  { id: 'classica', name: 'Clássica', colors: ['#FF7F7F', '#FFBF7F', '#FFDF7F', '#FFFF7F', '#BFFF7F', '#7FFF7F', '#7FFFFF'] },
  { id: 'forno', name: 'Forno', colors: ['#7A1F1A', '#A83A24', '#CF6233', '#E48F4D', '#EFB777', '#F4D6A8', '#F6EAD4'] },
  { id: 'mata', name: 'Mata', colors: ['#1F3B2C', '#335C43', '#4F7F5C', '#769F77', '#9FBD97', '#C6D8BC', '#E6EDDD'] },
  { id: 'mare', name: 'Maré', colors: ['#173F4F', '#24647A', '#3E8A9C', '#6BADB8', '#9CCBD0', '#C6E1E2', '#E7F1F0'] },
  { id: 'feira', name: 'Feira', colors: ['#D64545', '#E8833A', '#E9B72F', '#5E9E54', '#3B8EA5', '#6B62B5', '#A4507F'] },
  { id: 'cinzas', name: 'Cinzas', colors: ['#252D28', '#46504A', '#6A746D', '#8F9891', '#B3BAB4', '#D3D8D3', '#ECEEEB'] },
]

/** Cor da tier `index` numa paleta, esticando quando há mais (ou menos) tiers do que cores. */
export function paletteColor(palette: Palette, index: number, total: number): string {
  const { colors } = palette
  if (total <= 1) return colors[0] ?? '#D3CBBB'
  const position = total <= colors.length ? index : Math.round((index / (total - 1)) * (colors.length - 1))
  return colors[Math.min(position, colors.length - 1)] ?? '#D3CBBB'
}

export const FONTS: Record<FontId, { name: string; family: string }> = {
  'dm-sans': { name: 'DM Sans', family: "'DM Sans Variable', system-ui, sans-serif" },
  bricolage: { name: 'Bricolage', family: "'Bricolage Grotesque Variable', 'DM Sans Variable', sans-serif" },
  fraunces: { name: 'Fraunces', family: "'Fraunces Variable', Georgia, serif" },
  jetbrains: { name: 'JetBrains Mono', family: "'JetBrains Mono Variable', ui-monospace, monospace" },
}

export interface ResolvedTheme extends Omit<ListTheme, 'font'> {
  dark: boolean
  family: string
}

/** Aplica o tema pronto por baixo das cores que a pessoa trocou. */
export function resolveTheme(theme: ListTheme, appIsDark: boolean): ResolvedTheme {
  const id = theme.preset === 'auto' ? (appIsDark ? 'noite' : 'papel') : theme.preset
  const preset = PRESETS.find((entry) => entry.id === id) ?? PRESETS[0]!
  const { font, ...rest } = theme
  return {
    ...rest,
    background: theme.background || preset.background,
    surface: theme.surface || preset.surface,
    line: theme.line || preset.line,
    text: theme.text || preset.text,
    dark: preset.dark,
    family: FONTS[font].family,
  }
}
