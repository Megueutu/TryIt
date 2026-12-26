/** A lista da primeira visita. Mostra campos, várias imagens, notas e selo sem precisar explicar. */
import { importImage } from '@/data/images'
import { createField, createImage, createItem, createList } from '@/domain/defaults'
import type { FieldValue, TierList } from '@/domain/model'

const INK = '#252D28'
const draw = (background: string, body: string) => ({ background, blob: new Blob([
  `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 96 96"><rect width="96" height="96" fill="${background}"/><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none" transform="translate(0 -6)">${body}</g></svg>`,
], { type: 'image/svg+xml' }) })

const ART = {
  coxinha: draw('#F2DC93', `<path d="M48 16c2 12 25 25 25 45 0 13-11 21-25 21s-25-8-25-21c0-20 23-33 25-45z" fill="#D98E45"/><path d="M36 58l2-4M46 50l1-4M57 57l2-4M42 70l2-4M55 70l1-4M62 66l1-3" />`),
  queijo: draw('#D7E3CD', `<path d="M48 26c18 0 28 11 28 25S65 76 48 76 20 66 20 51s10-25 28-25z" fill="#F0C766"/><path d="M35 40c4-3 8-4 12-4M58 60c3-1 5-3 6-6M33 57c2 3 4 4 7 5"/><circle cx="55" cy="44" r="2" fill="${INK}" stroke="none"/><circle cx="46" cy="54" r="1.8" fill="${INK}" stroke="none"/>`),
  brigadeiro: draw('#F3CFC4', `<circle cx="48" cy="44" r="21" fill="#6B3F2C"/><path d="M37 38l4-3M48 30l4 2M56 41l4-2M42 48l4 2M52 52l4-3M34 49l2 3" stroke="#F2DC93"/><path d="M24 54l6 24h36l6-24c-4 5-8 0-12 4s-8 0-12 3-8 1-12-3-8 1-12-4z" fill="#E9A08F"/><path d="M38 66l1 8M48 67v7M58 66l-1 8"/>`),
  pastel: draw('#C9DDE0', `<path d="M16 38c0-3 2-5 5-5h54c3 0 5 2 5 5v28c0 3-2 5-5 5H21c-3 0-5-2-5-5z" fill="#EDBB62"/><path d="M23 40v24M73 40v24" stroke-dasharray="1 5"/><path d="M34 46c4-3 8-3 11 0M52 56c3 3 8 3 11 0M40 60h4"/>`),
  acai: draw('#E6DBEE', `<path d="M18 48h60c0 18-12 30-30 30S18 66 18 48z" fill="#F0BE86"/><ellipse cx="48" cy="48" rx="30" ry="12" fill="#5C3A6E"/><circle cx="38" cy="45" r="6" fill="#F7E7AE"/><circle cx="50" cy="42" r="6" fill="#F7E7AE"/><path d="M58 48l5-2M60 52l4 1M52 53l3 2" stroke="#F0BE86"/>`),
  guarana: draw('#F2DC93', `<path d="M33 30l4-6h22l4 6v44l-4 6H37l-4-6z" fill="#5E9E54"/><path d="M33 30h30M33 74h30M43 24h8"/><circle cx="48" cy="52" r="10" fill="#D64545"/><circle cx="48" cy="52" r="3.5" fill="#FFFDF6"/>`),
  picole: draw('#C9DDE0', `<path d="M44 66h8v18a4 4 0 0 1-8 0z" fill="#EBCB94"/><path d="M30 38a18 18 0 0 1 36 0v28H30z" fill="#E9A08F"/><path d="M30 50c6 5 12-3 18 1s12-2 18 0v15H30z" fill="#F7E7AE"/><path d="M40 34v8"/>`),
  churros: draw('#D7E3CD', `<path d="M22 70L62 26c5-5 14 2 9 9L33 79c-6 6-17-2-11-9z" fill="#D98E45"/><path d="M30 73l38-42M25 66l6-6M42 48l6-6"/><path d="M60 28c5-7 17 2 12 9-3 4-6 2-7 5s-4 2-4-1-5-2-5-5 2-5 4-8z" fill="#6B3F2C"/>`),
  pudim: draw('#F3CFC4', `<path d="M14 74h68c0 5-6 8-12 8H26c-6 0-12-3-12-8z" fill="#FFFDF6"/><path d="M32 38h32l9 36H23z" fill="#F2C766"/><path d="M32 38c0-5 32-5 32 0l3 12c-3 4-5-1-8 2s-4 6-7 1-6 1-9-1-5 3-8 0-4 2-6-2z" fill="#A65A2E"/>`),
  tapioca: draw('#F0BE86', `<path d="M14 62a34 34 0 0 1 68 0c0 4-3 6-7 6H21c-4 0-7-2-7-6z" fill="#FFFDF6"/><path d="M18 64c5 7 10 2 15 6s10-2 15 1 10-4 15 0 11-1 15-6z" fill="#F2C766"/><path d="M34 46l3-1M48 40h3M58 50l3 1M42 54l3 1M66 58h2"/>`),
  cana: draw('#D7E3CD', `<path d="M55 40l8-26" stroke-width="5"/><path d="M30 32h36l-5 50H35z" fill="#FFFDF6"/><path d="M31.500 44h33L61 82H35z" fill="#C5CF6B"/><path d="M40 52h7v7h-7zM50 62h7v7h-7z" fill="#EAF0C6"/>`),
  pacoca: draw('#C9DDE0', `<path d="M26 40v28c0 7 10 12 22 12s22-5 22-12V40z" fill="#D9A766"/><ellipse cx="48" cy="40" rx="22" ry="11" fill="#EBCB94"/><path d="M42 39h2M52 42h2M50 36h1M34 56h2M44 64h2M58 60h2M54 71h1"/>`),
}

export async function createSample(): Promise<TierList> {
  const list = createList('Comida de festa e de rua')
  const nota = list.fields[0]!
  const tipo = createField('select', 'Tipo', { options: ['Salgado', 'Doce', 'Bebida'] })
  const preco = createField('number', 'Preço', { unit: 'reais' })
  list.fields.push(tipo, preco)
  list.card.badge = nota.id

  const names = Object.fromEntries(await Promise.all(Object.entries(ART).map(async ([key, { blob }]) => [key, await importImage(blob)] as const)))
  const add = (tier: number | null, name: string, art: (keyof typeof ART)[], values: [number, string, FieldValue], notes = '', subtitle = '') => {
    // Desenho sozinho aparece inteiro, com o cartão na cor do fundo dele.
    const alone = art.length === 1
    const item = createItem(list, {
      name, subtitle, notes, images: art.map((key) => createImage(names[key]!, { fit: alone ? 'contain' : 'cover' })), style: alone ? { fill: ART[art[0]!].background } : {},
      values: { [nota.id]: values[0], [tipo.id]: values[1], [preco.id]: values[2] },
    })
    list.items[item.id] = item
    ;(tier === null ? list.pool : list.tiers[tier]!.items).push(item.id)
  }
  add(0, 'Coxinha', ['coxinha'], [5, 'Salgado', 8], 'Com catupiry sobe meio ponto. Tem que morder pela ponta.')
  add(0, 'Brigadeiro', ['brigadeiro'], [5, 'Doce', 3.5], 'Enrolado na hora, ainda morno.')
  add(0, 'Pastel e caldo', ['pastel', 'cana'], [5, 'Salgado', 18], 'Um não existe sem o outro.', 'Combo de feira')
  add(1, 'Pão de queijo', ['queijo'], [4, 'Salgado', 5])
  add(1, 'Açaí', ['acai'], [4, 'Doce', 22], 'Só com banana e granola.')
  add(1, 'Pudim', ['pudim'], [4, 'Doce', 12])
  add(2, 'Churros', ['churros'], [3, 'Doce', 10])
  add(2, 'Guaraná', ['guarana'], [3, 'Bebida', 6])
  add(3, 'Picolé', ['picole'], [2, 'Doce', 7])
  add(null, 'Tapioca', ['tapioca'], [0, 'Salgado', 14])
  add(null, 'Paçoca', ['pacoca'], [0, 'Doce', 2])
  add(null, 'Caldo de cana', ['cana'], [0, 'Bebida', 9])
  return list
}
