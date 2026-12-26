/** Imagens em memória e no navegador. O nome é o hash do conteúdo: a mesma imagem entra uma vez só. */
import { shallowReactive } from 'vue'
import type { AssetBytes } from './archive'
import { loadAssets, saveAsset, type StoredAsset } from './db'
import type { TierList } from '@/domain/model'

export interface Asset extends StoredAsset { url: string }

const MAX_SIDE = 1600
const KEEP_BYTES = 600 * 1024
const KEEP_GIF_BYTES = 6 * 1024 * 1024
const EXTENSION: Record<string, string> = {
  'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif',
}
const TYPE = Object.fromEntries(Object.entries(EXTENSION).map(([type, extension]) => [extension, type]))

export const assets = shallowReactive(new Map<string, Asset>())

export class ImageError extends Error {}

function register(asset: StoredAsset): Asset {
  const known = assets.get(asset.name)
  if (known) return known
  const entry = { ...asset, url: URL.createObjectURL(new Blob([asset.bytes], { type: asset.type })) }
  assets.set(asset.name, entry)
  return entry
}

async function hash(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  // `subtle` só existe em https e localhost.
  if (!crypto.subtle) return Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, '0')).join('')
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(digest.slice(0, 12), (n) => n.toString(16).padStart(2, '0')).join('')
}

async function decode(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } catch {
    throw new ImageError('Essa imagem não abriu. Tente PNG, JPG, WebP, GIF, AVIF ou SVG.')
  } finally {
    // O `decode` já trouxe os pixels para a memória.
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }
}

function sniff(bytes: Uint8Array): string {
  const ascii = String.fromCharCode(...bytes.slice(0, 12))
  if (ascii.startsWith('\u0089PNG')) return 'image/png'
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'image/jpeg'
  if (ascii.startsWith('GIF8')) return 'image/gif'
  if (ascii.startsWith('RIFF') && ascii.endsWith('WEBP')) return 'image/webp'
  if (ascii.slice(4, 12) === 'ftypavif') return 'image/avif'
  return ''
}

async function shrink(image: HTMLImageElement, w: number, h: number): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const context = canvas.getContext('2d')!
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, w, h)
  const blob = await new Promise<Blob | null>((resolve) => { canvas.toBlob(resolve, 'image/webp', 0.88) })
  if (!blob) throw new ImageError('O navegador não conseguiu preparar essa imagem.')
  return blob
}

/** Guarda a imagem e devolve o nome dela. Reduz o que for grande demais. */
export async function importImage(source: Blob): Promise<string> {
  let bytes = new Uint8Array(await source.arrayBuffer())
  let type = sniff(bytes) || source.type
  const image = await decode(new Blob([bytes], { type }))
  let [w, h] = [image.naturalWidth, image.naturalHeight]

  // SVG sem tamanho próprio não desenha em canvas no Firefox, então vira pixel.
  const sized = type === 'image/svg+xml' && /<svg[^>]*\swidth=["']?\d/.test(new TextDecoder().decode(bytes.slice(0, 2000)))
  const keep = sized
    || (type in EXTENSION && type !== 'image/svg+xml' && Math.max(w, h) <= MAX_SIDE && bytes.length <= KEEP_BYTES)
    || (type === 'image/gif' && bytes.length <= KEEP_GIF_BYTES)
  if (!keep) {
    if (type === 'image/svg+xml') [w, h] = w && h ? [w * 4, h * 4] : [1024, 1024]
    const ratio = Math.min(1, MAX_SIDE / Math.max(w, h))
    ;[w, h] = [Math.max(1, Math.round(w * ratio)), Math.max(1, Math.round(h * ratio))]
    const blob = await shrink(image, w, h)
    bytes = new Uint8Array(await blob.arrayBuffer())
    type = blob.type
  }
  const name = `${await hash(bytes)}.${EXTENSION[type] ?? 'png'}`
  const asset = { name, type, w, h, bytes }
  register(asset)
  await saveAsset(asset).catch(() => { throw new ImageError('Sem espaço no navegador para guardar essa imagem.') })
  return name
}

export async function importUrl(address: string): Promise<string> {
  let url: URL
  try {
    url = new URL(address)
  } catch {
    throw new ImageError('Isso não parece um endereço de imagem.')
  }
  if (!['http:', 'https:', 'data:', 'blob:'].includes(url.protocol)) throw new ImageError('Use um endereço que comece com https.')
  let blob: Blob
  try {
    const response = await fetch(url, { referrerPolicy: 'no-referrer' })
    if (!response.ok) throw new Error(String(response.status))
    blob = await response.blob()
  } catch {
    throw new ImageError('Esse site não deixa copiar a imagem direto. Baixe e solte o arquivo aqui.')
  }
  if (!blob.type.startsWith('image/')) throw new ImageError('Esse endereço não leva a uma imagem.')
  return importImage(blob)
}

export async function ensureAssets(names: Iterable<string>): Promise<void> {
  const missing = [...names].filter((name) => !assets.has(name))
  if (missing.length) for (const asset of await loadAssets(missing)) register(asset)
}

/** Traz as imagens de um arquivo aberto e troca os nomes delas pelos daqui. Devolve quantas falharam. */
export async function adoptAssets(list: TierList, incoming: AssetBytes): Promise<number> {
  const names = new Map<string, string>()
  let failed = 0
  await Promise.all([...incoming].map(async ([name, bytes]) => {
    const type = TYPE[name.split('.').pop()!.toLowerCase()] ?? ''
    try {
      names.set(name, await importImage(new Blob([bytes as Uint8Array<ArrayBuffer>], { type })))
    } catch {
      failed++
    }
  }))
  for (const item of Object.values(list.items)) {
    item.images = item.images.flatMap((image) => {
      const asset = names.get(image.asset)
      return asset ? [{ ...image, asset }] : []
    })
  }
  return failed
}

export function bytesOf(names: Iterable<string>): AssetBytes {
  return new Map([...names].flatMap((name) => {
    const asset = assets.get(name)
    return asset ? [[name, asset.bytes] as const] : []
  }))
}
