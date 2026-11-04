import authMock from '@/mocks/auth.json'

/**
 * Service to handle authentication requests.
 * Uses mock data with simulated asynchronous latency (350ms) for decoupled frontend development.
 */
export const authService = {
  /**
   * Login user with username & password
   * @param {Object} credentials - { username, password }
   * @returns {Promise<Object>} API envelope response
   */
  async login(credentials) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const { username, password } = credentials || {}
        // Basic mock validation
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

        // Simulating invalid credentials check
        if (password.length < 4) {
          reject({
            status: 'error',
            code: 401,
            message: 'Kredensial login tidak valid. Silakan periksa kembali.',
          })
          return
        }

        // Successful mock login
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

