/** Leitura e escrita do `.tierlist`: ZIP com `tierlist.json` e `images/`. Ver `docs/format.md`. */
import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate'
import type { TierList } from '@/domain/model'
import { FormatError, normalizeList } from '@/domain/normalize'
import { usedAssets } from '@/domain/operations'

export const EXTENSION = '.tierlist'
export const MIME = 'application/vnd.tierit.tierlist+zip'
const MANIFEST = 'tierlist.json'
/** Teto do conteúdo descompactado. Protege de arquivo feito para travar a página. */
const MAX_UNPACKED = 400 * 1024 * 1024

export type AssetBytes = Map<string, Uint8Array>

export function packList(list: TierList, assets: AssetBytes): Uint8Array<ArrayBuffer> {
  const files: Zippable = { [MANIFEST]: [strToU8(JSON.stringify(list, null, 2)), { level: 6 }] }
  for (const name of usedAssets(list)) {
    const bytes = assets.get(name)
    // Imagem já é comprimida: guardar sem recomprimir é mais rápido e dá no mesmo tamanho.
    if (bytes) files[`images/${name}`] = [bytes, { level: name.endsWith('.svg') ? 6 : 0 }]
  }
  return zipSync(files) as Uint8Array<ArrayBuffer>
}

export interface Unpacked { list: TierList; assets: AssetBytes; warnings: string[] }

export function unpackList(bytes: Uint8Array): Unpacked {
  const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b
  const assets: AssetBytes = new Map()
  let json: string

  if (isZip) {
    let total = 0
    let files: Record<string, Uint8Array>
    try {
      files = unzipSync(bytes, {
        filter: (file) => {
          total += file.originalSize
          if (total > MAX_UNPACKED) throw new FormatError('O arquivo é grande demais para abrir.')
          return file.name === MANIFEST || /^images\/[^/\\]+$/.test(file.name)
        },
      })
    } catch (cause) {
      if (cause instanceof FormatError) throw cause
      throw new FormatError('O arquivo está corrompido e não abriu.')
    }
    if (!files[MANIFEST]) throw new FormatError('Falta o tierlist.json dentro do arquivo.')
    json = strFromU8(files[MANIFEST])
    for (const [path, content] of Object.entries(files)) {
      if (path.startsWith('images/')) assets.set(path.slice('images/'.length), content)
    }
  } else {
    json = strFromU8(bytes)
  }

  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new FormatError('Este arquivo não é uma tier list.')
  }
  const { list, warnings } = normalizeList(raw)

  let lost = 0
  for (const item of Object.values(list.items)) {
    const kept = item.images.filter((image) => assets.has(image.asset))
    lost += item.images.length - kept.length
    item.images = kept
  }
  if (lost) warnings.push(`${lost} ${lost === 1 ? 'imagem não veio' : 'imagens não vieram'} no arquivo.`)
  return { list, assets, warnings }
}

/** Nome de arquivo seguro em qualquer sistema. */
export function fileName(title: string, extension = EXTENSION): string {
  const base = title.normalize('NFC').replace(/[<>:"/\\|?*\p{Cc}]/gu, ' ').replace(/\s+/g, ' ').replace(/^[. ]+|[. ]+$/g, '').slice(0, 80).trim()
  return `${base || 'tier list'}${extension}`
}
