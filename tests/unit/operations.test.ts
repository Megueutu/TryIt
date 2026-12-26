import { beforeEach, describe, expect, it } from 'vitest'
import { createField, createItem, createList } from '@/domain/defaults'
import type { TierList } from '@/domain/model'
import {
  addField, addItems, cardStyleOf, cloneList, distributeByField, duplicateItems, formatValue, itemsFromText, moveItems, moveTier,
  removeField, removeItems, removeTier, setItemStyle, shuffleItems, sortItems,
} from '@/domain/operations'

let list: TierList
const tier = (index: number) => list.tiers[index]!
beforeEach(() => {
  list = createList()
  addItems(list, ['a', 'b', 'c', 'd'].map((id) => createItem(list, { id, name: id.toUpperCase() })))
})

describe('mover', () => {
  it('leva vários juntos, na ordem de leitura', () => {
    moveItems(list, ['d', 'b'], tier(0).id)
    expect(tier(0).items).toEqual(['b', 'd'])
    expect(list.pool).toEqual(['a', 'c'])
  })

  it('reordena no mesmo lugar contando sem quem saiu', () => {
    moveItems(list, ['a'], 'pool', 2)
    expect(list.pool).toEqual(['b', 'c', 'a', 'd'])
  })

  it('ignora lugar que não existe', () => {
    moveItems(list, ['a'], 'nada')
    expect(list.pool).toHaveLength(4)
  })
})

describe('tiers', () => {
  it('apagar devolve os itens ao banco', () => {
    moveItems(list, ['c'], tier(1).id)
    removeTier(list, tier(1).id)
    expect(list.pool).toEqual(['c', 'a', 'b', 'd'])
    expect(list.tiers).toHaveLength(4)
  })

  it('mover respeita as pontas', () => {
    const id = tier(0).id
    moveTier(list, id, 99)
    expect(list.tiers.at(-1)!.id).toBe(id)
  })
})

describe('itens', () => {
  it('duplica logo depois do original, sem dividir memória', () => {
    const [copy] = duplicateItems(list, ['b'])
    expect(list.pool).toEqual(['a', 'b', copy, 'c', 'd'])
    list.items[copy!]!.values.x = 1
    expect(list.items.b!.values.x).toBeUndefined()
  })

  it('apaga de todo lugar', () => {
    moveItems(list, ['a'], tier(0).id)
    removeItems(list, ['a', 'b'])
    expect(tier(0).items).toEqual([])
    expect(Object.keys(list.items)).toEqual(['c', 'd'])
  })

  it('lê nomes colados', () => {
    const items = itemsFromText(list, '- Coxinha\n2. Pastel | queijo\n\n  1984  \n')
    expect(items.map((item) => [item.name, item.subtitle])).toEqual([['Coxinha', ''], ['Pastel', 'queijo'], ['1984', '']])
  })
})

describe('campos e padrões', () => {
  it('item novo nasce com o padrão da lista, em cópia própria', () => {
    const field = createField('tags', 'Tipo', { default: ['doce'] })
    addField(list, field)
    const item = createItem(list)
    expect(item.values[field.id]).toEqual(['doce'])
    ;(item.values[field.id] as string[]).push('x')
    expect(field.default).toEqual(['doce'])
    expect(list.items.a!.values[field.id]).toEqual(['doce'])
  })

  it('apagar campo limpa valores e selos', () => {
    const field = createField('number', 'Preço')
    addField(list, field)
    list.card.badge = field.id
    removeField(list, field.id)
    expect(list.card.badge).toBe('')
    expect(field.id in list.items.a!.values).toBe(false)
  })

  it('estilo do item guarda só a diferença', () => {
    const item = list.items.a!
    setItemStyle(list, item, 'shape', 'circle')
    expect(item.style).toEqual({ shape: 'circle' })
    expect(cardStyleOf(list, item).shape).toBe('circle')
    setItemStyle(list, item, 'shape', list.card.shape)
    expect(item.style).toEqual({})
  })
})

describe('ordenar e distribuir', () => {
  it('ordena por campo, vazio por último', () => {
    const field = createField('number', 'Preço')
    addField(list, field)
    list.items.b!.values[field.id] = 5
    list.items.d!.values[field.id] = 9
    sortItems(list, 'pool', field.id)
    expect(list.pool).toEqual(['d', 'b', 'a', 'c'])
    sortItems(list, 'pool', 'name')
    expect(list.pool).toEqual(['a', 'b', 'c', 'd'])
  })

  it('distribui por nota, do maior para o menor, e deixa quem não tem nota', () => {
    const field = list.fields[0]!
    list.items.a!.values[field.id] = 5
    list.items.b!.values[field.id] = 1
    list.items.c!.values[field.id] = 3
    expect(distributeByField(list, field.id)).toBe(3)
    expect(tier(0).items).toEqual(['a'])
    expect(tier(2).items).toEqual(['c'])
    expect(tier(4).items).toEqual(['b'])
    expect(list.pool).toEqual(['d'])
  })

  it('sorteia sem perder ninguém', () => {
    shuffleItems(list, 'pool', () => 0)
    expect([...list.pool].sort()).toEqual(['a', 'b', 'c', 'd'])
  })
})

it('modelo novo volta tudo para o banco', () => {
  moveItems(list, ['a'], tier(0).id)
  const copy = cloneList(list, { title: 'Outra', keepPlaces: false })
  expect(copy.pool).toHaveLength(4)
  expect(copy.id).not.toBe(list.id)
  expect(tier(0).items).toEqual(['a'])
})

it('mostra valores em português', () => {
  expect(formatValue(createField('number', 'Preço', { unit: 'reais' }), 1234.5)).toBe('1.234,5 reais')
  expect(formatValue(createField('date', 'Dia'), '2026-12-25')).toBe('25/12/2026')
  expect(formatValue(createField('rating', 'Nota'), 0)).toBe('')
})
