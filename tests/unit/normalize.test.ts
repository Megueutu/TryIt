import { describe, expect, it } from 'vitest'
import { normalizeList, normalizeValue } from '@/domain/normalize'

describe('normalizeList', () => {
  it('preserva o que não conhece', () => {
    const { list } = normalizeList({ items: { a: { name: 'A', futuro: 1 } }, plugin: { x: true } })
    expect(list).toMatchObject({ plugin: { x: true }, items: { a: { futuro: 1 } } })
  })

  it('deixa cada item em um lugar só e avisa dos que não existem', () => {
    const { list, warnings } = normalizeList({
      tiers: [{ label: 'S', items: ['a', 'a', 'fantasma'] }, { label: 'A', items: ['a', 'b'] }], pool: ['b'],
      items: { a: {}, b: {} },
    })
    expect(list.tiers.map((tier) => tier.items)).toEqual([['a'], ['b']])
    expect(list.pool).toEqual([])
    expect(warnings).toHaveLength(1)
  })

  it('traz valores absurdos para dentro da faixa', () => {
    const { list } = normalizeList({
      items: { a: { images: [{ asset: 'x.png', x: 9, zoom: -2 }] } },
      theme: { cardSize: 9999, line: 'vermelho', pattern: 'xadrez' }, card: { badge: 'sumiu', shape: 'blob' },
    })
    expect(list.items.a!.images[0]).toMatchObject({ x: 1, zoom: 1 })
    expect(list.theme).toMatchObject({ cardSize: 180, line: '', pattern: 'dots' })
    expect(list.card).toMatchObject({ badge: '', shape: 'square' })
  })

  it('troca ids de tier repetidos', () => {
    const { list } = normalizeList({ tiers: [{ id: 'x' }, { id: 'x' }, { id: 'pool' }], items: {} })
    expect(new Set(list.tiers.map((tier) => tier.id)).size).toBe(3)
    expect(list.tiers.some((tier) => tier.id === 'pool')).toBe(false)
  })

  it('não confunde id com propriedade herdada', () => {
    const { list } = normalizeList({ tiers: [{ items: ['constructor'] }], items: { a: {} } })
    expect(list.tiers[0]!.items).toEqual([])
  })

  it('avisa de versão mais nova e mantém o número', () => {
    const { list, warnings } = normalizeList({ version: 7, items: {} })
    expect(list.version).toBe(7)
    expect(warnings[0]).toContain('mais nova')
  })
})

describe('normalizeValue', () => {
  it.each([
    ['number', '3,5', 3.5], ['number', '', null], ['rating', 99, 5], ['tags', 'a, b,,', ['a', 'b']],
    ['date', '31/12/2026', ''], ['date', '2026-12-31', '2026-12-31'], ['boolean', 'sim', false],
  ] as const)('%s: %j vira %j', (type, input, output) => {
    expect(normalizeValue(type, input)).toEqual(output)
  })
})
