import { defineStore } from 'pinia'
import { portalService } from '@/services/portalService'

export const useAppStore = defineStore('app', {
  state: () => {
    let storedModule = null
    try {
      const item = localStorage.getItem('active_module')
      if (item) {
        storedModule = JSON.parse(item)
      }
    } catch {
      storedModule = null
    }

    const savedTheme = localStorage.getItem('app_theme') || 'light'

    return {
      theme: savedTheme,
      isSidebarCollapsed: localStorage.getItem('sidebar_collapsed') === 'true',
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
    unreadNotificationsCount: (state) => state.notifications.filter((n) => !n.read).length,
  },

  actions: {
    /**
     * Initialize theme on app mount
     */
    initTheme() {
      const currentTheme = this.theme || 'light'
      document.documentElement.setAttribute('data-theme', currentTheme)
      if (currentTheme === 'dark' || currentTheme === 'night') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    },

    /**
     * Toggle theme between 'light' and 'dark'
     */
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
      localStorage.setItem('app_theme', this.theme)
      document.documentElement.setAttribute('data-theme', this.theme)
      if (this.theme === 'dark' || this.theme === 'night') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    },

    /**
     * Set a specific theme (e.g., 'light', 'dark', 'corporate', 'night')
     * @param {string} themeName
     */
    setTheme(themeName) {
      this.theme = themeName
      localStorage.setItem('app_theme', themeName)
      document.documentElement.setAttribute('data-theme', themeName)
      if (themeName === 'dark' || themeName === 'night') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    },

    /**
     * Toggle desktop sidebar between collapsed (icon-only) and expanded
     */
    toggleSidebarCollapse() {
      this.isSidebarCollapsed = !this.isSidebarCollapsed
      localStorage.setItem('sidebar_collapsed', String(this.isSidebarCollapsed))
    },

    /**
     * Set sidebar collapsed state explicitly
     * @param {boolean} collapsed
     */
    setSidebarCollapsed(collapsed) {
      this.isSidebarCollapsed = collapsed
      localStorage.setItem('sidebar_collapsed', String(collapsed))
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
      this.activeModule = moduleItem
      localStorage.setItem('active_module', JSON.stringify(moduleItem))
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
        this.sidebarMenus = response.data || []
      } catch (err) {
        console.error('Gagal memuat menu modul:', err)
        this.sidebarMenus = []
      } finally {
        this.menusLoading = false
      }
    },

    /**
     * Mark all notifications as read
     */
    markAllNotificationsRead() {
      this.notifications.forEach((n) => {
        n.read = true
      })
    },
  },
})

