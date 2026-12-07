import jwt from 'jsonwebtoken'
import { ApiError } from '../utils/apiError.js'
import prisma from '../config/database.js'
import { cacheGet, cacheSet } from '../utils/cache.js'

/**
 * JWT Bearer Token Authenticator Middleware
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Autentikasi gagal. Token Bearer tidak ditemukan atau tidak valid.')
    }

    const token = authHeader.split(' ')[1]
    const secret = process.env.JWT_SECRET || 'ppqomaruddin_jwt_secret_super_secure_key_2026'

    let decoded
    try {
      decoded = jwt.verify(token, secret)
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new ApiError(401, 'Sesi Anda telah berakhir (Token Expired). Silakan refresh token atau login ulang.')
      }
      throw new ApiError(401, 'Token autentikasi tidak valid atau telah dirusak.')
    }

    // Cek cache auth user (60 detik) untuk hindari query ulang ke Neon di setiap API call
    const cacheKey = `auth_user:${decoded.id}`
    let user = cacheGet(cacheKey)

    if (!user) {
      user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          username: true,
          nama: true,
          email: true,
          role: true,
          role_label: true,
          permissions: true,
          status: true,
        },
      })
      if (user && user.status === 'AKTIF') {
        cacheSet(cacheKey, user, 60000)
      }
    }

    if (!user || user.status !== 'AKTIF') {
      throw new ApiError(403, 'Akun pengguna tidak ditemukan atau telah dinonaktifkan.')
    }

    req.user = user
    next()
  } catch (error) {
    next(error)
  }
}

/**
 * Role-Based Access Control (RBAC) Guard Middleware
 * @param  {...string} allowedRoles - Daftar role yang diizinkan (misal: 'SUPERADMIN', 'OPERATOR_BUKU_INDUK')
 */
export const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Akses ditolak. Pengguna belum terautentikasi.'))
    }

    // Admin IT Utama (SUPERADMIN_IT / SUPERADMIN / ADMIN_UTAMA) selalu memiliki akses penuh (*)
    const rootRoles = ['SUPERADMIN_IT', 'SUPERADMIN', 'ADMIN_UTAMA']
    if (rootRoles.includes(req.user.role) || allowedRoles.includes('*') || allowedRoles.includes(req.user.role)) {
      return next()
    }

    return next(
      new ApiError(
        403,
        `Akses ditolak. Peran "${req.user.role_label || req.user.role}" tidak memiliki izin untuk mengakses resource ini.`
      )
    )
  }
}
