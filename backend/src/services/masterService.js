import prisma from '../config/database.js'
import bcrypt from 'bcryptjs'
import { ApiError } from '../utils/apiError.js'
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js'
import { cacheGet, cacheSet, cacheDelete, cacheInvalidatePrefix } from '../utils/cache.js'

const INDO_MONTHS = {
  januari: 0, februari: 1, maret: 2, april: 3, mei: 4, juni: 5,
  juli: 6, agustus: 7, september: 8, oktober: 9, november: 10, desember: 11,
}

const parseFlexibleDate = (val) => {
  if (!val) return null
  if (val instanceof Date && !Number.isNaN(val.getTime())) return val
  const str = String(val).trim()
  const direct = new Date(str)
  if (!Number.isNaN(direct.getTime())) return direct

  // Parse format "15 Juli 2026"
  const parts = str.toLowerCase().split(/\s+/)
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10)
    const month = INDO_MONTHS[parts[1]]
    const year = parseInt(parts[2], 10)
    if (!Number.isNaN(day) && month !== undefined && !Number.isNaN(year)) {
      return new Date(Date.UTC(year, month, day))
    }
  }
  return null
}

const formatDateIndo = (dateVal) => {
  if (!dateVal) return '-'
  const d = new Date(dateVal)
  if (Number.isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
}

// -------------------------------------------------------------
// TAHUN AJARAN SERVICES
// -------------------------------------------------------------
const formatTahunAjaran = (t) => ({
  ...t,
  tanggal_mulai_iso: t.tanggal_mulai ? new Date(t.tanggal_mulai).toISOString().split('T')[0] : '',
  tanggal_selesai_iso: t.tanggal_selesai ? new Date(t.tanggal_selesai).toISOString().split('T')[0] : '',
  tanggal_mulai: formatDateIndo(t.tanggal_mulai),
  tanggal_selesai: formatDateIndo(t.tanggal_selesai),
})

export const getAllTahunAjaran = async () => {
  const cached = cacheGet('master:tahun:all')
  if (cached) return cached

  const list = await prisma.tahunAjaran.findMany({
    orderBy: [{ tahun: 'desc' }, { semester: 'asc' }],
    include: {
      _count: {
        select: { santri: true },
      },
    },
  })
  const formatted = list.map(formatTahunAjaran)
  cacheSet('master:tahun:all', formatted, 30000)
  return formatted
}

export const createTahunAjaran = async (data) => {
  if (data.status === 'AKTIF') {
    await prisma.tahunAjaran.updateMany({
      data: { status: 'NONAKTIF' },
    })
  }

  const created = await prisma.tahunAjaran.create({
    data: {
      tahun: data.tahun,
      semester: data.semester || 'Ganjil',
      status: data.status || 'NONAKTIF',
      is_psb_active: Boolean(data.is_psb_active),
      tanggal_mulai: parseFlexibleDate(data.tanggal_mulai),
      tanggal_selesai: parseFlexibleDate(data.tanggal_selesai),
      catatan: data.catatan || null,
    },
  })
  cacheInvalidatePrefix('master:tahun')
  cacheInvalidatePrefix('santri:stats')
  return formatTahunAjaran(created)
}

export const updateTahunAjaran = async (id, data) => {
  if (data.status === 'AKTIF') {
    await prisma.tahunAjaran.updateMany({
      where: { id: { not: id } },
      data: { status: 'NONAKTIF' },
    })
  }

  const updateData = {}
  if (data.tahun !== undefined) updateData.tahun = data.tahun
  if (data.semester !== undefined) updateData.semester = data.semester
  if (data.status !== undefined) updateData.status = data.status
  if (data.is_psb_active !== undefined) updateData.is_psb_active = Boolean(data.is_psb_active)
  if (data.catatan !== undefined) updateData.catatan = data.catatan
  if (data.tanggal_mulai !== undefined) updateData.tanggal_mulai = parseFlexibleDate(data.tanggal_mulai)
  if (data.tanggal_selesai !== undefined) updateData.tanggal_selesai = parseFlexibleDate(data.tanggal_selesai)

  const updated = await prisma.tahunAjaran.update({
    where: { id },
    data: updateData,
  })
  cacheInvalidatePrefix('master:tahun')
  cacheInvalidatePrefix('santri:stats')
  return formatTahunAjaran(updated)
}

export const deleteTahunAjaran = async (id) => {
  const check = await prisma.santri.count({ where: { tahun_masuk_id: id } })
  if (check > 0) {
    throw new ApiError(400, `Tahun ajaran ini tidak dapat dihapus karena masih digunakan oleh ${check} santri.`)
  }
  const res = await prisma.tahunAjaran.delete({ where: { id } })
  cacheInvalidatePrefix('master:tahun')
  cacheInvalidatePrefix('santri:stats')
  return res
}

// -------------------------------------------------------------
// KAMAR ASRAMA SERVICES
// -------------------------------------------------------------
const formatKamar = (k) => {
  const realTerisi = k._count?.santri ?? k.terisi ?? 0
  return {
    ...k,
    gedung: k.komplek_gedung || '',
    gender_group: k.gender || 'PA',
    kuota: k.kapasitas || 12,
    terisi: realTerisi,
    musyrif: k.musyrif?.nama || k.musyrif_nama || '-',
  }
}

export const getAllKamar = async (query = {}) => {
  const cacheKey = `master:kamar:${JSON.stringify(query)}`
  const cached = cacheGet(cacheKey)
  if (cached) return cached

  const where = {}
  if (query.komplek) where.komplek_gedung = { contains: query.komplek, mode: 'insensitive' }
  if (query.gender) where.gender = query.gender

  const list = await prisma.kamarAsrama.findMany({
    where,
    include: {
      musyrif: {
        select: { id: true, nama: true, telepon: true },
      },
      _count: {
        select: { santri: true },
      },
    },
    orderBy: [{ komplek_gedung: 'asc' }, { nama_kamar: 'asc' }],
  })
  const formatted = list.map(formatKamar)
  cacheSet(cacheKey, formatted, 25000)
  return formatted
}

export const createKamar = async (data) => {
  const created = await prisma.kamarAsrama.create({
    data: {
      nama_kamar: data.nama_kamar,
      komplek_gedung: data.komplek_gedung || data.gedung || 'Komplek Utama',
      kapasitas: parseInt(data.kapasitas ?? data.kuota, 10) || 12,
      terisi: 0,
      gender: data.gender || data.gender_group || 'PA',
      status: data.status || 'AKTIF',
      musyrif_nama: typeof data.musyrif === 'string' ? data.musyrif : data.musyrif_nama || null,
      musyrif_id: data.musyrif_id || null,
    },
    include: {
      musyrif: { select: { id: true, nama: true, telepon: true } },
      _count: { select: { santri: true } },
    },
  })
  cacheInvalidatePrefix('master:kamar')
  cacheInvalidatePrefix('santri:stats')
  return formatKamar(created)
}

export const updateKamar = async (id, data) => {
  const updateData = {}
  if (data.nama_kamar !== undefined) updateData.nama_kamar = data.nama_kamar
  if (data.komplek_gedung !== undefined || data.gedung !== undefined) {
    updateData.komplek_gedung = data.komplek_gedung ?? data.gedung
  }
  if (data.kapasitas !== undefined || data.kuota !== undefined) {
    updateData.kapasitas = parseInt(data.kapasitas ?? data.kuota, 10) || 12
  }
  if (data.gender !== undefined || data.gender_group !== undefined) {
    updateData.gender = data.gender ?? data.gender_group
  }
  if (data.status !== undefined) updateData.status = data.status
  if (data.musyrif !== undefined || data.musyrif_nama !== undefined) {
    updateData.musyrif_nama = typeof data.musyrif === 'string' ? data.musyrif : data.musyrif_nama
  }
  if (data.musyrif_id !== undefined) updateData.musyrif_id = data.musyrif_id || null

  const updated = await prisma.kamarAsrama.update({
    where: { id },
    data: updateData,
    include: {
      musyrif: { select: { id: true, nama: true, telepon: true } },
      _count: { select: { santri: true } },
    },
  })
  cacheInvalidatePrefix('master:kamar')
  return formatKamar(updated)
}

export const deleteKamar = async (id) => {
  const santriCount = await prisma.santri.count({ where: { kamar_id: id } })
  if (santriCount > 0) {
    throw new ApiError(400, `Kamar asrama ini tidak dapat dihapus karena masih ditempati oleh ${santriCount} santri.`)
  }
  const res = await prisma.kamarAsrama.delete({ where: { id } })
  cacheInvalidatePrefix('master:kamar')
  cacheInvalidatePrefix('santri:stats')
  return res
}

// -------------------------------------------------------------
// DEWAN GURU / ASATIDZ SERVICES
// -------------------------------------------------------------
const formatGuru = (g) => ({
  ...g,
  kode_guru: g.nip ? g.nip.slice(-3) : 'GR',
  jabatan: g.gelar || 'Guru Pengampu Madin',
  mapel: g.spesialisasi_kitab || '-',
  status: g.status_aktif || 'AKTIF',
  total_jam: 6,
})

export const getAllGuru = async (query = {}) => {
  const { page, limit, skip } = getPaginationParams(query, 200, 500)
  const cacheKey = `master:guru:${JSON.stringify(query)}`
  const cached = cacheGet(cacheKey)
  if (cached) return cached

  const where = {}

  if (query.search) {
    where.OR = [
      { nama: { contains: query.search, mode: 'insensitive' } },
      { nip: { contains: query.search, mode: 'insensitive' } },
      { spesialisasi_kitab: { contains: query.search, mode: 'insensitive' } },
    ]
  }

  if (query.jenis_kelamin && query.jenis_kelamin !== 'SEMUA') where.jenis_kelamin = query.jenis_kelamin
  if (query.status && query.status !== 'SEMUA') where.status_aktif = query.status

  const rawItems = await prisma.guru.findMany({
    where,
    skip,
    take: limit,
    orderBy: { nama: 'asc' },
  })

  const totalItems =
    skip === 0 && rawItems.length < limit
      ? rawItems.length
      : await prisma.guru.count({ where })

  const result = {
    items: rawItems.map(formatGuru),
    pagination: buildPaginationMeta(totalItems, page, limit),
  }
  cacheSet(cacheKey, result, 25000)
  return result
}

export const createGuru = async (data) => {
  const created = await prisma.guru.create({
    data: {
      nip: data.nip || `PPQ-MDN-${String(Date.now()).slice(-4)}`,
      nama: data.nama,
      gelar: data.gelar || data.jabatan || null,
      jenis_kelamin: data.jenis_kelamin || 'L',
      telepon: data.telepon || null,
      email: data.email || null,
      alamat: data.alamat || null,
      spesialisasi_kitab: data.spesialisasi_kitab || data.mapel || null,
      pendidikan_terakhir: data.pendidikan_terakhir || null,
      status_kepegawaian: data.status_kepegawaian || 'TETAP',
      status_aktif: data.status_aktif || data.status || 'AKTIF',
      foto_url: data.foto_url || null,
    },
  })
  cacheInvalidatePrefix('master:guru')
  cacheInvalidatePrefix('santri:stats')
  return formatGuru(created)
}

export const updateGuru = async (id, data) => {
  const updated = await prisma.guru.update({
    where: { id },
    data: {
      nip: data.nip,
      nama: data.nama,
      gelar: data.gelar ?? data.jabatan,
      jenis_kelamin: data.jenis_kelamin,
      telepon: data.telepon,
      email: data.email,
      alamat: data.alamat,
      spesialisasi_kitab: data.spesialisasi_kitab ?? data.mapel,
      pendidikan_terakhir: data.pendidikan_terakhir,
      status_kepegawaian: data.status_kepegawaian,
      status_aktif: data.status_aktif ?? data.status,
      foto_url: data.foto_url,
    },
  })
  cacheInvalidatePrefix('master:guru')
  cacheInvalidatePrefix('santri:stats')
  return formatGuru(updated)
}

export const deleteGuru = async (id) => {
  const res = await prisma.guru.delete({ where: { id } })
  cacheInvalidatePrefix('master:guru')
  cacheInvalidatePrefix('santri:stats')
  return res
}

// -------------------------------------------------------------
// MASTER USER ADMIN SERVICES
// -------------------------------------------------------------
const formatUser = (u) => ({
  ...u,
  last_login: u.last_login_at
    ? new Date(u.last_login_at).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Belum pernah',
})

export const getAllUsers = async () => {
  const cached = cacheGet('master:user:all')
  if (cached) return cached

  const list = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      nama: true,
      email: true,
      role: true,
      role_label: true,
      permissions: true,
      avatar_url: true,
      no_wa: true,
      status: true,
      last_login_at: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  })
  const formatted = list.map(formatUser)
  cacheSet('master:user:all', formatted, 30000)
  return formatted
}

export const createUser = async (data) => {
  const passwordHash = await bcrypt.hash(data.password || 'admin123', 10)
  const created = await prisma.user.create({
    data: {
      username: data.username,
      password: passwordHash,
      nama: data.nama,
      email: data.email || null,
      role: data.role || 'OPERATOR_BUKU_INDUK',
      role_label: data.role_label || 'Petugas Buku Induk',
      no_wa: data.no_wa || null,
      status: data.status || 'AKTIF',
    },
    select: {
      id: true,
      username: true,
      nama: true,
      email: true,
      role: true,
      role_label: true,
      status: true,
      last_login_at: true,
    },
  })
  cacheInvalidatePrefix('master:user')
  return formatUser(created)
}

export const updateUser = async (id, data) => {
  const updateData = {}
  if (data.username !== undefined) updateData.username = data.username
  if (data.nama !== undefined) updateData.nama = data.nama
  if (data.email !== undefined) updateData.email = data.email || null
  if (data.role !== undefined) updateData.role = data.role
  if (data.role_label !== undefined) updateData.role_label = data.role_label
  if (data.no_wa !== undefined) updateData.no_wa = data.no_wa || null
  if (data.status !== undefined) updateData.status = data.status
  if (data.password && String(data.password).trim().length > 0) {
    updateData.password = await bcrypt.hash(data.password, 10)
  }

  const updated = await prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      username: true,
      nama: true,
      email: true,
      role: true,
      role_label: true,
      status: true,
      last_login_at: true,
    },
  })
  cacheInvalidatePrefix('master:user')
  cacheDelete(`auth_user:${id}`)
  return formatUser(updated)
}

export const deleteUser = async (id, currentUserId = null) => {
  const target = await prisma.user.findUnique({ where: { id } })
  if (!target) {
    throw new ApiError(404, 'Akun pengguna tidak ditemukan.')
  }
  if (target.username === 'admin' || target.id === currentUserId) {
    throw new ApiError(400, 'Akun Superadmin IT Utama yang sedang aktif tidak dapat dihapus.')
  }
  const res = await prisma.user.delete({ where: { id } })
  cacheInvalidatePrefix('master:user')
  cacheDelete(`auth_user:${id}`)
  return res
}
