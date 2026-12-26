import { describe, expect, it } from 'vitest'
import { contrast, hexToHsv, hsvToHex, normalizeHex, readableOn } from '@/domain/color'
import { arrange, fitText, flow, labelBelow, labelStrip, placeImage, textWidth } from '@/domain/geometry'
import { History } from '@/domain/history'
import { PALETTES, paletteColor } from '@/domain/themes'

describe('arranjo de imagens', () => {
  it.each(['auto', 'columns', 'grid'] as const)('%s cobre o cartão inteiro sem sobrepor', (kind) => {
    for (const shape of ['square', 'portrait', 'landscape'] as const) {
      for (let count = 1; count <= 6; count++) {
        const area = arrange(kind, count, shape).reduce((sum, slot) => sum + slot.w * slot.h, 0)
        expect(area).toBeCloseTo(1)
      }
    }
  })

  it('diagonal encosta um corte no outro', () => {
    const [first, second] = arrange('diagonal', 2, 'square')
    expect(first!.clip![1]).toEqual(second!.clip![0])
    expect(first!.clip![2]).toEqual(second!.clip![3])
  })
})

describe('encaixe', () => {
  it('cobre a caixa e respeita o foco', () => {
    const left = placeImage({ w: 200, h: 100 }, { w: 50, h: 50 }, 'cover', { x: 0, y: 0.5 }, 1)
    expect(left).toEqual({ x: 0, y: 0, w: 100, h: 50 })
    expect(placeImage({ w: 200, h: 100 }, { w: 50, h: 50 }, 'cover', { x: 1, y: 0.5 }, 1).x).toBe(-50)
  })

  it('contém a imagem inteira', () => {
    expect(placeImage({ w: 200, h: 100 }, { w: 50, h: 50 }, 'contain', { x: 0.5, y: 0.5 }, 1)).toEqual({ x: 0, y: 12.5, w: 50, h: 25 })
  })
})

it('quebra linhas como o quadro', () => {
  const { positions, height } = flow([{ w: 40, h: 10 }, { w: 40, h: 10 }, { w: 40, h: 10 }], 90, 10)
  expect(positions).toEqual([{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 0, y: 20 }])
  expect(height).toBe(30)
})

describe('texto que cabe', () => {
  it('curto fica grande, longo diminui sem partir palavra', () => {
    expect(fitText('S', 80, 80, 13, 30)).toEqual({ size: 30, lines: ['S'] })
    const { size, lines } = fitText('Ok, mas nem tanto', 60, 80, 13, 30)
    expect(size).toBeGreaterThan(13)
    expect(lines.join(' ')).toBe('Ok, mas nem tanto')
  })

  it('palavra impossível é partida no tamanho mínimo', () => {
    const { size, lines } = fitText('Supercalifragilisticexpialidocious', 60, 80, 13, 30)
    expect(size).toBe(13)
    for (const line of lines) expect(textWidth(line, size)).toBeLessThanOrEqual(60)
  })

  it('texto que não cabe nem no mínimo termina em reticências', () => {
    const { lines } = fitText('O Senhor dos Anéis: A Sociedade do Anel, versão estendida', 66, 66, 12, 22)
    expect(lines.length * 12 * 1.12).toBeLessThanOrEqual(66)
    expect(lines.at(-1)).toMatch(/…$/)
  })

  it('nome embaixo encolhe antes de partir a palavra e para em duas linhas', () => {
    expect(labelBelow('Pudim', 96)).toEqual({ size: 13, lines: ['Pudim'] })
    expect(labelBelow('Brigadeiro', 60)).toEqual({ size: 12, lines: ['Brigadeiro'] })
    expect(labelBelow('O Senhor dos Anéis: A Sociedade do Anel', 72).lines).toHaveLength(2)
  })

  it('faixa do nome usa uma linha, encolhe, e só então usa duas', () => {
    expect(labelStrip('Pudim', 84, 96)).toMatchObject({ size: 13, height: 24 })
    expect(labelStrip('Senhor dos Anéis', 84, 96)).toMatchObject({ size: 12, height: 36, lines: ['Senhor dos', 'Anéis'] })
    expect(labelStrip('Senhor dos Anéis', 50, 60).lines).toHaveLength(1)
  })
})

describe('cor', () => {
  it('vai e volta entre HEX e HSV', () => {
    for (const color of PALETTES.flatMap((palette) => palette.colors)) expect(hsvToHex(hexToHsv(color))).toBe(color)
  })

  it('texto do rótulo sempre legível', () => {
    for (const color of PALETTES.flatMap((palette) => palette.colors)) expect(contrast(color, readableOn(color))).toBeGreaterThanOrEqual(4.5)
  })

  it('aceita HEX curto e recusa nome', () => {
    expect(normalizeHex('abc')).toBe('#AABBCC')
    expect(normalizeHex('red')).toBeNull()
  })

  it('paleta estica para mais tiers do que cores', () => {
    const palette = PALETTES[0]!
    expect(paletteColor(palette, 11, 12)).toBe(palette.colors.at(-1))
    expect(paletteColor(palette, 0, 1)).toBe(palette.colors[0])
  })
})

describe('histórico', () => {
  it('desfaz, refaz e junta passos com a mesma chave', () => {
    const history = new History()
    history.record({ label: 'título', before: '0', after: '1', key: 'title' }, 0)
    history.record({ label: 'título', before: '1', after: '2', key: 'title' }, 500)
    history.record({ label: 'mover', before: '2', after: '3' }, 600)
    expect(history.undo()!.before).toBe('2')
    expect(history.undo()!.before).toBe('0')
    expect(history.undo()).toBeUndefined()
    expect(history.redo()!.after).toBe('2')
    history.record({ label: 'outro', before: '2', after: '9' })
    expect(history.redo()).toBeUndefined()
  })
})
