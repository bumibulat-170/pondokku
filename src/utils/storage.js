/**
 * Centralized Safe Storage Utility
 * Provides defensive localStorage operations with in-memory fallback,
 * JSON validation, and error interception to prevent storage quota or security exceptions.
 */

const memoryFallback = new Map()

/**
 * Check if window.localStorage is accessible
 */
export function isStorageAvailable() {
  try {
    const testKey = '__storage_test__'
    window.localStorage.setItem(testKey, testKey)
    window.localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}

const storageAvailable = isStorageAvailable()

/**
 * Safely get raw item from storage
 * @param {string} key
 * @param {string|null} fallback
 * @returns {string|null}
 */
export function safeGetItem(key, fallback = null) {
  try {
    if (storageAvailable) {
      const val = window.localStorage.getItem(key)
      return val !== null ? val : fallback
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback
  } catch (err) {
    console.warn(`[SafeStorage] Failed to read key "${key}":`, err)
    return fallback
  }
}

/**
 * Safely set raw item in storage
 * @param {string} key
 * @param {string} value
 * @returns {boolean}
 */
export function safeSetItem(key, value) {
  try {
    const stringVal = String(value)
    if (storageAvailable) {
      window.localStorage.setItem(key, stringVal)
    }
    memoryFallback.set(key, stringVal)
    return true
  } catch (err) {
    console.warn(`[SafeStorage] Failed to write key "${key}":`, err)
    memoryFallback.set(key, String(value))
    return false
  }
}

/**
 * Safely remove an item from storage
 * @param {string} key
 */
export function safeRemoveItem(key) {
  try {
    if (storageAvailable) {
      window.localStorage.removeItem(key)
    }
    memoryFallback.delete(key)
  } catch (err) {
    console.warn(`[SafeStorage] Failed to remove key "${key}":`, err)
  }
}

/**
 * Safely parse JSON from storage
 * @param {string} key
 * @param {any} fallback
 * @returns {any}
 */
export function safeGetJSON(key, fallback = null) {
  const raw = safeGetItem(key, null)
  if (!raw) return fallback

  try {
    return JSON.parse(raw)
  } catch (err) {
    console.warn(`[SafeStorage] Corrupt JSON for key "${key}", falling back:`, err)
    return fallback
  }
}

/**
 * Safely stringify and write JSON to storage
 * @param {string} key
 * @param {any} data
 * @returns {boolean}
 */
export function safeSetJSON(key, data) {
  try {
    const serialized = JSON.stringify(data)
    return safeSetItem(key, serialized)
  } catch (err) {
    console.warn(`[SafeStorage] Failed to serialize JSON for key "${key}":`, err)
    return false
  }
}

/**
 * Clear all project-related storage keys
 * @param {string[]} prefixes
 */
export function safeClearPrefix(prefixes = ['app_', 'user_', 'access_', 'active_', 'sidebar_']) {
  try {
    if (storageAvailable) {
      const keysToRemove = []
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i)
        if (k && prefixes.some((p) => k.startsWith(p))) {
          keysToRemove.push(k)
        }
      }
      keysToRemove.forEach((k) => window.localStorage.removeItem(k))
    }
    memoryFallback.clear()
  } catch (err) {
    console.warn('[SafeStorage] Failed to clear keys:', err)
  }
}

