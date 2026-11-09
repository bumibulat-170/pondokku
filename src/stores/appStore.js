import { defineStore } from 'pinia'
import { portalService } from '@/services/portalService'
import { safeGetItem, safeSetItem, safeGetJSON, safeSetJSON } from '@/utils/storage'

export const useAppStore = defineStore('app', {
  state: () => {
    const storedModule = safeGetJSON('active_module', null)
    const savedTheme = safeGetItem('app_theme', 'light') || 'light'
    const isCollapsed = safeGetItem('sidebar_collapsed', 'false') === 'true'

    return {
      theme: savedTheme,
      isSidebarCollapsed: isCollapsed,
      isMobileDrawerOpen: false,
      activeModule: storedModule,
      sidebarMenus: [],
      menusLoading: false,
      notifications: [
        {
          id: 'notif-1',
          title: 'Pendaftaran Baru Masuk',
          message: 'Calon santri Farhan Al-Farisi telah melengkapi berkas.',
          time: '10 menit yang lalu',
          read: false,
        },
        {
          id: 'notif-2',
          title: 'Pembaruan Data Induk',
          message: 'Data siswa Ahmad Fauzan Pratama berhasil diverifikasi.',
          time: '1 jam yang lalu',
          read: true,
        },
      ],
    }
  },

  getters: {
    isDark: (state) => state.theme === 'dark' || state.theme === 'night',
    unreadNotificationsCount: (state) => (state.notifications || []).filter((n) => !n?.read).length,
  },

  actions: {
    /**
     * Initialize theme on app mount
     */
    initTheme() {
      try {
        const currentTheme = this.theme || 'light'
        document.documentElement.setAttribute('data-theme', currentTheme)
        if (currentTheme === 'dark' || currentTheme === 'night') {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      } catch (err) {
        console.warn('[AppStore] Theme init warning:', err)
      }
    },

    /**
     * Toggle theme between 'light' and 'dark'
     */
    toggleTheme() {
      try {
        this.theme = this.theme === 'light' ? 'dark' : 'light'
        safeSetItem('app_theme', this.theme)
        document.documentElement.setAttribute('data-theme', this.theme)
        if (this.theme === 'dark' || this.theme === 'night') {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      } catch (err) {
        console.warn('[AppStore] Theme toggle warning:', err)
      }
    },

    /**
     * Set a specific theme (e.g., 'light', 'dark', 'corporate', 'night')
     * @param {string} themeName
     */
    setTheme(themeName) {
      try {
        this.theme = themeName || 'light'
        safeSetItem('app_theme', this.theme)
        document.documentElement.setAttribute('data-theme', this.theme)
        if (this.theme === 'dark' || this.theme === 'night') {
          document.documentElement.classList.add('dark')
        } else {
          document.documentElement.classList.remove('dark')
        }
      } catch (err) {
        console.warn('[AppStore] Set theme warning:', err)
      }
    },

    /**
     * Toggle desktop sidebar between collapsed (icon-only) and expanded
     */
    toggleSidebarCollapse() {
      this.isSidebarCollapsed = !this.isSidebarCollapsed
      safeSetItem('sidebar_collapsed', String(this.isSidebarCollapsed))
    },

    /**
     * Set sidebar collapsed state explicitly
     * @param {boolean} collapsed
     */
    setSidebarCollapsed(collapsed) {
      this.isSidebarCollapsed = Boolean(collapsed)
      safeSetItem('sidebar_collapsed', String(this.isSidebarCollapsed))
    },

    /**
     * Toggle mobile drawer
     */
    toggleMobileDrawer() {
      this.isMobileDrawerOpen = !this.isMobileDrawerOpen
    },

    /**
     * Close mobile drawer
     */
    closeMobileDrawer() {
      this.isMobileDrawerOpen = false
    },

    /**
     * Select active module from portal and load its sidebar menus
     * @param {Object} moduleItem
     */
    async selectModule(moduleItem) {
      this.activeModule = moduleItem || null
      if (moduleItem) {
        safeSetJSON('active_module', moduleItem)
      }
      await this.loadMenusForActiveModule()
    },

    /**
     * Load sidebar menus for the current active module
     */
    async loadMenusForActiveModule() {
      if (!this.activeModule || !this.activeModule.code) return

      this.menusLoading = true
      try {
        const response = await portalService.getModuleMenus(this.activeModule.code)
        this.sidebarMenus = response?.data || []
      } catch (err) {
        console.warn('[AppStore] Gagal memuat menu modul:', err)
        this.sidebarMenus = []
      } finally {
        this.menusLoading = false
      }
    },

    /**
     * Mark all notifications as read
     */
    markAllNotificationsRead() {
      if (Array.isArray(this.notifications)) {
        this.notifications.forEach((n) => {
          if (n) n.read = true
        })
      }
    },
  },
})
