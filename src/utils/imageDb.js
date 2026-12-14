/**
 * IndexedDB-backed blob store for attachments and avatars.
 * Large binaries never touch localStorage, which stays small and fast.
 */

const DB_NAME = 'projectflow-media'
const DB_VERSION = 1
const STORE = 'blobs'

let dbPromise = null

function openDB() {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return dbPromise
}

function tx(mode) {
  return openDB().then((db) => db.transaction(STORE, mode).objectStore(STORE))
}

function wrap(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function putBlob(id, blob, meta = {}) {
  const store = await tx('readwrite')
  await wrap(
    store.put({
      id,
      blob,
      name: meta.name || 'image',
      type: meta.type || blob.type || 'image/png',
      size: meta.size ?? blob.size ?? 0,
      createdAt: Date.now(),
    }),
  )
  return id
}

export async function getBlob(id) {
  try {
    const store = await tx('readonly')
    const record = await wrap(store.get(id))
    return record || null
  } catch {
    return null
  }
}

export async function deleteBlob(id) {
  try {
    const store = await tx('readwrite')
    await wrap(store.delete(id))
    return true
  } catch {
    return false
  }
}

const urlCache = new Map()

/** Returns a cached object URL for an image id, or null when unavailable. */
export async function getImageUrl(id) {
  if (!id) return null
  if (urlCache.has(id)) return urlCache.get(id)
  const record = await getBlob(id)
  if (!record?.blob) return null
  const url = URL.createObjectURL(record.blob)
  urlCache.set(id, url)
  return url
}

export function revokeImageUrl(id) {
  const url = urlCache.get(id)
  if (url) {
    URL.revokeObjectURL(url)
    urlCache.delete(id)
  }
}

/** Converts a File into a storable id + metadata record. */
export async function storeImageFile(file, prefix = 'img') {
  const id = `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`
  await putBlob(id, file, { name: file.name, type: file.type, size: file.size })
  const url = URL.createObjectURL(file)
  urlCache.set(id, url)
  return { id, name: file.name, size: file.size, type: file.type }
}
