/**
 * Frontend Security & Sanitization Utilities
 * Prevents Cross-Site Scripting (XSS), script injections, and malformed inputs.
 */

/**
 * Escape HTML special characters to prevent XSS injection
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  if (typeof str !== 'string') return ''
  const entityMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '/': '&#x2F;',
    '`': '&#x60;',
    '=': '&#x3D;',
  }
  return str.replace(/[&<>"'`=/]/g, (s) => entityMap[s])
}

/**
 * Strip dangerous script and event tags from string
 * @param {string} str
 * @returns {string}
 */
export function sanitizeString(str) {
  if (typeof str !== 'string') return ''
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '')
    .replace(/on\w+=\S+/gi, '')
    .trim()
}

/**
 * Deep sanitization of an object (recursively cleans string values)
 * @param {T} obj
 * @returns {T}
 */
export function sanitizeObject(obj) {
  if (obj === null || obj === undefined) return obj
  if (typeof obj === 'string') return sanitizeString(obj)
  if (typeof obj !== 'object') return obj

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item))
  }

  const result = {}
  for (const [key, val] of Object.entries(obj)) {
    result[key] = sanitizeObject(val)
  }
  return result
}

/**
 * Validates Indonesian NIK (Nomor Induk Kependudukan - exactly 16 digits)
 * @param {string} nik
 * @returns {boolean}
 */
export function isValidNIK(nik) {
  return /^\d{16}$/.test(String(nik || '').trim())
}

/**
 * Validates Indonesian NISN (10 digits)
 * @param {string} nisn
 * @returns {boolean}
 */
export function isValidNISN(nisn) {
  const val = String(nisn || '').trim()
  return val === '' || /^\d{10}$/.test(val)
}

/**
 * Validates phone number (Indonesian format 08xx or 628xx, min 9 max 15 digits)
 * @param {string} phone
 * @returns {boolean}
 */
export function isValidPhone(phone) {
  const clean = String(phone || '').replace(/[\s\-+]/g, '')
  return /^(\+?62|08)\d{7,13}$/.test(clean)
}
