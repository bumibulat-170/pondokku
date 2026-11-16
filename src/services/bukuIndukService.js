import bukuIndukMock from '@/mocks/buku-induk.json'

// Local state copy for mock mutations during user session
let localBukuInduk = [...bukuIndukMock.data]

// Function to sync dynamically with PSB / SPMB portal state
const syncWithSPMB = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem('sync_psb_buku_induk') || localStorage.getItem('sync_spmb_buku_induk')
      if (raw) {
        const spmb = JSON.parse(raw)
        const idx = localBukuInduk.findIndex(
          (item) => item.nik === spmb.nik || item.nomor_induk === spmb.nomor_induk || item.id === spmb.id
        )
        if (idx !== -1) {
          localBukuInduk[idx] = { ...localBukuInduk[idx], ...spmb }
        } else {
          localBukuInduk.unshift({
            id: spmb.id || 'bi-1000',
            nomor_induk: spmb.nomor_induk || '2026000',
            status: 'AKTIF',
            tahun_masuk: '2026',
            ...spmb,
          })
        }
      }
    }
  } catch (err) {
    console.warn('PSB Sync notice:', err)
  }
}
syncWithSPMB()

// Mock mutasi records
let localMutasi = [
  {
    id: 'mut-001',
    nomor_surat: '421.3/088/PONDOK/2025',
    santri_id: 'bi-1003',
    nama_santri: 'Dimas Aditya Nugroho',
    nomor_induk: '2024089',
    jenis_mutasi: 'MUTASI_KELUAR',
    tanggal_mutasi: '2025-01-15',
    sekolah_tujuan: 'SMA Negeri 1 Surabaya',
    alasan: 'Mengikuti domisili kepindahan orang tua ke luar kota',
    keterangan: 'Surat keterangan pindah sekolah telah diterbitkan resmi.',
  },
  {
    id: 'mut-002',
    nomor_surat: '421.3/014/PONDOK/2025',
    santri_id: 'bi-1005',
    nama_santri: 'Muhammad Rizky Maulana',
    nomor_induk: '2026005',
    jenis_mutasi: 'MUTASI_MASUK',
    tanggal_mutasi: '2025-07-20',
    sekolah_asal: 'Pondok Pesantren Al-Hikmah Yogyakarta',
    alasan: 'Pindah jenjang aliyah ke pondok pusat',
    keterangan: 'Berkas raport dan surat pindah telah diverifikasi lengkap.',
  },
]

/**
 * Service to handle Buku Induk (Master Book) records and mutasi data.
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
        syncWithSPMB()
        let results = [...localBukuInduk]
        const { search, status, tahun_masuk, kategori_santri } = params

        if (search) {
          const q = String(search).trim().toLowerCase()
          results = results.filter(
            (item) =>
              String(item?.nama_lengkap || '').toLowerCase().includes(q) ||
              String(item?.nomor_induk || '').toLowerCase().includes(q) ||
              String(item?.nisn || '').toLowerCase().includes(q) ||
              String(item?.nik || '').toLowerCase().includes(q) ||
              String(item?.desa || '').toLowerCase().includes(q) ||
              String(item?.kabupaten || '').toLowerCase().includes(q) ||
              String(item?.sekolah_asal || '').toLowerCase().includes(q) ||
              String(item?.kelas_madin || '').toLowerCase().includes(q) ||
              String(item?.kelompok_belajar || '').toLowerCase().includes(q) ||
              String(item?.kategori_santri || '').toLowerCase().includes(q)
          )
        }

        if (status && status !== 'SEMUA') {
          results = results.filter((item) => item.status === status)
        }

        if (tahun_masuk && tahun_masuk !== 'SEMUA') {
          results = results.filter((item) => String(item.tahun_masuk) === String(tahun_masuk))
        }

        if (kategori_santri && kategori_santri !== 'SEMUA') {
          results = results.filter((item) => (item.kategori_santri || 'REGULER') === kategori_santri)
        }

        resolve({
          status: 'success',
          code: 200,
          message: 'Data buku induk berhasil dimuat',
          data: results,
        })
      }, 300)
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
        syncWithSPMB()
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
      }, 200)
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
        const nextId = localBukuInduk.length + 1
        const newItem = {
          id: `bi-${Date.now()}`,
          nomor_induk: payload.nomor_induk || `2026${String(nextId).padStart(3, '0')}`,
          status: payload.status || 'AKTIF',
          tahun_masuk: payload.tahun_masuk || '2026',
          ...payload,
        }
        localBukuInduk.unshift(newItem)
        resolve({
          status: 'success',
          code: 201,
          message: 'Data buku induk santri berhasil ditambahkan',
          data: newItem,
        })
      }, 350)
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
          message: 'Data buku induk santri berhasil diperbarui',
          data: localBukuInduk[index],
        })
      }, 300)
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
          message: 'Data buku induk santri berhasil dihapus',
          data: deleted,
        })
      }, 250)
    })
  },

  /**
   * Get summary dashboard statistics for Buku Induk
   * @returns {Promise<Object>}
   */
  async getStatistics() {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Base statistics synchronized with live institutional data
        const delta = localBukuInduk.length - 5
        const totalSiswa = 301 + (delta > 0 ? delta : 0)

        resolve({
          status: 'success',
          code: 200,
          message: 'Statistik buku induk berhasil dimuat',
          data: {
            tahun_ajaran: '2026/2027',
            total_siswa: totalSiswa,
            total_guru: 41,
            total_kelas: 12,
            alumni_lulus: 196,
            siswa_keluar: 37,
            total_santri: totalSiswa,
            total_aktif: totalSiswa,
            total_baru: 84,
            total_mutasi: 37,
            total_lulus: 196,
            kelengkapan_berkas_persen: 96,
          },
        })
      }, 250)
    })
  },

  /**
   * Get Mutasi Records (Mutasi Masuk & Mutasi Keluar)
   * @param {Object} params - { jenis_mutasi }
   * @returns {Promise<Object>}
   */
  async getMutasiRecords(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let results = [...localMutasi]
        if (params.jenis_mutasi && params.jenis_mutasi !== 'SEMUA') {
          results = results.filter((item) => item.jenis_mutasi === params.jenis_mutasi)
        }

        resolve({
          status: 'success',
          code: 200,
          message: 'Data riwayat mutasi berhasil dimuat',
          data: results,
        })
      }, 250)
    })
  },

  /**
   * Record new mutasi
   * @param {Object} payload
   * @returns {Promise<Object>}
   */
  async createMutasi(payload) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newMutasi = {
          id: `mut-${Date.now()}`,
          nomor_surat: payload.nomor_surat || `421.3/${Math.floor(100 + Math.random() * 900)}/PONDOK/2026`,
          tanggal_mutasi: payload.tanggal_mutasi || new Date().toISOString().split('T')[0],
          ...payload,
        }
        localMutasi.unshift(newMutasi)

        // If mutasi keluar, update student status in Buku Induk to MUTASI
        if (payload.jenis_mutasi === 'MUTASI_KELUAR' && payload.santri_id) {
          const studentIndex = localBukuInduk.findIndex((s) => s.id === payload.santri_id)
          if (studentIndex !== -1) {
            localBukuInduk[studentIndex].status = 'MUTASI'
          }
        }

        resolve({
          status: 'success',
          code: 201,
          message: 'Catatan mutasi berhasil ditambahkan',
          data: newMutasi,
        })
      }, 350)
    })
  },

  /**
   * Get recent 5 activities / updates for dashboard
   * @returns {Promise<Object>}
   */
  async getRecentActivities() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const recent = localBukuInduk.slice(0, 5).map((item, idx) => ({
          ...item,
          waktu: `${idx * 15 + 10} menit yang lalu`,
          keterangan: `Pembaruan data induk oleh Petugas Akademik`,
        }))

        resolve({
          status: 'success',
          code: 200,
          message: 'Aktivitas terbaru berhasil dimuat',
          data: recent,
        })
      }, 200)
    })
  },
}

export default bukuIndukService
