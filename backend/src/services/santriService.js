import prisma from '../config/database.js'
import { ApiError } from '../utils/apiError.js'
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js'
import { cacheGet, cacheSet, cacheInvalidatePrefix } from '../utils/cache.js'

const invalidateSantriCaches = () => {
  cacheInvalidatePrefix('santri:')
  cacheInvalidatePrefix('master:kamar')
  cacheInvalidatePrefix('master:tahun')
  cacheInvalidatePrefix('absensi:')
}

/**
 * Serializer: memetakan objek Santri Prisma agar 100% kompatibel
 * dengan struktur field yang dipakai oleh Frontend Vue 3 (DataPokokListView, DetailSantriView, FormSantriView)
 */
const formatSantriForFrontend = (s) => {
  if (!s) return null
  const ot = s.orang_tua || {}
  const tglLahirStr = s.tanggal_lahir ? new Date(s.tanggal_lahir).toISOString().split('T')[0] : ''
  const tahunMasukStr = s.tahun_masuk?.tahun ? String(s.tahun_masuk.tahun).split('/')[0] : '2026'
  const kamarLabel = s.kamar
    ? `${s.kamar.komplek_gedung} / ${s.kamar.nama_kamar}`
    : ''

  return {
    ...s,
    // Alias Frontend Vue 3
    nomor_induk: s.nis,
    status: s.status_santri,
    kabupaten: s.kabupaten_kota || '',
    no_whatsapp: s.nomor_telepon || '',
    foto_santri: s.foto_url || '',
    tanggal_lahir: tglLahirStr,
    kelas_madin: s.kelas_madin_nama || '',
    kelas_rombel: s.kelas_madin_nama || '',
    kelompok_belajar: s.kelompok_belajar_nama || '',
    sekolah_tujuan: s.sekolah_formal || '',
    kamar_pondok: kamarLabel,
    tahun_masuk: tahunMasukStr,
    // Flatten data orang tua / wali
    nomor_kk: ot.no_kk || '',
    nama_ayah: ot.nama_ayah || '',
    nik_ayah: ot.nik_ayah || '',
    pekerjaan_ayah: ot.pekerjaan_ayah || '',
    penghasilan_ayah: ot.penghasilan_ayah || '',
    telepon_ayah: ot.telepon_ayah || '',
    status_ayah: ot.status_ayah || 'HIDUP',
    nama_ibu: ot.nama_ibu || '',
    nik_ibu: ot.nik_ibu || '',
    pekerjaan_ibu: ot.pekerjaan_ibu || '',
    penghasilan_ibu: ot.penghasilan_ibu || '',
    telepon_ibu: ot.telepon_ibu || '',
    status_ibu: ot.status_ibu || 'HIDUP',
    nama_wali: ot.nama_wali || ot.nama_ayah || '',
    hubungan_wali: ot.hubungan_wali || '',
    telepon_wali: ot.telepon_wali || ot.telepon_ayah || s.nomor_telepon || '',
    alamat_wali: ot.alamat_wali || '',
  }
}

/**
 * Normalizer: memetakan input dari form Frontend Vue 3 (flat fields)
 * ke kolom tabel `santri` dan `santri_orang_tua` di Prisma PostgreSQL
 */
const parseSantriPayload = (payload = {}) => {
  const nis = String(payload.nis || payload.nomor_induk || `2026${String(Date.now()).slice(-4)}`).trim()

  const santriData = {
    nis,
    nik: payload.nik ? String(payload.nik).trim() : null,
    nama_lengkap: String(payload.nama_lengkap || '').trim(),
    nama_panggilan: payload.nama_panggilan || null,
    jenis_kelamin: payload.jenis_kelamin || 'L',
    tempat_lahir: payload.tempat_lahir || null,
    tanggal_lahir: payload.tanggal_lahir ? new Date(payload.tanggal_lahir) : null,
    alamat: payload.alamat || null,
    desa: payload.desa || null,
    kecamatan: payload.kecamatan || null,
    kabupaten_kota: payload.kabupaten_kota || payload.kabupaten || null,
    provinsi: payload.provinsi || null,
    kode_pos: payload.kode_pos || null,
    nomor_telepon: payload.nomor_telepon || payload.no_whatsapp || null,
    email: payload.email || null,
    status_santri: String(payload.status_santri || payload.status || 'AKTIF').toUpperCase(),
    status_mondok: payload.status_mondok || 'MUKIM',
    kategori_santri: String(payload.kategori_santri || 'REGULER').toUpperCase(),
    kts_code: payload.kts_code || `KTS-PPQ-${nis}`,
    foto_url: payload.foto_url || payload.foto_santri || null,
    kelas_madin_id: payload.kelas_madin_id || null,
    kelas_madin_nama: payload.kelas_madin_nama || payload.kelas_madin || payload.kelas_rombel || null,
    kelompok_belajar_id: payload.kelompok_belajar_id || null,
    kelompok_belajar_nama: payload.kelompok_belajar_nama || payload.kelompok_belajar || null,
    sekolah_formal: payload.sekolah_formal || payload.sekolah_tujuan || null,
    kelas_formal: payload.kelas_formal || null,
  }

  if (Object.prototype.hasOwnProperty.call(payload, 'kamar_id')) {
    santriData.kamar_id = payload.kamar_id || null
  }
  if (Object.prototype.hasOwnProperty.call(payload, 'tahun_masuk_id')) {
    santriData.tahun_masuk_id = payload.tahun_masuk_id || null
  }

  // Gabungkan data orang tua (bisa dikirim nested `orang_tua` atau flat seperti dari FormSantriView)
  const ot = payload.orang_tua || {}
  const orangTuaData = {
    no_kk: ot.no_kk ?? payload.nomor_kk ?? null,
    nama_ayah: ot.nama_ayah ?? payload.nama_ayah ?? null,
    nik_ayah: ot.nik_ayah ?? payload.nik_ayah ?? null,
    pekerjaan_ayah: ot.pekerjaan_ayah ?? payload.pekerjaan_ayah ?? null,
    penghasilan_ayah: ot.penghasilan_ayah ?? payload.penghasilan_ayah ?? null,
    telepon_ayah: ot.telepon_ayah ?? payload.telepon_ayah ?? null,
    status_ayah: ot.status_ayah ?? payload.status_ayah ?? 'HIDUP',
    nama_ibu: ot.nama_ibu ?? payload.nama_ibu ?? null,
    nik_ibu: ot.nik_ibu ?? payload.nik_ibu ?? null,
    pekerjaan_ibu: ot.pekerjaan_ibu ?? payload.pekerjaan_ibu ?? null,
    penghasilan_ibu: ot.penghasilan_ibu ?? payload.penghasilan_ibu ?? null,
    telepon_ibu: ot.telepon_ibu ?? payload.telepon_ibu ?? null,
    status_ibu: ot.status_ibu ?? payload.status_ibu ?? 'HIDUP',
    nama_wali: ot.nama_wali ?? payload.nama_wali ?? payload.nama_ayah ?? null,
    hubungan_wali: ot.hubungan_wali ?? payload.hubungan_wali ?? payload.status_wali ?? null,
    telepon_wali: ot.telepon_wali ?? payload.telepon_wali ?? payload.telepon_ayah ?? null,
    alamat_wali: ot.alamat_wali ?? payload.alamat_wali ?? null,
  }

  const hasOrangTua = Object.values(orangTuaData).some((v) => v !== null && v !== '' && v !== 'HIDUP')

  return { santriData, orangTuaData: hasOrangTua ? orangTuaData : null }
}

/**
 * Mengambil daftar santri dengan filter multi-parameter & pagination
 */
export const getAllSantri = async (query = {}) => {
  const { page, limit, skip } = getPaginationParams(query, 2000, 2000)
  const cacheKey = `santri:list:${JSON.stringify(query)}`
  const cached = cacheGet(cacheKey)
  if (cached) return cached

  const where = {}

  if (query.search) {
    const s = String(query.search).trim()
    where.OR = [
      { nama_lengkap: { contains: s, mode: 'insensitive' } },
      { nama_panggilan: { contains: s, mode: 'insensitive' } },
      { nis: { contains: s, mode: 'insensitive' } },
      { nik: { contains: s, mode: 'insensitive' } },
      { kts_code: { contains: s, mode: 'insensitive' } },
      { desa: { contains: s, mode: 'insensitive' } },
      { kabupaten_kota: { contains: s, mode: 'insensitive' } },
      { kelas_madin_nama: { contains: s, mode: 'insensitive' } },
    ]
  }

  const kategori = query.kategori_santri
  if (kategori && kategori !== 'SEMUA') {
    where.kategori_santri = String(kategori).toUpperCase()
  }

  const statusFilter = query.status_santri || query.status
  if (statusFilter && statusFilter !== 'SEMUA') {
    where.status_santri = String(statusFilter).toUpperCase()
  }

  if (query.jenis_kelamin && query.jenis_kelamin !== 'SEMUA') {
    where.jenis_kelamin = String(query.jenis_kelamin).toUpperCase()
  }

  if (query.kamar_id) where.kamar_id = query.kamar_id
  if (query.tahun_masuk_id) where.tahun_masuk_id = query.tahun_masuk_id

  if (query.tahun_masuk && query.tahun_masuk !== 'SEMUA') {
    where.tahun_masuk = { tahun: { startsWith: String(query.tahun_masuk) } }
  }

  if (query.kelas_madin && query.kelas_madin !== 'SEMUA') {
    where.kelas_madin_nama = { contains: String(query.kelas_madin), mode: 'insensitive' }
  }

  if (query.kelompok_belajar && query.kelompok_belajar !== 'SEMUA') {
    where.kelompok_belajar_nama = { contains: String(query.kelompok_belajar), mode: 'insensitive' }
  }

  const rawItems = await prisma.santri.findMany({
    where,
    skip,
    take: limit,
    include: {
      kamar: { select: { id: true, nama_kamar: true, komplek_gedung: true } },
      tahun_masuk: { select: { id: true, tahun: true, semester: true } },
      orang_tua: true,
    },
    orderBy: { createdAt: 'desc' },
  })

  // Hemat 1 roundtrip query count jika halaman pertama sudah memuat seluruh data
  const totalItems =
    skip === 0 && rawItems.length < limit
      ? rawItems.length
      : await prisma.santri.count({ where })

  const items = rawItems.map(formatSantriForFrontend)
  const result = {
    items,
    pagination: buildPaginationMeta(totalItems, page, limit),
  }

  cacheSet(cacheKey, result, 20000)
  return result
}

/**
 * Mengambil detail dossier santri lengkap
 */
export const getSantriById = async (idOrNis) => {
  const santri = await prisma.santri.findFirst({
    where: {
      OR: [{ id: idOrNis }, { nis: idOrNis }, { kts_code: idOrNis }],
    },
    include: {
      kamar: {
        include: {
          musyrif: { select: { id: true, nama: true, telepon: true } },
        },
      },
      tahun_masuk: true,
      orang_tua: true,
      prestasi: { orderBy: { createdAt: 'desc' } },
      mutasi: { orderBy: { tanggal_mutasi: 'desc' } },
      riwayat_status: { orderBy: { tanggal_perubahan: 'desc' } },
    },
  })

  if (!santri) {
    throw new ApiError(404, `Data santri dengan pengenal "${idOrNis}" tidak ditemukan.`)
  }

  return formatSantriForFrontend(santri)
}

/**
 * Menambahkan santri baru beserta orang tua/wali
 */
export const createSantri = async (payload, userId = null) => {
  const { santriData, orangTuaData } = parseSantriPayload(payload)

  if (!santriData.nama_lengkap) {
    throw new ApiError(422, 'Nama lengkap santri wajib diisi.', {
      nama_lengkap: ['Nama lengkap tidak boleh kosong.'],
    })
  }

  // Kaitkan ke tahun ajaran aktif jika belum dipilih
  if (!santriData.tahun_masuk_id) {
    const activeTa = await prisma.tahunAjaran.findFirst({ where: { status: 'AKTIF' } })
    if (activeTa) santriData.tahun_masuk_id = activeTa.id
  }

  const result = await prisma.$transaction(async (tx) => {
    const createdSantri = await tx.santri.create({ data: santriData })

    if (orangTuaData) {
      await tx.santriOrangTua.create({
        data: { santri_id: createdSantri.id, ...orangTuaData },
      })
    }

    await tx.santriRiwayatStatus.create({
      data: {
        santri_id: createdSantri.id,
        status_sebelum: 'REGISTRASI',
        status_sesudah: createdSantri.status_santri || 'AKTIF',
        alasan: 'Penerimaan santri baru / Registrasi Buku Induk',
        diubah_oleh_id: userId,
      },
    })

    if (createdSantri.kamar_id) {
      await tx.kamarAsrama.update({
        where: { id: createdSantri.kamar_id },
        data: { terisi: { increment: 1 } },
      })
    }

    return createdSantri
  })

  invalidateSantriCaches()
  return await getSantriById(result.id)
}

/**
 * Memperbarui biodata santri dan orang tua
 */
export const updateSantri = async (id, payload, userId = null) => {
  const existing = await prisma.santri.findUnique({ where: { id } })
  if (!existing) {
    throw new ApiError(404, 'Data santri yang akan diupdate tidak ditemukan.')
  }

  const { santriData, orangTuaData } = parseSantriPayload({ ...existing, ...payload })

  await prisma.$transaction(async (tx) => {
    if (santriData.kamar_id && santriData.kamar_id !== existing.kamar_id) {
      if (existing.kamar_id) {
        await tx.kamarAsrama.update({
          where: { id: existing.kamar_id },
          data: { terisi: { decrement: 1 } },
        })
      }
      await tx.kamarAsrama.update({
        where: { id: santriData.kamar_id },
        data: { terisi: { increment: 1 } },
      })
    }

    if (santriData.status_santri && santriData.status_santri !== existing.status_santri) {
      await tx.santriRiwayatStatus.create({
        data: {
          santri_id: id,
          status_sebelum: existing.status_santri,
          status_sesudah: santriData.status_santri,
          alasan: payload.alasan_perubahan_status || 'Pembaruan status berkala oleh petugas',
          no_sk: payload.no_sk || null,
          diubah_oleh_id: userId,
        },
      })
    }

    await tx.santri.update({ where: { id }, data: santriData })

    if (orangTuaData) {
      await tx.santriOrangTua.upsert({
        where: { santri_id: id },
        update: orangTuaData,
        create: { santri_id: id, ...orangTuaData },
      })
    }
  })

  invalidateSantriCaches()
  return await getSantriById(id)
}

/**
 * Menghapus data santri
 */
export const deleteSantri = async (id) => {
  const santri = await prisma.santri.findUnique({ where: { id } })
  if (!santri) {
    throw new ApiError(404, 'Data santri tidak ditemukan.')
  }

  await prisma.$transaction(async (tx) => {
    if (santri.kamar_id) {
      await tx.kamarAsrama.update({
        where: { id: santri.kamar_id },
        data: { terisi: { decrement: 1 } },
      })
    }
    await tx.santri.delete({ where: { id } })
  })

  invalidateSantriCaches()
  return true
}

/**
 * Alokasi massal Kelas Madin / Kelompok Belajar (Lintas Modul Absensi)
 */
export const assignSantriKelas = async (santriIds = [], targetKelas = '') => {
  const res = await prisma.santri.updateMany({
    where: { id: { in: santriIds } },
    data: { kelas_madin_nama: targetKelas },
  })
  invalidateSantriCaches()
  return { count: res.count, targetKelas }
}

export const assignSantriKelompok = async (santriIds = [], targetKelompok = '') => {
  const res = await prisma.santri.updateMany({
    where: { id: { in: santriIds } },
    data: { kelompok_belajar_nama: targetKelompok },
  })
  invalidateSantriCaches()
  return { count: res.count, targetKelompok }
}

/**
 * Statistik Dashboard Buku Induk (Single SQL Aggregate Query + Short Cache)
 */
export const getSantriDashboardStats = async () => {
  const cached = cacheGet('santri:stats')
  if (cached) return cached

  const rows = await prisma.$queryRaw`
    WITH rombel AS (
      SELECT COALESCE(NULLIF(TRIM(kelas_madin_nama), ''), 'Belum Ditempatkan') AS label,
             COUNT(*)::int AS count
      FROM santri
      WHERE status_santri = 'AKTIF'
      GROUP BY 1
      ORDER BY count DESC
    )
    SELECT
      (SELECT tahun FROM tahun_ajaran WHERE status = 'AKTIF' LIMIT 1) AS active_tahun,
      (SELECT COUNT(*)::int FROM guru WHERE status_aktif = 'AKTIF') AS total_guru,
      (SELECT COUNT(*)::int FROM kamar_asrama) AS total_kamar,
      (SELECT COALESCE(json_agg(rombel), '[]'::json) FROM rombel) AS rombel_json,
      COUNT(*)::int AS total_santri,
      COUNT(*) FILTER (WHERE status_santri = 'AKTIF')::int AS total_aktif,
      COUNT(*) FILTER (WHERE status_santri IN ('MUTASI', 'MUTASI_KELUAR', 'DROPOUT'))::int AS total_mutasi,
      COUNT(*) FILTER (WHERE status_santri = 'LULUS')::int AS total_lulus,
      COUNT(*) FILTER (WHERE status_santri = 'AKTIF' AND kategori_santri = 'VIP')::int AS total_vip,
      COUNT(*) FILTER (WHERE status_santri = 'AKTIF' AND kategori_santri = 'REGULER')::int AS total_reguler,
      COUNT(*) FILTER (WHERE status_santri = 'AKTIF' AND kategori_santri = 'BIASA')::int AS total_biasa,
      COUNT(*) FILTER (WHERE status_santri = 'AKTIF' AND jenis_kelamin = 'L')::int AS total_putra,
      COUNT(*) FILTER (WHERE status_santri = 'AKTIF' AND jenis_kelamin = 'P')::int AS total_putri,
      COUNT(*) FILTER (
        WHERE nik IS NOT NULL AND nik <> ''
          AND EXISTS (SELECT 1 FROM santri_orang_tua ot WHERE ot.santri_id = santri.id)
      )::int AS berkas_lengkap
    FROM santri
  `

  const row = rows[0] || {}
  const rombelRows = Array.isArray(row.rombel_json) ? row.rombel_json : []
  const totalSantri = Number(row.total_santri || 0)
  const totalSantriAktif = Number(row.total_aktif || 0)
  const totalMutasi = Number(row.total_mutasi || 0)
  const totalLulus = Number(row.total_lulus || 0)
  const totalGuru = Number(row.total_guru || 0)
  const totalKamar = Number(row.total_kamar || 0)
  const berkasLengkap = Number(row.berkas_lengkap || 0)

  const maxRombelCount = rombelRows.length > 0 ? Math.max(...rombelRows.map((r) => Number(r.count))) : 1
  const rombelDistribution = rombelRows.map((r, idx) => ({
    id: `rombel-${idx}`,
    label: r.label,
    count: Number(r.count),
    height: `${Math.max(15, Math.round((Number(r.count) / maxRombelCount) * 95))}%`,
  }))

  const realKelasCount = rombelRows.filter((r) => r.label !== 'Belum Ditempatkan').length
  const kelengkapanPersen = totalSantri > 0 ? Math.round((berkasLengkap / totalSantri) * 100) : 0

  const statsPayload = {
    tahun_ajaran: row.active_tahun || 'Belum Diatur',
    total_siswa: totalSantriAktif,
    total_guru: totalGuru,
    total_kelas: realKelasCount,
    alumni_lulus: totalLulus,
    siswa_keluar: totalMutasi,
    total_santri: totalSantri,
    total_aktif: totalSantriAktif,
    total_santri_aktif: totalSantriAktif,
    total_baru: totalSantriAktif,
    total_mutasi: totalMutasi,
    total_lulus: totalLulus,
    kelengkapan_berkas_persen: kelengkapanPersen,
    rombel_distribution: rombelDistribution,
    kategori: {
      vip: Number(row.total_vip || 0),
      reguler: Number(row.total_reguler || 0),
      biasa: Number(row.total_biasa || 0),
    },
    gender: {
      putra: Number(row.total_putra || 0),
      putri: Number(row.total_putri || 0),
    },
    total_guru_aktif: totalGuru,
    total_kamar: totalKamar,
  }

  cacheSet('santri:stats', statsPayload, 60000)
  return statsPayload
}

/**
 * Daftar Aktivitas Terbaru untuk Dashboard Buku Induk
 */
export const getRecentActivities = async () => {
  const cached = cacheGet('santri:activities')
  if (cached) return cached

  const recent = await prisma.santri.findMany({
    take: 5,
    orderBy: { updatedAt: 'desc' },
    include: {
      kamar: { select: { id: true, nama_kamar: true, komplek_gedung: true } },
      tahun_masuk: { select: { id: true, tahun: true } },
      orang_tua: true,
    },
  })

  const formatted = recent.map((item) => ({
    ...formatSantriForFrontend(item),
    keterangan: 'Pembaruan data induk di database PostgreSQL',
  }))

  cacheSet('santri:activities', formatted, 20000)
  return formatted
}

/**
 * Mengambil Daftar Riwayat Mutasi Santri
 */
export const getMutasiRecords = async (query = {}) => {
  const where = {}
  if (query.jenis_mutasi && query.jenis_mutasi !== 'SEMUA') {
    where.jenis_mutasi = query.jenis_mutasi
  }

  const list = await prisma.santriMutasi.findMany({
    where,
    include: {
      santri: { select: { id: true, nis: true, nama_lengkap: true } },
      dicatat_oleh: { select: { id: true, nama: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return list.map((m) => ({
    ...m,
    nomor_surat: m.no_surat || '',
    nama_santri: m.santri?.nama_lengkap || '',
    nomor_induk: m.santri?.nis || '',
    sekolah_tujuan: m.pesantren_tujuan || '',
    tanggal_mutasi: m.tanggal_mutasi ? new Date(m.tanggal_mutasi).toISOString().split('T')[0] : '',
  }))
}

/**
 * Rekam Mutasi Santri (Masuk / Keluar)
 */
export const recordMutasi = async (payload, userId = null) => {
  const { santri_id, jenis_mutasi, alasan } = payload
  const pesantren_tujuan = payload.pesantren_tujuan || payload.sekolah_tujuan || payload.sekolah_asal || null
  const no_surat = payload.no_surat || payload.nomor_surat || `421.3/${Math.floor(100 + Math.random() * 900)}/PONDOK/2026`

  const santri = await prisma.santri.findUnique({ where: { id: santri_id } })
  if (!santri) throw new ApiError(404, 'Santri tidak ditemukan.')

  const res = await prisma.$transaction(async (tx) => {
    const mutasi = await tx.santriMutasi.create({
      data: {
        santri_id,
        jenis_mutasi,
        alasan: alasan || 'Mutasi tercatat oleh petugas administrasi',
        pesantren_tujuan,
        no_surat,
        tanggal_mutasi: payload.tanggal_mutasi ? new Date(payload.tanggal_mutasi) : new Date(),
        dicatat_oleh_id: userId,
      },
      include: { santri: { select: { nis: true, nama_lengkap: true } } },
    })

    if (jenis_mutasi === 'MUTASI_KELUAR') {
      await tx.santri.update({
        where: { id: santri_id },
        data: { status_santri: 'MUTASI' },
      })

      if (santri.kamar_id) {
        await tx.kamarAsrama.update({
          where: { id: santri.kamar_id },
          data: { terisi: { decrement: 1 } },
        })
      }
    }

    return {
      ...mutasi,
      nomor_surat: mutasi.no_surat,
      nama_santri: mutasi.santri?.nama_lengkap,
      nomor_induk: mutasi.santri?.nis,
      sekolah_tujuan: mutasi.pesantren_tujuan,
    }
  })

  invalidateSantriCaches()
  return res
}

export const updateMutasi = async (id, payload) => {
  const updated = await prisma.santriMutasi.update({
    where: { id },
    data: {
      jenis_mutasi: payload.jenis_mutasi,
      alasan: payload.alasan,
      pesantren_tujuan: payload.pesantren_tujuan ?? payload.sekolah_tujuan ?? payload.sekolah_asal,
      no_surat: payload.no_surat ?? payload.nomor_surat,
      tanggal_mutasi: payload.tanggal_mutasi ? new Date(payload.tanggal_mutasi) : undefined,
    },
    include: { santri: { select: { nis: true, nama_lengkap: true } } },
  })
  invalidateSantriCaches()
  return {
    ...updated,
    nomor_surat: updated.no_surat || '',
    nama_santri: updated.santri?.nama_lengkap || '',
    nomor_induk: updated.santri?.nis || '',
    sekolah_tujuan: updated.pesantren_tujuan || '',
    tanggal_mutasi: updated.tanggal_mutasi ? new Date(updated.tanggal_mutasi).toISOString().split('T')[0] : '',
  }
}

export const deleteMutasi = async (id) => {
  const res = await prisma.santriMutasi.delete({ where: { id } })
  invalidateSantriCaches()
  return res
}

/**
 * Riwayat Penetapan Status Santri (SetDataStatusView)
 */
export const getRiwayatStatus = async () => {
  const list = await prisma.santriRiwayatStatus.findMany({
    include: {
      santri: { select: { id: true, nis: true, nama_lengkap: true, kelas_madin_nama: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return list.map((r) => ({
    id: r.id,
    santri_id: r.santri_id,
    nis: r.santri?.nis || '-',
    nama: r.santri?.nama_lengkap || '-',
    rombel: r.santri?.kelas_madin_nama || '-',
    status_awal: r.status_sebelum,
    status_sekarang: r.status_sesudah,
    tanggal: r.tanggal_perubahan
      ? new Date(r.tanggal_perubahan).toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '-',
    nomor_sk: r.no_sk || '-',
    alasan: r.alasan || '',
  }))
}

export const createRiwayatStatus = async (payload, userId = null) => {
  const targetStatus = String(payload.status_sekarang || payload.status_sesudah || 'AKTIF').toUpperCase()
  let santri = null

  if (payload.santri_id) {
    santri = await prisma.santri.findUnique({ where: { id: payload.santri_id } })
  } else if (payload.nis) {
    santri = await prisma.santri.findUnique({ where: { nis: String(payload.nis).trim() } })
  }

  if (!santri) {
    throw new ApiError(404, 'Santri dengan NIS/ID tersebut tidak ditemukan di database.')
  }

  const res = await prisma.$transaction(async (tx) => {
    const record = await tx.santriRiwayatStatus.create({
      data: {
        santri_id: santri.id,
        status_sebelum: santri.status_santri,
        status_sesudah: targetStatus,
        alasan: payload.alasan || 'Penetapan status santri oleh petugas',
        no_sk: payload.nomor_sk || payload.no_sk || null,
        diubah_oleh_id: userId,
      },
      include: {
        santri: { select: { id: true, nis: true, nama_lengkap: true, kelas_madin_nama: true } },
      },
    })

    await tx.santri.update({
      where: { id: santri.id },
      data: { status_santri: targetStatus },
    })

    return {
      id: record.id,
      santri_id: record.santri_id,
      nis: record.santri?.nis || '-',
      nama: record.santri?.nama_lengkap || '-',
      rombel: record.santri?.kelas_madin_nama || '-',
      status_awal: record.status_sebelum,
      status_sekarang: record.status_sesudah,
      tanggal: new Date(record.tanggal_perubahan).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      nomor_sk: record.no_sk || '-',
    }
  })

  invalidateSantriCaches()
  return res
}

export const deleteRiwayatStatus = async (id) => {
  const res = await prisma.santriRiwayatStatus.delete({ where: { id } })
  invalidateSantriCaches()
  return res
}
