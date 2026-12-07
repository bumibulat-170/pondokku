import * as santriService from '../services/santriService.js'
import { successResponse, paginatedResponse } from '../utils/apiResponse.js'

export const getSantriList = async (req, res, next) => {
  try {
    const { items, pagination } = await santriService.getAllSantri(req.query)
    return paginatedResponse(res, 'Daftar data pokok santri berhasil dimuat.', items, pagination)
  } catch (err) { next(err) }
}

export const getSantriDetail = async (req, res, next) => {
  try {
    const data = await santriService.getSantriById(req.params.id)
    return successResponse(res, 'Detail dossier santri berhasil dimuat.', data)
  } catch (err) { next(err) }
}

export const createSantri = async (req, res, next) => {
  try {
    const data = await santriService.createSantri(req.body, req.user?.id)
    return successResponse(res, 'Data santri baru berhasil ditambahkan.', data, 201)
  } catch (err) { next(err) }
}

export const updateSantri = async (req, res, next) => {
  try {
    const data = await santriService.updateSantri(req.params.id, req.body, req.user?.id)
    return successResponse(res, 'Data santri berhasil diperbarui.', data)
  } catch (err) { next(err) }
}

export const deleteSantri = async (req, res, next) => {
  try {
    await santriService.deleteSantri(req.params.id)
    return successResponse(res, 'Data santri berhasil dihapus dari sistem.')
  } catch (err) { next(err) }
}

export const assignKelas = async (req, res, next) => {
  try {
    const { santriIds, targetKelas } = req.body
    const data = await santriService.assignSantriKelas(santriIds, targetKelas)
    return successResponse(res, `Berhasil memperbarui kelas untuk ${data.count} santri.`, data)
  } catch (err) { next(err) }
}

export const assignKelompok = async (req, res, next) => {
  try {
    const { santriIds, targetKelompok } = req.body
    const data = await santriService.assignSantriKelompok(santriIds, targetKelompok)
    return successResponse(res, `Berhasil memperbarui kelompok belajar untuk ${data.count} santri.`, data)
  } catch (err) { next(err) }
}

export const getDashboardStats = async (req, res, next) => {
  try {
    const data = await santriService.getSantriDashboardStats()
    return successResponse(res, 'Statistik dashboard Buku Induk berhasil dimuat.', data)
  } catch (err) { next(err) }
}

export const getRecentActivities = async (req, res, next) => {
  try {
    const data = await santriService.getRecentActivities()
    return successResponse(res, 'Aktivitas terbaru Buku Induk berhasil dimuat.', data)
  } catch (err) { next(err) }
}

export const getMutasiList = async (req, res, next) => {
  try {
    const data = await santriService.getMutasiRecords(req.query)
    return successResponse(res, 'Daftar riwayat mutasi berhasil dimuat.', data)
  } catch (err) { next(err) }
}

export const recordMutasi = async (req, res, next) => {
  try {
    const data = await santriService.recordMutasi(req.body, req.user?.id)
    return successResponse(res, 'Mutasi santri berhasil dicatat.', data, 201)
  } catch (err) { next(err) }
}

export const updateMutasi = async (req, res, next) => {
  try {
    const data = await santriService.updateMutasi(req.params.id, req.body)
    return successResponse(res, 'Catatan mutasi santri berhasil diperbarui.', data)
  } catch (err) { next(err) }
}

export const deleteMutasi = async (req, res, next) => {
  try {
    await santriService.deleteMutasi(req.params.id)
    return successResponse(res, 'Catatan mutasi santri berhasil dihapus.')
  } catch (err) { next(err) }
}

export const getRiwayatStatus = async (req, res, next) => {
  try {
    const data = await santriService.getRiwayatStatus()
    return successResponse(res, 'Riwayat penetapan status santri berhasil dimuat.', data)
  } catch (err) { next(err) }
}

export const createRiwayatStatus = async (req, res, next) => {
  try {
    const data = await santriService.createRiwayatStatus(req.body, req.user?.id)
    return successResponse(res, 'Penetapan status santri berhasil disimpan.', data, 201)
  } catch (err) { next(err) }
}

export const deleteRiwayatStatus = async (req, res, next) => {
  try {
    await santriService.deleteRiwayatStatus(req.params.id)
    return successResponse(res, 'Riwayat status santri berhasil dihapus.')
  } catch (err) { next(err) }
}
