import { defineStore } from 'pinia'
import { authService } from '@/services/authService'
import router from '@/router'
import { safeGetItem, safeSetItem, safeRemoveItem, safeGetJSON, safeSetJSON } from '@/utils/storage'

export const useAuthStore = defineStore('auth', {
  state: () => {
    const storedUser = safeGetJSON('user_profile', null)
    const storedToken = safeGetItem('access_token', null)

    return {
      token: storedToken,
      user: storedUser,
      loading: false,
      error: null,
    }
  },

  getters: {
    isAuthenticated: (state) => !!state.token,
    userRole: (state) => state.user?.role || 'guest',
    userName: (state) => state.user?.name || 'Pengguna',
    userRoleLabel: (state) => state.user?.role_label || 'Tamu',
    userAvatar: (state) =>
      state.user?.avatar ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(state.user?.name || 'User')}`,
  },

  actions: {
    /**
     * Authenticate user with credentials
     * @param {Object} credentials - { username, password }
     */
    async login(credentials) {
      this.loading = true
      this.error = null

      try {
        const response = await authService.login(credentials)
        const data = response?.data || {}
        const { access_token, user } = data

        this.token = access_token || null
        this.user = user || null

        if (access_token) {
          safeSetItem('access_token', access_token)
        }
        if (user) {
          safeSetJSON('user_profile', user)
        }

        return response
      } catch (err) {
        this.error = err?.response?.data?.message || err?.message || 'Gagal melakukan login. Silakan periksa kembali username dan password Anda.'
        throw err
      } finally {
        this.loading = false
      }
    },

    /**
     * Terminate current session and clear local credentials
     */
    logout() {
      this.token = null
      this.user = null
      this.error = null

      safeRemoveItem('access_token')
      safeRemoveItem('user_profile')
      safeRemoveItem('active_module')

      try {
        if (router.currentRoute.value.name !== 'login') {
          router.push({ name: 'login' })
        }
      } catch (err) {
        console.warn('[AuthStore] Router push failed during logout:', err)
      }
    },
  },
})
