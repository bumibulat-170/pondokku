import bukuIndukMock from '@/mocks/buku-induk.json'
import santriMadinMock from '@/mocks/santri-madin.json'
import guruMock from '@/mocks/guru.json'

const STORAGE_SANTRI_KEY = 'buku_induk_santri_records_v2'
const STORAGE_GURU_KEY = 'buku_induk_guru_records_v2'

const LEGACY_CLASS_MAP = {
  'Sifir Awal B PI': 'Sifir Awal F PI',
  'Sifir Tsani PI': 'Sifir Tsani F PI',
  'Sifir Tsani PA': 'Sifir Tsani A PA',
  '1 Ula A PA': 'Sifir Awal C PA',
  '1 Ula B PI': 'Sifir Awal G PI',
  '2 Ula PA': 'Sifir Tsani B PA',
  '2 Ula PI': 'Sifir Tsani G PI',
  '1 Wustho PA': 'Sifir Tsalis A PA',
  '1 Wustho PI': 'Sifir Tsalis D PI',
  '2 Wustho PA': 'Sifir Robi\' A PA',
  '2 Wustho PI': 'Sifir Robi\' C PI',
  '1 Ulya PA': 'Sifir Khomis A PA',
  '1 Ulya PI': 'Sifir Khomis C PI',
}

const LEGACY_KELOMPOK_MAP = {
  'Kelompok Sifir Awal (Tahsin & Pegon)': 'Ngaji Sore Tahsin & Pegon Putra',
  'Kelompok Sifir Tsani (I\'dadiyah)': '',
  'Halaqah Kitab Safinatun Najah': 'Ngaji Sore Safinatun Najah Putra',
  'Halaqah Kitab Fathul Qorib': 'Ngaji Subuh Fathul Qorib Putra',
  'Halaqah Kitab Jurumiyah': '',
  'Halaqah Kitab Al-Imrithi': 'Ngaji Sore Akhlaqul Banat Putri',
  'Halaqah Kitab Ta\'limul Muta\'allim': 'Ngaji Subuh Riyadlus Sholihin Putri',
  'Halaqah Tahfidz Al-Qur\'an Juz 1-5': 'Ngaji Subuh Tahfidz & Tajwid Putri',
}

const normalizeSantriRecord = (s) => {
  const mappedKelas = LEGACY_CLASS_MAP[s.kelas_madin] || s.kelas_madin || 'Sifir Awal A PA'
  let mappedKelompok = s.kelompok_belajar
  if (Object.prototype.hasOwnProperty.call(LEGACY_KELOMPOK_MAP, s.kelompok_belajar)) {
    mappedKelompok = LEGACY_KELOMPOK_MAP[s.kelompok_belajar]
    if (s.jenis_kelamin === 'P' && mappedKelompok.includes('Putra')) {
      mappedKelompok = 'Ngaji Sore Tahsin & Pegon Putri'
    }
    if (s.jenis_kelamin === 'L' && mappedKelompok.includes('Putri')) {
      mappedKelompok = 'Ngaji Subuh Tahfidz Al-Qur\'an Putra'
    }
  }
  const nomorInduk = String(s.nomor_induk || '').trim()
  return {
    tempat_lahir: 'Gresik',
    tanggal_lahir: '2011-05-12',
    desa: 'Bungah',
    kecamatan: 'Bungah',
    kabupaten: 'Gresik',
    provinsi: 'Jawa Timur',
    alamat: 'Asrama Pondok Pesantren Qomaruddin Sampurnan',
    nama_ayah: 'Wali Santri',
    telepon_wali: '0856-4531-2755',
    ...s,
    kelas_madin: mappedKelas,
    kelas_rombel: mappedKelas,
    kelompok_belajar: mappedKelompok ?? '',
    kts_code: s.kts_code || `KTS-PPQ-${nomorInduk}`,
  }
}

const buildDefaultSantriList = () => {
  const combined = [...bukuIndukMock.data, ...santriMadinMock.data]
  return combined.map(normalizeSantriRecord)
}

const initLocalBukuInduk = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = localStorage.getItem(STORAGE_SANTRI_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    }
  } catch (err) {
    console.warn('[bukuIndukService] Gagal memuat santri dari localStorage:', err)
  }
  return buildDefaultSantriList()
}

const initLocalGuru = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = localStorage.getItem(STORAGE_GURU_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    }
  } catch (err) {
    console.warn('[bukuIndukService] Gagal memuat guru dari localStorage:', err)
  }
  return [...guruMock.data]
}

let localBukuInduk = initLocalBukuInduk()
let localGuru = initLocalGuru()

const persistState = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(STORAGE_SANTRI_KEY, JSON.stringify(localBukuInduk))
    }
  } catch (err) {
    console.warn('[bukuIndukService] Gagal menyimpan santri ke localStorage:', err)
  }
}

const persistGuruState = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(STORAGE_GURU_KEY, JSON.stringify(localGuru))
    }
  } catch (err) {
    console.warn('[bukuIndukService] Gagal menyimpan guru ke localStorage:', err)
  }
}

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
          localBukuInduk[idx] = normalizeSantriRecord({ ...localBukuInduk[idx], ...spmb })
        } else {
          localBukuInduk.unshift(
            normalizeSantriRecord({
              id: spmb.id || 'bi-1000',
              nomor_induk: spmb.nomor_induk || '2026000',
              status: 'AKTIF',
              tahun_masuk: '2026',
              ...spmb,
            })
          )
        }
        persistState()
      }
    }
  } catch (err) {
    console.warn('PSB Sync notice:', err)
  }
}
syncWithSPMB()

let localMutasi = [
  {
    id: 'mut-001',
    nomor_surat: '421.3/088/PONDOK/2025',
    santri_id: 'bi-1003',
    nama_santri: 'NABILA YASMIN KHILWA AZZAHWA',
    nomor_induk: '2026003',
    jenis_mutasi: 'MUTASI_KELUAR',
    tanggal_mutasi: '2025-01-15',
    sekolah_tujuan: 'SMA Negeri 1 Surabaya',
    alasan: 'Mengikuti domisili kepindahan orang tua ke luar kota',
    keterangan: 'Surat keterangan pindah sekolah telah diterbitkan resmi.',
  },
  {
    id: 'mut-002',
    nomor_surat: '421.3/014/PONDOK/2025',
    santri_id: 'mdn-017',
    nama_santri: 'SAIFUL ANAM',
    nomor_induk: '1532',
    jenis_mutasi: 'MUTASI_MASUK',
    tanggal_mutasi: '2025-07-20',
    sekolah_asal: 'Pondok Pesantren Al-Hikmah Lamongan',
    alasan: 'Melanjutkan jenjang diniyah dan sekolah formal di PP. Qomaruddin',
    keterangan: 'Berkas raport dan surat pindah telah diverifikasi lengkap.',
  },
]

export const bukuIndukService = {
  async getAll(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        syncWithSPMB()
        let results = [...localBukuInduk]
        const { search, status, tahun_masuk, kategori_santri, kelas_madin, kelompok_belajar } = params

        if (search) {
          const q = String(search).trim().toLowerCase()
          results = results.filter(
            (item) =>
              String(item?.nama_lengkap || '').toLowerCase().includes(q) ||
              String(item?.nomor_induk || '').toLowerCase().includes(q) ||
              String(item?.kts_code || '').toLowerCase().includes(q) ||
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

        if (kelas_madin && kelas_madin !== 'SEMUA') {
          results = results.filter((item) => item.kelas_madin === kelas_madin)
        }

        if (kelompok_belajar && kelompok_belajar !== 'SEMUA') {
          results = results.filter((item) => item.kelompok_belajar === kelompok_belajar)
        }

        resolve({
          status: 'success',
          code: 200,
          message: 'Data buku induk berhasil dimuat',
          data: results,
        })
      }, 200)
    })
  },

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
      }, 180)
    })
  },

  async create(payload) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const nextId = localBukuInduk.length + 1
        const nomorInduk = payload.nomor_induk || `2026${String(nextId).padStart(3, '0')}`
        const newItem = normalizeSantriRecord({
          id: `bi-${Date.now()}`,
          nomor_induk: nomorInduk,
          kts_code: `KTS-PPQ-${nomorInduk}`,
          status: payload.status || 'AKTIF',
          tahun_masuk: payload.tahun_masuk || '2026',
          ...payload,
        })
        localBukuInduk.unshift(newItem)
        persistState()
        resolve({
          status: 'success',
          code: 201,
          message: 'Data buku induk santri berhasil ditambahkan',
          data: newItem,
        })
      }, 250)
    })
  },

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
        const merged = { ...localBukuInduk[index], ...payload }
        merged.kts_code = `KTS-PPQ-${merged.nomor_induk}`
        localBukuInduk[index] = merged
        persistState()
        resolve({
          status: 'success',
          code: 200,
          message: 'Data buku induk santri berhasil diperbarui',
          data: localBukuInduk[index],
        })
      }, 250)
    })
  },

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
        persistState()
        resolve({
          status: 'success',
          code: 200,
          message: 'Data buku induk santri berhasil dihapus',
          data: deleted,
        })
      }, 200)
    })
  },

  async assignSantriKelas(santriIds = [], targetKelas = '') {
    return new Promise((resolve) => {
      setTimeout(() => {
        let count = 0
        localBukuInduk = localBukuInduk.map((s) => {
          if (santriIds.includes(s.id)) {
            count++
            return {
              ...s,
              kelas_madin: targetKelas,
              kelas_rombel: targetKelas,
            }
          }
          return s
        })
        persistState()
        resolve({
          status: 'success',
          code: 200,
          message: `Berhasil menempatkan ${count} santri ke kelas ${targetKelas}`,
          data: { count, targetKelas },
        })
      }, 200)
    })
  },

  async removeSantriKelas(santriIds = []) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let count = 0
        localBukuInduk = localBukuInduk.map((s) => {
          if (santriIds.includes(s.id)) {
            count++
            return {
              ...s,
              kelas_madin: '',
              kelas_rombel: '',
            }
          }
          return s
        })
        persistState()
        resolve({
          status: 'success',
          code: 200,
          message: `Berhasil mengeluarkan ${count} santri dari kelas`,
          data: { count },
        })
      }, 200)
    })
  },

  async assignSantriKelompok(santriIds = [], targetKelompok = '') {
    return new Promise((resolve) => {
      setTimeout(() => {
        let count = 0
        localBukuInduk = localBukuInduk.map((s) => {
          if (santriIds.includes(s.id)) {
            count++
            return {
              ...s,
              kelompok_belajar: targetKelompok,
            }
          }
          return s
        })
        persistState()
        resolve({
          status: 'success',
          code: 200,
          message: `Berhasil menempatkan ${count} santri ke kelompok ${targetKelompok}`,
          data: { count, targetKelompok },
        })
      }, 200)
    })
  },

  async removeSantriKelompok(santriIds = []) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let count = 0
        localBukuInduk = localBukuInduk.map((s) => {
          if (santriIds.includes(s.id)) {
            count++
            return {
              ...s,
              kelompok_belajar: '',
            }
          }
          return s
        })
        persistState()
        resolve({
          status: 'success',
          code: 200,
          message: `Berhasil mengeluarkan ${count} santri dari kelompok belajar`,
          data: { count },
        })
      }, 200)
    })
  },

  // Master Guru / Asatidz (Terintegrasi ke Modul Absensi)
  async getAllGuru(params = {}) {
    return new Promise((resolve) => {
      setTimeout(() => {
        let results = [...localGuru]
        const { search, status } = params
        if (search) {
          const q = String(search).trim().toLowerCase()
          results = results.filter(
            (g) =>
              String(g.nama || '').toLowerCase().includes(q) ||
              String(g.kode_guru || '').toLowerCase().includes(q) ||
              String(g.nip || '').toLowerCase().includes(q) ||
              String(g.mapel || '').toLowerCase().includes(q) ||
              String(g.jabatan || '').toLowerCase().includes(q)
          )
        }
        if (status && status !== 'SEMUA') {
          results = results.filter((g) => g.status === status)
        }
        resolve({
          status: 'success',
          code: 200,
          message: 'Data guru dan asatidz berhasil dimuat',
          data: results,
        })
      }, 180)
    })
  },

  async createGuru(payload) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const nextNum = localGuru.length + 1
        const newGuru = {
          id: `gr-${Date.now()}`,
          kode_guru: payload.kode_guru || `G${nextNum}`,
          nip: payload.nip || `PPQ-MDN-${String(nextNum).padStart(3, '0')}`,
          status: payload.status || 'AKTIF',
          total_jam: Number(payload.total_jam) || 4,
          ...payload,
        }
        localGuru.unshift(newGuru)
        persistGuruState()
        resolve({
          status: 'success',
          code: 201,
          message: 'Data guru berhasil ditambahkan',
          data: newGuru,
        })
      }, 220)
    })
  },

  async updateGuru(id, payload) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const idx = localGuru.findIndex((g) => g.id === id)
        if (idx === -1) {
          reject({ status: 'error', code: 404, message: 'Data guru tidak ditemukan' })
          return
        }
        localGuru[idx] = { ...localGuru[idx], ...payload }
        persistGuruState()
        resolve({
          status: 'success',
          code: 200,
          message: 'Data guru berhasil diperbarui',
          data: localGuru[idx],
        })
      }, 220)
    })
  },

  async deleteGuru(id) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const idx = localGuru.findIndex((g) => g.id === id)
        if (idx === -1) {
          reject({ status: 'error', code: 404, message: 'Data guru tidak ditemukan' })
          return
        }
        const removed = localGuru.splice(idx, 1)[0]
        persistGuruState()
        resolve({
          status: 'success',
          code: 200,
          message: 'Data guru berhasil dihapus',
          data: removed,
        })
      }, 200)
    })
  },

  async getStatistics() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const aktifCount = localBukuInduk.filter((s) => s.status === 'AKTIF').length
        resolve({
          status: 'success',
          code: 200,
          message: 'Statistik buku induk berhasil dimuat',
          data: {
            tahun_ajaran: '2025/2026',
            total_siswa: aktifCount,
            total_guru: localGuru.length,
            total_kelas: 39,
            alumni_lulus: 196,
            siswa_keluar: 37,
            total_santri: localBukuInduk.length,
            total_aktif: aktifCount,
            total_baru: 84,
            total_mutasi: 37,
            total_lulus: 196,
            kelengkapan_berkas_persen: 96,
          },
        })
      }, 200)
    })
  },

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
      }, 200)
    })
  },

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

        if (payload.jenis_mutasi === 'MUTASI_KELUAR' && payload.santri_id) {
          const studentIndex = localBukuInduk.findIndex((s) => s.id === payload.santri_id)
          if (studentIndex !== -1) {
            localBukuInduk[studentIndex].status = 'MUTASI'
            persistState()
          }
        }

        resolve({
          status: 'success',
          code: 201,
          message: 'Catatan mutasi berhasil ditambahkan',
          data: newMutasi,
        })
      }, 250)
    })
  },

  async getRecentActivities() {
    return new Promise((resolve) => {
      setTimeout(() => {
        const recent = localBukuInduk.slice(0, 5).map((item, idx) => ({
          ...item,
          waktu: `${idx * 15 + 10} menit yang lalu`,
          keterangan: 'Pembaruan data induk oleh Petugas Administrasi',
        }))

        resolve({
          status: 'success',
          code: 200,
          message: 'Aktivitas terbaru berhasil dimuat',
          data: recent,
        })
      }, 180)
    })
  },
}

export default bukuIndukService
