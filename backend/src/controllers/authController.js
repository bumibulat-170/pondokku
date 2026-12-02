import * as authService from '../services/authService.js'
import { successResponse } from '../utils/apiResponse.js'

export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body
    const result = await authService.loginUser({ username, password })
    return successResponse(res, 'Login berhasil. Selamat datang di Sistem Informasi PP. Qomaruddin.', result, 200)
  } catch (error) {
    next(error)
  }
}

export const refreshToken = async (req, res, next) => {
  try {
    const { refresh_token } = req.body
    const result = await authService.refreshUserToken(refresh_token)
    return successResponse(res, 'Token berhasil diperbarui secara transparan.', result, 200)
  } catch (error) {
    next(error)
  }
}

export const getMe = async (req, res, next) => {
  try {
    return successResponse(res, 'Profil pengguna aktif berhasil dimuat.', req.user, 200)
  } catch (error) {
    next(error)
  }
}

export const logout = async (req, res, next) => {
  try {
    return successResponse(res, 'Logout berhasil dijalankan.', null, 200)
  } catch (error) {
    next(error)
  }
}
