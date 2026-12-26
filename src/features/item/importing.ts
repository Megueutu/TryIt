/** Tudo que entra na lista de fora: arquivos, área de transferência, texto e endereços. */
import { toast } from '@/app/toasts'
import { commit, list, openFile } from '@/app/store'
import { isImageFile, isListFile } from '@/data/files'
import { ImageError, importImage, importUrl } from '@/data/images'
import { createImage, createItem } from '@/domain/defaults'
import { POOL, type Id, type PlaceId } from '@/domain/model'
import { addItems, itemsFromText } from '@/domain/operations'

/** "IMG_1234.jpg" não é nome de nada: melhor deixar vazio. */
export function nameFromFile(name: string): string {
  const base = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
  const meaningless = /^(img|dsc|dscn|pxl|image|imagem|screenshot|captura de tela|whatsapp image|foto|photo|download|unnamed|sem titulo)?[\s\d()at.:]*$/i
  return meaningless.test(base) || /^[\da-f]{8}[\da-f ]*$/i.test(base) ? '' : base.charAt(0).toUpperCase() + base.slice(1)
}

async function importAll(files: File[]): Promise<{ name: string; asset: string }[]> {
  const done: { name: string; asset: string }[] = []
  let reason = ''
  for (const file of files) {
    try {
      done.push({ name: nameFromFile(file.name), asset: await importImage(file) })
    } catch (cause) {
      reason = cause instanceof ImageError ? cause.message : 'Uma imagem não abriu.'
    }
  }
  const failed = files.length - done.length
  if (failed) toast(files.length === 1 ? reason : `${failed} de ${files.length} imagens não entraram. ${reason}`, { tone: 'danger' })
  return done
}

export async function addImageItems(files: File[], place: PlaceId = POOL, together = false): Promise<number> {
  const images = await importAll(files)
  if (!images.length) return 0
  const items = together
    ? [createItem(list.value, { name: images[0]!.name, images: images.map(({ asset }) => createImage(asset)) })]
    : images.map(({ name, asset }) => createItem(list.value, { name, images: [createImage(asset)] }))
  commit(items.length === 1 ? 'adicionar item' : `adicionar ${items.length} itens`, (draft) => addItems(draft, items, place))
  toast(items.length === 1 ? 'Item adicionado' : `${items.length} itens adicionados`)
  return items.length
}

export async function addImagesTo(id: Id, files: File[]): Promise<void> {
  const images = await importAll(files)
  if (images.length) commit('adicionar imagem', (draft) => draft.items[id]?.images.push(...images.map(({ asset }) => createImage(asset))))
}

export function addNames(text: string, place: PlaceId = POOL): number {
  const items = itemsFromText(list.value, text)
  if (items.length) commit(items.length === 1 ? 'adicionar item' : `adicionar ${items.length} itens`, (draft) => addItems(draft, items, place))
  return items.length
}

export async function assetFromUrl(address: string): Promise<string | null> {
  try {
    return await importUrl(address.trim())
  } catch (cause) {
    toast(cause instanceof ImageError ? cause.message : 'Essa imagem não entrou.', { tone: 'danger' })
    return null
  }
}

/** Arquivos soltos ou colados: lista abre, imagem vira item. */
export async function takeFiles(files: File[], place: PlaceId = POOL): Promise<void> {
  const listFile = files.find(isListFile)
  if (listFile) return openFile({ file: listFile })
  const images = files.filter(isImageFile)
  if (images.length) await addImageItems(images, place)
  else if (files.length) toast('Solte imagens ou um arquivo .tierlist.', { tone: 'danger' })
}

export function handlePaste(event: ClipboardEvent, target: Id | null): void {
  const element = event.target
  if (element instanceof HTMLElement && element.matches('input, textarea, [contenteditable]')) return
  const files = [...(event.clipboardData?.files ?? [])]
  if (files.length) {
    event.preventDefault()
    const images = files.filter(isImageFile)
    if (target && images.length) void addImagesTo(target, images)
    else void takeFiles(files)
    return
  }
  const text = event.clipboardData?.getData('text/plain').trim()
  if (!text) return
  event.preventDefault()
  if (/^https?:\/\/\S+$/.test(text) && /\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(text)) {
    void assetFromUrl(text).then((asset) => {
      if (asset) commit('colar imagem', (draft) => addItems(draft, [createItem(draft, { images: [createImage(asset)] })]))
    })
    return
  }
  const added = addNames(text)
  if (added) toast(added === 1 ? 'Item colado no banco' : `${added} itens colados no banco`)
}
