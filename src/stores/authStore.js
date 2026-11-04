import { defineStore } from 'pinia'
import { authService } from '@/services/authService'
import router from '@/router'

export const useAuthStore = defineStore('auth', {
  state: () => {
    let storedUser = null
    try {
      const item = localStorage.getItem('user_profile')
      if (item) {
        storedUser = JSON.parse(item)
      }
    } catch {
      storedUser = null
    }

    return {
      token: localStorage.getItem('access_token') || null,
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
        const { access_token, user } = response.data

        this.token = access_token
        this.user = user

        localStorage.setItem('access_token', access_token)
        localStorage.setItem('user_profile', JSON.stringify(user))

        return response
      } catch (err) {
        this.error = err.message || 'Gagal melakukan login'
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

      localStorage.removeItem('access_token')
      localStorage.removeItem('user_profile')
      localStorage.removeItem('active_module')

      if (router.currentRoute.value.name !== 'login') {
        router.push({ name: 'login' })
      }
    },
  },
})

