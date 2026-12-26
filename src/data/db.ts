import { type DBSchema, type IDBPDatabase, openDB } from 'idb'
import type { TierList } from '@/domain/model'

export interface StoredAsset { name: string; type: string; w: number; h: number; bytes: Uint8Array<ArrayBuffer> }

interface Schema extends DBSchema {
  lists: { key: string; value: TierList }
  assets: { key: string; value: StoredAsset }
}

let connection: Promise<IDBPDatabase<Schema>> | undefined

function db() {
  connection ??= openDB<Schema>('tierit', 1, {
    upgrade(database) {
      database.createObjectStore('lists', { keyPath: 'id' })
      database.createObjectStore('assets', { keyPath: 'name' })
    },
    blocking() {
      // Outra aba quer atualizar o banco: solta a conexão para não travar as duas.
      void connection?.then((open) => open.close())
      connection = undefined
    },
  })
  return connection
}

export const loadLists = async () => (await db()).getAll('lists')
export const loadList = async (id: string) => (await db()).get('lists', id)
export const saveList = async (list: TierList) => { await (await db()).put('lists', list) }
export const deleteList = async (id: string) => { await (await db()).delete('lists', id) }

export const saveAsset = async (asset: StoredAsset) => { await (await db()).put('assets', asset) }

export async function loadAssets(names: Iterable<string>): Promise<StoredAsset[]> {
  const store = (await db()).transaction('assets').store
  return (await Promise.all([...names].map((name) => store.get(name)))).filter((asset) => asset !== undefined)
}

/** Apaga as imagens que nenhuma lista usa mais. */
export async function pruneAssets(used: Set<string>): Promise<void> {
  const transaction = (await db()).transaction('assets', 'readwrite')
  const names = await transaction.store.getAllKeys()
  await Promise.all(names.filter((name) => !used.has(name)).map((name) => transaction.store.delete(name)))
  await transaction.done
}

export async function wipe(): Promise<void> {
  const transaction = (await db()).transaction(['lists', 'assets'], 'readwrite')
  await Promise.all([transaction.objectStore('lists').clear(), transaction.objectStore('assets').clear()])
  await transaction.done
}
