import absensiMock from '@/mocks/absensi.json'
import bukuIndukMock from '@/mocks/buku-induk.json'

const STORAGE_PRESENSI_KEY = 'absensi_harian_records'
const STORAGE_PERIZINAN_KEY = 'absensi_perizinan_records'
const STORAGE_PENGATURAN_KEY = 'absensi_pengaturan_config'

// Helper to init localStorage
const loadStorage = (key, fallback) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = localStorage.getItem(key)
      if (stored) return JSON.parse(stored)
    }
  } catch (err) {
    console.warn('[absensiService] Gagal memuat storage:', key, err)
  }
  return fallback
}

const saveStorage = (key, data) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(key, JSON.stringify(data))
    }
  } catch (err) {
    console.warn('[absensiService] Gagal menyimpan storage:', key, err)
  }
}

// In-memory states
let localPresensi = loadStorage(STORAGE_PRESENSI_KEY, [...absensiMock.data.presensiHariIni])
let localPerizinan = loadStorage(STORAGE_PERIZINAN_KEY, [...absensiMock.data.perizinanSantri])
let localPengaturan = loadStorage(STORAGE_PENGATURAN_KEY, { ...absensiMock.data.pengaturanPresensi })
let localKegiatan = [...absensiMock.data.kegiatanWajib]

export const absensiService = {
  /**
   * Get Dashboard overview metrics
   */
  async getDashboardSummary() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const totalSantri = 345
        const hadirCount = localPresensi.filter((p) => p.status === 'HADIR').length
        const sakitCount = localPresensi.filter((p) => p.status === 'SAKIT').length
        const izinCount = localPresensi.filter((p) => p.status === 'IZIN').length
        const alphaCount = localPresensi.filter((p) => p.status === 'ALPHA').length

        // Calculated attendance percentage
        const totalRecorded = hadirCount + sakitCount + izinCount + alphaCount || 1
        const attendanceRate = Math.round((hadirCount / totalRecorded) * 100)

        // Count pending leave requests
        const pendingIzin = localPerizinan.filter((i) => i.status === 'MENUNGGU').length
        const activeIzin = localPerizinan.filter((i) => i.status === 'DISETUJUI').length

        resolve({
          status: 'success',
          code: 200,
          data: {
            totalSantri,
            hadirCount: hadirCount || 335,
            sakitCount: sakitCount || 4,
            izinCount: izinCount || activeIzin || 4,
            alphaCount: alphaCount || 2,
            attendanceRate: attendanceRate || 97,
            pendingIzin,
            activeIzin,
            kegiatanHariIni: localKegiatan,
          },
        })
      }, 200)
    })
  },

  /**
   * Get attendance records for a specific session & filters
   */
  async getPresensiHarian(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const { kelas, kelompok, status, search, kegiatan_id } = params

        // Ensure all students from buku induk mock exist in presensi records
        let list = [...localPresensi]

        // If localPresensi is small, seed with available bukuIndukMock data
        if (list.length < bukuIndukMock.data.length) {
          const existingIds = list.map((p) => p.santri_id || p.id)
          bukuIndukMock.data.forEach((s) => {
            if (!existingIds.includes(s.id)) {
              list.push({
                id: `pres-${s.id}`,
                santri_id: s.id,
                nomor_induk: s.nomor_induk,
                nama_lengkap: s.nama_lengkap,
                jenis_kelamin: s.jenis_kelamin,
                kelas_madin: s.kelas_madin || s.kelas_rombel || 'Sifir Awal A PA',
                kelompok_belajar: s.kelompok_belajar || 'Kelompok Sifir Awal (Tahsin & Pegon)',
                kamar_pondok: s.kamar_pondok || 'Komplek Al-Fattah / Kamar A.01',
                status: 'HADIR',
                waktu_catat: '16:00 WIB',
                keterangan: '',
              })
            }
          })
          localPresensi = list
          saveStorage(STORAGE_PRESENSI_KEY, localPresensi)
        }

        // Apply filters
        if (kelas && kelas !== 'SEMUA') {
          list = list.filter((p) => p.kelas_madin === kelas)
        }
        if (kelompok && kelompok !== 'SEMUA') {
          list = list.filter((p) => p.kelompok_belajar === kelompok)
        }
        if (status && status !== 'SEMUA') {
          list = list.filter((p) => p.status === status)
        }
        if (search) {
          const q = search.toLowerCase().trim()
          list = list.filter(
            (p) =>
              p.nama_lengkap.toLowerCase().includes(q) ||
              p.nomor_induk.toLowerCase().includes(q) ||
              (p.kamar_pondok && p.kamar_pondok.toLowerCase().includes(q))
          )
        }

        resolve({
          status: 'success',
          code: 200,
          data: list,
        })
      }, 250)
    })
  },

  /**
   * Bulk save attendance entries
   */
  async savePresensiHarian(records = []) {
    return new Promise((resolve) => {
      setTimeout(() => {
        records.forEach((rec) => {
          const idx = localPresensi.findIndex(
            (p) => p.id === rec.id || p.santri_id === rec.santri_id
          )
          if (idx !== -1) {
            localPresensi[idx] = { ...localPresensi[idx], ...rec }
          } else {
            localPresensi.push(rec)
          }
        })
        saveStorage(STORAGE_PRESENSI_KEY, localPresensi)
        resolve({
          status: 'success',
          code: 200,
          message: `Berhasil menyimpan presensi untuk ${records.length} santri.`,
        })
      }, 300)
    })
  },

  /**
   * Get leave permission tickets
   */
  async getPerizinan(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let list = [...localPerizinan]
        const { status, search, jenis } = params

        if (status && status !== 'SEMUA') {
          list = list.filter((item) => item.status === status)
        }
        if (jenis && jenis !== 'SEMUA') {
          list = list.filter((item) => item.jenis_izin === jenis)
        }
        if (search) {
          const q = search.toLowerCase().trim()
          list = list.filter(
            (item) =>
              item.nama_santri.toLowerCase().includes(q) ||
              item.nomor_induk.toLowerCase().includes(q) ||
              item.nomor_surat.toLowerCase().includes(q) ||
              item.penjemput.toLowerCase().includes(q)
          )
        }

        resolve({
          status: 'success',
          code: 200,
          data: list,
        })
      }, 250)
    })
  },

  /**
   * Create new leave permission ticket
   */
  async createPerizinan(payload) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const nextNum = localPerizinan.length + 91
        const newItem = {
          id: `iz-${Date.now()}`,
          nomor_surat: `SIP/PPQ/2026/0${nextNum}`,
          status: 'MENUNGGU',
          ...payload,
        }
        localPerizinan.unshift(newItem)
        saveStorage(STORAGE_PERIZINAN_KEY, localPerizinan)
        resolve({
          status: 'success',
          code: 201,
          message: 'Surat perizinan santri berhasil dibuat.',
          data: newItem,
        })
      }, 300)
    })
  },

  /**
   * Update leave permission ticket
   */
  async updatePerizinan(id, payload) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const idx = localPerizinan.findIndex((item) => item.id === id)
        if (idx === -1) {
          reject(new Error('Data perizinan tidak ditemukan'))
          return
        }
        localPerizinan[idx] = { ...localPerizinan[idx], ...payload }
        saveStorage(STORAGE_PERIZINAN_KEY, localPerizinan)
        resolve({
          status: 'success',
          code: 200,
          message: 'Surat perizinan santri berhasil diperbarui.',
          data: localPerizinan[idx],
        })
      }, 250)
    })
  },

  /**
   * Delete leave permission ticket
   */
  async deletePerizinan(id) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const idx = localPerizinan.findIndex((item) => item.id === id)
        if (idx === -1) {
          reject(new Error('Data perizinan tidak ditemukan'))
          return
        }
        const deleted = localPerizinan.splice(idx, 1)[0]
        saveStorage(STORAGE_PERIZINAN_KEY, localPerizinan)
        resolve({
          status: 'success',
          code: 200,
          message: 'Surat perizinan berhasil dihapus.',
          data: deleted,
        })
      }, 250)
    })
  },

  /**
   * Get attendance recap statistics
   */
  async getRekapitulasi(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const { kelas, search } = params
        let list = bukuIndukMock.data.map((s, idx) => {
          const totalPertemuan = 40
          const sakit = (idx % 5 === 0) ? 2 : (idx % 7 === 0) ? 1 : 0
          const izin = (idx % 4 === 0) ? 2 : 0
          const alpha = (idx === 6) ? 2 : (idx === 1) ? 1 : 0
          const hadir = totalPertemuan - (sakit + izin + alpha)
          const persentase = Math.round((hadir / totalPertemuan) * 100)

          return {
            id: s.id,
            nomor_induk: s.nomor_induk,
            nama_lengkap: s.nama_lengkap,
            jenis_kelamin: s.jenis_kelamin,
            kelas_madin: s.kelas_madin || s.kelas_rombel || 'Sifir Awal A PA',
            kelompok_belajar: s.kelompok_belajar || 'Kelompok Sifir Awal',
            kamar_pondok: s.kamar_pondok || 'Komplek Al-Fattah / Kamar A.01',
            total_pertemuan: totalPertemuan,
            hadir,
            sakit,
            izin,
            alpha,
            persentase,
            kategori_disiplin: persentase >= 95 ? 'Sangat Baik' : persentase >= 85 ? 'Baik' : 'Peringatan',
          }
        })

        if (kelas && kelas !== 'SEMUA') {
          list = list.filter((item) => item.kelas_madin === kelas)
        }
        if (search) {
          const q = search.toLowerCase().trim()
          list = list.filter(
            (item) =>
              item.nama_lengkap.toLowerCase().includes(q) ||
              item.nomor_induk.toLowerCase().includes(q)
          )
        }

        resolve({
          status: 'success',
          code: 200,
          data: list,
        })
      }, 250)
    })
  },

  /**
   * Get settings
   */
  async getPengaturan() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          status: 'success',
          code: 200,
          data: localPengaturan,
        })
      }, 150)
    })
  },

  /**
   * Save settings
   */
  async savePengaturan(payload) {
    return new Promise((resolve) => {
      setTimeout(() => {
        localPengaturan = { ...localPengaturan, ...payload }
        saveStorage(STORAGE_PENGATURAN_KEY, localPengaturan)
        resolve({
          status: 'success',
          code: 200,
          message: 'Konfigurasi aturan presensi berhasil disimpan.',
          data: localPengaturan,
        })
      }, 250)
    })
  },
}

export default absensiService
