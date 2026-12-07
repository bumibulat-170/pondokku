import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../config/database.js'
import { ApiError } from '../utils/apiError.js'
import { cacheSet } from '../utils/cache.js'

const JWT_SECRET = process.env.JWT_SECRET || 'ppqomaruddin_jwt_secret_super_secure_key_2026'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d'
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'ppqomaruddin_refresh_secret_key_2026'
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d'

export const loginUser = async ({ username, password }) => {
  if (!username || !password) {
    throw new ApiError(400, 'Username dan kata sandi wajib diisi.')
  }

  const user = await prisma.user.findUnique({
    where: { username },
  })

  if (!user) {
    throw new ApiError(401, 'Username atau kata sandi salah.')
  }

  if (user.status !== 'AKTIF') {
    throw new ApiError(403, 'Akun pengguna telah dinonaktifkan. Silakan hubungi Administrator Utama.')
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password)
  if (!isPasswordMatch) {
    throw new ApiError(401, 'Username atau kata sandi salah.')
  }

  // Buat Access Token & Refresh Token
  const tokenPayload = {
    id: user.id,
    username: user.username,
    role: user.role,
  }

  const accessToken = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  const refreshToken = jwt.sign(tokenPayload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN })

  // Pre-warm cache auth middleware agar request pertama setelah login langsung 0ms cek user
  cacheSet(
    `auth_user:${user.id}`,
    {
      id: user.id,
      username: user.username,
      nama: user.nama,
      email: user.email,
      role: user.role,
      role_label: user.role_label,
      permissions: user.permissions || ['*'],
      status: user.status,
    },
    60000
  )

  // Perbarui waktu login terakhir secara non-blocking agar respon login cepat
  prisma.user
    .update({
      where: { id: user.id },
      data: { last_login_at: new Date() },
    })
    .catch(() => {})

  // Format profil user (tanpa hash kata sandi)
  const userProfile = {
    id: user.id,
    username: user.username,
    name: user.nama,
    nama: user.nama,
    email: user.email,
    role: user.role,
    role_label: user.role_label,
    permissions: user.permissions || ['*'],
    avatar: user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.nama)}`,
    avatar_url: user.avatar_url,
    no_wa: user.no_wa,
  }

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    user: userProfile,
  }
}

export const refreshUserToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(400, 'Refresh token wajib disertakan.')
  }

  let decoded
  try {
    decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET)
  } catch (err) {
    throw new ApiError(401, 'Refresh token tidak valid atau telah kedaluwarsa. Silakan login kembali.')
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.id },
  })

  if (!user || user.status !== 'AKTIF') {
    throw new ApiError(403, 'Akun pengguna tidak aktif.')
  }

  const newPayload = { id: user.id, username: user.username, role: user.role }
  const newAccessToken = jwt.sign(newPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  const newRefreshToken = jwt.sign(newPayload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN })

  return {
    access_token: newAccessToken,
    refresh_token: newRefreshToken,
  }
}
