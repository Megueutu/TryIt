/** Abrir e salvar arquivos do aparelho. Usa a File System Access API onde existe e download no resto. */
import { EXTENSION, MIME } from './archive'

interface Picker {
  showSaveFilePicker?: (options: unknown) => Promise<FileSystemFileHandle>
  showOpenFilePicker?: (options: unknown) => Promise<FileSystemFileHandle[]>
}
const picker = window as unknown as Picker

const LIST_TYPE = { description: 'Tier list', accept: { [MIME]: [EXTENSION], 'application/json': ['.json'] } }

const aborted = (cause: unknown) => cause instanceof DOMException && cause.name === 'AbortError'

export function download(blob: Blob, name: string): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000)
}

async function write(handle: FileSystemFileHandle, blob: Blob): Promise<void> {
  const stream = await handle.createWritable()
  await stream.write(blob)
  await stream.close()
}

export type SaveResult = { status: 'saved'; handle?: FileSystemFileHandle } | { status: 'cancelled' }

/** Com `handle`, grava por cima do mesmo arquivo sem perguntar. */
export async function saveListFile(blob: Blob, name: string, handle?: FileSystemFileHandle): Promise<SaveResult> {
  if (handle) {
    try {
      await write(handle, blob)
      return { status: 'saved', handle }
    } catch {
      // O arquivo sumiu ou a permissão caiu: pede um lugar novo.
    }
  }
  if (picker.showSaveFilePicker) {
    try {
      const chosen = await picker.showSaveFilePicker({ suggestedName: name, types: [{ description: 'Tier list', accept: { [MIME]: [EXTENSION] } }] })
      await write(chosen, blob)
      return { status: 'saved', handle: chosen }
    } catch (cause) {
      if (aborted(cause)) return { status: 'cancelled' }
    }
  }
  download(blob, name)
  return { status: 'saved' }
}

export interface OpenedFile { file: File; handle?: FileSystemFileHandle }

export async function openListFile(): Promise<OpenedFile | null> {
  if (picker.showOpenFilePicker) {
    try {
      const [handle] = await picker.showOpenFilePicker({ types: [LIST_TYPE] })
      return handle ? { file: await handle.getFile(), handle } : null
    } catch (cause) {
      if (aborted(cause)) return null
    }
  }
  const [file] = await pickFiles(`${EXTENSION},.json,.zip`, false)
  return file ? { file } : null
}

export function pickFiles(accept: string, multiple: boolean): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.multiple = multiple
    input.addEventListener('change', () => resolve([...(input.files ?? [])]))
    input.addEventListener('cancel', () => resolve([]))
    input.click()
  })
}

export const isListFile = (file: File) => /\.(tierlist|json|zip)$/i.test(file.name) || file.type === MIME
export const isImageFile = (file: File) => file.type.startsWith('image/')
