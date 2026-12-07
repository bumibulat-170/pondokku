import * as absensiService from '../services/absensiService.js'
import { successResponse } from '../utils/apiResponse.js'

// --- Dashboard ---
export const getDashboardSummary = async (req, res, next) => {
  try {
    const data = await absensiService.getDashboardSummary()
    return successResponse(res, 'Ringkasan dashboard absensi berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

// --- 1. Absen Madin ---
export const getAbsenMadinSheet = async (req, res, next) => {
  try {
    const data = await absensiService.getAbsenMadinSheet(req.query)
    return successResponse(res, 'Lembar presensi madin berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const saveAbsenMadinSheet = async (req, res, next) => {
  try {
    const data = await absensiService.saveAbsenMadinSheet(req.body, req.user?.id)
    const msg = `Absen Madin kelas ${req.body.kelas_madin} (${req.body.mapel}) oleh ${req.body.guru_pengampu} berhasil disimpan.`
    return successResponse(res, msg, data)
  } catch (err) {
    next(err)
  }
}

// --- 2. Absen Sholat QR ---
export const getAbsenSholatSession = async (req, res, next) => {
  try {
    const data = await absensiService.getAbsenSholatSession(req.query)
    return successResponse(res, 'Sesi presensi sholat berjamaah berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const scanQrKtsSholat = async (req, res, next) => {
  try {
    const result = await absensiService.scanQrKtsSholat(req.body)
    return res.status(200).json({
      status: 'success',
      code: 200,
      alreadyScanned: result.alreadyScanned,
      message: result.message,
      data: result.data,
    })
  } catch (err) {
    next(err)
  }
}

export const updateStatusSholatManual = async (req, res, next) => {
  try {
    const result = await absensiService.updateStatusSholatManual(req.body)
    return successResponse(
      res,
      result.message || 'Status presensi sholat berhasil diperbarui.',
      result.data || null
    )
  } catch (err) {
    next(err)
  }
}

// --- 3. Absen Ngaji ---
export const getAbsenNgajiSheet = async (req, res, next) => {
  try {
    const data = await absensiService.getAbsenNgajiSheet(req.query)
    return successResponse(res, 'Lembar presensi ngaji berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const saveAbsenNgajiSheet = async (req, res, next) => {
  try {
    const data = await absensiService.saveAbsenNgajiSheet(req.body, req.user?.id)
    const msg = `Presensi ${req.body.kelompok_belajar} (${req.body.waktu_sesi}) bersama ${req.body.pengampu || 'Pengampu'} berhasil disimpan.`
    return successResponse(res, msg, data)
  } catch (err) {
    next(err)
  }
}

// --- Master Mapel ---
export const getMasterMapel = async (req, res, next) => {
  try {
    const data = await absensiService.getMasterMapel()
    return successResponse(res, 'Daftar mata pelajaran madin berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const saveMasterMapel = async (req, res, next) => {
  try {
    const data = await absensiService.saveMasterMapel(req.body)
    return successResponse(res, 'Mata pelajaran madin berhasil disimpan.', data)
  } catch (err) {
    next(err)
  }
}

export const deleteMasterMapel = async (req, res, next) => {
  try {
    await absensiService.deleteMasterMapel(req.params.id)
    return successResponse(res, 'Mata pelajaran madin berhasil dihapus.')
  } catch (err) {
    next(err)
  }
}

// --- Master Kelas Madin ---
export const getMasterKelasMadin = async (req, res, next) => {
  try {
    const data = await absensiService.getMasterKelasMadin()
    return successResponse(res, 'Daftar kelas madin berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const saveMasterKelasMadin = async (req, res, next) => {
  try {
    const data = await absensiService.saveMasterKelasMadin(req.body)
    return successResponse(res, 'Kelas madin berhasil disimpan.', data)
  } catch (err) {
    next(err)
  }
}

export const deleteMasterKelasMadin = async (req, res, next) => {
  try {
    await absensiService.deleteMasterKelasMadin(req.params.id)
    return successResponse(res, 'Kelas madin berhasil dihapus.')
  } catch (err) {
    next(err)
  }
}

// --- Master Kelompok Belajar ---
export const getMasterKelompokBelajar = async (req, res, next) => {
  try {
    const data = await absensiService.getMasterKelompokBelajar()
    return successResponse(res, 'Daftar kelompok belajar ngaji berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const saveMasterKelompokBelajar = async (req, res, next) => {
  try {
    const data = await absensiService.saveMasterKelompokBelajar(req.body)
    return successResponse(res, 'Kelompok belajar ngaji berhasil disimpan.', data)
  } catch (err) {
    next(err)
  }
}

export const deleteMasterKelompokBelajar = async (req, res, next) => {
  try {
    await absensiService.deleteMasterKelompokBelajar(req.params.id)
    return successResponse(res, 'Kelompok belajar ngaji berhasil dihapus.')
  } catch (err) {
    next(err)
  }
}

// --- Jadwal Pelajaran ---
export const getJadwalPelajaran = async (req, res, next) => {
  try {
    const data = await absensiService.getJadwalPelajaran()
    return successResponse(res, 'Jadwal pelajaran madin berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const saveJadwalPelajaran = async (req, res, next) => {
  try {
    const data = await absensiService.saveJadwalPelajaran(req.body)
    return successResponse(res, 'Jadwal pelajaran madin berhasil disimpan.', data)
  } catch (err) {
    next(err)
  }
}

export const deleteJadwalPelajaran = async (req, res, next) => {
  try {
    await absensiService.deleteJadwalPelajaran(req.params.id)
    return successResponse(res, 'Jadwal pelajaran madin berhasil dihapus.')
  } catch (err) {
    next(err)
  }
}

// --- Jadwal Ngaji ---
export const getJadwalNgaji = async (req, res, next) => {
  try {
    const data = await absensiService.getJadwalNgaji()
    return successResponse(res, 'Jadwal ngaji Subuh & Sore berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const saveJadwalNgaji = async (req, res, next) => {
  try {
    const data = await absensiService.saveJadwalNgaji(req.body)
    return successResponse(res, 'Jadwal ngaji berhasil disimpan.', data)
  } catch (err) {
    next(err)
  }
}

export const deleteJadwalNgaji = async (req, res, next) => {
  try {
    await absensiService.deleteJadwalNgaji(req.params.id)
    return successResponse(res, 'Jadwal ngaji berhasil dihapus.')
  } catch (err) {
    next(err)
  }
}

// --- Jadwal Sholat ---
export const getJadwalSholat = async (req, res, next) => {
  try {
    const data = await absensiService.getJadwalSholat()
    return successResponse(res, 'Jadwal waktu sholat berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const saveJadwalSholat = async (req, res, next) => {
  try {
    const data = await absensiService.saveJadwalSholat(req.body)
    return successResponse(res, 'Jadwal waktu sholat berhasil disimpan.', data)
  } catch (err) {
    next(err)
  }
}

export const deleteJadwalSholat = async (req, res, next) => {
  try {
    await absensiService.deleteJadwalSholat(req.params.id)
    return successResponse(res, 'Jadwal waktu sholat berhasil dihapus.')
  } catch (err) {
    next(err)
  }
}

// --- Perizinan Santri ---
export const getPerizinanSantri = async (req, res, next) => {
  try {
    const data = await absensiService.getPerizinanSantri(req.query)
    return successResponse(res, 'Daftar perizinan santri berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const createPerizinan = async (req, res, next) => {
  try {
    const data = await absensiService.createPerizinan(req.body, req.user?.id)
    return successResponse(res, 'Surat izin keluar pondok berhasil diterbitkan.', data, 201)
  } catch (err) {
    next(err)
  }
}

export const updateStatusPerizinan = async (req, res, next) => {
  try {
    const { status, keterangan } = req.body
    const data = await absensiService.updateStatusPerizinan(req.params.id, status, keterangan)
    return successResponse(res, `Status izin berhasil diperbarui menjadi ${status}.`, data)
  } catch (err) {
    next(err)
  }
}

export const updatePerizinan = async (req, res, next) => {
  try {
    const data = await absensiService.updatePerizinan(req.params.id, req.body)
    return successResponse(res, 'Data surat izin berhasil diperbarui.', data)
  } catch (err) {
    next(err)
  }
}

export const deletePerizinan = async (req, res, next) => {
  try {
    await absensiService.deletePerizinan(req.params.id)
    return successResponse(res, 'Surat izin santri berhasil dihapus.')
  } catch (err) {
    next(err)
  }
}

// --- Rekapitulasi Kehadiran ---
export const getRekapitulasiKehadiran = async (req, res, next) => {
  try {
    const data = await absensiService.getRekapitulasiKehadiran(req.query)
    return successResponse(res, 'Rekapitulasi kehadiran santri berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

// --- Pengaturan Presensi ---
export const getPengaturan = async (req, res, next) => {
  try {
    const data = await absensiService.getPengaturan()
    return successResponse(res, 'Pengaturan presensi berhasil dimuat.', data)
  } catch (err) {
    next(err)
  }
}

export const savePengaturan = async (req, res, next) => {
  try {
    const data = await absensiService.savePengaturan(req.body)
    return successResponse(res, 'Pengaturan presensi berhasil disimpan.', data)
  } catch (err) {
    next(err)
  }
}

// --- Manajemen User Presensi ---
export const getUsersAbsensi = async (req, res, next) => {
  try {
    const data = await absensiService.getUsersAbsensi(req.query)
    return res.status(200).json({
      status: 'success',
      code: 200,
      message: 'Daftar user presensi berhasil dimuat.',
      data,
      total: data.length,
    })
  } catch (err) {
    next(err)
  }
}

export const saveUserAbsensi = async (req, res, next) => {
  try {
    const data = await absensiService.saveUserAbsensi(req.body)
    const msg = req.body.id ? 'Data user presensi berhasil diperbarui.' : 'User presensi baru berhasil didaftarkan.'
    return successResponse(res, msg, data)
  } catch (err) {
    next(err)
  }
}

export const deleteUserAbsensi = async (req, res, next) => {
  try {
    const data = await absensiService.deleteUserAbsensi(req.params.id, req.user?.id)
    return successResponse(res, 'User presensi berhasil dihapus.', data)
  } catch (err) {
    next(err)
  }
}

export const resetUserPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body
    const result = await absensiService.resetUserPassword(req.params.id, newPassword)
    return successResponse(res, result.message)
  } catch (err) {
    next(err)
  }
}
