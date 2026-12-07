import * as masterService from '../services/masterService.js'
import { successResponse, paginatedResponse } from '../utils/apiResponse.js'

// --- Tahun Ajaran ---
export const getTahunAjaran = async (req, res, next) => {
  try {
    const data = await masterService.getAllTahunAjaran()
    return successResponse(res, 'Daftar tahun ajaran berhasil dimuat.', data)
  } catch (err) { next(err) }
}

export const createTahunAjaran = async (req, res, next) => {
  try {
    const data = await masterService.createTahunAjaran(req.body)
    return successResponse(res, 'Tahun ajaran baru berhasil ditambahkan.', data, 201)
  } catch (err) { next(err) }
}

export const updateTahunAjaran = async (req, res, next) => {
  try {
    const data = await masterService.updateTahunAjaran(req.params.id, req.body)
    return successResponse(res, 'Tahun ajaran berhasil diperbarui.', data)
  } catch (err) { next(err) }
}

export const deleteTahunAjaran = async (req, res, next) => {
  try {
    await masterService.deleteTahunAjaran(req.params.id)
    return successResponse(res, 'Tahun ajaran berhasil dihapus.')
  } catch (err) { next(err) }
}

// --- Kamar Asrama ---
export const getKamar = async (req, res, next) => {
  try {
    const data = await masterService.getAllKamar(req.query)
    return successResponse(res, 'Daftar kamar asrama berhasil dimuat.', data)
  } catch (err) { next(err) }
}

export const createKamar = async (req, res, next) => {
  try {
    const data = await masterService.createKamar(req.body)
    return successResponse(res, 'Kamar asrama berhasil ditambahkan.', data, 201)
  } catch (err) { next(err) }
}

export const updateKamar = async (req, res, next) => {
  try {
    const data = await masterService.updateKamar(req.params.id, req.body)
    return successResponse(res, 'Kamar asrama berhasil diperbarui.', data)
  } catch (err) { next(err) }
}

export const deleteKamar = async (req, res, next) => {
  try {
    await masterService.deleteKamar(req.params.id)
    return successResponse(res, 'Kamar asrama berhasil dihapus.')
  } catch (err) { next(err) }
}

// --- Guru / Asatidz ---
export const getGuru = async (req, res, next) => {
  try {
    const { items, pagination } = await masterService.getAllGuru(req.query)
    return paginatedResponse(res, 'Daftar dewan guru berhasil dimuat.', items, pagination)
  } catch (err) { next(err) }
}

export const createGuru = async (req, res, next) => {
  try {
    const data = await masterService.createGuru(req.body)
    return successResponse(res, 'Data dewan guru berhasil ditambahkan.', data, 201)
  } catch (err) { next(err) }
}

export const updateGuru = async (req, res, next) => {
  try {
    const data = await masterService.updateGuru(req.params.id, req.body)
    return successResponse(res, 'Data dewan guru berhasil diperbarui.', data)
  } catch (err) { next(err) }
}

export const deleteGuru = async (req, res, next) => {
  try {
    await masterService.deleteGuru(req.params.id)
    return successResponse(res, 'Data guru berhasil dihapus.')
  } catch (err) { next(err) }
}

// --- User Admin ---
export const getUsers = async (req, res, next) => {
  try {
    const data = await masterService.getAllUsers()
    return successResponse(res, 'Daftar user petugas berhasil dimuat.', data)
  } catch (err) { next(err) }
}

export const createUser = async (req, res, next) => {
  try {
    const data = await masterService.createUser(req.body)
    return successResponse(res, 'Akun petugas baru berhasil dibuat.', data, 201)
  } catch (err) { next(err) }
}

export const updateUser = async (req, res, next) => {
  try {
    const data = await masterService.updateUser(req.params.id, req.body)
    return successResponse(res, 'Data akun petugas berhasil diperbarui.', data)
  } catch (err) { next(err) }
}

export const deleteUser = async (req, res, next) => {
  try {
    await masterService.deleteUser(req.params.id, req.user?.id)
    return successResponse(res, 'Akun petugas berhasil dihapus.')
  } catch (err) { next(err) }
}
