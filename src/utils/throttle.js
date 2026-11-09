/**
 * Anti-Spam, Debounce & Throttle Utilities
 * Prevents redundant HTTP requests, rapid double-clicks, and floods to backend endpoints.
 */

/**
 * Standard Debounce function
 * @param {Function} fn
 * @param {number} delayMs
 * @returns {Function}
 */
export function debounce(fn, delayMs = 300) {
  let timeoutId = null
  return function (...args) {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    timeoutId = setTimeout(() => {
      fn.apply(this, args)
    }, delayMs)
  }
}

/**
 * Standard Throttle function
 * @param {Function} fn
 * @param {number} limitMs
 * @returns {Function}
 */
export function throttle(fn, limitMs = 500) {
  let inThrottle = false
  return function (...args) {
    if (!inThrottle) {
      fn.apply(this, args)
      inThrottle = true
      setTimeout(() => {
        inThrottle = false
      }, limitMs)
    }
  }
}

