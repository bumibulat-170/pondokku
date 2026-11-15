/**
 * Client-side Image Compression & File to Base64 Utility
 * Resizes gallery uploads before storing in memory or localStorage to ensure high performance and prevent storage quota limits.
 */

/**
 * Compress an image file to a Base64 data URL
 * @param {File} file
 * @param {number} maxWidth - maximum width in pixels
 * @param {number} maxHeight - maximum height in pixels
 * @param {number} quality - JPEG compression quality (0.1 to 1.0)
 * @returns {Promise<string>} Base64 data URL
 */
export function compressImage(file, maxWidth = 1000, maxHeight = 750, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File yang dipilih bukan berkas gambar yang valid.'))
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Ukuran berkas gambar maksimal 10 MB.'))
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        let width = img.width
        let height = img.height

        // Calculate aspect ratio
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width)
          width = maxWidth
        }
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height)
          height = maxHeight
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)

        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality)
        resolve(compressedDataUrl)
      }
      img.onerror = () => reject(new Error('Gagal memproses gambar.'))
      img.src = e.target.result
    }
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'))
    reader.readAsDataURL(file)
  })
}

