import { defineStore } from 'pinia'
import { authService } from '@/services/authService'
import router from '@/router'
import { safeGetItem, safeSetItem, safeRemoveItem, safeGetJSON, safeSetJSON } from '@/utils/storage'

export const useAuthStore = defineStore('auth', {
  state: () => {
    let storedUser = safeGetJSON('user_profile', null)
    if (storedUser && storedUser.name && (storedUser.name.includes('Budi') || storedUser.name.includes('Santoso'))) {
      storedUser.name = 'Abdullah Syauqillah, S.Kom.'
      storedUser.avatar = 'https://api.dicebear.com/7.x/avataaars/svg?seed=Abdullah'
      safeSetJSON('user_profile', storedUser)
    }
    const storedToken = safeGetItem('access_token', null)
    const storedRefreshToken = safeGetItem('refresh_token', null)

    return {
      token: storedToken,
      refreshToken: storedRefreshToken,
      user: storedUser,
      loading: false,
      error: null,
    }
  },

  getters: {
    isAuthenticated: (state) => !!state.token,
    userRole: (state) => state.user?.role || 'guest',
    userName: (state) => state.user?.name || 'Abdullah Syauqillah, S.Kom.',
    userRoleLabel: (state) => state.user?.role_label || 'Tamu',
    userAvatar: (state) =>
      state.user?.avatar ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(state.user?.name || 'User')}`,
    userPermissions: (state) => state.user?.permissions || [],

    /**
     * RBAC helper: check if user has one of required roles
     * @param {string|string[]} roles
     * @returns {boolean}
     */
    hasRole: (state) => (roles) => {
      if (!state.user?.role) return false
      const currentRole = state.user.role.toUpperCase()
      // Superadmin IT & Admin Utama selalu memiliki akses penuh
      if (['SUPERADMIN_IT', 'SUPERADMIN', 'ADMIN_UTAMA', 'ADMIN'].includes(currentRole)) return true

      const requiredRoles = Array.isArray(roles) ? roles.map((r) => r.toUpperCase()) : [roles.toUpperCase()]
      return requiredRoles.includes(currentRole)
    },

    /**
     * Permission helper: check if user has specific permission
     * @param {string} permission
     * @returns {boolean}
     */
    hasPermission: (state) => (permission) => {
      const currentRole = state.user?.role?.toUpperCase() || ''
      if (['SUPERADMIN_IT', 'SUPERADMIN', 'ADMIN_UTAMA'].includes(currentRole)) return true
      const perms = state.user?.permissions || []
      return perms.includes(permission) || perms.includes('*')
    },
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
        const { access_token, refresh_token, user } = data

        this.token = access_token || null
        this.refreshToken = refresh_token || null
        this.user = user || null

        if (access_token) {
          safeSetItem('access_token', access_token)
        }
        if (refresh_token) {
          safeSetItem('refresh_token', refresh_token)
        }
        if (user) {
          safeSetJSON('user_profile', user)
        }

        return response
      } catch (err) {
        this.error = err?.response?.data?.message || err?.customMessage || err?.message || 'Gagal melakukan login. Silakan periksa kembali username dan password Anda.'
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
      this.refreshToken = null
      this.user = null
      this.error = null

      safeRemoveItem('access_token')
      safeRemoveItem('refresh_token')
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
