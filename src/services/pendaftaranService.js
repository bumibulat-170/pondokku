import pendaftaranMock from '@/mocks/pendaftaran.json'

// Local state copy for mock sessions
let localPendaftaran = Array.isArray(pendaftaranMock?.data) ? [...pendaftaranMock.data] : []

export const pendaftaranService = {
  /**
   * Fetch all pendaftar records
   * @param {Object} params - { search, status }
   * @returns {Promise<Object>} API envelope response
   */
  async getAll(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let results = [...localPendaftaran]
        const { search, status } = params

        if (search) {
          const q = String(search).trim().toLowerCase()
          results = results.filter((item) => {
            const nama = String(item?.nama_lengkap || '').toLowerCase()
            const reg = String(item?.no_registrasi || '').toLowerCase()
            const nik = String(item?.nik || '').toLowerCase()
            const asal = String(item?.sekolah_asal || '').toLowerCase()
            const tujuan = String(item?.sekolah_tujuan || '').toLowerCase()
            return (
              nama.includes(q) ||
              reg.includes(q) ||
              nik.includes(q) ||
              asal.includes(q) ||
              tujuan.includes(q)
            )
          })
        }

        if (status && status !== 'SEMUA') {
          results = results.filter((item) => item?.status_verifikasi === status)
        }

        resolve({
          status: 'success',
          code: 200,
          message: 'Data calon pendaftar berhasil dimuat',
          data: results,
        })
      }, 300)
    })
  },

  /**
   * Quick status check by NIK or No Registrasi for Public Landing Page
   * @param {string} query
   * @returns {Promise<Object>} API envelope response
   */
  async checkStatus(query) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const q = String(query || '').trim().toLowerCase()
        if (!q) {
          reject({
            status: 'error',
            code: 422,
            message: 'Nomor registrasi atau NIK wajib diisi.',
          })
          return
        }

        const match = localPendaftaran.find((item) => {
          const reg = String(item?.no_registrasi || '').toLowerCase()
          const nik = String(item?.nik || '').toLowerCase()
          return reg === q || nik === q
        })

        if (!match) {
          reject({
            status: 'error',
            code: 404,
            message: 'Data pendaftaran tidak ditemukan. Pastikan NIK atau No. Registrasi sudah benar.',
          })
          return
        }

        resolve({
          status: 'success',
          code: 200,
          message: 'Data pendaftaran ditemukan',
          data: match,
        })
      }, 400)
    })
  },

  /**
   * Submit new registration from Landing Page modal or registration form
   * @param {Object} payload
   * @returns {Promise<Object>} API envelope response
   */
  async submitRegistration(payload = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const regNumber = `REG2026${String(localPendaftaran.length + 1).padStart(3, '0')}`
        const newItem = {
          id: `reg-${Date.now()}`,
          no_registrasi: regNumber,
          status_verifikasi: 'MENUNGGU',
          tanggal_daftar: new Date().toISOString().split('T')[0],
          ...payload,
        }
        localPendaftaran.unshift(newItem)

        resolve({
          status: 'success',
          code: 201,
          message: 'Pendaftaran berhasil dikirim! Silakan simpan nomor registrasi Anda.',
          data: newItem,
        })
      }, 500)
    })
  },

  /**
   * Update status verifikasi (Setujui / Tolak)
   * @param {string} id
   * @param {'TERVERIFIKASI' | 'DITOLAK' | 'MENUNGGU'} status
   * @returns {Promise<Object>}
   */
  async updateStatus(id, status) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = localPendaftaran.findIndex((item) => item?.id === id)
        if (index === -1) {
          reject({
            status: 'error',
            code: 404,
            message: 'Data pendaftar tidak ditemukan.',
          })
          return
        }

        localPendaftaran[index].status_verifikasi = status
        resolve({
          status: 'success',
          code: 200,
          message: `Status pendaftaran berhasil diubah menjadi ${status}`,
          data: localPendaftaran[index],
        })
      }, 350)
    })
  },

  /**
   * Alias for updateStatus to verify applicant
   */
  async verifyApplicant(id, status) {
    return this.updateStatus(id, status)
  },

  /**
   * Update calon santri data
   * @param {string} id
   * @param {Object} payload
   * @returns {Promise<Object>}
   */
  async update(id, payload) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = localPendaftaran.findIndex((item) => item?.id === id)
        if (index === -1) {
          reject({
            status: 'error',
            code: 404,
            message: `Data calon santri dengan ID ${id} tidak ditemukan.`,
          })
          return
        }
        localPendaftaran[index] = { ...localPendaftaran[index], ...payload }
        resolve({
          status: 'success',
          code: 200,
          message: 'Data calon santri berhasil diperbarui',
          data: localPendaftaran[index],
        })
      }, 350)
    })
  },

  /**
   * Delete calon santri data
   * @param {string} id
   * @returns {Promise<Object>}
   */
  async delete(id) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = localPendaftaran.findIndex((item) => item?.id === id)
        if (index === -1) {
          reject({
            status: 'error',
            code: 404,
            message: `Data calon santri dengan ID ${id} tidak ditemukan.`,
          })
          return
        }
        const deleted = localPendaftaran.splice(index, 1)[0]
        resolve({
          status: 'success',
          code: 200,
          message: 'Data calon santri berhasil dihapus',
          data: deleted,
        })
      }, 350)
    })
  },

  /**
   * Summary stats for Pendaftaran
   * @returns {Promise<Object>}
   */
  async getStatistics() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const total = localPendaftaran.length
        const menunggu = localPendaftaran.filter((i) => i?.status_verifikasi === 'MENUNGGU').length
        const terverifikasi = localPendaftaran.filter((i) => i?.status_verifikasi === 'TERVERIFIKASI').length
        const ditolak = localPendaftaran.filter((i) => i?.status_verifikasi === 'DITOLAK').length

        resolve({
          status: 'success',
          code: 200,
          message: 'Statistik pendaftaran berhasil dimuat',
          data: {
            total_pendaftar: total,
            menunggu_verifikasi: menunggu,
            terverifikasi: terverifikasi,
            ditolak: ditolak,
            periode_aktif: 'Tahun Ajaran 2026/2027',
          },
        })
      }, 300)
    })
  },
}

export default pendaftaranService
