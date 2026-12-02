import prisma from '../config/database.js'
import bcrypt from 'bcryptjs'
import { ApiError } from '../utils/apiError.js'
import { getPaginationParams, buildPaginationMeta } from '../utils/pagination.js'

// -------------------------------------------------------------
// TAHUN AJARAN SERVICES
// -------------------------------------------------------------
export const getAllTahunAjaran = async () => {
  return await prisma.tahunAjaran.findMany({
    orderBy: { tahun: 'desc' },
    include: {
      _count: {
        select: { santri: true },
      },
    },
  })
}

export const createTahunAjaran = async (data) => {
  // Jika diset AKTIF, nonaktifkan tahun ajaran lainnya
  if (data.status === 'AKTIF') {
    await prisma.tahunAjaran.updateMany({
      data: { status: 'NONAKTIF' },
    })
  }

  return await prisma.tahunAjaran.create({
    data: {
      tahun: data.tahun,
      semester: data.semester || 'Ganjil',
      status: data.status || 'NONAKTIF',
      is_psb_active: Boolean(data.is_psb_active),
      tanggal_mulai: data.tanggal_mulai ? new Date(data.tanggal_mulai) : null,
      tanggal_selesai: data.tanggal_selesai ? new Date(data.tanggal_selesai) : null,
      catatan: data.catatan,
    },
  })
}

export const updateTahunAjaran = async (id, data) => {
  if (data.status === 'AKTIF') {
    await prisma.tahunAjaran.updateMany({
      where: { id: { not: id } },
      data: { status: 'NONAKTIF' },
    })
  }

  return await prisma.tahunAjaran.update({
    where: { id },
    data: {
      ...data,
      tanggal_mulai: data.tanggal_mulai ? new Date(data.tanggal_mulai) : undefined,
      tanggal_selesai: data.tanggal_selesai ? new Date(data.tanggal_selesai) : undefined,
    },
  })
}

export const deleteTahunAjaran = async (id) => {
  const check = await prisma.santri.count({ where: { tahun_masuk_id: id } })
  if (check > 0) {
    throw new ApiError(400, `Tahun ajaran ini tidak dapat dihapus karena masih digunakan oleh ${check} santri.`)
  }
  return await prisma.tahunAjaran.delete({ where: { id } })
}

// -------------------------------------------------------------
// KAMAR ASRAMA SERVICES
// -------------------------------------------------------------
export const getAllKamar = async (query = {}) => {
  const where = {}
  if (query.komplek) where.komplek_gedung = { contains: query.komplek, mode: 'insensitive' }
  if (query.gender) where.gender = query.gender

  return await prisma.kamarAsrama.findMany({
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
}

export const createKamar = async (data) => {
  return await prisma.kamarAsrama.create({
    data: {
      nama_kamar: data.nama_kamar,
      komplek_gedung: data.komplek_gedung,
      kapasitas: parseInt(data.kapasitas, 10) || 20,
      terisi: parseInt(data.terisi, 10) || 0,
      gender: data.gender || 'PA',
      status: data.status || 'AKTIF',
      musyrif_id: data.musyrif_id || null,
    },
    include: { musyrif: true },
  })
}

export const updateKamar = async (id, data) => {
  return await prisma.kamarAsrama.update({
    where: { id },
    data: {
      ...data,
      kapasitas: data.kapasitas !== undefined ? parseInt(data.kapasitas, 10) : undefined,
      terisi: data.terisi !== undefined ? parseInt(data.terisi, 10) : undefined,
    },
    include: { musyrif: true },
  })
}

export const deleteKamar = async (id) => {
  const santriCount = await prisma.santri.count({ where: { kamar_id: id } })
  if (santriCount > 0) {
    throw new ApiError(400, `Kamar asrama ini tidak dapat dihapus karena masih ditempati oleh ${santriCount} santri.`)
  }
  return await prisma.kamarAsrama.delete({ where: { id } })
}

// -------------------------------------------------------------
// DEWAN GURU / ASATIDZ SERVICES (89 Dewan Guru)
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
  const { page, limit, skip } = getPaginationParams(query, 100)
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

  const [rawItems, totalItems] = await Promise.all([
    prisma.guru.findMany({
      where,
      skip,
      take: limit,
      orderBy: { nama: 'asc' },
    }),
    prisma.guru.count({ where }),
  ])

  return {
    items: rawItems.map(formatGuru),
    pagination: buildPaginationMeta(totalItems, page, limit),
  }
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
  return formatGuru(updated)
}

export const deleteGuru = async (id) => {
  return await prisma.guru.delete({ where: { id } })
}

// -------------------------------------------------------------
// MASTER USER ADMIN SERVICES
// -------------------------------------------------------------
export const getAllUsers = async () => {
  return await prisma.user.findMany({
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
}

export const createUser = async (data) => {
  const passwordHash = await bcrypt.hash(data.password || 'admin123', 10)
  return await prisma.user.create({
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
    },
  })
}

export const updateUser = async (id, data) => {
  const updateData = { ...data }
  if (data.password) {
    updateData.password = await bcrypt.hash(data.password, 10)
  }

  return await prisma.user.update({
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
    },
  })
}

export const deleteUser = async (id) => {
  return await prisma.user.delete({ where: { id } })
}
