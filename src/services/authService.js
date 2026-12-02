import api from '@/services/api'
import authMock from '@/mocks/auth.json'

const USE_LIVE_API = import.meta.env.VITE_ENABLE_MOCK === 'false'

/**
 * Service to handle authentication requests.
 * Supports hybrid mode:
 * - VITE_ENABLE_MOCK=false -> Live REST API Backend (Express + PostgreSQL Neon)
 * - VITE_ENABLE_MOCK=true  -> Local Mock JSON fallback
 */
export const authService = {
  /**
   * Login user with username & password
   * @param {Object} credentials - { username, password }
   * @returns {Promise<Object>} API envelope response
   */
  async login(credentials) {
    if (USE_LIVE_API) {
      try {
        const res = await api.post('/auth/login', credentials)
        return res.data
      } catch (err) {
        throw err.response?.data || {
          status: 'error',
          code: err.response?.status || 500,
          message: err.customMessage || 'Gagal terhubung ke server backend autentikasi.',
        }
      }
    }

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const { username, password } = credentials || {}
        if (!username || !password) {
          reject({
            status: 'error',
            code: 422,
            message: 'Username dan kata sandi wajib diisi.',
            errors: {
              username: !username ? ['Username tidak boleh kosong'] : [],
              password: !password ? ['Kata sandi tidak boleh kosong'] : [],
            },
          })
          return
        }

        if (password.length < 4) {
          reject({
            status: 'error',
            code: 401,
            message: 'Kredensial login tidak valid. Silakan periksa kembali.',
          })
          return
        }

        resolve({
          ...authMock,
          message: 'Autentikasi berhasil',
        })
      }, 350)
    })
  },

  /**
   * Get current authenticated user profile
   * @returns {Promise<Object>} API envelope response
   */
  async getProfile() {
    if (USE_LIVE_API) {
      try {
        const res = await api.get('/auth/me')
        return res.data
      } catch (err) {
        throw err.response?.data || {
          status: 'error',
          code: err.response?.status || 500,
          message: err.customMessage || 'Gagal memuat profil pengguna.',
        }
      }
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          status: 'success',
          code: 200,
          message: 'Profil pengguna berhasil dimuat',
          data: authMock.data.user,
        })
      }, 250)
    })
  },

  /**
   * Logout user
   * @returns {Promise<Object>} API envelope response
   */
  async logout() {
    if (USE_LIVE_API) {
      try {
        const res = await api.post('/auth/logout')
        return res.data
      } catch (err) {
        return { status: 'success', code: 200, message: 'Sesi lokal diakhiri', data: null }
      }
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          status: 'success',
          code: 200,
          message: 'Sesi berhasil diakhiri',
          data: null,
        })
      }, 200)
    })
  },
}

export default authService
