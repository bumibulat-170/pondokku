/**
 * Standard Success Response Envelope
 * Format: { status: "success", code: 200, message: "...", data: ... }
 */
export const successResponse = (res, message = 'Operasi berhasil dijalankan', data = null, code = 200) => {
  return res.status(code).json({
    status: 'success',
    code,
    message,
    data,
  })
}

export const paginatedResponse = (res, message = 'Data berhasil dimuat', items = [], pagination = {}, code = 200) => {
  return res.status(code).json({
    status: 'success',
    code,
    message,
    data: {
      items,
      pagination,
    },
  })
}
