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
   * Get Dashboard overview metrics with 3 attendance categories (Madin, Sholat, Ngaji)
   */
  async getDashboardSummary() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const totalSantri = 345

        // Calculate rate helper
        const calculateRate = (statusField) => {
          const list = localPresensi.map((p) => p[statusField] || p.status || 'HADIR')
          const hadir = list.filter((s) => s === 'HADIR').length
          const sakit = list.filter((s) => s === 'SAKIT').length
          const izin = list.filter((s) => s === 'IZIN').length
          const alpha = list.filter((s) => s === 'ALPHA').length
          const total = hadir + sakit + izin + alpha || 1
          const rate = Math.round((hadir / total) * 100)
          return { hadir, sakit, izin, alpha, rate }
        }

        const madinStats = calculateRate('status_madin')
        const sholatStats = calculateRate('status_sholat')
        const ngajiStats = calculateRate('status_ngaji')

        // Overall stats
        const hadirCount = madinStats.hadir || 335
        const sakitCount = madinStats.sakit || 4
        const izinCount = madinStats.izin || 4
        const alphaCount = madinStats.alpha || 2
        const attendanceRate = Math.round((madinStats.rate + sholatStats.rate + ngajiStats.rate) / 3) || 97

        const pendingIzin = localPerizinan.filter((i) => i.status === 'MENUNGGU').length
        const activeIzin = localPerizinan.filter((i) => i.status === 'DISETUJUI').length

        resolve({
          status: 'success',
          code: 200,
          data: {
            totalSantri,
            hadirCount,
            sakitCount,
            izinCount,
            alphaCount,
            attendanceRate,
            pendingIzin,
            activeIzin,
            madinStats: { ...madinStats, rate: madinStats.rate || 98 },
            sholatStats: { ...sholatStats, rate: sholatStats.rate || 96 },
            ngajiStats: { ...ngajiStats, rate: ngajiStats.rate || 97 },
            kegiatanHariIni: localKegiatan,
          },
        })
      }, 200)
    })
  },

  /**
   * Get list of activities by category (MADIN | SHOLAT | NGAJI)
   */
  async getKegiatanByTipe(tipe = 'MADIN') {
    return new Promise((resolve) => {
      setTimeout(() => {
        const filtered = localKegiatan.filter((k) => k.kategori === tipe)
        resolve({
          status: 'success',
          code: 200,
          data: filtered,
        })
      }, 100)
    })
  },

  /**
   * Get attendance records for specific category (MADIN, SHOLAT, NGAJI) and filters
   */
  async getPresensiHarian(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const { tipe = 'MADIN', kelas, kelompok, kamar, status, search, kegiatan_id } = params

        let list = [...localPresensi]

        // Ensure all students from bukuIndukMock exist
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
                status_madin: 'HADIR',
                status_sholat: 'HADIR',
                status_ngaji: 'HADIR',
                materi_ngaji: 'Kitab Safinatun Najah hal. 10',
                status: 'HADIR',
                waktu_catat: '16:00 WIB',
                keterangan: 'Hadir',
              })
            }
          })
          localPresensi = list
          saveStorage(STORAGE_PRESENSI_KEY, localPresensi)
        }

        // Map status based on requested category
        const statusKey = tipe === 'SHOLAT' ? 'status_sholat' : tipe === 'NGAJI' ? 'status_ngaji' : 'status_madin'
        let mapped = list.map((item) => ({
          ...item,
          status: item[statusKey] || item.status || 'HADIR',
        }))

        // Filter by Kelas Madin (for MADIN)
        if (kelas && kelas !== 'SEMUA') {
          mapped = mapped.filter((item) => item.kelas_madin === kelas)
        }

        // Filter by Kelompok Belajar (for NGAJI)
        if (kelompok && kelompok !== 'SEMUA') {
          mapped = mapped.filter((item) => item.kelompok_belajar === kelompok)
        }

        // Filter by Kamar / Komplek (for SHOLAT)
        if (kamar && kamar !== 'SEMUA') {
          mapped = mapped.filter((item) => (item.kamar_pondok || '').includes(kamar))
        }

        // Filter by Status
        if (status && status !== 'SEMUA') {
          mapped = mapped.filter((item) => item.status === status)
        }

        // Filter by Search Query
        if (search) {
          const q = search.toLowerCase().trim()
          mapped = mapped.filter(
            (item) =>
              item.nama_lengkap.toLowerCase().includes(q) ||
              item.nomor_induk.toLowerCase().includes(q) ||
              (item.kamar_pondok && item.kamar_pondok.toLowerCase().includes(q))
          )
        }

        resolve({
          status: 'success',
          code: 200,
          data: mapped,
        })
      }, 200)
    })
  },

  /**
   * Save attendance for specific category
   */
  async savePresensiHarian(records, tipe = 'MADIN') {
    return new Promise((resolve) => {
      setTimeout(() => {
        const statusKey = tipe === 'SHOLAT' ? 'status_sholat' : tipe === 'NGAJI' ? 'status_ngaji' : 'status_madin'

        records.forEach((rec) => {
          const idx = localPresensi.findIndex(
            (item) => item.santri_id === rec.santri_id || item.id === rec.id
          )
          if (idx !== -1) {
            localPresensi[idx] = {
              ...localPresensi[idx],
              ...rec,
              [statusKey]: rec.status,
            }
          } else {
            localPresensi.push({
              ...rec,
              [statusKey]: rec.status,
            })
          }
        })
        saveStorage(STORAGE_PRESENSI_KEY, localPresensi)
        resolve({
          status: 'success',
          code: 200,
          message: `Berhasil menyimpan ${tipe} untuk ${records.length} santri.`,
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
      }, 200)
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
      }, 250)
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
      }, 200)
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
      }, 200)
    })
  },

  /**
   * Get attendance recap statistics supporting filtering by category (SEMUA | MADIN | SHOLAT | NGAJI)
   */
  async getRekapitulasi(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const { tipe = 'SEMUA', kelas, search } = params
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
      }, 200)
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
      }, 200)
    })
  },
}

export default absensiService
