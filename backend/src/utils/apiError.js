/**
 * Custom ApiError Class
 */
export class ApiError extends Error {
  constructor(code = 500, message = 'Terjadi kesalahan pada server', errors = null) {
    super(message)
    this.code = code
    this.errors = errors
    Error.captureStackTrace(this, this.constructor)
  }
}
