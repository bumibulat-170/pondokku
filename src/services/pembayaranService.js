import pembayaranMock from '@/mocks/pembayaran.json'
import { bukuIndukService } from '@/services/bukuIndukService'

const STORAGE_KEYS = {
  TARIF: 'ppq_keuangan_tarif_v1',
  KERINGANAN: 'ppq_keuangan_keringanan_v1',
  TAGIHAN: 'ppq_keuangan_tagihan_v1',
  TRANSAKSI: 'ppq_keuangan_transaksi_v1',
  USERS: 'ppq_keuangan_users_v1',
}

const DELAY_MS = 280

const withDelay = (fn) =>
  new Promise((resolve, reject) => {
    setTimeout(async () => {
      try {
        const result = await fn()
        resolve(result)
      } catch (err) {
        reject(err)
      }
    }, DELAY_MS)
  })

const readLS = (key, fallback = null) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = localStorage.getItem(key)
      if (raw) return JSON.parse(raw)
    }
  } catch (err) {
    console.warn(`[pembayaranService] Gagal membaca ${key}:`, err)
  }
  return fallback
}

const writeLS = (key, val) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(key, JSON.stringify(val))
    }
  } catch (err) {
    console.warn(`[pembayaranService] Gagal menyimpan ${key}:`, err)
  }
}

export const PERIODE_BULAN_OPTIONS = [
  'Juli 2026',
  'Agustus 2026',
  'September 2026',
  'Oktober 2026',
  'November 2026',
  'Desember 2026',
  'Januari 2027',
  'Februari 2027',
  'Maret 2027',
  'April 2027',
  'Mei 2027',
  'Juni 2027',
]

export const METODE_BAYAR_OPTIONS = [
  { value: 'TUNAI', label: 'Tunai (Loket Kasir)' },
  { value: 'TRANSFER_BANK', label: 'Transfer Bank (BSI / BRI / Mandiri)' },
  { value: 'QRIS', label: 'QRIS Pesantren Qomaruddin' },
  { value: 'VIRTUAL_ACCOUNT', label: 'Virtual Account Santri' },
]

export const KATEGORI_SANTRI_LIST = ['VIP', 'REGULER', 'BIASA']

// Helper: hitung total tarif bulanan aktif untuk suatu kategori
const computePaketBulanan = (tarifList, kategori) => {
  const kat = String(kategori || 'REGULER').toUpperCase()
  const items = tarifList.filter(
    (t) => t.aktif && t.frekuensi === 'BULANAN' && t.kategori_santri === kat
  )
  const total = items.reduce((sum, item) => sum + Number(item.nominal || 0), 0)
  return { items, total }
}

// Helper: hitung potongan keringanan aktif santri pada suatu nominal
const computePotonganSantri = (keringananList, santriId, nominalBruto) => {
  const aktif = keringananList.find(
    (k) => k.santri_id === santriId && k.status === 'AKTIF'
  )
  if (!aktif) return { potongan: 0, program: '' }

  let potongan = 0
  if (aktif.tipe_potongan === 'PERSEN') {
    potongan = Math.round((nominalBruto * Number(aktif.nilai_potongan || 0)) / 100)
  } else {
    potongan = Math.min(nominalBruto, Number(aktif.nilai_potongan || 0))
  }
  return {
    potongan,
    program: aktif.jenis_program,
  }
}

// Ambil daftar santri sinkron dari Buku Induk
const loadSantriMaster = async () => {
  const res = await bukuIndukService.getSantriList()
  const raw = res?.data || []
  return raw.map((s, idx) => {
    // Pastikan kategori santri selalu valid (VIP / REGULER / BIASA)
    let kat = String(s.kategori_santri || '').toUpperCase()
    if (!['VIP', 'REGULER', 'BIASA'].includes(kat)) {
      kat = idx % 9 === 0 ? 'BIASA' : 'REGULER'
    }
    return {
      ...s,
      kategori_santri: kat,
      kts_code: s.kts_code || `KTS-PPQ-${s.nomor_induk}`,
      nama_wali: s.nama_wali || s.nama_ayah || 'Wali Santri',
      telepon_wali: s.telepon_wali || s.telepon_ayah || s.no_whatsapp || '0856-4531-2755',
    }
  })
}

let cachedTarif = null
let cachedKeringanan = null
let cachedTagihan = null
let cachedTransaksi = null
let cachedUsers = null

const ensureInitialized = async () => {
  if (!cachedTarif) {
    cachedTarif = readLS(STORAGE_KEYS.TARIF, null) || [...pembayaranMock.data.tarif_pos]
    writeLS(STORAGE_KEYS.TARIF, cachedTarif)
  }

  if (!cachedKeringanan) {
    cachedKeringanan = readLS(STORAGE_KEYS.KERINGANAN, null) || [...pembayaranMock.data.keringanan]
    writeLS(STORAGE_KEYS.KERINGANAN, cachedKeringanan)
  }

  if (!cachedUsers) {
    cachedUsers = readLS(STORAGE_KEYS.USERS, null) || [...pembayaranMock.data.users_keuangan]
    writeLS(STORAGE_KEYS.USERS, cachedUsers)
  }

  if (!cachedTagihan || !cachedTransaksi) {
    const storedTagihan = readLS(STORAGE_KEYS.TAGIHAN, null)
    const storedTransaksi = readLS(STORAGE_KEYS.TRANSAKSI, null)

    if (storedTagihan && storedTransaksi) {
      cachedTagihan = storedTagihan
      cachedTransaksi = storedTransaksi
      return
    }

    // Seed tagihan & transaksi realistis berdasarkan santri aktual di Buku Induk
    const santriList = await loadSantriMaster()
    const seededTagihan = []
    const seededTransaksi = []

    const activePeriods = [
      { label: 'Agustus 2026', code: '202608', due: '2026-08-10', paidRate: 0.88 },
      { label: 'September 2026', code: '202609', due: '2026-09-10', paidRate: 0.82 },
      { label: 'Oktober 2026', code: '202610', due: '2026-10-10', paidRate: 0.72 },
      { label: 'November 2026', code: '202611', due: '2026-11-10', paidRate: 0.48 },
    ]

    const metodePool = ['TUNAI', 'TRANSFER_BANK', 'QRIS', 'VIRTUAL_ACCOUNT']
    const kasirPool = [
      'Ust. Khoirul Anam',
      'Ustd. Siti Aminah, S.Pd.',
      'M. Rizal Efendi',
      'H. Ahmad Munir, S.E.',
    ]

    const today = new Date()
    let kwCounter = 1

    santriList.forEach((santri, sIdx) => {
      if (santri.status && santri.status !== 'AKTIF') return

      const paket = computePaketBulanan(cachedTarif, santri.kategori_santri)
      const { potongan, program } = computePotonganSantri(cachedKeringanan, santri.id, paket.total)
      const netNominal = Math.max(0, paket.total - potongan)

      activePeriods.forEach((period, pIdx) => {
        const tagihanId = `tgh-${period.code}-${santri.nomor_induk}`
        // Pseudo-deterministik berbasis index agar selalu konsisten & natural
        const hashVal = ((sIdx * 17 + pIdx * 31) % 100) / 100

        let status = 'BELUM_LUNAS'
        let nominalTerbayar = 0

        if (hashVal < period.paidRate) {
          status = 'LUNAS'
          nominalTerbayar = netNominal
        } else if (hashVal < period.paidRate + 0.1) {
          status = 'CICILAN'
          nominalTerbayar = Math.round((netNominal * 0.5) / 5000) * 5000
        }

        const rincianPos = paket.items.map((it) => ({
          kode: it.kode,
          nama: it.nama,
          nominal: it.nominal,
        }))

        const tagihanObj = {
          id: tagihanId,
          kode_tagihan: `INV-${period.code}-${santri.nomor_induk}`,
          santri_id: santri.id,
          nomor_induk: santri.nomor_induk,
          kts_code: santri.kts_code,
          nama_santri: santri.nama_lengkap,
          jenis_kelamin: santri.jenis_kelamin || 'L',
          kelas_madin: santri.kelas_madin || '-',
          kamar_pondok: santri.kamar_pondok || '-',
          kategori_santri: santri.kategori_santri,
          nama_wali: santri.nama_wali,
          telepon_wali: santri.telepon_wali,
          periode_bulan: period.label,
          tahun_ajaran: pembayaranMock.data.tahun_ajaran_aktif,
          judul_tagihan: `Syahriah & Paket ${santri.kategori_santri} - ${period.label}`,
          jenis_tagihan: 'BULANAN',
          rincian_pos: rincianPos,
          nominal_bruto: paket.total,
          potongan_keringanan: potongan,
          nama_keringanan: program,
          nominal_tagihan: netNominal,
          nominal_terbayar: nominalTerbayar,
          sisa_tagihan: Math.max(0, netNominal - nominalTerbayar),
          jatuh_tempo: period.due,
          status,
          created_at: `${period.code.slice(0, 4)}-${period.code.slice(4, 6)}-01T08:00:00`,
        }

        seededTagihan.push(tagihanObj)

        // Buat catatan transaksi kas masuk untuk tagihan yang sudah dibayar / dicicil
        if (nominalTerbayar > 0) {
          const metode = metodePool[(sIdx + pIdx) % metodePool.length]
          const kasir =
            metode === 'TUNAI'
              ? santri.jenis_kelamin === 'P'
                ? 'Ustd. Siti Aminah, S.Pd.'
                : 'Ust. Khoirul Anam'
              : kasirPool[(sIdx + pIdx) % kasirPool.length]

          // Sebagian transaksi November disebar dalam 7 hari terakhir agar grafik harian & kas hari ini hidup
          let txDate
          if (period.code === '202611') {
            const daysAgo = sIdx % 7
            txDate = new Date(today)
            txDate.setDate(today.getDate() - daysAgo)
            txDate.setHours(8 + (sIdx % 8), (sIdx * 7) % 60, 0, 0)
          } else {
            const day = 3 + (sIdx % 18)
            txDate = new Date(
              `${period.code.slice(0, 4)}-${period.code.slice(4, 6)}-${String(day).padStart(2, '0')}T09:15:00`
            )
          }

          const kwNum = `KW-PPQ-${period.code}-${String(kwCounter++).padStart(4, '0')}`
          seededTransaksi.push({
            id: `trx-${kwNum}`,
            no_kwitansi: kwNum,
            tanggal_bayar: txDate.toISOString(),
            santri_id: santri.id,
            nomor_induk: santri.nomor_induk,
            nama_santri: santri.nama_lengkap,
            kelas_madin: santri.kelas_madin || '-',
            kamar_pondok: santri.kamar_pondok || '-',
            kategori_santri: santri.kategori_santri,
            nama_wali: santri.nama_wali,
            tagihan_ids: [tagihanId],
            rincian_bayar: [
              {
                tagihan_id: tagihanId,
                kode_tagihan: tagihanObj.kode_tagihan,
                judul_tagihan: tagihanObj.judul_tagihan,
                periode_bulan: period.label,
                nominal_dibayar: nominalTerbayar,
                status_akhir: status,
              },
            ],
            total_bayar: nominalTerbayar,
            uang_diterima: nominalTerbayar,
            kembalian: 0,
            metode_pembayaran: metode,
            referensi_bank:
              metode === 'TUNAI'
                ? '-'
                : `${metode.slice(0, 3)}-${period.code}${String(10000 + sIdx * 13)}`,
            kasir_nama: kasir,
            catatan:
              status === 'CICILAN'
                ? 'Pembayaran angsuran tahap 1 di loket pondok'
                : 'Pembayaran lunas sesuai tagihan periode berjalan',
            status_transaksi: 'BERHASIL',
          })
        }
      })

      // Tambahkan 1 pos tahunan (Kitab Kuning & Seragam) untuk sebagian santri agar variatif
      if (sIdx % 4 === 0) {
        const kitabNominal = 350000
        const isLunasKitab = sIdx % 8 === 0
        const tId = `tgh-2026-KTB-${santri.nomor_induk}`
        seededTagihan.push({
          id: tId,
          kode_tagihan: `INV-KTB26-${santri.nomor_induk}`,
          santri_id: santri.id,
          nomor_induk: santri.nomor_induk,
          kts_code: santri.kts_code,
          nama_santri: santri.nama_lengkap,
          jenis_kelamin: santri.jenis_kelamin || 'L',
          kelas_madin: santri.kelas_madin || '-',
          kamar_pondok: santri.kamar_pondok || '-',
          kategori_santri: santri.kategori_santri,
          nama_wali: santri.nama_wali,
          telepon_wali: santri.telepon_wali,
          periode_bulan: 'Tahun Ajaran 2026/2027',
          tahun_ajaran: pembayaranMock.data.tahun_ajaran_aktif,
          judul_tagihan: 'Paket Kitab Kuning & Seragam Madin',
          jenis_tagihan: 'TAHUNAN',
          rincian_pos: [
            { kode: 'KTB-ALL', nama: 'Paket Kitab Kuning & Seragam Madin', nominal: kitabNominal },
          ],
          nominal_bruto: kitabNominal,
          potongan_keringanan: 0,
          nama_keringanan: '',
          nominal_tagihan: kitabNominal,
          nominal_terbayar: isLunasKitab ? kitabNominal : 0,
          sisa_tagihan: isLunasKitab ? 0 : kitabNominal,
          jatuh_tempo: '2026-09-30',
          status: isLunasKitab ? 'LUNAS' : 'BELUM_LUNAS',
          created_at: '2026-07-15T08:00:00',
        })
      }
    })

    // Urutkan transaksi terbaru di paling atas
    seededTransaksi.sort((a, b) => new Date(b.tanggal_bayar) - new Date(a.tanggal_bayar))

    cachedTagihan = seededTagihan
    cachedTransaksi = seededTransaksi
    writeLS(STORAGE_KEYS.TAGIHAN, cachedTagihan)
    writeLS(STORAGE_KEYS.TRANSAKSI, cachedTransaksi)
  }
}

export const pembayaranService = {
  /**
   * Ambil daftar santri aktif dengan kategori & profil untuk dropdown / pencarian
   */
  async getSantriList() {
    return withDelay(async () => {
      const data = await loadSantriMaster()
      return {
        status: 'success',
        code: 200,
        message: 'Daftar santri berhasil dimuat dari Buku Induk',
        data,
      }
    })
  },

  /**
   * Dashboard Ringkasan Keuangan Pesantren
   */
  async getDashboardSummary() {
    return withDelay(async () => {
      await ensureInitialized()

      const todayStr = new Date().toISOString().slice(0, 10)
      const currentMonthPrefix = new Date().toISOString().slice(0, 7)

      const validTrx = cachedTransaksi.filter((t) => t.status_transaksi === 'BERHASIL')

      let kasMasukHariIni = 0
      let jumlahTrxHariIni = 0
      let kasMasukBulanIni = 0
      let jumlahTrxBulanIni = 0
      let totalKasMasuk = 0

      const metodeBreakdown = {
        TUNAI: { label: 'Tunai Loket', total: 0, count: 0 },
        TRANSFER_BANK: { label: 'Transfer Bank', total: 0, count: 0 },
        QRIS: { label: 'QRIS Pesantren', total: 0, count: 0 },
        VIRTUAL_ACCOUNT: { label: 'Virtual Account', total: 0, count: 0 },
      }

      // 7-day trend
      const dailyMap = {}
      const dailyLabels = []
      const now = new Date()
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now)
        d.setDate(now.getDate() - i)
        const key = d.toISOString().slice(0, 10)
        const label = d.toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit' })
        dailyMap[key] = { date: key, label, total: 0, count: 0 }
        dailyLabels.push(key)
      }

      validTrx.forEach((trx) => {
        const amt = Number(trx.total_bayar || 0)
        totalKasMasuk += amt
        const dKey = String(trx.tanggal_bayar || '').slice(0, 10)
        const mKey = String(trx.tanggal_bayar || '').slice(0, 7)

        if (dKey === todayStr) {
          kasMasukHariIni += amt
          jumlahTrxHariIni++
        }
        if (mKey === currentMonthPrefix) {
          kasMasukBulanIni += amt
          jumlahTrxBulanIni++
        }
        if (dailyMap[dKey]) {
          dailyMap[dKey].total += amt
          dailyMap[dKey].count++
        }
        if (metodeBreakdown[trx.metode_pembayaran]) {
          metodeBreakdown[trx.metode_pembayaran].total += amt
          metodeBreakdown[trx.metode_pembayaran].count++
        }
      })

      // Hitung piutang & realisasi per kategori dari tagihan
      let totalTagihanKeseluruhan = 0
      let totalTerbayarTagihan = 0
      let totalPiutang = 0
      let jumlahTagihanLunas = 0
      let jumlahTagihanCicilan = 0
      let jumlahTagihanBelum = 0

      const kategoriStats = {
        VIP: { kategori: 'VIP', total_tagihan: 0, terbayar: 0, piutang: 0, santriSet: new Set() },
        REGULER: { kategori: 'REGULER', total_tagihan: 0, terbayar: 0, piutang: 0, santriSet: new Set() },
        BIASA: { kategori: 'BIASA', total_tagihan: 0, terbayar: 0, piutang: 0, santriSet: new Set() },
      }

      const santriMenunggakSet = new Set()

      cachedTagihan.forEach((t) => {
        const nom = Number(t.nominal_tagihan || 0)
        const paid = Number(t.nominal_terbayar || 0)
        const sisa = Number(t.sisa_tagihan || 0)

        totalTagihanKeseluruhan += nom
        totalTerbayarTagihan += paid
        totalPiutang += sisa

        if (t.status === 'LUNAS') jumlahTagihanLunas++
        else if (t.status === 'CICILAN') {
          jumlahTagihanCicilan++
          santriMenunggakSet.add(t.santri_id)
        } else {
          jumlahTagihanBelum++
          santriMenunggakSet.add(t.santri_id)
        }

        const kat = kategoriStats[t.kategori_santri] ? t.kategori_santri : 'REGULER'
        kategoriStats[kat].total_tagihan += nom
        kategoriStats[kat].terbayar += paid
        kategoriStats[kat].piutang += sisa
        kategoriStats[kat].santriSet.add(t.santri_id)
      })

      const kolektibilitasPersen =
        totalTagihanKeseluruhan > 0
          ? Math.round((totalTerbayarTagihan / totalTagihanKeseluruhan) * 1000) / 10
          : 0

      const kategoriList = Object.values(kategoriStats).map((k) => ({
        kategori: k.kategori,
        jumlah_santri: k.santriSet.size,
        total_tagihan: k.total_tagihan,
        terbayar: k.terbayar,
        piutang: k.piutang,
        persen_lunas:
          k.total_tagihan > 0 ? Math.round((k.terbayar / k.total_tagihan) * 100) : 0,
      }))

      // Pastikan kas masuk bulan ini menampilkan angka periode terbaru jika tanggal sistem di luar bulan November
      const novemberMasuk = cachedTagihan
        .filter((t) => t.periode_bulan === 'November 2026')
        .reduce((acc, t) => acc + Number(t.nominal_terbayar || 0), 0)

      return {
        status: 'success',
        code: 200,
        message: 'Ringkasan dashboard keuangan berhasil dimuat',
        data: {
          tahun_ajaran: pembayaranMock.data.tahun_ajaran_aktif,
          kas_masuk_hari_ini: kasMasukHariIni,
          jumlah_trx_hari_ini: jumlahTrxHariIni,
          kas_masuk_bulan_ini: kasMasukBulanIni || novemberMasuk,
          jumlah_trx_bulan_ini: jumlahTrxBulanIni,
          total_kas_masuk: totalKasMasuk,
          total_tagihan: totalTagihanKeseluruhan,
          total_piutang: totalPiutang,
          kolektibilitas_persen: kolektibilitasPersen,
          jumlah_santri_menunggak: santriMenunggakSet.size,
          status_tagihan_count: {
            lunas: jumlahTagihanLunas,
            cicilan: jumlahTagihanCicilan,
            belum_lunas: jumlahTagihanBelum,
            total: cachedTagihan.length,
          },
          metode_breakdown: Object.entries(metodeBreakdown).map(([kode, item]) => ({
            kode,
            ...item,
            persen: totalKasMasuk > 0 ? Math.round((item.total / totalKasMasuk) * 100) : 0,
          })),
          kategori_breakdown: kategoriList,
          trend_harian: dailyLabels.map((k) => dailyMap[k]),
          transaksi_terbaru: validTrx.slice(0, 8),
        },
      }
    })
  },

  // ==========================================
  // MASTER TARIF & POS PEMBAYARAN
  // ==========================================
  async getTarifList() {
    return withDelay(async () => {
      await ensureInitialized()
      const paketRingkasan = KATEGORI_SANTRI_LIST.map((kat) => {
        const paket = computePaketBulanan(cachedTarif, kat)
        return {
          kategori: kat,
          total_bulanan: paket.total,
          komponen: paket.items,
        }
      })

      return {
        status: 'success',
        code: 200,
        message: 'Master tarif & pos pembayaran berhasil dimuat',
        data: {
          items: [...cachedTarif],
          paket_ringkasan: paketRingkasan,
        },
      }
    })
  },

  async saveTarif(payload) {
    return withDelay(async () => {
      await ensureInitialized()
      const cleanPayload = {
        kode: String(payload.kode || '').trim().toUpperCase(),
        nama: String(payload.nama || '').trim(),
        kategori_santri: String(payload.kategori_santri || 'REGULER').toUpperCase(),
        frekuensi: String(payload.frekuensi || 'BULANAN').toUpperCase(),
        nominal: Math.max(0, Number(payload.nominal || 0)),
        keterangan: String(payload.keterangan || '').trim(),
        aktif: payload.aktif !== false,
      }

      if (!cleanPayload.kode || !cleanPayload.nama) {
        throw new Error('Kode dan nama pos pembayaran wajib diisi.')
      }

      if (payload.id) {
        const idx = cachedTarif.findIndex((t) => t.id === payload.id)
        if (idx === -1) throw new Error('Data tarif tidak ditemukan.')
        cachedTarif[idx] = { ...cachedTarif[idx], ...cleanPayload }
      } else {
        cachedTarif.push({
          id: `pos-${Date.now()}`,
          ...cleanPayload,
        })
      }

      writeLS(STORAGE_KEYS.TARIF, cachedTarif)
      return {
        status: 'success',
        code: 200,
        message: payload.id ? 'Tarif pembayaran berhasil diperbarui' : 'Pos tarif baru berhasil ditambahkan',
        data: [...cachedTarif],
      }
    })
  },

  async deleteTarif(id) {
    return withDelay(async () => {
      await ensureInitialized()
      cachedTarif = cachedTarif.filter((t) => t.id !== id)
      writeLS(STORAGE_KEYS.TARIF, cachedTarif)
      return {
        status: 'success',
        code: 200,
        message: 'Pos tarif berhasil dihapus',
        data: [...cachedTarif],
      }
    })
  },

  // ==========================================
  // MASTER BEASISWA & KERINGANAN SANTRI
  // ==========================================
  async getKeringananList() {
    return withDelay(async () => {
      await ensureInitialized()
      return {
        status: 'success',
        code: 200,
        message: 'Data beasiswa & keringanan berhasil dimuat',
        data: [...cachedKeringanan],
      }
    })
  },

  async saveKeringanan(payload) {
    return withDelay(async () => {
      await ensureInitialized()
      if (!payload.santri_id || !payload.jenis_program) {
        throw new Error('Santri dan jenis program keringanan wajib dipilih.')
      }

      const record = {
        santri_id: payload.santri_id,
        nomor_induk: payload.nomor_induk || '-',
        nama_santri: payload.nama_santri || '-',
        kelas_madin: payload.kelas_madin || '-',
        kategori_santri: payload.kategori_santri || 'REGULER',
        jenis_program: String(payload.jenis_program).trim(),
        tipe_potongan: payload.tipe_potongan === 'NOMINAL' ? 'NOMINAL' : 'PERSEN',
        nilai_potongan: Math.max(0, Number(payload.nilai_potongan || 0)),
        berlaku_hingga: payload.berlaku_hingga || '2027-06-30',
        status: payload.status || 'AKTIF',
        keterangan: String(payload.keterangan || '').trim(),
      }

      if (payload.id) {
        const idx = cachedKeringanan.findIndex((k) => k.id === payload.id)
        if (idx === -1) throw new Error('Data keringanan tidak ditemukan.')
        cachedKeringanan[idx] = { ...cachedKeringanan[idx], ...record }
      } else {
        cachedKeringanan.unshift({
          id: `krg-${Date.now()}`,
          ...record,
        })
      }

      writeLS(STORAGE_KEYS.KERINGANAN, cachedKeringanan)
      return {
        status: 'success',
        code: 200,
        message: payload.id
          ? 'Data keringanan santri berhasil diperbarui'
          : 'Keringanan santri berhasil ditambahkan',
        data: [...cachedKeringanan],
      }
    })
  },

  async deleteKeringanan(id) {
    return withDelay(async () => {
      await ensureInitialized()
      cachedKeringanan = cachedKeringanan.filter((k) => k.id !== id)
      writeLS(STORAGE_KEYS.KERINGANAN, cachedKeringanan)
      return {
        status: 'success',
        code: 200,
        message: 'Data keringanan santri berhasil dihapus',
        data: [...cachedKeringanan],
      }
    })
  },

  // ==========================================
  // TAGIHAN & BULK BILLING GENERATOR
  // ==========================================
  async getTagihanList(filters = {}) {
    return withDelay(async () => {
      await ensureInitialized()
      let list = [...cachedTagihan]

      if (filters.periode_bulan && filters.periode_bulan !== 'SEMUA') {
        list = list.filter((t) => t.periode_bulan === filters.periode_bulan)
      }
      if (filters.kategori_santri && filters.kategori_santri !== 'SEMUA') {
        list = list.filter((t) => t.kategori_santri === filters.kategori_santri)
      }
      if (filters.status && filters.status !== 'SEMUA') {
        list = list.filter((t) => t.status === filters.status)
      }
      if (filters.search && filters.search.trim()) {
        const q = filters.search.toLowerCase().trim()
        list = list.filter(
          (t) =>
            t.nama_santri.toLowerCase().includes(q) ||
            String(t.nomor_induk).toLowerCase().includes(q) ||
            t.kode_tagihan.toLowerCase().includes(q) ||
            t.judul_tagihan.toLowerCase().includes(q)
        )
      }

      return {
        status: 'success',
        code: 200,
        message: 'Daftar tagihan santri berhasil dimuat',
        data: list,
      }
    })
  },

  async generateBulkTagihan({
    mode = 'PAKET_BULANAN',
    periodeBulan = 'Desember 2026',
    tahunAjaran = '2026/2027',
    jatuhTempo = '2026-12-10',
    posInsidentalId = null,
    targetSantriIds = [],
  }) {
    return withDelay(async () => {
      await ensureInitialized()
      const santriMaster = await loadSantriMaster()
      const targetSet = new Set(targetSantriIds)
      const selectedSantri = santriMaster.filter((s) => targetSet.has(s.id))

      if (selectedSantri.length === 0) {
        throw new Error('Pilih minimal satu santri target untuk menerbitkan tagihan.')
      }

      let createdCount = 0
      let skippedCount = 0
      let totalNominalBaru = 0

      const periodCode = periodeBulan.replace(/\s+/g, '').toUpperCase().slice(0, 6)

      if (mode === 'PAKET_BULANAN') {
        selectedSantri.forEach((santri) => {
          const exists = cachedTagihan.some(
            (t) =>
              t.santri_id === santri.id &&
              t.jenis_tagihan === 'BULANAN' &&
              t.periode_bulan === periodeBulan
          )
          if (exists) {
            skippedCount++
            return
          }

          const paket = computePaketBulanan(cachedTarif, santri.kategori_santri)
          const { potongan, program } = computePotonganSantri(
            cachedKeringanan,
            santri.id,
            paket.total
          )
          const netNominal = Math.max(0, paket.total - potongan)

          const newBill = {
            id: `tgh-${Date.now()}-${santri.nomor_induk}-${createdCount}`,
            kode_tagihan: `INV-${periodCode}-${santri.nomor_induk}`,
            santri_id: santri.id,
            nomor_induk: santri.nomor_induk,
            kts_code: santri.kts_code,
            nama_santri: santri.nama_lengkap,
            jenis_kelamin: santri.jenis_kelamin || 'L',
            kelas_madin: santri.kelas_madin || '-',
            kamar_pondok: santri.kamar_pondok || '-',
            kategori_santri: santri.kategori_santri,
            nama_wali: santri.nama_wali,
            telepon_wali: santri.telepon_wali,
            periode_bulan: periodeBulan,
            tahun_ajaran: tahunAjaran,
            judul_tagihan: `Syahriah & Paket ${santri.kategori_santri} - ${periodeBulan}`,
            jenis_tagihan: 'BULANAN',
            rincian_pos: paket.items.map((it) => ({
              kode: it.kode,
              nama: it.nama,
              nominal: it.nominal,
            })),
            nominal_bruto: paket.total,
            potongan_keringanan: potongan,
            nama_keringanan: program,
            nominal_tagihan: netNominal,
            nominal_terbayar: 0,
            sisa_tagihan: netNominal,
            jatuh_tempo: jatuhTempo,
            status: netNominal === 0 ? 'LUNAS' : 'BELUM_LUNAS',
            created_at: new Date().toISOString(),
          }

          cachedTagihan.unshift(newBill)
          createdCount++
          totalNominalBaru += netNominal
        })
      } else {
        // Mode POS INSIDENTAL / TAHUNAN / SEMESTERAN
        const pos = cachedTarif.find((t) => t.id === posInsidentalId)
        if (!pos) throw new Error('Pos pembayaran insidental wajib dipilih.')

        selectedSantri.forEach((santri) => {
          const exists = cachedTagihan.some(
            (t) =>
              t.santri_id === santri.id &&
              t.judul_tagihan === pos.nama &&
              t.periode_bulan === periodeBulan
          )
          if (exists) {
            skippedCount++
            return
          }

          const nom = Number(pos.nominal || 0)
          const newBill = {
            id: `tgh-${Date.now()}-${pos.kode}-${santri.nomor_induk}-${createdCount}`,
            kode_tagihan: `INV-${pos.kode}-${santri.nomor_induk}`,
            santri_id: santri.id,
            nomor_induk: santri.nomor_induk,
            kts_code: santri.kts_code,
            nama_santri: santri.nama_lengkap,
            jenis_kelamin: santri.jenis_kelamin || 'L',
            kelas_madin: santri.kelas_madin || '-',
            kamar_pondok: santri.kamar_pondok || '-',
            kategori_santri: santri.kategori_santri,
            nama_wali: santri.nama_wali,
            telepon_wali: santri.telepon_wali,
            periode_bulan: periodeBulan,
            tahun_ajaran: tahunAjaran,
            judul_tagihan: pos.nama,
            jenis_tagihan: pos.frekuensi,
            rincian_pos: [{ kode: pos.kode, nama: pos.nama, nominal: nom }],
            nominal_bruto: nom,
            potongan_keringanan: 0,
            nama_keringanan: '',
            nominal_tagihan: nom,
            nominal_terbayar: 0,
            sisa_tagihan: nom,
            jatuh_tempo: jatuhTempo,
            status: 'BELUM_LUNAS',
            created_at: new Date().toISOString(),
          }

          cachedTagihan.unshift(newBill)
          createdCount++
          totalNominalBaru += nom
        })
      }

      writeLS(STORAGE_KEYS.TAGIHAN, cachedTagihan)
      return {
        status: 'success',
        code: 200,
        message: `Berhasil menerbitkan ${createdCount} tagihan baru${skippedCount > 0 ? ` (${skippedCount} dilewati karena sudah ada)` : ''}.`,
        data: {
          created_count: createdCount,
          skipped_count: skippedCount,
          total_nominal_baru: totalNominalBaru,
        },
      }
    })
  },

  async deleteTagihan(tagihanId) {
    return withDelay(async () => {
      await ensureInitialized()
      const target = cachedTagihan.find((t) => t.id === tagihanId)
      if (!target) throw new Error('Tagihan tidak ditemukan.')
      if (target.nominal_terbayar > 0) {
        throw new Error('Tagihan yang sudah memiliki pembayaran tidak dapat dihapus. Batalkan transaksinya terlebih dahulu.')
      }
      cachedTagihan = cachedTagihan.filter((t) => t.id !== tagihanId)
      writeLS(STORAGE_KEYS.TAGIHAN, cachedTagihan)
      return {
        status: 'success',
        code: 200,
        message: 'Tagihan berhasil dihapus',
        data: { id: tagihanId },
      }
    })
  },

  // ==========================================
  // LOKET KASIR & PROSES PEMBAYARAN
  // ==========================================
  async lookupSantriKasir(query) {
    return withDelay(async () => {
      await ensureInitialized()
      const santriList = await loadSantriMaster()
      const raw = String(query || '').trim()
      if (!raw) throw new Error('Masukkan NIS, Nama Santri, atau scan kode QR KTS.')

      const normalized = raw.toUpperCase().replace(/^KTS-PPQ-/, '')
      const qLower = raw.toLowerCase()

      const santri =
        santriList.find(
          (s) =>
            String(s.nomor_induk).toUpperCase() === normalized ||
            String(s.kts_code).toUpperCase() === raw.toUpperCase() ||
            s.id === raw
        ) ||
        santriList.find(
          (s) =>
            s.nama_lengkap.toLowerCase().includes(qLower) ||
            String(s.nomor_induk).toLowerCase().includes(qLower)
        )

      if (!santri) {
        throw new Error(`Santri dengan kata kunci / kode KTS "${raw}" tidak ditemukan di Buku Induk.`)
      }

      const tagihanSantri = cachedTagihan.filter((t) => t.santri_id === santri.id)
      const tagihanTerbuka = tagihanSantri.filter((t) => t.status !== 'LUNAS')
      const riwayatSantri = cachedTransaksi.filter(
        (tr) => tr.santri_id === santri.id && tr.status_transaksi === 'BERHASIL'
      )
      const keringananAktif =
        cachedKeringanan.find((k) => k.santri_id === santri.id && k.status === 'AKTIF') || null

      const totalTunggakan = tagihanTerbuka.reduce((sum, t) => sum + Number(t.sisa_tagihan || 0), 0)

      return {
        status: 'success',
        code: 200,
        message: `Profil keuangan ${santri.nama_lengkap} berhasil dimuat`,
        data: {
          santri,
          keringanan_aktif: keringananAktif,
          tagihan_terbuka: tagihanTerbuka,
          semua_tagihan: tagihanSantri,
          riwayat_transaksi: riwayatSantri,
          total_tunggakan: totalTunggakan,
        },
      }
    })
  },

  async processPayment({
    santriId,
    allocations = [], // [{ tagihan_id, nominal_bayar }]
    metodePembayaran = 'TUNAI',
    uangDiterima = 0,
    referensiBank = '',
    catatan = '',
    kasirNama = 'Petugas Kasir Pondok',
  }) {
    return withDelay(async () => {
      await ensureInitialized()

      if (!santriId || !Array.isArray(allocations) || allocations.length === 0) {
        throw new Error('Pilih minimal satu tagihan untuk diproses di kasir.')
      }

      const santriList = await loadSantriMaster()
      const santri = santriList.find((s) => s.id === santriId)
      if (!santri) throw new Error('Data santri tidak valid.')

      let totalBayar = 0
      const rincianBayar = []
      const tagihanIds = []

      // Validasi sebelum mutasi
      allocations.forEach((alloc) => {
        const bill = cachedTagihan.find((t) => t.id === alloc.tagihan_id)
        if (!bill) throw new Error('Salah satu tagihan tidak ditemukan.')
        const bayar = Math.round(Number(alloc.nominal_bayar || 0))
        if (bayar <= 0) throw new Error(`Nominal bayar untuk ${bill.judul_tagihan} harus lebih dari Rp 0.`)
        if (bayar > bill.sisa_tagihan) {
          throw new Error(`Nominal bayar melebihi sisa tagihan ${bill.judul_tagihan}.`)
        }
        totalBayar += bayar
      })

      if (metodePembayaran === 'TUNAI' && Number(uangDiterima) < totalBayar) {
        throw new Error('Uang tunai yang diterima kurang dari total pembayaran.')
      }

      // Terapkan pembaruan saldo pada setiap tagihan terpilih
      allocations.forEach((alloc) => {
        const bill = cachedTagihan.find((t) => t.id === alloc.tagihan_id)
        const bayar = Math.round(Number(alloc.nominal_bayar || 0))
        bill.nominal_terbayar += bayar
        bill.sisa_tagihan = Math.max(0, bill.nominal_tagihan - bill.nominal_terbayar)
        bill.status = bill.sisa_tagihan === 0 ? 'LUNAS' : 'CICILAN'

        tagihanIds.push(bill.id)
        rincianBayar.push({
          tagihan_id: bill.id,
          kode_tagihan: bill.kode_tagihan,
          judul_tagihan: bill.judul_tagihan,
          periode_bulan: bill.periode_bulan,
          nominal_dibayar: bayar,
          sisa_setelah_bayar: bill.sisa_tagihan,
          status_akhir: bill.status,
        })
      })

      const now = new Date()
      const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`
      const seq = String(cachedTransaksi.length + 1).padStart(4, '0')
      const noKwitansi = `KW-PPQ-${ym}-${seq}`

      const diterimaFinal = metodePembayaran === 'TUNAI' ? Number(uangDiterima) : totalBayar
      const kembalian = metodePembayaran === 'TUNAI' ? Math.max(0, diterimaFinal - totalBayar) : 0

      const trxRecord = {
        id: `trx-${Date.now()}`,
        no_kwitansi: noKwitansi,
        tanggal_bayar: now.toISOString(),
        santri_id: santri.id,
        nomor_induk: santri.nomor_induk,
        nama_santri: santri.nama_lengkap,
        kelas_madin: santri.kelas_madin || '-',
        kamar_pondok: santri.kamar_pondok || '-',
        kategori_santri: santri.kategori_santri,
        nama_wali: santri.nama_wali,
        tagihan_ids: tagihanIds,
        rincian_bayar: rincianBayar,
        total_bayar: totalBayar,
        uang_diterima: diterimaFinal,
        kembalian,
        metode_pembayaran: metodePembayaran,
        referensi_bank:
          metodePembayaran === 'TUNAI' ? '-' : String(referensiBank || `REF-${ym}-${seq}`).trim(),
        kasir_nama: kasirNama,
        catatan: String(catatan || 'Pembayaran diterima di loket keuangan PP. Qomaruddin').trim(),
        status_transaksi: 'BERHASIL',
      }

      cachedTransaksi.unshift(trxRecord)
      writeLS(STORAGE_KEYS.TAGIHAN, cachedTagihan)
      writeLS(STORAGE_KEYS.TRANSAKSI, cachedTransaksi)

      return {
        status: 'success',
        code: 200,
        message: `Pembayaran berhasil dicatat. Nomor Kwitansi: ${noKwitansi}`,
        data: trxRecord,
      }
    })
  },

  // ==========================================
  // RIWAYAT TRANSAKSI & VOID
  // ==========================================
  async getTransaksiList(filters = {}) {
    return withDelay(async () => {
      await ensureInitialized()
      let list = [...cachedTransaksi]

      if (filters.metode && filters.metode !== 'SEMUA') {
        list = list.filter((t) => t.metode_pembayaran === filters.metode)
      }
      if (filters.kategori && filters.kategori !== 'SEMUA') {
        list = list.filter((t) => t.kategori_santri === filters.kategori)
      }
      if (filters.status && filters.status !== 'SEMUA') {
        list = list.filter((t) => t.status_transaksi === filters.status)
      }
      if (filters.dari_tanggal) {
        list = list.filter((t) => String(t.tanggal_bayar).slice(0, 10) >= filters.dari_tanggal)
      }
      if (filters.sampai_tanggal) {
        list = list.filter((t) => String(t.tanggal_bayar).slice(0, 10) <= filters.sampai_tanggal)
      }
      if (filters.search && filters.search.trim()) {
        const q = filters.search.toLowerCase().trim()
        list = list.filter(
          (t) =>
            t.no_kwitansi.toLowerCase().includes(q) ||
            t.nama_santri.toLowerCase().includes(q) ||
            String(t.nomor_induk).toLowerCase().includes(q) ||
            t.kasir_nama.toLowerCase().includes(q)
        )
      }

      return {
        status: 'success',
        code: 200,
        message: 'Riwayat transaksi pembayaran berhasil dimuat',
        data: list,
      }
    })
  },

  async voidTransaksi(trxId, alasan = 'Koreksi input kasir') {
    return withDelay(async () => {
      await ensureInitialized()
      const trx = cachedTransaksi.find((t) => t.id === trxId)
      if (!trx) throw new Error('Transaksi tidak ditemukan.')
      if (trx.status_transaksi === 'DIBATALKAN') {
        throw new Error('Transaksi ini sudah pernah dibatalkan sebelumnya.')
      }

      // Kembalikan saldo tagihan terkait
      ;(trx.rincian_bayar || []).forEach((item) => {
        const bill = cachedTagihan.find((t) => t.id === item.tagihan_id)
        if (bill) {
          bill.nominal_terbayar = Math.max(0, bill.nominal_terbayar - Number(item.nominal_dibayar || 0))
          bill.sisa_tagihan = Math.max(0, bill.nominal_tagihan - bill.nominal_terbayar)
          bill.status =
            bill.nominal_terbayar === 0
              ? 'BELUM_LUNAS'
              : bill.sisa_tagihan === 0
              ? 'LUNAS'
              : 'CICILAN'
        }
      })

      trx.status_transaksi = 'DIBATALKAN'
      trx.catatan_void = alasan
      trx.voided_at = new Date().toISOString()

      writeLS(STORAGE_KEYS.TAGIHAN, cachedTagihan)
      writeLS(STORAGE_KEYS.TRANSAKSI, cachedTransaksi)

      return {
        status: 'success',
        code: 200,
        message: `Transaksi ${trx.no_kwitansi} berhasil dibatalkan dan saldo tagihan dikembalikan.`,
        data: trx,
      }
    })
  },

  // ==========================================
  // BUKU PIUTANG / TUNGGAKAN PER SANTRI
  // ==========================================
  async getTunggakanList(filters = {}) {
    return withDelay(async () => {
      await ensureInitialized()

      const openBills = cachedTagihan.filter((t) => t.status !== 'LUNAS' && t.sisa_tagihan > 0)
      const grouped = new Map()

      openBills.forEach((bill) => {
        if (!grouped.has(bill.santri_id)) {
          grouped.set(bill.santri_id, {
            id: bill.santri_id,
            santri_id: bill.santri_id,
            nomor_induk: bill.nomor_induk,
            nama_santri: bill.nama_santri,
            jenis_kelamin: bill.jenis_kelamin,
            kelas_madin: bill.kelas_madin,
            kamar_pondok: bill.kamar_pondok,
            kategori_santri: bill.kategori_santri,
            nama_wali: bill.nama_wali,
            telepon_wali: bill.telepon_wali,
            jumlah_tagihan_belum: 0,
            total_kewajiban: 0,
            total_terbayar: 0,
            total_tunggakan: 0,
            rincian_tunggakan: [],
          })
        }

        const entry = grouped.get(bill.santri_id)
        entry.jumlah_tagihan_belum += 1
        entry.total_kewajiban += Number(bill.nominal_tagihan || 0)
        entry.total_terbayar += Number(bill.nominal_terbayar || 0)
        entry.total_tunggakan += Number(bill.sisa_tagihan || 0)
        entry.rincian_tunggakan.push({
          id: bill.id,
          kode_tagihan: bill.kode_tagihan,
          periode_bulan: bill.periode_bulan,
          judul_tagihan: bill.judul_tagihan,
          nominal_tagihan: bill.nominal_tagihan,
          nominal_terbayar: bill.nominal_terbayar,
          sisa_tagihan: bill.sisa_tagihan,
          jatuh_tempo: bill.jatuh_tempo,
          status: bill.status,
        })
      })

      let result = Array.from(grouped.values()).sort(
        (a, b) => b.total_tunggakan - a.total_tunggakan
      )

      if (filters.kategori && filters.kategori !== 'SEMUA') {
        result = result.filter((r) => r.kategori_santri === filters.kategori)
      }
      if (filters.min_bulan && Number(filters.min_bulan) > 0) {
        result = result.filter((r) => r.jumlah_tagihan_belum >= Number(filters.min_bulan))
      }
      if (filters.search && filters.search.trim()) {
        const q = filters.search.toLowerCase().trim()
        result = result.filter(
          (r) =>
            r.nama_santri.toLowerCase().includes(q) ||
            String(r.nomor_induk).toLowerCase().includes(q) ||
            r.kelas_madin.toLowerCase().includes(q) ||
            r.kamar_pondok.toLowerCase().includes(q)
        )
      }

      return {
        status: 'success',
        code: 200,
        message: 'Buku piutang & tunggakan santri berhasil dimuat',
        data: result,
      }
    })
  },

  // ==========================================
  // LAPORAN & REKAPITULASI KEUANGAN
  // ==========================================
  async getLaporanKeuangan(filters = {}) {
    return withDelay(async () => {
      await ensureInitialized()

      const modePeriode = filters.mode_periode || 'BULANAN' // HARIAN | BULANAN | TAHUNAN
      const selectedBulan = filters.periode_bulan || 'SEMUA'
      const selectedKategori = filters.kategori || 'SEMUA'
      const selectedMetode = filters.metode || 'SEMUA'
      const selectedTanggal = filters.tanggal || new Date().toISOString().slice(0, 10)

      let trxList = cachedTransaksi.filter((t) => t.status_transaksi === 'BERHASIL')

      if (modePeriode === 'HARIAN') {
        trxList = trxList.filter((t) => String(t.tanggal_bayar).slice(0, 10) === selectedTanggal)
      } else if (modePeriode === 'BULANAN' && selectedBulan !== 'SEMUA') {
        trxList = trxList.filter((t) =>
          (t.rincian_bayar || []).some((r) => r.periode_bulan === selectedBulan)
        )
      }

      if (selectedKategori !== 'SEMUA') {
        trxList = trxList.filter((t) => t.kategori_santri === selectedKategori)
      }
      if (selectedMetode !== 'SEMUA') {
        trxList = trxList.filter((t) => t.metode_pembayaran === selectedMetode)
      }

      const totalMasuk = trxList.reduce((acc, t) => acc + Number(t.total_bayar || 0), 0)

      // Breakdown per metode
      const byMetode = {}
      METODE_BAYAR_OPTIONS.forEach((m) => {
        byMetode[m.value] = { kode: m.value, label: m.label, count: 0, total: 0 }
      })
      trxList.forEach((t) => {
        if (byMetode[t.metode_pembayaran]) {
          byMetode[t.metode_pembayaran].count++
          byMetode[t.metode_pembayaran].total += Number(t.total_bayar || 0)
        }
      })

      // Breakdown per kategori
      const byKategori = {
        VIP: { kategori: 'VIP', count: 0, total: 0 },
        REGULER: { kategori: 'REGULER', count: 0, total: 0 },
        BIASA: { kategori: 'BIASA', count: 0, total: 0 },
      }
      trxList.forEach((t) => {
        const k = byKategori[t.kategori_santri] ? t.kategori_santri : 'REGULER'
        byKategori[k].count++
        byKategori[k].total += Number(t.total_bayar || 0)
      })

      return {
        status: 'success',
        code: 200,
        message: 'Laporan rekapitulasi kas masuk berhasil dimuat',
        data: {
          ringkasan: {
            total_kas_masuk: totalMasuk,
            jumlah_transaksi: trxList.length,
            rata_rata_transaksi: trxList.length > 0 ? Math.round(totalMasuk / trxList.length) : 0,
            tunai_total: byMetode.TUNAI.total,
            non_tunai_total: totalMasuk - byMetode.TUNAI.total,
          },
          by_metode: Object.values(byMetode),
          by_kategori: Object.values(byKategori),
          items: trxList,
        },
      }
    })
  },

  // ==========================================
  // MANAJEMEN USER KEUANGAN MANDIRI
  // ==========================================
  async getUsersKeuangan() {
    return withDelay(async () => {
      await ensureInitialized()
      return {
        status: 'success',
        code: 200,
        message: 'Daftar user keuangan berhasil dimuat',
        data: [...cachedUsers],
      }
    })
  },

  async saveUserKeuangan(payload) {
    return withDelay(async () => {
      await ensureInitialized()
      const username = String(payload.username || '').trim().toLowerCase()
      const nama = String(payload.nama || '').trim()
      if (!username || !nama) throw new Error('Username dan nama lengkap petugas wajib diisi.')

      const duplicate = cachedUsers.find(
        (u) => u.username.toLowerCase() === username && u.id !== payload.id
      )
      if (duplicate) throw new Error(`Username "${username}" sudah digunakan oleh petugas lain.`)

      const roleLabelMap = {
        SUPERADMIN_IT: 'Superadmin IT Keuangan',
        BENDAHARA_PONDOK: 'Bendahara Umum Pondok',
        KASIR_ASRAMA: 'Kasir Loket Asrama',
        PETUGAS_BANK_MINI: 'Petugas Bank Mini & Transfer',
      }

      const record = {
        username,
        nama,
        role: payload.role || 'KASIR_ASRAMA',
        role_label: payload.role_label || roleLabelMap[payload.role] || 'Kasir Loket',
        loket: String(payload.loket || 'Loket Keuangan Pondok').trim(),
        no_wa: String(payload.no_wa || '').trim(),
        status: payload.status || 'AKTIF',
      }

      if (payload.id) {
        const idx = cachedUsers.findIndex((u) => u.id === payload.id)
        if (idx === -1) throw new Error('Akun petugas keuangan tidak ditemukan.')
        cachedUsers[idx] = {
          ...cachedUsers[idx],
          ...record,
          password: payload.password ? payload.password : cachedUsers[idx].password,
        }
      } else {
        cachedUsers.push({
          id: `uk-${Date.now()}`,
          password: payload.password || 'password123',
          ...record,
        })
      }

      writeLS(STORAGE_KEYS.USERS, cachedUsers)
      return {
        status: 'success',
        code: 200,
        message: payload.id ? 'Akun petugas keuangan berhasil diperbarui' : 'Akun petugas keuangan baru berhasil dibuat',
        data: [...cachedUsers],
      }
    })
  },

  async resetPasswordUserKeuangan(id, newPassword) {
    return withDelay(async () => {
      await ensureInitialized()
      const user = cachedUsers.find((u) => u.id === id)
      if (!user) throw new Error('Akun petugas tidak ditemukan.')
      user.password = newPassword || 'password123'
      writeLS(STORAGE_KEYS.USERS, cachedUsers)
      return {
        status: 'success',
        code: 200,
        message: `Password untuk ${user.nama} berhasil direset.`,
        data: user,
      }
    })
  },

  async deleteUserKeuangan(id) {
    return withDelay(async () => {
      await ensureInitialized()
      cachedUsers = cachedUsers.filter((u) => u.id !== id)
      writeLS(STORAGE_KEYS.USERS, cachedUsers)
      return {
        status: 'success',
        code: 200,
        message: 'Akun petugas keuangan berhasil dihapus',
        data: [...cachedUsers],
      }
    })
  },
}

export default pembayaranService
