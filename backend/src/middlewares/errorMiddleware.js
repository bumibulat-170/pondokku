import { ApiError } from '../utils/apiError.js'
import { ZodError } from 'zod'

/**
 * Global Error Handler Middleware
 * Menjamin standard error response envelope & proteksi kebocoran stack trace di production (Security Audit Guideline)
 */
export const errorHandler = (err, req, res, next) => {
  let code = err.code || err.statusCode || 500
  let message = err.message || 'Terjadi kesalahan internal pada server'
  let errors = err.errors || null

  // 1. Tangani Zod Validation Error (HTTP 422)
  if (err instanceof ZodError) {
    code = 422
    message = 'Validasi formulir gagal. Silakan periksa kembali isian Anda.'
    errors = {}
    err.errors.forEach((issue) => {
      const field = issue.path.join('.') || 'form'
      if (!errors[field]) errors[field] = []
      errors[field].push(issue.message)
    })
  }

  // 2. Tangani Prisma Database Specific Errors
  if (err.code === 'P2002') {
    code = 409
    const target = err.meta?.target ? err.meta.target.join(', ') : 'Data'
    message = `Konflik data: ${target} sudah terdaftar di sistem. Silakan gunakan data yang unik.`
  } else if (err.code === 'P2025') {
    code = 404
    message = 'Data yang diminta tidak ditemukan di database.'
  }

  // Log error di development console
  if (process.env.NODE_ENV === 'development') {
    console.error(`❌ [${req.method}] ${req.url} - Status ${code}:`, err)
  }

  // Standar amplop JSON error
  return res.status(code).json({
    status: 'error',
    code,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}
