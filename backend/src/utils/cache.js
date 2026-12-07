/**
 * Simple In-Memory TTL Cache untuk mempercepat akses ke Cloud PostgreSQL (Neon US-East)
 * Otomatis dibersihkan saat ada mutasi (POST / PUT / DELETE).
 */
const store = new Map()

export const cacheGet = (key) => {
  const entry = store.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    store.delete(key)
    return null
  }
  return entry.value
}

export const cacheSet = (key, value, ttlMs = 30000) => {
  store.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  })
}

export const cacheDelete = (key) => {
  store.delete(key)
}

export const cacheInvalidatePrefix = (prefix) => {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.delete(key)
    }
  }
}

export const cacheClearAll = () => {
  store.clear()
}
