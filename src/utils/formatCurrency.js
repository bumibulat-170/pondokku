/**
 * Utilitas pemformatan mata uang Rupiah (IDR) dan konversi angka ke kalimat Terbilang Indonesia
 */

export function formatRupiah(amount, withPrefix = true) {
  const numeric = Number(amount) || 0
  const formatted = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(numeric))

  return withPrefix ? `Rp ${formatted}` : formatted
}

export function formatDateID(dateStr, includeTime = false) {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return String(dateStr)

  const options = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }
  if (includeTime) {
    options.hour = '2-digit'
    options.minute = '2-digit'
  }
  return date.toLocaleDateString('id-ID', options)
}

export function formatDateLongID(dateStr) {
  const date = dateStr ? new Date(dateStr) : new Date()
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const SATUAN = [
  '',
  'Satu',
  'Dua',
  'Tiga',
  'Empat',
  'Lima',
  'Enam',
  'Tujuh',
  'Delapan',
  'Sembilan',
  'Sepuluh',
  'Sebelas',
]

function convertNumberToWords(n) {
  const num = Math.floor(Math.abs(Number(n) || 0))
  if (num < 12) return SATUAN[num]
  if (num < 20) return `${SATUAN[num - 10]} Belas`
  if (num < 100) {
    const puluhan = Math.floor(num / 10)
    const sisa = num % 10
    return `${SATUAN[puluhan]} Puluh${sisa ? ' ' + convertNumberToWords(sisa) : ''}`
  }
  if (num < 200) {
    const sisa = num - 100
    return `Seratus${sisa ? ' ' + convertNumberToWords(sisa) : ''}`
  }
  if (num < 1000) {
    const ratusan = Math.floor(num / 100)
    const sisa = num % 100
    return `${SATUAN[ratusan]} Ratus${sisa ? ' ' + convertNumberToWords(sisa) : ''}`
  }
  if (num < 2000) {
    const sisa = num - 1000
    return `Seribu${sisa ? ' ' + convertNumberToWords(sisa) : ''}`
  }
  if (num < 1000000) {
    const ribuan = Math.floor(num / 1000)
    const sisa = num % 1000
    return `${convertNumberToWords(ribuan)} Ribu${sisa ? ' ' + convertNumberToWords(sisa) : ''}`
  }
  if (num < 1000000000) {
    const jutaan = Math.floor(num / 1000000)
    const sisa = num % 1000000
    return `${convertNumberToWords(jutaan)} Juta${sisa ? ' ' + convertNumberToWords(sisa) : ''}`
  }
  if (num < 1000000000000) {
    const miliaran = Math.floor(num / 1000000000)
    const sisa = num % 1000000000
    return `${convertNumberToWords(miliaran)} Miliar${sisa ? ' ' + convertNumberToWords(sisa) : ''}`
  }
  return ''
}

export function terbilangRupiah(amount) {
  const num = Math.round(Number(amount) || 0)
  if (num === 0) return 'Nol Rupiah'
  const prefix = num < 0 ? 'Minus ' : ''
  return `${prefix}${convertNumberToWords(num).trim()} Rupiah`
}
