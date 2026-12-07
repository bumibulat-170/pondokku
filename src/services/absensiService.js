import api from '@/services/api'
import absensiMock from '@/mocks/absensi.json'
import { bukuIndukService } from '@/services/bukuIndukService'

const USE_LIVE_API = import.meta.env.VITE_ENABLE_MOCK === 'false'

const unwrapApiError = (err, fallbackMsg = 'Terjadi kesalahan saat berkomunikasi dengan server.') => {
  throw err.response?.data || {
    status: 'error',
    code: err.response?.status || 500,
    message: err.customMessage || err.message || fallbackMsg,
  }
}

const requestLive = async (fn, fallbackMsg) => {
  try {
    const res = await fn()
    return res.data
  } catch (err) {
    unwrapApiError(err, fallbackMsg)
  }
}

const KEYS = {
  MAPEL: 'absensi_master_mapel_v2',
  KELAS: 'absensi_master_kelas_v2',
  KELOMPOK: 'absensi_master_kelompok_v3',
  JADWAL_PELAJARAN: 'absensi_jadwal_pelajaran_v3',
  JADWAL_NGAJI: 'absensi_jadwal_ngaji_v2',
  JADWAL_SHOLAT: 'absensi_jadwal_sholat_v2',
  SHEET_MADIN: 'absensi_sheet_madin_v2',
  SCAN_SHOLAT: 'absensi_scan_sholat_v2',
  SHEET_NGAJI: 'absensi_sheet_ngaji_v2',
  PERIZINAN: 'absensi_perizinan_v2',
  PENGATURAN: 'absensi_pengaturan_v2',
  USERS: 'absensi_users_v2',
}

const loadStorage = (key, fallback) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem(key)
      if (raw) return JSON.parse(raw)
    }
  } catch (err) {
    console.warn('[absensiService] Gagal membaca storage:', key, err)
  }
  return JSON.parse(JSON.stringify(fallback))
}

const saveStorage = (key, value) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(key, JSON.stringify(value))
    }
  } catch (err) {
    console.warn('[absensiService] Gagal menyimpan storage:', key, err)
  }
}

let localMapel = USE_LIVE_API ? [] : loadStorage(KEYS.MAPEL, absensiMock.data.masterMapel || [])
let localKelas = USE_LIVE_API ? [] : loadStorage(KEYS.KELAS, absensiMock.data.masterKelasMadin || [])
let localKelompok = USE_LIVE_API ? [] : loadStorage(KEYS.KELOMPOK, absensiMock.data.masterKelompokBelajar || [])
let localJadwalPelajaran = USE_LIVE_API ? [] : loadStorage(KEYS.JADWAL_PELAJARAN, absensiMock.data.jadwalPelajaran || [])
let localJadwalNgaji = USE_LIVE_API ? [] : loadStorage(KEYS.JADWAL_NGAJI, absensiMock.data.jadwalNgaji || [])
let localJadwalSholat = USE_LIVE_API ? [] : loadStorage(KEYS.JADWAL_SHOLAT, absensiMock.data.jadwalSholat || [])
let localSheetMadin = USE_LIVE_API ? {} : loadStorage(KEYS.SHEET_MADIN, {})
let localScanSholat = USE_LIVE_API ? [] : loadStorage(KEYS.SCAN_SHOLAT, absensiMock.data.logScanSholat || [])
let localSheetNgaji = USE_LIVE_API ? {} : loadStorage(KEYS.SHEET_NGAJI, {})
let localPerizinan = USE_LIVE_API ? [] : loadStorage(KEYS.PERIZINAN, absensiMock.data.perizinanSantri || [])
let localPengaturan = USE_LIVE_API ? {} : loadStorage(KEYS.PENGATURAN, absensiMock.data.pengaturanPresensi || {})

const DEFAULT_USERS_ABSENSI = [
  {
    id: 'usr-abs-01',
    username: 'admin_it',
    nama: 'Abdullah Syauqillah, S.Kom.',
    role: 'SUPERADMIN_IT',
    role_label: 'Superadmin IT Presensi',
    gender: 'L',
    mapel: 'Arsitektur Sistem & Database',
    no_wa: '081234567890',
    status: 'AKTIF',
    last_login: 'Hari ini, 08:30 WIB',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Abdullah',
  },
  {
    id: 'usr-abs-02',
    username: 'pengurus_madin',
    nama: 'Ust. M. Wahyu Amrulloh',
    role: 'PENGURUS_ABSENSI',
    role_label: 'Admin Pengurus Presensi',
    gender: 'L',
    mapel: 'Penjadwalan KBM & Alokasi Santri',
    no_wa: '085648044862',
    status: 'AKTIF',
    last_login: 'Hari ini, 07:45 WIB',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wahyu',
  },
  {
    id: 'usr-abs-03',
    username: 'guru_fadlu',
    nama: 'Ust. Fadlu Ainul Izzi',
    role: 'GURU_MADIN',
    role_label: 'Guru Madin (Ustadz PA)',
    gender: 'L',
    mapel: 'Tajwid & Fasholatan',
    no_wa: '085712345678',
    status: 'AKTIF',
    last_login: 'Kemarin, 19:40 WIB',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Fadlu',
  },
  {
    id: 'usr-abs-04',
    username: 'guru_wasil',
    nama: 'Ust. Ahmad Wasil',
    role: 'GURU_MADIN',
    role_label: 'Guru Madin (Ustadz PA)',
    gender: 'L',
    mapel: 'Nahwu Jurumiyah',
    no_wa: '085698765432',
    status: 'AKTIF',
    last_login: '3 hari lalu',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Wasil',
  },
  {
    id: 'usr-abs-05',
    username: 'guru_lilik',
    nama: 'Ustd. Lilik Zuliyatin',
    role: 'GURU_MADIN',
    role_label: 'Guru Madin (Ustadzah PI)',
    gender: 'P',
    mapel: 'Akhlaq & Pegon',
    no_wa: '085708774556',
    status: 'AKTIF',
    last_login: 'Kemarin, 19:35 WIB',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lilik',
  },
  {
    id: 'usr-abs-06',
    username: 'guru_mafudah',
    nama: "Ustd. Siti Maf'udah",
    role: 'GURU_MADIN',
    role_label: 'Guru Madin (Ustadzah PI)',
    gender: 'P',
    mapel: 'Tajwid & Fasholatan',
    no_wa: '085733445566',
    status: 'AKTIF',
    last_login: '2 hari lalu',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mafudah',
  },
  {
    id: 'usr-abs-07',
    username: 'ustadz_alauddin',
    nama: "K.H. Muh. Ala'uddin",
    role: 'USTADZ_NGAJI',
    role_label: 'Ustadz Pengampu Ngaji Kitab',
    gender: 'L',
    mapel: 'Tafsir Jalalain & Hadits Bukhari (Subuh & Sore)',
    no_wa: '081299887766',
    status: 'AKTIF',
    last_login: 'Hari ini, 05:15 WIB',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alauddin',
  },
  {
    id: 'usr-abs-08',
    username: 'kepala_rusydi',
    nama: 'K.H. Moh. Rusydi',
    role: 'KEPALA_MADIN',
    role_label: 'Kepala Madin / Pengasuh',
    gender: 'L',
    mapel: 'Fathul Qorib (Kelas Mahasiswa) & Supervisi KBM',
    no_wa: '085611223344',
    status: 'AKTIF',
    last_login: 'Hari ini, 09:10 WIB',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rusydi',
  },
  {
    id: 'usr-abs-09',
    username: 'pos_sholat_anwar',
    nama: 'Ust. Anwaril Yunus',
    role: 'PETUGAS_SHOLAT',
    role_label: 'Petugas Pos Scan Sholat QR',
    gender: 'L',
    mapel: 'Pengawas Sholat Subuh, Maghrib, Isya',
    no_wa: '085645312755',
    status: 'AKTIF',
    last_login: 'Hari ini, 04:30 WIB',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Anwaril',
  },
]

let localUsers = USE_LIVE_API ? [] : loadStorage(KEYS.USERS, DEFAULT_USERS_ABSENSI)

export const absensiService = {
  // Konektor langsung ke Buku Induk
  async getSantriBukuInduk(params = {}) {
    return bukuIndukService.getAll(params)
  },

  async getGuruBukuInduk(params = {}) {
    return bukuIndukService.getAllGuru(params)
  },

  async assignSantriToKelas(santriIds, kelasNama) {
    return bukuIndukService.assignSantriKelas(santriIds, kelasNama)
  },

  async removeSantriFromKelas(santriIds) {
    return bukuIndukService.removeSantriKelas(santriIds)
  },

  async assignSantriToKelompok(santriIds, kelompokNama) {
    return bukuIndukService.assignSantriKelompok(santriIds, kelompokNama)
  },

  async removeSantriFromKelompok(santriIds) {
    return bukuIndukService.removeSantriKelompok(santriIds)
  },

  // Ringkasan Dashboard
  async getDashboardSummary() {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/dashboard'), 'Gagal memuat ringkasan dashboard absensi.')
    }
    return new Promise((resolve) => {
      setTimeout(async () => {
        const santriRes = await bukuIndukService.getAll({ status: 'AKTIF' })
        const guruRes = await bukuIndukService.getAllGuru({ status: 'AKTIF' })
        const allSantri = santriRes.data || []
        const totalSantri = allSantri.length
        const pesertaNgajiCount = allSantri.filter((s) => Boolean(s.kelompok_belajar)).length

        const pendingIzin = localPerizinan.filter((i) => i.status === 'MENUNGGU').length
        const activeIzin = localPerizinan.filter((i) => i.status === 'DISETUJUI').length
        const scanHariIni = localScanSholat.length

        resolve({
          status: 'success',
          code: 200,
          data: {
            totalSantri,
            totalGuru: (guruRes.data || []).length,
            totalKelasMadin: localKelas.length,
            totalMapel: localMapel.length,
            totalKelompokNgaji: localKelompok.length,
            pesertaNgajiCount,
            pendingIzin,
            activeIzin,
            scanSholatCount: scanHariIni,
            madinStats: {
              kelasAktif: localKelas.length,
              mapelCount: localMapel.length,
              jadwalCount: localJadwalPelajaran.length,
            },
            sholatStats: {
              sesiWajib: localJadwalSholat.map((j) => j.nama),
              scanTercatat: scanHariIni,
              posAktif: localJadwalSholat.length,
            },
            ngajiStats: {
              kelompokSubuh: localKelompok.filter((k) => k.waktu_ngaji === 'SUBUH').length,
              kelompokSore: localKelompok.filter((k) => k.waktu_ngaji === 'SORE').length,
              pesertaAktif: pesertaNgajiCount,
            },
            jadwalSholat: localJadwalSholat,
            jadwalNgaji: localJadwalNgaji.slice(0, 4),
            perizinanAktif: localPerizinan.slice(0, 5),
          },
        })
      }, 180)
    })
  },

  // 1. ABSEN MADIN (Guru Pengampu per Mata Pelajaran & Kelas Madin)
  async getAbsenMadinSheet({ tanggal, hari, jam_ke, kelas_madin }) {
    if (USE_LIVE_API) {
      return requestLive(
        () => api.get('/absensi/madin/sheet', { params: { tanggal, hari, jam_ke, kelas_madin } }),
        'Gagal memuat lembar presensi madin.'
      )
    }
    return new Promise((resolve) => {
      setTimeout(async () => {
        const resSantri = await bukuIndukService.getAll({
          status: 'AKTIF',
          kelas_madin: kelas_madin || 'Sifir Awal A PA',
        })
        const santriKelas = resSantri.data || []

        // Cek jadwal otomatis baik format susunan_kbm maupun flat
        let matchedJadwal = null
        for (const item of localJadwalPelajaran) {
          if (item.status === 'NONAKTIF') continue
          if (Array.isArray(item.susunan_kbm)) {
            const slot = item.susunan_kbm.find(
              (s) => s.hari === hari && s.jam_ke === jam_ke && s.kelas_madin === kelas_madin
            )
            if (slot) {
              const isPutri = String(kelas_madin || '').toUpperCase().includes('PI')
              matchedJadwal = {
                ...slot,
                kode_mapel: item.kode_mapel,
                mapel: item.mapel,
                guru_pengampu: isPutri ? item.guru_pi || item.guru_pa : item.guru_pa || item.guru_pi,
              }
              break
            }
          } else if (item.hari === hari && item.jam_ke === jam_ke && item.kelas_madin === kelas_madin) {
            matchedJadwal = item
            break
          }
        }

        const sheetKey = `${tanggal}__${jam_ke}__${kelas_madin}`
        const savedSheet = localSheetMadin[sheetKey] || null

        const rows = santriKelas.map((s) => {
          const savedRow = savedSheet?.records?.find((r) => r.santri_id === s.id)
          return {
            santri_id: s.id,
            nomor_induk: s.nomor_induk,
            nama_lengkap: s.nama_lengkap,
            jenis_kelamin: s.jenis_kelamin,
            sekolah_tujuan: s.sekolah_tujuan || '-',
            kelas_madin: s.kelas_madin,
            status: savedRow?.status || 'HADIR',
            catatan: savedRow?.catatan || '',
          }
        })

        resolve({
          status: 'success',
          code: 200,
          data: {
            jadwalDefault: matchedJadwal || null,
            savedMeta: savedSheet
              ? {
                  mapel: savedSheet.mapel,
                  guru_pengampu: savedSheet.guru_pengampu,
                  materi_pokok: savedSheet.materi_pokok,
                  updated_at: savedSheet.updated_at,
                }
              : null,
            rows,
          },
        })
      }, 180)
    })
  },

  async saveAbsenMadinSheet({ tanggal, hari, jam_ke, kelas_madin, mapel, guru_pengampu, materi_pokok, records }) {
    if (USE_LIVE_API) {
      return requestLive(
        () =>
          api.post('/absensi/madin/sheet', {
            tanggal,
            hari,
            jam_ke,
            kelas_madin,
            mapel,
            guru_pengampu,
            materi_pokok,
            records,
          }),
        'Gagal menyimpan lembar presensi madin.'
      )
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        const sheetKey = `${tanggal}__${jam_ke}__${kelas_madin}`
        localSheetMadin[sheetKey] = {
          tanggal,
          hari,
          jam_ke,
          kelas_madin,
          mapel,
          guru_pengampu,
          materi_pokok,
          updated_at: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
          records,
        }
        saveStorage(KEYS.SHEET_MADIN, localSheetMadin)
        resolve({
          status: 'success',
          code: 200,
          message: `Absen Madin kelas ${kelas_madin} (${mapel}) oleh ${guru_pengampu} berhasil disimpan.`,
          data: localSheetMadin[sheetKey],
        })
      }, 220)
    })
  },

  // 2. ABSEN SHOLAT (Subuh, Maghrib, Isya' via Scan QR KTS)
  async getAbsenSholatSession({ tanggal, waktu_sholat = 'SUBUH' }) {
    if (USE_LIVE_API) {
      return requestLive(
        () => api.get('/absensi/sholat/session', { params: { tanggal, waktu_sholat } }),
        'Gagal memuat sesi presensi sholat.'
      )
    }
    return new Promise((resolve) => {
      setTimeout(async () => {
        const resSantri = await bukuIndukService.getAll({ status: 'AKTIF' })
        const santriMukim = (resSantri.data || []).filter(
          (s) => !String(s.status_mondok || '').toLowerCase().includes('non-mondok')
        )
        const jadwal = localJadwalSholat.find((j) => j.kode === waktu_sholat) || localJadwalSholat[0]
        const logs = localScanSholat.filter(
          (l) => l.waktu_sholat === waktu_sholat && (!l.tanggal || l.tanggal === tanggal)
        )

        const roster = santriMukim.map((s) => {
          const foundLog = logs.find((l) => l.santri_id === s.id || l.nomor_induk === s.nomor_induk)
          const izinAktif = localPerizinan.find(
            (iz) => (iz.santri_id === s.id || iz.nomor_induk === s.nomor_induk) && iz.status === 'DISETUJUI'
          )
          return {
            santri_id: s.id,
            nomor_induk: s.nomor_induk,
            kts_code: s.kts_code || `KTS-PPQ-${s.nomor_induk}`,
            nama_lengkap: s.nama_lengkap,
            jenis_kelamin: s.jenis_kelamin,
            kelas_madin: s.kelas_madin,
            kamar_pondok: s.kamar_pondok || 'Asrama Pondok',
            status: foundLog ? foundLog.status : izinAktif ? 'IZIN' : 'BELUM_SCAN',
            jam_scan: foundLog ? foundLog.jam_scan : '-',
            pengurus: foundLog ? foundLog.pengurus : '-',
            catatan: foundLog ? foundLog.catatan : izinAktif ? `Izin resmi (${izinAktif.nomor_surat})` : 'Menunggu scan QR KTS',
          }
        })

        resolve({
          status: 'success',
          code: 200,
          data: {
            jadwal,
            logs,
            roster,
          },
        })
      }, 180)
    })
  },

  async scanQrKtsSholat({ query, tanggal, waktu_sholat, pengurus, pos_perangkat }) {
    if (USE_LIVE_API) {
      return requestLive(
        () => api.post('/absensi/sholat/scan', { query, tanggal, waktu_sholat, pengurus, pos_perangkat }),
        'Gagal memindai QR KTS sholat.'
      )
    }
    return new Promise((resolve, reject) => {
      setTimeout(async () => {
        const cleanQuery = String(query || '').trim().toUpperCase()
        if (!cleanQuery) {
          reject({ status: 'error', code: 400, message: 'Kode QR KTS atau Nomor Induk kosong.' })
          return
        }

        const resSantri = await bukuIndukService.getAll({ status: 'AKTIF' })
        const allSantri = resSantri.data || []

        const targetSantri = allSantri.find(
          (s) =>
            String(s.kts_code || '').toUpperCase() === cleanQuery ||
            String(s.nomor_induk || '').toUpperCase() === cleanQuery ||
            `KTS-PPQ-${String(s.nomor_induk || '').toUpperCase()}` === cleanQuery ||
            String(s.id || '').toUpperCase() === cleanQuery
        )

        if (!targetSantri) {
          reject({
            status: 'error',
            code: 404,
            message: `QR KTS "${query}" tidak terdaftar pada Buku Induk Santri Aktif.`,
          })
          return
        }

        const existingIdx = localScanSholat.findIndex(
          (l) =>
            (l.santri_id === targetSantri.id || l.nomor_induk === targetSantri.nomor_induk) &&
            l.waktu_sholat === waktu_sholat &&
            (!l.tanggal || l.tanggal === tanggal)
        )

        const now = new Date()
        const jamStr = now.toTimeString().slice(0, 8) + ' WIB'
        const hhmm = now.toTimeString().slice(0, 5)
        const jadwal = localJadwalSholat.find((j) => j.kode === waktu_sholat)

        let scanStatus = 'HADIR'
        let catatan = 'Scan KTS tepat waktu di pos pengurus'
        if (jadwal?.batas_tepat_waktu && hhmm > jadwal.batas_tepat_waktu && hhmm <= (jadwal.jam_tutup_scan || '23:59')) {
          scanStatus = 'MASBUQ'
          catatan = `Scan KTS melewati batas iqomah (${jadwal.batas_tepat_waktu})`
        }

        const logEntry = {
          id: `scan-${Date.now()}`,
          tanggal,
          santri_id: targetSantri.id,
          nomor_induk: targetSantri.nomor_induk,
          kts_code: targetSantri.kts_code || `KTS-PPQ-${targetSantri.nomor_induk}`,
          nama_lengkap: targetSantri.nama_lengkap,
          jenis_kelamin: targetSantri.jenis_kelamin,
          kelas_madin: targetSantri.kelas_madin,
          kamar_pondok: targetSantri.kamar_pondok || 'Asrama Pondok',
          waktu_sholat,
          jam_scan: jamStr,
          pengurus: pengurus || 'Pengurus Piket Masjid',
          pos_perangkat: pos_perangkat || 'Kamera Pos Utama',
          status: scanStatus,
          catatan,
        }

        let alreadyScanned = false
        if (existingIdx !== -1) {
          alreadyScanned = true
          localScanSholat[existingIdx] = logEntry
        } else {
          localScanSholat.unshift(logEntry)
        }
        saveStorage(KEYS.SCAN_SHOLAT, localScanSholat)

        resolve({
          status: 'success',
          code: 200,
          alreadyScanned,
          message: alreadyScanned
            ? `${targetSantri.nama_lengkap} sudah tercatat sebelumnya, waktu scan diperbarui.`
            : `Scan KTS Berhasil: ${targetSantri.nama_lengkap} (${targetSantri.nomor_induk}) tercatat ${scanStatus}.`,
          data: logEntry,
        })
      }, 150)
    })
  },

  async updateStatusSholatManual({ tanggal, waktu_sholat, santri, status, pengurus, catatan }) {
    if (USE_LIVE_API) {
      return requestLive(
        () => api.post('/absensi/sholat/manual', { tanggal, waktu_sholat, santri, status, pengurus, catatan }),
        'Gagal memperbarui status presensi sholat.'
      )
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        const existingIdx = localScanSholat.findIndex(
          (l) =>
            (l.santri_id === santri.santri_id || l.nomor_induk === santri.nomor_induk) &&
            l.waktu_sholat === waktu_sholat &&
            (!l.tanggal || l.tanggal === tanggal)
        )

        if (status === 'BELUM_SCAN') {
          if (existingIdx !== -1) {
            localScanSholat.splice(existingIdx, 1)
            saveStorage(KEYS.SCAN_SHOLAT, localScanSholat)
          }
          resolve({ status: 'success', code: 200, message: 'Status presensi sholat direset.' })
          return
        }

        const nowStr = new Date().toTimeString().slice(0, 8) + ' WIB'
        const entry = {
          id: existingIdx !== -1 ? localScanSholat[existingIdx].id : `scan-${Date.now()}`,
          tanggal,
          santri_id: santri.santri_id,
          nomor_induk: santri.nomor_induk,
          kts_code: santri.kts_code,
          nama_lengkap: santri.nama_lengkap,
          jenis_kelamin: santri.jenis_kelamin,
          kelas_madin: santri.kelas_madin,
          kamar_pondok: santri.kamar_pondok,
          waktu_sholat,
          jam_scan: status === 'HADIR' || status === 'MASBUQ' ? nowStr : '-',
          pengurus: pengurus || 'Pengurus Pondok',
          pos_perangkat: 'Input Manual Pengurus',
          status,
          catatan: catatan || `Dicatat manual (${status}) oleh pengurus`,
        }

        if (existingIdx !== -1) {
          localScanSholat[existingIdx] = entry
        } else {
          localScanSholat.unshift(entry)
        }
        saveStorage(KEYS.SCAN_SHOLAT, localScanSholat)
        resolve({ status: 'success', code: 200, data: entry })
      }, 150)
    })
  },

  // 3. ABSEN NGAJI (Hanya Ngaji Subuh & Ngaji Sore, Peserta & Pengampu Terpilih)
  async getAbsenNgajiSheet({ tanggal, waktu_sesi, kelompok_belajar }) {
    if (USE_LIVE_API) {
      return requestLive(
        () => api.get('/absensi/ngaji/sheet', { params: { tanggal, waktu_sesi, kelompok_belajar } }),
        'Gagal memuat lembar presensi ngaji.'
      )
    }
    return new Promise((resolve) => {
      setTimeout(async () => {
        const kelompokObj = localKelompok.find((k) => k.nama === kelompok_belajar) || null
        const resSantri = await bukuIndukService.getAll({
          status: 'AKTIF',
          kelompok_belajar,
        })
        const pesertaList = resSantri.data || []

        const sheetKey = `${tanggal}__${waktu_sesi}__${kelompok_belajar}`
        const savedSheet = localSheetNgaji[sheetKey] || null

        const rows = pesertaList.map((s) => {
          const savedRow = savedSheet?.records?.find((r) => r.santri_id === s.id)
          return {
            santri_id: s.id,
            nomor_induk: s.nomor_induk,
            nama_lengkap: s.nama_lengkap,
            jenis_kelamin: s.jenis_kelamin,
            kelas_madin: s.kelas_madin,
            kelompok_belajar: s.kelompok_belajar,
            status: savedRow?.status || 'HADIR',
            capaian: savedRow?.capaian || kelompokObj?.materi || '',
            catatan: savedRow?.catatan || '',
          }
        })

        resolve({
          status: 'success',
          code: 200,
          data: {
            kelompok: kelompokObj,
            savedMeta: savedSheet
              ? {
                  pengampu: savedSheet.pengampu,
                  materi_harian: savedSheet.materi_harian,
                  updated_at: savedSheet.updated_at,
                }
              : null,
            rows,
          },
        })
      }, 180)
    })
  },

  async saveAbsenNgajiSheet({ tanggal, waktu_sesi, kelompok_belajar, pengampu, materi_harian, records }) {
    if (USE_LIVE_API) {
      return requestLive(
        () =>
          api.post('/absensi/ngaji/sheet', {
            tanggal,
            waktu_sesi,
            kelompok_belajar,
            pengampu,
            materi_harian,
            records,
          }),
        'Gagal menyimpan lembar presensi ngaji.'
      )
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        const sheetKey = `${tanggal}__${waktu_sesi}__${kelompok_belajar}`
        localSheetNgaji[sheetKey] = {
          tanggal,
          waktu_sesi,
          kelompok_belajar,
          pengampu,
          materi_harian,
          updated_at: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
          records,
        }

        // Sinkronkan juga pengampu kelompok jika diubah langsung di halaman absen
        const klpIdx = localKelompok.findIndex((k) => k.nama === kelompok_belajar)
        if (klpIdx !== -1 && pengampu) {
          localKelompok[klpIdx].pengampu = pengampu
          saveStorage(KEYS.KELOMPOK, localKelompok)
        }

        saveStorage(KEYS.SHEET_NGAJI, localSheetNgaji)
        resolve({
          status: 'success',
          code: 200,
          message: `Presensi ${kelompok_belajar} (${waktu_sesi}) bersama ${pengampu} berhasil disimpan.`,
          data: localSheetNgaji[sheetKey],
        })
      }, 220)
    })
  },

  // MASTER 1: MATA PELAJARAN MADIN
  async getMasterMapel() {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/master/mapel'), 'Gagal memuat daftar mata pelajaran madin.')
    }
    return new Promise((resolve) => {
      setTimeout(() => resolve({ status: 'success', code: 200, data: [...localMapel] }), 150)
    })
  },

  async saveMasterMapel(payload) {
    if (USE_LIVE_API) {
      return requestLive(() => api.post('/absensi/master/mapel', payload), 'Gagal menyimpan mata pelajaran madin.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        if (payload.id) {
          const idx = localMapel.findIndex((m) => m.id === payload.id)
          if (idx !== -1) localMapel[idx] = { ...localMapel[idx], ...payload }
        } else {
          localMapel.push({ ...payload, id: `mp-${Date.now()}` })
        }
        saveStorage(KEYS.MAPEL, localMapel)
        resolve({ status: 'success', code: 200, data: [...localMapel] })
      }, 200)
    })
  },

  async deleteMasterMapel(id) {
    if (USE_LIVE_API) {
      return requestLive(() => api.delete(`/absensi/master/mapel/${id}`), 'Gagal menghapus mata pelajaran madin.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        localMapel = localMapel.filter((m) => m.id !== id)
        saveStorage(KEYS.MAPEL, localMapel)
        resolve({ status: 'success', code: 200 })
      }, 180)
    })
  },

  // MASTER 2: KELAS MADIN
  async getMasterKelasMadin() {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/master/kelas'), 'Gagal memuat daftar kelas madin.')
    }
    return new Promise((resolve) => {
      setTimeout(async () => {
        const resSantri = await bukuIndukService.getAll({ status: 'AKTIF' })
        const allSantri = resSantri.data || []
        const enriched = localKelas.map((k) => {
          const countBi = allSantri.filter((s) => s.kelas_madin === k.nama).length
          return {
            ...k,
            terisi_buku_induk: countBi,
          }
        })
        resolve({ status: 'success', code: 200, data: enriched })
      }, 180)
    })
  },

  async saveMasterKelasMadin(payload) {
    if (USE_LIVE_API) {
      return requestLive(() => api.post('/absensi/master/kelas', payload), 'Gagal menyimpan kelas madin.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        if (payload.id) {
          const idx = localKelas.findIndex((k) => k.id === payload.id)
          if (idx !== -1) localKelas[idx] = { ...localKelas[idx], ...payload }
        } else {
          localKelas.unshift({ ...payload, id: `km-${Date.now()}` })
        }
        saveStorage(KEYS.KELAS, localKelas)
        resolve({ status: 'success', code: 200, data: [...localKelas] })
      }, 200)
    })
  },

  async deleteMasterKelasMadin(id) {
    if (USE_LIVE_API) {
      return requestLive(() => api.delete(`/absensi/master/kelas/${id}`), 'Gagal menghapus kelas madin.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        localKelas = localKelas.filter((k) => k.id !== id)
        saveStorage(KEYS.KELAS, localKelas)
        resolve({ status: 'success', code: 200 })
      }, 180)
    })
  },

  // MASTER 3: KELOMPOK BELAJAR / HALAQAH NGAJI
  async getMasterKelompokBelajar() {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/master/kelompok'), 'Gagal memuat daftar kelompok belajar.')
    }
    return new Promise((resolve) => {
      setTimeout(async () => {
        const resSantri = await bukuIndukService.getAll({ status: 'AKTIF' })
        const allSantri = resSantri.data || []
        const enriched = localKelompok.map((k) => {
          const anggota = allSantri.filter((s) => s.kelompok_belajar === k.nama)
          const jumlahSantri = anggota.length > 0 ? anggota.length : Number(k.jumlah_default || 0)
          return {
            ...k,
            kategori: k.kategori || (k.waktu_ngaji === 'SUBUH' ? 'Ngaji Subuh' : 'Ngaji Sore'),
            mapel_aktif: Array.isArray(k.mapel_aktif) ? k.mapel_aktif : [],
            terisi: anggota.length,
            jumlah_santri: jumlahSantri,
          }
        })
        resolve({ status: 'success', code: 200, data: enriched })
      }, 180)
    })
  },

  async saveMasterKelompokBelajar(payload) {
    if (USE_LIVE_API) {
      return requestLive(() => api.post('/absensi/master/kelompok', payload), 'Gagal menyimpan kelompok belajar.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        if (payload.id) {
          const idx = localKelompok.findIndex((k) => k.id === payload.id)
          if (idx !== -1) localKelompok[idx] = { ...localKelompok[idx], ...payload }
        } else {
          localKelompok.unshift({ ...payload, id: `kb-${Date.now()}` })
        }
        saveStorage(KEYS.KELOMPOK, localKelompok)
        resolve({ status: 'success', code: 200, data: [...localKelompok] })
      }, 200)
    })
  },

  async deleteMasterKelompokBelajar(id) {
    if (USE_LIVE_API) {
      return requestLive(() => api.delete(`/absensi/master/kelompok/${id}`), 'Gagal menghapus kelompok belajar.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        localKelompok = localKelompok.filter((k) => k.id !== id)
        saveStorage(KEYS.KELOMPOK, localKelompok)
        resolve({ status: 'success', code: 200 })
      }, 180)
    })
  },

  // MASTER 4: JADWAL PELAJARAN MADIN
  async getJadwalPelajaran() {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/jadwal/pelajaran'), 'Gagal memuat jadwal pelajaran madin.')
    }
    return new Promise((resolve) => {
      setTimeout(() => resolve({ status: 'success', code: 200, data: [...localJadwalPelajaran] }), 150)
    })
  },

  async saveJadwalPelajaran(payload) {
    if (USE_LIVE_API) {
      return requestLive(() => api.post('/absensi/jadwal/pelajaran', payload), 'Gagal menyimpan jadwal pelajaran madin.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        if (payload.id) {
          const idx = localJadwalPelajaran.findIndex((j) => j.id === payload.id)
          if (idx !== -1) localJadwalPelajaran[idx] = { ...localJadwalPelajaran[idx], ...payload }
        } else {
          localJadwalPelajaran.unshift({ ...payload, id: `jp-${Date.now()}` })
        }
        saveStorage(KEYS.JADWAL_PELAJARAN, localJadwalPelajaran)
        resolve({ status: 'success', code: 200, data: [...localJadwalPelajaran] })
      }, 200)
    })
  },

  async deleteJadwalPelajaran(id) {
    if (USE_LIVE_API) {
      return requestLive(() => api.delete(`/absensi/jadwal/pelajaran/${id}`), 'Gagal menghapus jadwal pelajaran madin.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        localJadwalPelajaran = localJadwalPelajaran.filter((j) => j.id !== id)
        saveStorage(KEYS.JADWAL_PELAJARAN, localJadwalPelajaran)
        resolve({ status: 'success', code: 200 })
      }, 180)
    })
  },

  // MASTER 5: JADWAL NGAJI (SUBUH & SORE)
  async getJadwalNgaji() {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/jadwal/ngaji'), 'Gagal memuat jadwal ngaji.')
    }
    return new Promise((resolve) => {
      setTimeout(() => resolve({ status: 'success', code: 200, data: [...localJadwalNgaji] }), 150)
    })
  },

  async saveJadwalNgaji(payload) {
    if (USE_LIVE_API) {
      return requestLive(() => api.post('/absensi/jadwal/ngaji', payload), 'Gagal menyimpan jadwal ngaji.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        if (payload.id) {
          const idx = localJadwalNgaji.findIndex((j) => j.id === payload.id)
          if (idx !== -1) localJadwalNgaji[idx] = { ...localJadwalNgaji[idx], ...payload }
        } else {
          localJadwalNgaji.unshift({ ...payload, id: `jn-${Date.now()}` })
        }
        saveStorage(KEYS.JADWAL_NGAJI, localJadwalNgaji)
        resolve({ status: 'success', code: 200, data: [...localJadwalNgaji] })
      }, 200)
    })
  },

  async deleteJadwalNgaji(id) {
    if (USE_LIVE_API) {
      return requestLive(() => api.delete(`/absensi/jadwal/ngaji/${id}`), 'Gagal menghapus jadwal ngaji.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        localJadwalNgaji = localJadwalNgaji.filter((j) => j.id !== id)
        saveStorage(KEYS.JADWAL_NGAJI, localJadwalNgaji)
        resolve({ status: 'success', code: 200 })
      }, 180)
    })
  },

  // MASTER 6: JADWAL WAKTU SHOLAT (SUBUH, MAGHRIB, ISYA')
  async getJadwalSholat() {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/jadwal/sholat'), 'Gagal memuat jadwal waktu sholat.')
    }
    return new Promise((resolve) => {
      setTimeout(() => resolve({ status: 'success', code: 200, data: [...localJadwalSholat] }), 150)
    })
  },

  async saveJadwalSholat(payload) {
    if (USE_LIVE_API) {
      return requestLive(() => api.post('/absensi/jadwal/sholat', payload), 'Gagal menyimpan jadwal waktu sholat.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        if (payload.id) {
          const idx = localJadwalSholat.findIndex((j) => j.id === payload.id)
          if (idx !== -1) localJadwalSholat[idx] = { ...localJadwalSholat[idx], ...payload }
        } else {
          localJadwalSholat.push({ ...payload, id: `js-${Date.now()}` })
        }
        saveStorage(KEYS.JADWAL_SHOLAT, localJadwalSholat)
        resolve({ status: 'success', code: 200, data: [...localJadwalSholat] })
      }, 200)
    })
  },

  async deleteJadwalSholat(id) {
    if (USE_LIVE_API) {
      return requestLive(() => api.delete(`/absensi/jadwal/sholat/${id}`), 'Gagal menghapus jadwal waktu sholat.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        localJadwalSholat = localJadwalSholat.filter((j) => j.id !== id)
        saveStorage(KEYS.JADWAL_SHOLAT, localJadwalSholat)
        resolve({ status: 'success', code: 200 })
      }, 180)
    })
  },

  // PERIZINAN, REKAPITULASI, PENGATURAN (Kompatibilitas penuh)
  async getPerizinan(params = {}) {
    return this.getPerizinanSantri(params)
  },

  async getPerizinanSantri(params = {}) {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/perizinan', { params }), 'Gagal memuat data perizinan santri.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        let list = [...localPerizinan]
        if (params.status && params.status !== 'SEMUA') {
          list = list.filter((i) => i.status === params.status)
        }
        if (params.search) {
          const q = params.search.toLowerCase().trim()
          list = list.filter(
            (i) =>
              i.nama_santri?.toLowerCase().includes(q) ||
              i.nomor_induk?.toLowerCase().includes(q) ||
              i.nomor_surat?.toLowerCase().includes(q) ||
              i.alasan?.toLowerCase().includes(q)
          )
        }
        resolve({ status: 'success', code: 200, data: list })
      }, 180)
    })
  },

  async createPerizinan(payload) {
    if (USE_LIVE_API) {
      return requestLive(() => api.post('/absensi/perizinan', payload), 'Gagal menerbitkan surat izin santri.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        const nextNum = String(localPerizinan.length + 91).padStart(3, '0')
        const newRecord = {
          id: `iz-${Date.now()}`,
          nomor_surat: `SIP/PPQ/2026/${nextNum}`,
          status: 'DISETUJUI',
          ...payload,
        }
        localPerizinan.unshift(newRecord)
        saveStorage(KEYS.PERIZINAN, localPerizinan)
        resolve({
          status: 'success',
          code: 201,
          message: 'Surat izin keluar pondok berhasil diterbitkan',
          data: newRecord,
        })
      }, 250)
    })
  },

  async updateStatusPerizinan(id, status, keteranganTambahan = '') {
    if (USE_LIVE_API) {
      return requestLive(
        () => api.put(`/absensi/perizinan/${id}/status`, { status, keterangan: keteranganTambahan }),
        'Gagal memperbarui status izin santri.'
      )
    }
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const idx = localPerizinan.findIndex((i) => i.id === id)
        if (idx === -1) {
          reject({ status: 'error', code: 404, message: 'Data perizinan tidak ditemukan' })
          return
        }
        localPerizinan[idx] = {
          ...localPerizinan[idx],
          status,
          keterangan: keteranganTambahan || localPerizinan[idx].keterangan,
        }
        saveStorage(KEYS.PERIZINAN, localPerizinan)
        resolve({
          status: 'success',
          code: 200,
          message: `Status izin berhasil diperbarui menjadi ${status}`,
          data: localPerizinan[idx],
        })
      }, 200)
    })
  },

  async updatePerizinan(id, payload = {}) {
    if (USE_LIVE_API) {
      return requestLive(() => api.put(`/absensi/perizinan/${id}`, payload), 'Gagal memperbarui data surat izin.')
    }
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const idx = localPerizinan.findIndex((i) => i.id === id)
        if (idx === -1) {
          reject(new Error('Data surat izin tidak ditemukan'))
          return
        }
        localPerizinan[idx] = {
          ...localPerizinan[idx],
          ...payload,
        }
        saveStorage(KEYS.PERIZINAN, localPerizinan)
        resolve({ status: 'success', code: 200, data: localPerizinan[idx] })
      }, 200)
    })
  },

  async deletePerizinan(id) {
    if (USE_LIVE_API) {
      return requestLive(() => api.delete(`/absensi/perizinan/${id}`), 'Gagal menghapus surat izin.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        localPerizinan = localPerizinan.filter((i) => i.id !== id)
        saveStorage(KEYS.PERIZINAN, localPerizinan)
        resolve({ status: 'success', code: 200 })
      }, 180)
    })
  },

  async getRekapitulasi(params = {}) {
    return this.getRekapitulasiKehadiran({
      kategori: params.kategori || 'SEMUA',
      kelas_madin: params.kelas || params.kelas_madin || 'SEMUA',
      search: params.search || '',
    })
  },

  async getRekapitulasiKehadiran(params = {}) {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/rekapitulasi', { params }), 'Gagal memuat rekapitulasi kehadiran.')
    }
    return new Promise((resolve) => {
      setTimeout(async () => {
        const kategori = params.kategori || 'SEMUA'
        const resSantri = await bukuIndukService.getAll({ status: 'AKTIF' })
        const allSantri = resSantri.data || []

        const totalPertemuan =
          kategori === 'SEMUA' ? 72 : kategori === 'SHOLAT' ? 30 : kategori === 'MADIN' ? 24 : 18
        const offset = kategori === 'SHOLAT' ? 2 : kategori === 'NGAJI' ? 4 : 0

        let list = allSantri.map((s, idx) => {
          const n = idx + offset
          const sakit = n % 11 === 0 ? 1 : 0
          const izin = n % 9 === 0 ? 1 : 0
          const alpha = n % 17 === 0 ? 3 : n % 13 === 0 ? 1 : 0
          const hadir = Math.max(0, totalPertemuan - sakit - izin - alpha)
          const persentase = Math.round((hadir / totalPertemuan) * 100)
          const kategoriDisiplin =
            persentase >= 95 ? 'Sangat Baik' : persentase >= 85 ? 'Baik' : 'Peringatan'

          return {
            id: s.id,
            santri_id: s.id,
            nomor_induk: s.nomor_induk,
            nama_lengkap: s.nama_lengkap,
            jenis_kelamin: s.jenis_kelamin,
            kelas_madin: s.kelas_madin || s.kelas_rombel || '-',
            kelompok_belajar: s.kelompok_belajar || 'Reguler Madin',
            kamar_pondok: s.kamar_pondok || 'Asrama Pondok',
            total_pertemuan: totalPertemuan,
            hadir,
            sakit,
            izin,
            alpha,
            persentase,
            kategori_disiplin: kategoriDisiplin,
            predikat: persentase >= 95 ? 'Sangat Disiplin' : persentase >= 85 ? 'Baik' : 'Pembinaan',
          }
        })

        if (params.kelas_madin && params.kelas_madin !== 'SEMUA') {
          list = list.filter((r) => r.kelas_madin === params.kelas_madin)
        }
        if (params.search) {
          const q = params.search.toLowerCase().trim()
          list = list.filter(
            (r) =>
              r.nama_lengkap.toLowerCase().includes(q) ||
              r.nomor_induk.toLowerCase().includes(q)
          )
        }

        resolve({ status: 'success', code: 200, data: list })
      }, 200)
    })
  },

  async getPengaturan() {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/pengaturan'), 'Gagal memuat pengaturan presensi.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          status: 'success',
          code: 200,
          data: {
            ...localPengaturan,
            kegiatanWajib: [
              ...localJadwalSholat.map((s) => ({
                id: s.id,
                nama: s.nama,
                kategori: 'SHOLAT',
                waktu: `${s.jam_buka_scan} - ${s.jam_tutup_scan}`,
                lokasi: s.lokasi_pos,
              })),
              ...localJadwalNgaji.slice(0, 4).map((n) => ({
                id: n.id,
                nama: n.kelompok_belajar,
                kategori: 'NGAJI',
                waktu: `${n.jam_mulai} - ${n.jam_selesai}`,
                lokasi: n.lokasi,
              })),
            ],
          },
        })
      }, 150)
    })
  },

  async savePengaturan(config) {
    if (USE_LIVE_API) {
      return requestLive(() => api.put('/absensi/pengaturan', config), 'Gagal menyimpan pengaturan presensi.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        localPengaturan = { ...localPengaturan, ...config }
        saveStorage(KEYS.PENGATURAN, localPengaturan)
        resolve({
          status: 'success',
          code: 200,
          message: 'Pengaturan presensi berhasil disimpan',
          data: localPengaturan,
        })
      }, 220)
    })
  },

  // ==============================================================
  // MANAJEMEN USER PRESENSI (Pengguna & Hak Akses Modul Presensi)
  // ==============================================================
  async getUsersAbsensi(params = {}) {
    if (USE_LIVE_API) {
      return requestLive(() => api.get('/absensi/users', { params }), 'Gagal memuat daftar user presensi.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        let list = [...localUsers]
        if (params.role && params.role !== 'SEMUA') {
          list = list.filter((u) => u.role === params.role)
        }
        if (params.gender && params.gender !== 'SEMUA') {
          list = list.filter((u) => u.gender === params.gender)
        }
        if (params.search) {
          const q = params.search.toLowerCase().trim()
          list = list.filter(
            (u) =>
              u.nama.toLowerCase().includes(q) ||
              u.username.toLowerCase().includes(q) ||
              (u.mapel && u.mapel.toLowerCase().includes(q))
          )
        }
        resolve({
          status: 'success',
          code: 200,
          data: list,
          total: list.length,
        })
      }, 150)
    })
  },

  async saveUserAbsensi(userPayload) {
    if (USE_LIVE_API) {
      return requestLive(() => api.post('/absensi/users', userPayload), 'Gagal menyimpan user presensi.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        if (userPayload.id) {
          const idx = localUsers.findIndex((u) => u.id === userPayload.id)
          if (idx !== -1) {
            localUsers[idx] = {
              ...localUsers[idx],
              ...userPayload,
              updated_at: new Date().toISOString(),
            }
          }
        } else {
          const newId = `usr-abs-${Date.now().toString().slice(-4)}`
          const newUser = {
            id: newId,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(userPayload.username || 'User')}`,
            status: 'AKTIF',
            last_login: 'Belum pernah login',
            created_at: new Date().toISOString(),
            ...userPayload,
          }
          localUsers.unshift(newUser)
        }
        saveStorage(KEYS.USERS, localUsers)
        resolve({
          status: 'success',
          code: 200,
          message: userPayload.id ? 'Data user presensi berhasil diperbarui' : 'User presensi baru berhasil didaftarkan',
          data: localUsers,
        })
      }, 200)
    })
  },

  async deleteUserAbsensi(userId) {
    if (USE_LIVE_API) {
      return requestLive(() => api.delete(`/absensi/users/${userId}`), 'Gagal menghapus user presensi.')
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        localUsers = localUsers.filter((u) => u.id !== userId)
        saveStorage(KEYS.USERS, localUsers)
        resolve({
          status: 'success',
          code: 200,
          message: 'User presensi berhasil dihapus',
          data: localUsers,
        })
      }, 180)
    })
  },

  async resetUserPassword(userId, newPassword = 'password123') {
    if (USE_LIVE_API) {
      return requestLive(
        () => api.post(`/absensi/users/${userId}/reset-password`, { newPassword }),
        'Gagal mereset kata sandi user presensi.'
      )
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        const target = localUsers.find((u) => u.id === userId)
        if (target) {
          target.password_reset_at = new Date().toISOString()
          saveStorage(KEYS.USERS, localUsers)
        }
        resolve({
          status: 'success',
          code: 200,
          message: `Kata sandi akun ${target?.nama || 'pengguna'} berhasil direset ke: ${newPassword}`,
        })
      }, 200)
    })
  },
}

export default absensiService
