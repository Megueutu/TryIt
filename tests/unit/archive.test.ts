import { strToU8, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { fileName, packList, unpackList } from '@/data/archive'
import { createImage, createItem, createList } from '@/domain/defaults'
import { addItems } from '@/domain/operations'

const encode = (value: unknown) => strToU8(JSON.stringify(value))

describe('.tierlist', () => {
  it('volta igual depois de salvar e abrir, com as imagens', () => {
    const list = createList('Pizzas')
    const pixels = new Uint8Array([1, 2, 3, 255])
    addItems(list, [createItem(list, { name: 'Marguerita', images: [createImage('a.webp', { x: 0.2, zoom: 2 })] })])
    const bytes = packList(list, new Map([['a.webp', pixels], ['sobra.webp', pixels]]))
    const opened = unpackList(bytes)
    expect(opened.list).toEqual(list)
    expect([...opened.assets.keys()]).toEqual(['a.webp'])
    expect(opened.assets.get('a.webp')).toEqual(pixels)
    expect(opened.warnings).toEqual([])
  })

  it('abre JSON puro com o mínimo', () => {
    const { list } = unpackList(encode({ tiers: [{ label: 'S', items: ['x'] }], items: { x: { name: 'X' }, y: 'Y' } }))
    expect(list.tiers[0]!.items).toEqual(['x'])
    expect(list.pool).toEqual(['y'])
    expect(list.items.y!.name).toBe('Y')
    expect(list.theme.cardSize).toBe(96)
  })

  it('avisa quando falta imagem, sem perder o item', () => {
    const { list, warnings } = unpackList(encode({ items: { x: { name: 'X', images: ['sumiu.png'] } } }))
    expect(list.items.x!.images).toEqual([])
    expect(warnings.join()).toContain('imagem não veio')
  })

  it.each([
    ['texto solto', strToU8('oi')],
    ['JSON que não é lista', encode({ a: 1 })],
    ['zip quebrado', new Uint8Array([0x50, 0x4b, 3, 4, 9, 9])],
    ['zip sem manifesto', zipSync({ 'outro.txt': strToU8('a') })],
  ])('recusa %s com mensagem', (_, bytes) => {
    expect(() => unpackList(bytes)).toThrow(/tier list|corrompido|tierlist\.json/)
  })

  it('limpa o nome do arquivo', () => {
    expect(fileName('Séries: 2026/2027?')).toBe('Séries 2026 2027.tierlist')
    expect(fileName('  ')).toBe('tier list.tierlist')
    expect(fileName('../../etc')).toBe('etc.tierlist')
  })
})
