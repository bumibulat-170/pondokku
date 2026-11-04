import bukuIndukMock from '@/mocks/buku-induk.json'

// Local state copy for mock mutations during user session
let localBukuInduk = [...bukuIndukMock.data]

/**
 * Service to handle Buku Induk (Master Book) records.
 */
export const bukuIndukService = {
  /**
   * Fetch all records with optional search and filters
   * @param {Object} params - { search, status, tahun_masuk }
   * @returns {Promise<Object>} API envelope response
   */
  async getAll(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let results = [...localBukuInduk]
        const { search, status, tahun_masuk } = params

        if (search) {
          const q = search.toLowerCase()
          results = results.filter(
            (item) =>
              item.nama_lengkap.toLowerCase().includes(q) ||
              item.nomor_induk.toLowerCase().includes(q) ||
              item.nisn.toLowerCase().includes(q)
          )
        }

        if (status) {
          results = results.filter((item) => item.status === status)
        }

        if (tahun_masuk) {
          results = results.filter((item) => item.tahun_masuk === tahun_masuk)
        }

        resolve({
          status: 'success',
          code: 200,
          message: 'Data buku induk berhasil dimuat',
          data: results,
        })
      }, 350)
    })
  },

  /**
   * Get detail of single Buku Induk record
   * @param {string} id
   * @returns {Promise<Object>} API envelope response
   */
  async getById(id) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const item = localBukuInduk.find((record) => record.id === id)
        if (!item) {
          reject({
            status: 'error',
            code: 404,
            message: `Data dengan ID ${id} tidak ditemukan`,
          })
          return
        }
        resolve({
          status: 'success',
          code: 200,
          message: 'Detail data buku induk berhasil dimuat',
          data: item,
        })
      }, 250)
    })
  },

  /**
   * Create new Buku Induk record
   * @param {Object} payload
   * @returns {Promise<Object>} API envelope response
   */
  async create(payload) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newItem = {
          id: `bi-${Date.now()}`,
          nomor_induk: payload.nomor_induk || `2026${String(localBukuInduk.length + 1).padStart(3, '0')}`,
          status: payload.status || 'AKTIF',
          ...payload,
        }
        localBukuInduk.unshift(newItem)
        resolve({
          status: 'success',
          code: 201,
          message: 'Data buku induk berhasil ditambahkan',
          data: newItem,
        })
      }, 400)
    })
  },

  /**
   * Update existing Buku Induk record
   * @param {string} id
   * @param {Object} payload
   * @returns {Promise<Object>} API envelope response
   */
  async update(id, payload) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = localBukuInduk.findIndex((record) => record.id === id)
        if (index === -1) {
          reject({
            status: 'error',
            code: 404,
            message: `Data dengan ID ${id} tidak ditemukan`,
          })
          return
        }
        localBukuInduk[index] = { ...localBukuInduk[index], ...payload }
        resolve({
          status: 'success',
          code: 200,
          message: 'Data buku induk berhasil diperbarui',
          data: localBukuInduk[index],
        })
      }, 350)
    })
  },

  /**
   * Delete Buku Induk record
   * @param {string} id
   * @returns {Promise<Object>} API envelope response
   */
  async delete(id) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = localBukuInduk.findIndex((record) => record.id === id)
        if (index === -1) {
          reject({
            status: 'error',
            code: 404,
            message: `Data dengan ID ${id} tidak ditemukan`,
          })
          return
        }
        const deleted = localBukuInduk.splice(index, 1)[0]
        resolve({
          status: 'success',
          code: 200,
          message: 'Data buku induk berhasil dihapus',
          data: deleted,
        })
      }, 300)
    })
  },

  /**
   * Get summary dashboard statistics for Buku Induk
   * @returns {Promise<Object>}
   */
  async getStatistics() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const total = localBukuInduk.length
        const aktif = localBukuInduk.filter((i) => i.status === 'AKTIF').length
        const mutasi = localBukuInduk.filter((i) => i.status === 'MUTASI').length
        const lulus = localBukuInduk.filter((i) => i.status === 'LULUS').length

        resolve({
          status: 'success',
          code: 200,
          message: 'Statistik buku induk berhasil dimuat',
          data: {
            total_siswa: total,
            total_aktif: aktif,
            total_mutasi: mutasi,
            total_lulus: lulus,
            kelengkapan_berkas_persen: 94,
          },
        })
      }, 300)
    })
  },
}

export default bukuIndukService

