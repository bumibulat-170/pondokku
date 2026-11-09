/**
 * Frontend Security & Sanitization Utilities
 * Prevents Cross-Site Scripting (XSS), script injections, malformed inputs,
 * and masks Personally Identifiable Information (PII) according to privacy regulations.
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
    .replace(/vbscript:/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '')
    .replace(/on\w+=\S+/gi, '')
    .trim()
}

/**
 * Sanitize URLs to prevent javascript: or data: HTML injection attacks
 * @param {string} url
 * @param {string} fallback
 * @returns {string}
 */
export function sanitizeUrl(url, fallback = '#') {
  if (typeof url !== 'string' || !url.trim()) return fallback
  const clean = url.trim()
  // Block dangerous schemes
  const dangerousProtocols = /^(javascript|data|vbscript|file):/i
  if (dangerousProtocols.test(clean)) {
    console.warn(`[Security] Blocked unsafe URL scheme: ${clean}`)
    return fallback
  }
  return clean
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
 * Mask NIK for public display (Perlindungan Data Pribadi / PII)
 * Shows first 4 and last 4 digits: "3524********0001"
 * @param {string} nik
 * @returns {string}
 */
export function maskNIK(nik) {
  const clean = String(nik || '').trim()
  if (clean.length < 8) return clean
  const start = clean.slice(0, 4)
  const end = clean.slice(-4)
  const maskedLength = Math.max(0, clean.length - 8)
  return `${start}${'*'.repeat(maskedLength)}${end}`
}

/**
 * Mask Phone number for privacy
 * Shows first 4 and last 3 digits: "0812****789"
 * @param {string} phone
 * @returns {string}
 */
export function maskPhone(phone) {
  const clean = String(phone || '').replace(/[\s\-]/g, '')
  if (clean.length < 7) return clean
  const start = clean.slice(0, 4)
  const end = clean.slice(-3)
  const maskedLength = Math.max(0, clean.length - 7)
  return `${start}${'*'.repeat(maskedLength)}${end}`
}

/**
 * Reads standard XSRF-TOKEN cookie for CSRF defense
 * @returns {string|null}
 */
export function getCSRFCookie() {
  try {
    const match = document.cookie.match(new RegExp('(^|;\\s*)XSRF-TOKEN=([^;]*)'))
    return match ? decodeURIComponent(match[2]) : null
  } catch {
    return null
  }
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
