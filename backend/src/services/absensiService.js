import bcrypt from 'bcryptjs'
import prisma from '../config/database.js'
import { ApiError } from '../utils/apiError.js'
import { cacheGet, cacheSet, cacheDelete, cacheInvalidatePrefix } from '../utils/cache.js'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const invalidateAbsensiCaches = () => {
  cacheInvalidatePrefix('absensi:')
}

const getWibTimeParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]))
  return {
    tanggal: `${map.year}-${map.month}-${map.day}`,
    hhmm: `${map.hour}:${map.minute}`,
    jamStr: `${map.hour}:${map.minute}:${map.second} WIB`,
    shortTime: `${map.hour}.${map.minute} WIB`,
  }
}

const formatKamarLabel = (kamar) =>
  kamar ? `${kamar.komplek_gedung} / ${kamar.nama_kamar}` : 'Asrama Pondok'

const formatPerizinan = (iz) => {
  const s = iz.santri || {}
  return {
    id: iz.id,
    nomor_surat: iz.nomor_surat,
    santri_id: iz.santri_id,
    nama_santri: s.nama_lengkap || '',
    nomor_induk: s.nis || '',
    jenis_kelamin: s.jenis_kelamin || 'L',
    kelas_madin: s.kelas_madin_nama || '-',
    kamar_pondok: formatKamarLabel(s.kamar),
    jenis_izin: iz.jenis_izin,
    tanggal_mulai: iz.tanggal_mulai,
    tanggal_kembali: iz.tanggal_kembali,
    alasan: iz.alasan,
    penjemput: iz.penjemput || '',
    no_hp_wali: iz.no_hp_wali || '',
    status: iz.status,
    keterangan: iz.keterangan || '',
    created_at: iz.createdAt,
  }
}

const formatSholatLog = (log) => {
  const s = log.santri || {}
  return {
    id: log.id,
    tanggal: log.tanggal,
    santri_id: log.santri_id,
    nomor_induk: s.nis || '',
    kts_code: s.kts_code || (s.nis ? `KTS-PPQ-${s.nis}` : ''),
    nama_lengkap: s.nama_lengkap || '',
    jenis_kelamin: s.jenis_kelamin || 'L',
    kelas_madin: s.kelas_madin_nama || '-',
    kamar_pondok: formatKamarLabel(s.kamar),
    waktu_sholat: log.waktu_sholat,
    jam_scan: log.jam_scan,
    pengurus: log.pengurus || '-',
    pos_perangkat: log.pos_perangkat || '-',
    status: log.status,
    catatan: log.catatan || '',
  }
}

const formatAbsensiUser = (u) => ({
  id: u.id,
  username: u.username,
  nama: u.nama,
  email: u.email,
  role: u.role,
  role_label: u.role_label,
  gender: u.gender || 'L',
  mapel: u.mapel || '',
  no_wa: u.no_wa || '',
  status: u.status,
  avatar: u.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(u.username || 'User')}`,
  last_login: u.last_login_at
    ? new Date(u.last_login_at).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Belum pernah login',
})

// -------------------------------------------------------------
// 0. DASHBOARD SUMMARY
// -------------------------------------------------------------
export const getDashboardSummary = async () => {
  const cached = cacheGet('absensi:dashboard')
  if (cached) return cached

  const today = getWibTimeParts().tanggal
  const [
    totalSantri,
    pesertaNgajiCount,
    totalGuru,
    kelasList,
    mapelCount,
    kelompokList,
    jadwalPelajaranCount,
    jadwalSholat,
    jadwalNgaji,
    pendingIzin,
    activeIzin,
    scanSholatCount,
    perizinanRows,
    todayMadinSessions,
  ] = await Promise.all([
    prisma.santri.count({ where: { status_santri: 'AKTIF' } }),
    prisma.santri.count({
      where: {
        status_santri: 'AKTIF',
        kelompok_belajar_nama: { not: null },
        NOT: { kelompok_belajar_nama: '' },
      },
    }),
    prisma.guru.count({ where: { status_aktif: 'AKTIF' } }),
    prisma.absensiKelasMadin.findMany({ orderBy: { nama: 'asc' } }),
    prisma.absensiMapel.count(),
    prisma.absensiKelompokBelajar.findMany({ orderBy: { nama: 'asc' } }),
    prisma.absensiJadwalPelajaran.count({ where: { status: 'AKTIF' } }),
    prisma.absensiJadwalSholat.findMany({ orderBy: { jam_buka_scan: 'asc' } }),
    prisma.absensiJadwalNgaji.findMany({ orderBy: { waktu_sesi: 'asc' }, take: 4 }),
    prisma.absensiPerizinan.count({ where: { status: 'MENUNGGU' } }),
    prisma.absensiPerizinan.count({ where: { status: 'DISETUJUI' } }),
    prisma.absensiSholatLog.count({ where: { tanggal: today } }),
    prisma.absensiPerizinan.findMany({
      include: { santri: { include: { kamar: { select: { nama_kamar: true, komplek_gedung: true } } } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.absensiMadinSession.findMany({
      where: { tanggal: today },
      include: { details: { select: { status: true } } },
      orderBy: { updatedAt: 'desc' },
    }),
  ])

  const liveMonitoringMadin = todayMadinSessions.map((sess) => {
    let hadir = 0
    let sakit = 0
    let izin = 0
    let alpha = 0
    for (const d of sess.details) {
      if (d.status === 'HADIR') hadir++
      else if (d.status === 'SAKIT') sakit++
      else if (d.status === 'IZIN') izin++
      else if (d.status === 'ALPHA') alpha++
    }
    return {
      kelas: sess.kelas_madin,
      guru: sess.guru_pengampu,
      mapel: sess.mapel,
      hadir,
      sakit,
      izin,
      alpha,
      status: 'SELESAI',
    }
  })

  const summary = {
    totalSantri,
    totalGuru,
    totalKelasMadin: kelasList.length,
    totalMapel: mapelCount,
    totalKelompokNgaji: kelompokList.length,
    pesertaNgajiCount,
    pendingIzin,
    activeIzin,
    scanSholatCount,
    madinStats: {
      kelasAktif: kelasList.length,
      mapelCount,
      jadwalCount: jadwalPelajaranCount,
    },
    sholatStats: {
      sesiWajib: jadwalSholat.map((j) => j.nama),
      scanTercatat: scanSholatCount,
      posAktif: jadwalSholat.length,
    },
    ngajiStats: {
      kelompokSubuh: kelompokList.filter((k) => k.waktu_ngaji === 'SUBUH').length,
      kelompokSore: kelompokList.filter((k) => k.waktu_ngaji === 'SORE').length,
      pesertaAktif: pesertaNgajiCount,
    },
    jadwalSholat,
    jadwalNgaji,
    perizinanAktif: perizinanRows.map(formatPerizinan),
    liveMonitoringMadin,
  }

  cacheSet('absensi:dashboard', summary, 15000)
  return summary
}

// -------------------------------------------------------------
// 1. ABSEN MADIN (PER KELAS & JAM KBM)
// -------------------------------------------------------------
export const getAbsenMadinSheet = async ({ tanggal, hari, jam_ke, kelas_madin }) => {
  const targetKelas = kelas_madin || 'Sifir Awal A PA'
  const targetTanggal = tanggal || getWibTimeParts().tanggal
  const targetJamKe = jam_ke || 'I'

  const [santriKelas, jadwalList, savedSession] = await Promise.all([
    prisma.santri.findMany({
      where: {
        status_santri: 'AKTIF',
        kelas_madin_nama: targetKelas,
      },
      orderBy: { nama_lengkap: 'asc' },
    }),
    prisma.absensiJadwalPelajaran.findMany({
      where: { status: { not: 'NONAKTIF' } },
    }),
    prisma.absensiMadinSession.findUnique({
      where: {
        tanggal_jam_ke_kelas_madin: {
          tanggal: targetTanggal,
          jam_ke: targetJamKe,
          kelas_madin: targetKelas,
        },
      },
      include: { details: true },
    }),
  ])

  let matchedJadwal = null
  for (const item of jadwalList) {
    const susunan = Array.isArray(item.susunan_kbm) ? item.susunan_kbm : []
    const slot = susunan.find(
      (s) => s.hari === hari && s.jam_ke === targetJamKe && s.kelas_madin === targetKelas
    )
    if (slot) {
      const isPutri = String(targetKelas).toUpperCase().includes('PI')
      matchedJadwal = {
        ...slot,
        kode_mapel: item.kode_mapel,
        mapel: item.mapel,
        guru_pengampu: slot.guru_pengampu || (isPutri ? item.guru_pi || item.guru_pa : item.guru_pa || item.guru_pi),
      }
      break
    }
  }

  const savedBySantri = new Map((savedSession?.details || []).map((d) => [d.santri_id, d]))

  const rows = santriKelas.map((s) => {
    const savedRow = savedBySantri.get(s.id)
    return {
      santri_id: s.id,
      nomor_induk: s.nis,
      nama_lengkap: s.nama_lengkap,
      jenis_kelamin: s.jenis_kelamin,
      sekolah_tujuan: s.sekolah_formal || '-',
      kelas_madin: s.kelas_madin_nama || targetKelas,
      status: savedRow?.status || 'HADIR',
      catatan: savedRow?.catatan || '',
    }
  })

  return {
    jadwalDefault: matchedJadwal,
    savedMeta: savedSession
      ? {
          mapel: savedSession.mapel,
          guru_pengampu: savedSession.guru_pengampu,
          materi_pokok: savedSession.materi_pokok || '',
          updated_at: savedSession.updated_at_label || '',
        }
      : null,
    rows,
  }
}

export const saveAbsenMadinSheet = async (payload, userId = null) => {
  const { tanggal, hari, jam_ke, kelas_madin, mapel, guru_pengampu, materi_pokok, records = [] } = payload
  if (!tanggal || !kelas_madin || !jam_ke) {
    throw new ApiError(400, 'Tanggal, jam pelajaran, dan kelas madin wajib diisi.')
  }

  const updatedLabel = getWibTimeParts().shortTime

  const saved = await prisma.$transaction(async (tx) => {
    const session = await tx.absensiMadinSession.upsert({
      where: {
        tanggal_jam_ke_kelas_madin: {
          tanggal,
          jam_ke,
          kelas_madin,
        },
      },
      update: {
        hari: hari || 'Malam Sabtu',
        mapel: mapel || '-',
        guru_pengampu: guru_pengampu || '-',
        materi_pokok: materi_pokok || null,
        updated_at_label: updatedLabel,
        dicatat_oleh_id: userId,
      },
      create: {
        tanggal,
        hari: hari || 'Malam Sabtu',
        jam_ke,
        kelas_madin,
        mapel: mapel || '-',
        guru_pengampu: guru_pengampu || '-',
        materi_pokok: materi_pokok || null,
        updated_at_label: updatedLabel,
        dicatat_oleh_id: userId,
      },
    })

    await tx.absensiMadinDetail.deleteMany({ where: { session_id: session.id } })

    const detailRows = records
      .filter((r) => r.santri_id)
      .map((r) => ({
        session_id: session.id,
        santri_id: r.santri_id,
        status: String(r.status || 'HADIR').toUpperCase(),
        catatan: r.catatan || null,
      }))

    if (detailRows.length > 0) {
      await tx.absensiMadinDetail.createMany({
        data: detailRows,
        skipDuplicates: true,
      })
    }

    return session
  })

  invalidateAbsensiCaches()
  return {
    ...saved,
    updated_at: saved.updated_at_label,
    records,
  }
}

// -------------------------------------------------------------
// 2. ABSEN SHOLAT BERJAMAAH (SCAN QR KTS)
// -------------------------------------------------------------
export const getAbsenSholatSession = async ({ tanggal, waktu_sholat = 'SUBUH' }) => {
  const targetTanggal = tanggal || getWibTimeParts().tanggal

  const [santriMukim, jadwalList, logRows, izinRows] = await Promise.all([
    prisma.santri.findMany({
      where: {
        status_santri: 'AKTIF',
        NOT: { status_mondok: { in: ['NON_MUKIM', 'NON-MONDOK', 'Non-Mondok'] } },
      },
      include: {
        kamar: { select: { nama_kamar: true, komplek_gedung: true } },
      },
      orderBy: { nama_lengkap: 'asc' },
    }),
    prisma.absensiJadwalSholat.findMany({ orderBy: { jam_buka_scan: 'asc' } }),
    prisma.absensiSholatLog.findMany({
      where: {
        tanggal: targetTanggal,
        waktu_sholat,
      },
      include: {
        santri: {
          include: { kamar: { select: { nama_kamar: true, komplek_gedung: true } } },
        },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.absensiPerizinan.findMany({
      where: {
        status: 'DISETUJUI',
        tanggal_mulai: { lte: targetTanggal },
        tanggal_kembali: { gte: targetTanggal },
      },
    }),
  ])

  const jadwal = jadwalList.find((j) => j.kode === waktu_sholat) || jadwalList[0] || null
  const logs = logRows.map(formatSholatLog)
  const logBySantri = new Map(logs.map((l) => [l.santri_id, l]))
  const izinBySantri = new Map(izinRows.map((iz) => [iz.santri_id, iz]))

  const roster = santriMukim.map((s) => {
    const foundLog = logBySantri.get(s.id)
    const izinAktif = izinBySantri.get(s.id)
    return {
      santri_id: s.id,
      nomor_induk: s.nis,
      kts_code: s.kts_code || `KTS-PPQ-${s.nis}`,
      nama_lengkap: s.nama_lengkap,
      jenis_kelamin: s.jenis_kelamin,
      kelas_madin: s.kelas_madin_nama || '-',
      kamar_pondok: formatKamarLabel(s.kamar),
      status: foundLog ? foundLog.status : izinAktif ? 'IZIN' : 'BELUM_SCAN',
      jam_scan: foundLog ? foundLog.jam_scan : '-',
      pengurus: foundLog ? foundLog.pengurus : '-',
      catatan: foundLog
        ? foundLog.catatan
        : izinAktif
          ? `Izin resmi (${izinAktif.nomor_surat})`
          : 'Menunggu scan QR KTS',
    }
  })

  return { jadwal, logs, roster }
}

export const scanQrKtsSholat = async ({ query, tanggal, waktu_sholat = 'SUBUH', pengurus, pos_perangkat }) => {
  const cleanQuery = String(query || '').trim()
  if (!cleanQuery) {
    throw new ApiError(400, 'Kode QR KTS atau Nomor Induk kosong.')
  }

  const upperQuery = cleanQuery.toUpperCase()
  const orConds = [
    { kts_code: { equals: cleanQuery, mode: 'insensitive' } },
    { nis: { equals: cleanQuery, mode: 'insensitive' } },
    { kts_code: { equals: `KTS-PPQ-${upperQuery}`, mode: 'insensitive' } },
  ]
  if (UUID_REGEX.test(cleanQuery)) {
    orConds.push({ id: cleanQuery })
  }

  const targetSantri = await prisma.santri.findFirst({
    where: {
      status_santri: 'AKTIF',
      OR: orConds,
    },
    include: {
      kamar: { select: { nama_kamar: true, komplek_gedung: true } },
    },
  })

  if (!targetSantri) {
    throw new ApiError(404, `QR KTS "${query}" tidak terdaftar pada Buku Induk Santri Aktif.`)
  }

  const targetTanggal = tanggal || getWibTimeParts().tanggal
  const { hhmm, jamStr } = getWibTimeParts()

  const [jadwal, existingLog] = await Promise.all([
    prisma.absensiJadwalSholat.findUnique({ where: { kode: waktu_sholat } }),
    prisma.absensiSholatLog.findUnique({
      where: {
        tanggal_waktu_sholat_santri_id: {
          tanggal: targetTanggal,
          waktu_sholat,
          santri_id: targetSantri.id,
        },
      },
    }),
  ])

  let scanStatus = 'HADIR'
  let catatan = 'Scan KTS tepat waktu di pos pengurus'
  if (
    jadwal?.batas_tepat_waktu &&
    hhmm > jadwal.batas_tepat_waktu &&
    hhmm <= (jadwal.jam_tutup_scan || '23:59')
  ) {
    scanStatus = 'MASBUQ'
    catatan = `Scan KTS melewati batas iqomah (${jadwal.batas_tepat_waktu})`
  }

  const savedLog = await prisma.absensiSholatLog.upsert({
    where: {
      tanggal_waktu_sholat_santri_id: {
        tanggal: targetTanggal,
        waktu_sholat,
        santri_id: targetSantri.id,
      },
    },
    update: {
      status: scanStatus,
      jam_scan: jamStr,
      pengurus: pengurus || 'Pengurus Piket Masjid',
      pos_perangkat: pos_perangkat || 'Kamera Pos Utama',
      catatan,
    },
    create: {
      tanggal: targetTanggal,
      waktu_sholat,
      santri_id: targetSantri.id,
      status: scanStatus,
      jam_scan: jamStr,
      pengurus: pengurus || 'Pengurus Piket Masjid',
      pos_perangkat: pos_perangkat || 'Kamera Pos Utama',
      catatan,
    },
    include: {
      santri: { include: { kamar: { select: { nama_kamar: true, komplek_gedung: true } } } },
    },
  })

  invalidateAbsensiCaches()
  const alreadyScanned = Boolean(existingLog)

  return {
    alreadyScanned,
    message: alreadyScanned
      ? `${targetSantri.nama_lengkap} sudah tercatat sebelumnya, waktu scan diperbarui.`
      : `Scan KTS Berhasil: ${targetSantri.nama_lengkap} (${targetSantri.nis}) tercatat ${scanStatus}.`,
    data: formatSholatLog(savedLog),
  }
}

export const updateStatusSholatManual = async ({
  tanggal,
  waktu_sholat = 'SUBUH',
  santri,
  status,
  pengurus,
  catatan,
}) => {
  const targetTanggal = tanggal || getWibTimeParts().tanggal
  const santriId = santri?.santri_id || santri?.id
  if (!santriId) {
    throw new ApiError(400, 'ID santri wajib disertakan.')
  }

  if (status === 'BELUM_SCAN') {
    await prisma.absensiSholatLog.deleteMany({
      where: {
        tanggal: targetTanggal,
        waktu_sholat,
        santri_id: santriId,
      },
    })
    invalidateAbsensiCaches()
    return { reset: true, message: 'Status presensi sholat direset.' }
  }

  const { jamStr } = getWibTimeParts()
  const jamScan = status === 'HADIR' || status === 'MASBUQ' ? jamStr : '-'

  const savedLog = await prisma.absensiSholatLog.upsert({
    where: {
      tanggal_waktu_sholat_santri_id: {
        tanggal: targetTanggal,
        waktu_sholat,
        santri_id: santriId,
      },
    },
    update: {
      status,
      jam_scan: jamScan,
      pengurus: pengurus || 'Pengurus Pondok',
      pos_perangkat: 'Input Manual Pengurus',
      catatan: catatan || `Dicatat manual (${status}) oleh pengurus`,
    },
    create: {
      tanggal: targetTanggal,
      waktu_sholat,
      santri_id: santriId,
      status,
      jam_scan: jamScan,
      pengurus: pengurus || 'Pengurus Pondok',
      pos_perangkat: 'Input Manual Pengurus',
      catatan: catatan || `Dicatat manual (${status}) oleh pengurus`,
    },
    include: {
      santri: { include: { kamar: { select: { nama_kamar: true, komplek_gedung: true } } } },
    },
  })

  invalidateAbsensiCaches()
  return { reset: false, data: formatSholatLog(savedLog) }
}

// -------------------------------------------------------------
// 3. ABSEN NGAJI (SUBUH & SORE)
// -------------------------------------------------------------
export const getAbsenNgajiSheet = async ({ tanggal, waktu_sesi = 'SUBUH', kelompok_belajar }) => {
  const targetTanggal = tanggal || getWibTimeParts().tanggal

  const [kelompokObj, pesertaList, savedSession] = await Promise.all([
    kelompok_belajar
      ? prisma.absensiKelompokBelajar.findFirst({ where: { nama: kelompok_belajar } })
      : null,
    kelompok_belajar
      ? prisma.santri.findMany({
          where: {
            status_santri: 'AKTIF',
            kelompok_belajar_nama: kelompok_belajar,
          },
          orderBy: { nama_lengkap: 'asc' },
        })
      : [],
    kelompok_belajar
      ? prisma.absensiNgajiSession.findUnique({
          where: {
            tanggal_waktu_sesi_kelompok_belajar: {
              tanggal: targetTanggal,
              waktu_sesi,
              kelompok_belajar,
            },
          },
          include: { details: true },
        })
      : null,
  ])

  const savedBySantri = new Map((savedSession?.details || []).map((d) => [d.santri_id, d]))

  const rows = pesertaList.map((s) => {
    const savedRow = savedBySantri.get(s.id)
    return {
      santri_id: s.id,
      nomor_induk: s.nis,
      nama_lengkap: s.nama_lengkap,
      jenis_kelamin: s.jenis_kelamin,
      kelas_madin: s.kelas_madin_nama || '-',
      kelompok_belajar: s.kelompok_belajar_nama || kelompok_belajar,
      status: savedRow?.status || 'HADIR',
      capaian: savedRow?.capaian || kelompokObj?.materi || '',
      catatan: savedRow?.catatan || '',
    }
  })

  return {
    kelompok: kelompokObj,
    savedMeta: savedSession
      ? {
          pengampu: savedSession.pengampu || '',
          materi_harian: savedSession.materi_harian || '',
          updated_at: savedSession.updated_at_label || '',
        }
      : null,
    rows,
  }
}

export const saveAbsenNgajiSheet = async (payload, userId = null) => {
  const { tanggal, waktu_sesi = 'SUBUH', kelompok_belajar, pengampu, materi_harian, records = [] } = payload
  if (!tanggal || !kelompok_belajar) {
    throw new ApiError(400, 'Tanggal dan kelompok belajar ngaji wajib diisi.')
  }

  const updatedLabel = getWibTimeParts().shortTime

  const saved = await prisma.$transaction(async (tx) => {
    const session = await tx.absensiNgajiSession.upsert({
      where: {
        tanggal_waktu_sesi_kelompok_belajar: {
          tanggal,
          waktu_sesi,
          kelompok_belajar,
        },
      },
      update: {
        pengampu: pengampu || null,
        materi_harian: materi_harian || null,
        updated_at_label: updatedLabel,
        dicatat_oleh_id: userId,
      },
      create: {
        tanggal,
        waktu_sesi,
        kelompok_belajar,
        pengampu: pengampu || null,
        materi_harian: materi_harian || null,
        updated_at_label: updatedLabel,
        dicatat_oleh_id: userId,
      },
    })

    await tx.absensiNgajiDetail.deleteMany({ where: { session_id: session.id } })

    const detailRows = records
      .filter((r) => r.santri_id)
      .map((r) => ({
        session_id: session.id,
        santri_id: r.santri_id,
        status: String(r.status || 'HADIR').toUpperCase(),
        capaian: r.capaian || null,
        catatan: r.catatan || null,
      }))

    if (detailRows.length > 0) {
      await tx.absensiNgajiDetail.createMany({
        data: detailRows,
        skipDuplicates: true,
      })
    }

    if (pengampu) {
      await tx.absensiKelompokBelajar.updateMany({
        where: { nama: kelompok_belajar },
        data: { pengampu },
      })
    }

    return session
  })

  invalidateAbsensiCaches()
  return {
    ...saved,
    updated_at: saved.updated_at_label,
    records,
  }
}

// -------------------------------------------------------------
// MASTER 1: MATA PELAJARAN MADIN
// -------------------------------------------------------------
export const getMasterMapel = async () => {
  const cached = cacheGet('absensi:mapel')
  if (cached) return cached

  const list = await prisma.absensiMapel.findMany({ orderBy: { kode: 'asc' } })
  cacheSet('absensi:mapel', list, 30000)
  return list
}

export const saveMasterMapel = async (payload) => {
  const data = {
    kode: String(payload.kode || '').trim(),
    nama: String(payload.nama || '').trim(),
    kitab_rujukan: payload.kitab_rujukan || null,
    jenjang: payload.jenjang || null,
    guru_pengampu: Array.isArray(payload.guru_pengampu) ? payload.guru_pengampu : [],
    total_jam: Number(payload.total_jam || 0),
    keterangan: payload.keterangan || null,
  }

  if (payload.id) {
    await prisma.absensiMapel.update({ where: { id: payload.id }, data })
  } else {
    await prisma.absensiMapel.create({ data })
  }

  invalidateAbsensiCaches()
  return getMasterMapel()
}

export const deleteMasterMapel = async (id) => {
  await prisma.absensiMapel.delete({ where: { id } })
  invalidateAbsensiCaches()
}

// -------------------------------------------------------------
// MASTER 2: KELAS MADIN
// -------------------------------------------------------------
export const getMasterKelasMadin = async () => {
  const [kelasList, groupedSantri] = await Promise.all([
    prisma.absensiKelasMadin.findMany({ orderBy: { nama: 'asc' } }),
    prisma.santri.groupBy({
      by: ['kelas_madin_nama'],
      where: { status_santri: 'AKTIF', kelas_madin_nama: { not: null } },
      _count: { _all: true },
    }),
  ])

  const countMap = new Map(groupedSantri.map((g) => [g.kelas_madin_nama, g._count._all]))

  return kelasList.map((k) => ({
    ...k,
    terisi_buku_induk: countMap.get(k.nama) || 0,
  }))
}

export const saveMasterKelasMadin = async (payload) => {
  const data = {
    nama: String(payload.nama || '').trim(),
    tingkat: String(payload.tingkat || 'Sifir Awal').trim(),
    gender: payload.gender || 'PA',
    wali_kelas: payload.wali_kelas || null,
    ampu_mapel: payload.ampu_mapel !== false,
    no_wa: payload.no_wa || null,
    kuota: Number(payload.kuota || 32),
    jumlah_excel: Number(payload.jumlah_excel || 0),
  }

  if (payload.id) {
    await prisma.absensiKelasMadin.update({ where: { id: payload.id }, data })
  } else {
    await prisma.absensiKelasMadin.create({ data })
  }

  invalidateAbsensiCaches()
  return getMasterKelasMadin()
}

export const deleteMasterKelasMadin = async (id) => {
  await prisma.absensiKelasMadin.delete({ where: { id } })
  invalidateAbsensiCaches()
}

// -------------------------------------------------------------
// MASTER 3: KELOMPOK BELAJAR / HALAQAH NGAJI
// -------------------------------------------------------------
export const getMasterKelompokBelajar = async () => {
  const [kelompokList, groupedSantri] = await Promise.all([
    prisma.absensiKelompokBelajar.findMany({ orderBy: { nama: 'asc' } }),
    prisma.santri.groupBy({
      by: ['kelompok_belajar_nama'],
      where: { status_santri: 'AKTIF', kelompok_belajar_nama: { not: null } },
      _count: { _all: true },
    }),
  ])

  const countMap = new Map(groupedSantri.map((g) => [g.kelompok_belajar_nama, g._count._all]))

  return kelompokList.map((k) => {
    const terisi = countMap.get(k.nama) || 0
    return {
      ...k,
      kategori: k.kategori || (k.waktu_ngaji === 'SUBUH' ? 'Ngaji Subuh' : 'Ngaji Sore'),
      mapel_aktif: Array.isArray(k.mapel_aktif) ? k.mapel_aktif : [],
      terisi,
      jumlah_santri: terisi > 0 ? terisi : Number(k.jumlah_default || 0),
    }
  })
}

export const saveMasterKelompokBelajar = async (payload) => {
  const data = {
    nama: String(payload.nama || '').trim(),
    kategori: payload.kategori || (payload.waktu_ngaji === 'SUBUH' ? 'Ngaji Subuh' : 'Ngaji Sore'),
    waktu_ngaji: payload.waktu_ngaji || 'SUBUH',
    materi: payload.materi || null,
    pengampu: payload.pengampu || null,
    lokasi: payload.lokasi || null,
    kuota: Number(payload.kuota || 35),
    jumlah_default: Number(payload.jumlah_default || 0),
    mapel_aktif: Array.isArray(payload.mapel_aktif) ? payload.mapel_aktif : [],
  }

  if (payload.id) {
    await prisma.absensiKelompokBelajar.update({ where: { id: payload.id }, data })
  } else {
    await prisma.absensiKelompokBelajar.create({ data })
  }

  invalidateAbsensiCaches()
  return getMasterKelompokBelajar()
}

export const deleteMasterKelompokBelajar = async (id) => {
  await prisma.absensiKelompokBelajar.delete({ where: { id } })
  invalidateAbsensiCaches()
}

// -------------------------------------------------------------
// MASTER 4: JADWAL PELAJARAN MADIN
// -------------------------------------------------------------
export const getJadwalPelajaran = async () => {
  const cached = cacheGet('absensi:jp')
  if (cached) return cached

  const list = await prisma.absensiJadwalPelajaran.findMany({ orderBy: { kode_mapel: 'asc' } })
  cacheSet('absensi:jp', list, 30000)
  return list
}

export const saveJadwalPelajaran = async (payload) => {
  const data = {
    kode_mapel: String(payload.kode_mapel || '-').trim(),
    mapel: String(payload.mapel || '').trim(),
    kelompok_jenjang: payload.kelompok_jenjang || null,
    guru_pa: payload.guru_pa || null,
    guru_pi: payload.guru_pi || null,
    susunan_kbm: Array.isArray(payload.susunan_kbm) ? payload.susunan_kbm : [],
    status: payload.status || 'AKTIF',
  }

  if (payload.id) {
    await prisma.absensiJadwalPelajaran.update({ where: { id: payload.id }, data })
  } else {
    await prisma.absensiJadwalPelajaran.create({ data })
  }

  invalidateAbsensiCaches()
  return getJadwalPelajaran()
}

export const deleteJadwalPelajaran = async (id) => {
  await prisma.absensiJadwalPelajaran.delete({ where: { id } })
  invalidateAbsensiCaches()
}

// -------------------------------------------------------------
// MASTER 5: JADWAL NGAJI (SUBUH & SORE)
// -------------------------------------------------------------
export const getJadwalNgaji = async () => {
  const cached = cacheGet('absensi:jn')
  if (cached) return cached

  const list = await prisma.absensiJadwalNgaji.findMany({
    orderBy: [{ waktu_sesi: 'asc' }, { kelompok_belajar: 'asc' }],
  })
  cacheSet('absensi:jn', list, 30000)
  return list
}

export const saveJadwalNgaji = async (payload) => {
  const data = {
    waktu_sesi: payload.waktu_sesi || 'SUBUH',
    hari_aktif: payload.hari_aktif || 'Sabtu - Kamis',
    jam_mulai: payload.jam_mulai || '05:00',
    jam_selesai: payload.jam_selesai || '06:00',
    kelompok_belajar: String(payload.kelompok_belajar || '').trim(),
    kitab_materi: payload.kitab_materi || null,
    pengampu: payload.pengampu || null,
    lokasi: payload.lokasi || null,
  }

  if (payload.id) {
    await prisma.absensiJadwalNgaji.update({ where: { id: payload.id }, data })
  } else {
    await prisma.absensiJadwalNgaji.create({ data })
  }

  invalidateAbsensiCaches()
  return getJadwalNgaji()
}

export const deleteJadwalNgaji = async (id) => {
  await prisma.absensiJadwalNgaji.delete({ where: { id } })
  invalidateAbsensiCaches()
}

// -------------------------------------------------------------
// MASTER 6: JADWAL WAKTU SHOLAT
// -------------------------------------------------------------
export const getJadwalSholat = async () => {
  const cached = cacheGet('absensi:js')
  if (cached) return cached

  const list = await prisma.absensiJadwalSholat.findMany({ orderBy: { jam_buka_scan: 'asc' } })
  cacheSet('absensi:js', list, 30000)
  return list
}

export const saveJadwalSholat = async (payload) => {
  const data = {
    kode: String(payload.kode || '').trim().toUpperCase(),
    nama: String(payload.nama || '').trim(),
    jam_buka_scan: payload.jam_buka_scan || '04:00',
    batas_tepat_waktu: payload.batas_tepat_waktu || '04:30',
    jam_tutup_scan: payload.jam_tutup_scan || '05:00',
    lokasi_pos: payload.lokasi_pos || null,
    pengurus_pemantau: Array.isArray(payload.pengurus_pemantau) ? payload.pengurus_pemantau : [],
    metode: payload.metode || 'Scan QR Code KTS',
  }

  if (payload.id) {
    await prisma.absensiJadwalSholat.update({ where: { id: payload.id }, data })
  } else {
    await prisma.absensiJadwalSholat.create({ data })
  }

  invalidateAbsensiCaches()
  return getJadwalSholat()
}

export const deleteJadwalSholat = async (id) => {
  await prisma.absensiJadwalSholat.delete({ where: { id } })
  invalidateAbsensiCaches()
}

// -------------------------------------------------------------
// PERIZINAN SANTRI
// -------------------------------------------------------------
export const getPerizinanSantri = async (params = {}) => {
  const where = {}
  if (params.status && params.status !== 'SEMUA') {
    where.status = params.status
  }
  if (params.search) {
    const q = String(params.search).trim()
    where.OR = [
      { nomor_surat: { contains: q, mode: 'insensitive' } },
      { alasan: { contains: q, mode: 'insensitive' } },
      { santri: { nama_lengkap: { contains: q, mode: 'insensitive' } } },
      { santri: { nis: { contains: q, mode: 'insensitive' } } },
    ]
  }

  const rows = await prisma.absensiPerizinan.findMany({
    where,
    include: {
      santri: { include: { kamar: { select: { nama_kamar: true, komplek_gedung: true } } } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return rows.map(formatPerizinan)
}

export const createPerizinan = async (payload, userId = null) => {
  const santriId = payload.santri_id
  if (!santriId) {
    throw new ApiError(400, 'Santri wajib dipilih untuk menerbitkan surat izin.')
  }

  const year = new Date().getFullYear()
  const prefix = `SIP/PPQ/${year}/`
  const lastSurat = await prisma.absensiPerizinan.findFirst({
    where: { nomor_surat: { startsWith: prefix } },
    orderBy: { nomor_surat: 'desc' },
    select: { nomor_surat: true },
  })
  const lastSeq = lastSurat ? parseInt(lastSurat.nomor_surat.slice(prefix.length), 10) || 0 : 0
  const nomorSurat = payload.nomor_surat || `${prefix}${String(lastSeq + 1).padStart(3, '0')}`

  const created = await prisma.absensiPerizinan.create({
    data: {
      nomor_surat: nomorSurat,
      santri_id: santriId,
      jenis_izin: payload.jenis_izin || 'Izin Pulang Keluarga',
      tanggal_mulai: payload.tanggal_mulai || getWibTimeParts().tanggal,
      tanggal_kembali: payload.tanggal_kembali || payload.tanggal_mulai || getWibTimeParts().tanggal,
      alasan: payload.alasan || '-',
      penjemput: payload.penjemput || null,
      no_hp_wali: payload.no_hp_wali || null,
      status: payload.status || 'DISETUJUI',
      keterangan: payload.keterangan || null,
      dicatat_oleh_id: userId,
    },
    include: {
      santri: { include: { kamar: { select: { nama_kamar: true, komplek_gedung: true } } } },
    },
  })

  invalidateAbsensiCaches()
  return formatPerizinan(created)
}

export const updateStatusPerizinan = async (id, status, keteranganTambahan = '') => {
  const existing = await prisma.absensiPerizinan.findUnique({ where: { id } })
  if (!existing) {
    throw new ApiError(404, 'Data perizinan tidak ditemukan.')
  }

  const updated = await prisma.absensiPerizinan.update({
    where: { id },
    data: {
      status,
      keterangan: keteranganTambahan || existing.keterangan,
    },
    include: {
      santri: { include: { kamar: { select: { nama_kamar: true, komplek_gedung: true } } } },
    },
  })

  invalidateAbsensiCaches()
  return formatPerizinan(updated)
}

export const updatePerizinan = async (id, payload = {}) => {
  const existing = await prisma.absensiPerizinan.findUnique({ where: { id } })
  if (!existing) {
    throw new ApiError(404, 'Data surat izin tidak ditemukan.')
  }

  const data = {}
  if (payload.jenis_izin !== undefined) data.jenis_izin = payload.jenis_izin
  if (payload.tanggal_mulai !== undefined) data.tanggal_mulai = payload.tanggal_mulai
  if (payload.tanggal_kembali !== undefined) data.tanggal_kembali = payload.tanggal_kembali
  if (payload.alasan !== undefined) data.alasan = payload.alasan
  if (payload.penjemput !== undefined) data.penjemput = payload.penjemput || null
  if (payload.no_hp_wali !== undefined) data.no_hp_wali = payload.no_hp_wali || null
  if (payload.status !== undefined) data.status = payload.status
  if (payload.keterangan !== undefined) data.keterangan = payload.keterangan || null

  const updated = await prisma.absensiPerizinan.update({
    where: { id },
    data,
    include: {
      santri: { include: { kamar: { select: { nama_kamar: true, komplek_gedung: true } } } },
    },
  })

  invalidateAbsensiCaches()
  return formatPerizinan(updated)
}

export const deletePerizinan = async (id) => {
  await prisma.absensiPerizinan.delete({ where: { id } })
  invalidateAbsensiCaches()
}

// -------------------------------------------------------------
// REKAPITULASI KEHADIRAN (AGREGASI REAL DATABASE)
// -------------------------------------------------------------
export const getRekapitulasiKehadiran = async (params = {}) => {
  const kategori = String(params.kategori || 'SEMUA').toUpperCase()
  const kelasFilter = params.kelas_madin || params.kelas || 'SEMUA'
  const search = String(params.search || '').trim()

  const santriWhere = { status_santri: 'AKTIF' }
  if (kelasFilter && kelasFilter !== 'SEMUA') {
    santriWhere.kelas_madin_nama = kelasFilter
  }
  if (search) {
    santriWhere.OR = [
      { nama_lengkap: { contains: search, mode: 'insensitive' } },
      { nis: { contains: search, mode: 'insensitive' } },
    ]
  }

  const [santriList, madinAgg, ngajiAgg, sholatAgg] = await Promise.all([
    prisma.santri.findMany({
      where: santriWhere,
      include: { kamar: { select: { nama_kamar: true, komplek_gedung: true } } },
      orderBy: [{ kelas_madin_nama: 'asc' }, { nama_lengkap: 'asc' }],
    }),
    kategori === 'SEMUA' || kategori === 'MADIN'
      ? prisma.absensiMadinDetail.groupBy({ by: ['santri_id', 'status'], _count: { _all: true } })
      : [],
    kategori === 'SEMUA' || kategori === 'NGAJI'
      ? prisma.absensiNgajiDetail.groupBy({ by: ['santri_id', 'status'], _count: { _all: true } })
      : [],
    kategori === 'SEMUA' || kategori === 'SHOLAT'
      ? prisma.absensiSholatLog.groupBy({ by: ['santri_id', 'status'], _count: { _all: true } })
      : [],
  ])

  const statsMap = new Map()
  const addGroup = (rows) => {
    for (const r of rows) {
      if (!statsMap.has(r.santri_id)) {
        statsMap.set(r.santri_id, { hadir: 0, sakit: 0, izin: 0, alpha: 0 })
      }
      const acc = statsMap.get(r.santri_id)
      const count = r._count._all
      const st = String(r.status || '').toUpperCase()
      if (st === 'HADIR' || st === 'MASBUQ') acc.hadir += count
      else if (st === 'SAKIT') acc.sakit += count
      else if (st === 'IZIN') acc.izin += count
      else if (st === 'ALPHA') acc.alpha += count
    }
  }

  addGroup(madinAgg)
  addGroup(ngajiAgg)
  addGroup(sholatAgg)

  return santriList.map((s) => {
    const st = statsMap.get(s.id) || { hadir: 0, sakit: 0, izin: 0, alpha: 0 }
    const totalPertemuan = st.hadir + st.sakit + st.izin + st.alpha
    const persentase = totalPertemuan > 0 ? Math.round((st.hadir / totalPertemuan) * 100) : 100
    const kategoriDisiplin =
      totalPertemuan === 0
        ? 'Sangat Baik'
        : persentase >= 95
          ? 'Sangat Baik'
          : persentase >= 85
            ? 'Baik'
            : 'Peringatan'
    const predikat =
      totalPertemuan === 0
        ? 'Belum Ada Sesi'
        : persentase >= 95
          ? 'Sangat Disiplin'
          : persentase >= 85
            ? 'Baik'
            : 'Pembinaan'

    return {
      id: s.id,
      santri_id: s.id,
      nomor_induk: s.nis,
      nama_lengkap: s.nama_lengkap,
      jenis_kelamin: s.jenis_kelamin,
      kelas_madin: s.kelas_madin_nama || '-',
      kelompok_belajar: s.kelompok_belajar_nama || 'Reguler Madin',
      kamar_pondok: formatKamarLabel(s.kamar),
      total_pertemuan: totalPertemuan,
      hadir: st.hadir,
      sakit: st.sakit,
      izin: st.izin,
      alpha: st.alpha,
      persentase,
      kategori_disiplin: kategoriDisiplin,
      predikat,
    }
  })
}

// -------------------------------------------------------------
// PENGATURAN PRESENSI
// -------------------------------------------------------------
export const getPengaturan = async () => {
  const [cfg, kelasCount, jadwalSholat, jadwalNgaji] = await Promise.all([
    prisma.absensiPengaturan.upsert({
      where: { id: 'default' },
      update: {},
      create: {
        id: 'default',
        toleransi_terlambat_menit: 15,
        waktu_buka_presensi_menit: 25,
        sanksi_alpha_berturut: 'Panggilan Wali Santri & Takzir Lalaran Nadzom',
        notifikasi_wali_santri: true,
        metode_presensi: 'QR_KTS_DAN_MANUAL',
      },
    }),
    prisma.absensiKelasMadin.count(),
    getJadwalSholat(),
    getJadwalNgaji(),
  ])

  const kegiatanWajib = []
  if (kelasCount > 0) {
    kegiatanWajib.push({
      id: 'madin-kbm',
      nama: 'Madrasah Diniyah Malam (Jam I & Jam II)',
      kategori: 'MADIN',
      waktu_mulai: '19:30',
      waktu_selesai: '21:00',
      lokasi: `Gedung Madin PP. Qomaruddin (${kelasCount} Kelas)`,
      pengawas: 'Dewan Guru Pengampu Mapel Madin',
      wajib_untuk: 'Seluruh Santri Madin',
    })
  }

  for (const s of jadwalSholat) {
    kegiatanWajib.push({
      id: s.id,
      nama: s.nama,
      kategori: 'SHOLAT',
      waktu_mulai: s.jam_buka_scan || '04:05',
      waktu_selesai: s.jam_tutup_scan || '05:00',
      lokasi: s.lokasi_pos || '-',
      pengawas: Array.isArray(s.pengurus_pemantau) ? s.pengurus_pemantau.join(', ') : '-',
      wajib_untuk: 'Santri Mukim',
    })
  }

  for (const n of jadwalNgaji) {
    kegiatanWajib.push({
      id: n.id,
      nama: n.kelompok_belajar,
      kategori: 'NGAJI',
      waktu_mulai: n.jam_mulai || '05:00',
      waktu_selesai: n.jam_selesai || '06:00',
      lokasi: n.lokasi || '-',
      pengawas: n.pengampu || '-',
      wajib_untuk: `Ngaji ${n.waktu_sesi || ''}`,
    })
  }

  return {
    ...cfg,
    kegiatanWajib,
  }
}

export const savePengaturan = async (config = {}) => {
  const data = {
    toleransi_terlambat_menit: Number(config.toleransi_terlambat_menit ?? 15),
    waktu_buka_presensi_menit: Number(config.waktu_buka_presensi_menit ?? 25),
    sanksi_alpha_berturut: config.sanksi_alpha_berturut || 'Panggilan Wali Santri & Takzir Lalaran Nadzom',
    notifikasi_wali_santri: config.notifikasi_wali_santri !== false,
    metode_presensi: config.metode_presensi || 'QR_KTS_DAN_MANUAL',
  }

  const saved = await prisma.absensiPengaturan.upsert({
    where: { id: 'default' },
    update: data,
    create: { id: 'default', ...data },
  })

  invalidateAbsensiCaches()
  return saved
}

// -------------------------------------------------------------
// MANAJEMEN USER PRESENSI (Terhubung ke Tabel `users` Global)
// -------------------------------------------------------------
export const getUsersAbsensi = async (params = {}) => {
  const where = {}
  if (params.role && params.role !== 'SEMUA') {
    where.role = params.role
  }
  if (params.gender && params.gender !== 'SEMUA') {
    where.gender = params.gender
  }
  if (params.search) {
    const q = String(params.search).trim()
    where.OR = [
      { nama: { contains: q, mode: 'insensitive' } },
      { username: { contains: q, mode: 'insensitive' } },
      { mapel: { contains: q, mode: 'insensitive' } },
    ]
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })

  return users.map(formatAbsensiUser)
}

export const saveUserAbsensi = async (payload) => {
  const username = String(payload.username || '').trim()
  const nama = String(payload.nama || '').trim()
  if (!username || !nama) {
    throw new ApiError(400, 'Nama lengkap dan username wajib diisi.')
  }

  const baseData = {
    username,
    nama,
    role: payload.role || 'GURU_MADIN',
    role_label: payload.role_label || 'Guru Madin',
    gender: payload.gender || 'L',
    mapel: payload.mapel || null,
    no_wa: payload.no_wa || null,
    status: payload.status || 'AKTIF',
  }

  if (payload.id) {
    const updateData = { ...baseData }
    if (payload.password && String(payload.password).trim().length > 0) {
      updateData.password = await bcrypt.hash(payload.password, 10)
    }
    await prisma.user.update({ where: { id: payload.id }, data: updateData })
    cacheDelete(`auth_user:${payload.id}`)
  } else {
    const passwordHash = await bcrypt.hash(payload.password || 'password123', 10)
    await prisma.user.create({
      data: {
        ...baseData,
        password: passwordHash,
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(username)}`,
      },
    })
  }

  cacheInvalidatePrefix('master:user')
  invalidateAbsensiCaches()
  return getUsersAbsensi()
}

export const deleteUserAbsensi = async (userId, currentUserId = null) => {
  const target = await prisma.user.findUnique({ where: { id: userId } })
  if (!target) {
    throw new ApiError(404, 'User presensi tidak ditemukan.')
  }
  if (target.username === 'admin' || target.id === currentUserId) {
    throw new ApiError(400, 'Akun Superadmin IT Utama yang sedang aktif tidak dapat dihapus.')
  }

  await prisma.user.delete({ where: { id: userId } })
  cacheDelete(`auth_user:${userId}`)
  cacheInvalidatePrefix('master:user')
  invalidateAbsensiCaches()
  return getUsersAbsensi()
}

export const resetUserPassword = async (userId, newPassword = 'password123') => {
  const target = await prisma.user.findUnique({ where: { id: userId } })
  if (!target) {
    throw new ApiError(404, 'User presensi tidak ditemukan.')
  }

  const passwordHash = await bcrypt.hash(newPassword || 'password123', 10)
  await prisma.user.update({
    where: { id: userId },
    data: { password: passwordHash },
  })
  cacheDelete(`auth_user:${userId}`)
  cacheInvalidatePrefix('master:user')

  return {
    nama: target.nama,
    message: `Kata sandi akun ${target.nama} berhasil direset.`,
  }
}
