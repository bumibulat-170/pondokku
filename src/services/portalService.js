import portalModulesMock from '@/mocks/portal-modules.json'
import moduleMenusMock from '@/mocks/module-menus.json'

const ROOT_ADMIN_ROLES = ['SUPERADMIN_IT', 'SUPERADMIN', 'ADMIN_UTAMA']

/**
 * Service to handle portal modules and dynamic sidebar menus.
 */
export const portalService = {
  /**
   * Fetch modules list based on user role
   * @param {string} userRole
   * @returns {Promise<Object>} API envelope response
   */
  async getModules(userRole = 'SUPERADMIN_IT') {
    return new Promise((resolve) => {
      setTimeout(() => {
        const normalizedRole = String(userRole || '').toUpperCase()
        const isRootAdmin = ROOT_ADMIN_ROLES.includes(normalizedRole)

        const filteredModules = portalModulesMock.data.filter((module) => {
          if (isRootAdmin) return true
          if (!module.allowed_roles || module.allowed_roles.length === 0) return true
          return module.allowed_roles.includes(normalizedRole)
        })

        resolve({
          status: 'success',
          code: 200,
          message: 'Daftar modul berhasil dimuat sesuai role pengguna',
          data: filteredModules,
        })
      }, 300)
    })
  },

  /**
   * Fetch dynamic sidebar menus for a specific module
   * @param {string} moduleCode
   * @returns {Promise<Object>} API envelope response
   */
  async getModuleMenus(moduleCode) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const menus = moduleMenusMock.data[moduleCode] || []
        resolve({
          status: 'success',
          code: 200,
          message: `Menu sidebar modul ${moduleCode} berhasil dimuat`,
          data: menus,
        })
      }, 300)
    })
  },
}

export default portalService

