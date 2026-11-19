import pembayaranMock from '@/mocks/pembayaran.json'
import { bukuIndukService } from '@/services/bukuIndukService'

const STORAGE_KEYS = {
  TARIF: 'ppq_pembayaran_tarif_v2',
  KERINGANAN: 'ppq_pembayaran_keringanan_v2',
  TAGIHAN: 'ppq_pembayaran_tagihan_v2',
  TRANSAKSI: 'ppq_pembayaran_transaksi_v2',
  USERS: 'ppq_pembayaran_users_v2',
}

const DELAY_MS = 220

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

export const BULAN_TAHUN_AJARAN = [
  { key: 'Jul', label: 'Juli 2026', code: '202607', due: '2026-07-10', semester: '1' },
  { key: 'Agu', label: 'Agustus 2026', code: '202608', due: '2026-08-10', semester: '1' },
  { key: 'Sep', label: 'September 2026', code: '202609', due: '2026-09-10', semester: '1' },
  { key: 'Okt', label: 'Oktober 2026', code: '202610', due: '2026-10-10', semester: '1' },
  { key: 'Nov', label: 'November 2026', code: '202611', due: '2026-11-10', semester: '1' },
  { key: 'Des', label: 'Desember 2026', code: '202612', due: '2026-12-10', semester: '1' },
  { key: 'Jan', label: 'Januari 2027', code: '202701', due: '2027-01-10', semester: '2' },
  { key: 'Feb', label: 'Februari 2027', code: '202702', due: '2027-02-10', semester: '2' },
  { key: 'Mar', label: 'Maret 2027', code: '202703', due: '2027-03-10', semester: '2' },
  { key: 'Apr', label: 'April 2027', code: '202704', due: '2027-04-10', semester: '2' },
  { key: 'Mei', label: 'Mei 2027', code: '202705', due: '2027-05-10', semester: '2' },
  { key: 'Jun', label: 'Juni 2027', code: '202706', due: '2027-06-10', semester: '2' },
]

export const PERIODE_BULAN_OPTIONS = BULAN_TAHUN_AJARAN.map((b) => b.label)

export const METODE_BAYAR_OPTIONS = [
  { value: 'TUNAI', label: 'Tunai (Administrasi Pondok)' },
  { value: 'TRANSFER_BANK', label: 'Transfer Bank (BSI / BRI / Mandiri)' },
  { value: 'QRIS', label: 'QRIS Pesantren Qomaruddin' },
  { value: 'VIRTUAL_ACCOUNT', label: 'Virtual Account Santri' },
]

export const KATEGORI_SANTRI_LIST = ['VIP', 'REGULER', 'BIASA']

export const KERINGANAN_KELOMPOK_OPTIONS = [
  { value: 'YATIM_KURANG_MAMPU', label: 'Anak Yatim / Kurang Mampu' },
  { value: 'BERPRESTASI', label: 'Santri Berprestasi' },
  { value: 'TAHFIDZ', label: 'Santri Tahfidz Al-Qur\'an' },
  { value: 'ANAK_GURU', label: 'Putra / Putri Dewan Guru' },
]

const computePaketBulanan = (tarifList, kategori) => {
  const kat = String(kategori || 'REGULER').toUpperCase()
  const items = tarifList.filter(
    (t) => t.aktif && t.frekuensi === 'BULANAN' && t.kategori_santri === kat
  )
  const total = items.reduce((sum, item) => sum + Number(item.nominal || 0), 0)
  return { items, total }
}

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
  const res = await bukuIndukService.getAll()
  const raw = res?.data || []
  return raw.map((s, idx) => {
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

    const santriList = await loadSantriMaster()
    const seededTagihan = []
    const seededTransaksi = []

    // Seed Semester 1 (Juli - Desember 2026) untuk simulasi realistis 12 bulan (Jul-Jun)
    const activePeriods = [
      { ...BULAN_TAHUN_AJARAN[0], paidRate: 0.90 }, // Juli 2026
      { ...BULAN_TAHUN_AJARAN[1], paidRate: 0.86 }, // Agustus 2026
      { ...BULAN_TAHUN_AJARAN[2], paidRate: 0.80 }, // September 2026
      { ...BULAN_TAHUN_AJARAN[3], paidRate: 0.72 }, // Oktober 2026
      { ...BULAN_TAHUN_AJARAN[4], paidRate: 0.52 }, // November 2026
      { ...BULAN_TAHUN_AJARAN[5], paidRate: 0.20 }, // Desember 2026
    ]

    const metodePool = ['TUNAI', 'TRANSFER_BANK', 'QRIS', 'VIRTUAL_ACCOUNT']
    const petugasPool = [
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
        const hashVal = ((sIdx * 17 + pIdx * 31) % 100) / 100

        let status = 'BELUM_LUNAS'
        let nominalTerbayar = 0

        if (hashVal < period.paidRate) {
          status = 'LUNAS'
          nominalTerbayar = netNominal
        } else if (hashVal < period.paidRate + 0.08 && pIdx <= 4) {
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
          kode_tagihan: `TAG-${period.code}-${santri.nomor_induk}`,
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
          bulan_key: period.key,
          periode_bulan: period.label,
          semester: period.semester,
          tahun_ajaran: pembayaranMock.data.tahun_ajaran_aktif,
          judul_tagihan: `Syahriah & Paket ${santri.kategori_santri} - ${period.label}`,
          tipe_pembayaran: 'SPP / Syahriah Bulanan',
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

        if (nominalTerbayar > 0) {
          const metode = metodePool[(sIdx + pIdx) % metodePool.length]
          const petugas =
            metode === 'TUNAI'
              ? santri.jenis_kelamin === 'P'
                ? 'Ustd. Siti Aminah, S.Pd.'
                : 'Ust. Khoirul Anam'
              : petugasPool[(sIdx + pIdx) % petugasPool.length]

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

          const kwNum = `BP-PPQ-${period.code}-${String(kwCounter++).padStart(4, '0')}`
          seededTransaksi.push({
            id: `trx-${kwNum}`,
            no_kwitansi: kwNum,
            tanggal_bayar: txDate.toISOString(),
            tahun_ajaran: pembayaranMock.data.tahun_ajaran_aktif,
            semester: period.semester,
            santri_id: santri.id,
            nomor_induk: santri.nomor_induk,
            nama_santri: santri.nama_lengkap,
            kelas_madin: santri.kelas_madin || '-',
            kamar_pondok: santri.kamar_pondok || '-',
            kategori_santri: santri.kategori_santri,
            nama_wali: santri.nama_wali,
            jenis_tagihan: 'BULANAN',
            tipe_pembayaran: tagihanObj.judul_tagihan,
            total_tagihan_awal: netNominal,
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
            petugas_nama: petugas,
            catatan:
              status === 'CICILAN'
                ? 'Pembayaran angsuran tahap 1'
                : 'Pembayaran lunas periode berjalan',
            status_transaksi: 'BERHASIL',
          })
        }
      })

      // Tagihan Umum / Non-Bulanan (Kitab Kuning & Ujian Semester)
      if (sIdx % 3 === 0) {
        const kitabNominal = 350000
        const isLunasKitab = sIdx % 6 === 0
        const tId = `tgh-2026-KTB-${santri.nomor_induk}`
        const billObj = {
          id: tId,
          kode_tagihan: `TAG-KTB26-${santri.nomor_induk}`,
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
          bulan_key: '',
          periode_bulan: 'Tahun Ajaran 2026/2027',
          semester: '1',
          tahun_ajaran: pembayaranMock.data.tahun_ajaran_aktif,
          judul_tagihan: 'Paket Kitab Kuning & Seragam Madin',
          tipe_pembayaran: 'Paket Kitab Kuning & Seragam Madin',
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
        }
        seededTagihan.push(billObj)

        if (isLunasKitab) {
          const kwNum = `BP-PPQ-202609-${String(kwCounter++).padStart(4, '0')}`
          seededTransaksi.push({
            id: `trx-${kwNum}`,
            no_kwitansi: kwNum,
            tanggal_bayar: '2026-09-12T10:20:00.000Z',
            tahun_ajaran: pembayaranMock.data.tahun_ajaran_aktif,
            semester: '1',
            santri_id: santri.id,
            nomor_induk: santri.nomor_induk,
            nama_santri: santri.nama_lengkap,
            kelas_madin: santri.kelas_madin || '-',
            kamar_pondok: santri.kamar_pondok || '-',
            kategori_santri: santri.kategori_santri,
            nama_wali: santri.nama_wali,
            jenis_tagihan: 'TAHUNAN',
            tipe_pembayaran: billObj.judul_tagihan,
            total_tagihan_awal: kitabNominal,
            tagihan_ids: [tId],
            rincian_bayar: [
              {
                tagihan_id: tId,
                kode_tagihan: billObj.kode_tagihan,
                judul_tagihan: billObj.judul_tagihan,
                periode_bulan: billObj.periode_bulan,
                nominal_dibayar: kitabNominal,
                status_akhir: 'LUNAS',
              },
            ],
            total_bayar: kitabNominal,
            uang_diterima: kitabNominal,
            kembalian: 0,
            metode_pembayaran: metodePool[sIdx % metodePool.length],
            referensi_bank: '-',
            petugas_nama: petugasPool[sIdx % petugasPool.length],
            catatan: 'Pelunasan paket kitab kuning tahun ajaran 2026/2027',
            status_transaksi: 'BERHASIL',
          })
        }
      }
    })

    seededTransaksi.sort((a, b) => new Date(b.tanggal_bayar) - new Date(a.tanggal_bayar))

    cachedTagihan = seededTagihan
    cachedTransaksi = seededTransaksi
    writeLS(STORAGE_KEYS.TAGIHAN, cachedTagihan)
    writeLS(STORAGE_KEYS.TRANSAKSI, cachedTransaksi)
  }
}

export const pembayaranService = {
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
   * Dashboard Ringkasan Pembayaran Santri
   */
  async getDashboardSummary() {
    return withDelay(async () => {
      await ensureInitialized()
      const santriMaster = await loadSantriMaster()
      const activeSantri = santriMaster.filter((s) => !s.status || s.status === 'AKTIF')
      const kelasSet = new Set(activeSantri.map((s) => s.kelas_madin).filter(Boolean))

      const aktifKeringanan = cachedKeringanan.filter((k) => k.status === 'AKTIF')
      const countByKelompok = (key) =>
        aktifKeringanan.filter((k) => k.kategori_kelompok === key).length

      const todayStr = new Date().toISOString().slice(0, 10)
      const validTrx = cachedTransaksi.filter((t) => t.status_transaksi === 'BERHASIL')

      let penerimaanHariIni = 0
      const transaksiHariIni = []
      let totalPenerimaan = 0

      const metodeBreakdown = {
        TUNAI: { label: 'Tunai', total: 0, count: 0 },
        TRANSFER_BANK: { label: 'Transfer Bank', total: 0, count: 0 },
        QRIS: { label: 'QRIS Pesantren', total: 0, count: 0 },
        VIRTUAL_ACCOUNT: { label: 'Virtual Account', total: 0, count: 0 },
      }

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
        totalPenerimaan += amt
        const dKey = String(trx.tanggal_bayar || '').slice(0, 10)

        if (dKey === todayStr) {
          penerimaanHariIni += amt
          transaksiHariIni.push(trx)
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

      let totalTagihanKeseluruhan = 0
      let totalTerbayarTagihan = 0
      let totalSisaTagihan = 0
      let jumlahTagihanLunas = 0
      let jumlahTagihanCicilan = 0
      let jumlahTagihanBelum = 0

      const kategoriStats = {
        VIP: { kategori: 'VIP', total_tagihan: 0, terbayar: 0, sisa_tagihan: 0, santriSet: new Set() },
        REGULER: { kategori: 'REGULER', total_tagihan: 0, terbayar: 0, sisa_tagihan: 0, santriSet: new Set() },
        BIASA: { kategori: 'BIASA', total_tagihan: 0, terbayar: 0, sisa_tagihan: 0, santriSet: new Set() },
      }

      const santriBelumLunasSet = new Set()

      cachedTagihan.forEach((t) => {
        const nom = Number(t.nominal_tagihan || 0)
        const paid = Number(t.nominal_terbayar || 0)
        const sisa = Number(t.sisa_tagihan || 0)

        totalTagihanKeseluruhan += nom
        totalTerbayarTagihan += paid
        totalSisaTagihan += sisa

        if (t.status === 'LUNAS') jumlahTagihanLunas++
        else if (t.status === 'CICILAN') {
          jumlahTagihanCicilan++
          santriBelumLunasSet.add(t.santri_id)
        } else {
          jumlahTagihanBelum++
          santriBelumLunasSet.add(t.santri_id)
        }

        const kat = kategoriStats[t.kategori_santri] ? t.kategori_santri : 'REGULER'
        kategoriStats[kat].total_tagihan += nom
        kategoriStats[kat].terbayar += paid
        kategoriStats[kat].sisa_tagihan += sisa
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
        sisa_tagihan: k.sisa_tagihan,
        persen_lunas:
          k.total_tagihan > 0 ? Math.round((k.terbayar / k.total_tagihan) * 100) : 0,
      }))

      return {
        status: 'success',
        code: 200,
        message: 'Ringkasan dashboard pembayaran santri berhasil dimuat',
        data: {
          tahun_ajaran: pembayaranMock.data.tahun_ajaran_aktif,
          semester_aktif: pembayaranMock.data.semester_aktif || '1 (Ganjil)',
          jumlah_kelas: kelasSet.size,
          jumlah_santri: activeSantri.length,
          jumlah_yatim_kurang_mampu: countByKelompok('YATIM_KURANG_MAMPU'),
          jumlah_berprestasi: countByKelompok('BERPRESTASI'),
          jumlah_tahfidz: countByKelompok('TAHFIDZ'),
          jumlah_anak_guru: countByKelompok('ANAK_GURU'),
          penerimaan_hari_ini: penerimaanHariIni,
          jumlah_trx_hari_ini: transaksiHariIni.length,
          total_penerimaan: totalPenerimaan,
          total_tagihan: totalTagihanKeseluruhan,
          total_sisa_tagihan: totalSisaTagihan,
          kolektibilitas_persen: kolektibilitasPersen,
          jumlah_santri_belum_lunas: santriBelumLunasSet.size,
          status_tagihan_count: {
            lunas: jumlahTagihanLunas,
            cicilan: jumlahTagihanCicilan,
            belum_lunas: jumlahTagihanBelum,
            total: cachedTagihan.length,
          },
          metode_breakdown: Object.entries(metodeBreakdown).map(([kode, item]) => ({
            kode,
            ...item,
            persen: totalPenerimaan > 0 ? Math.round((item.total / totalPenerimaan) * 100) : 0,
          })),
          kategori_breakdown: kategoriList,
          trend_harian: dailyLabels.map((k) => dailyMap[k]),
          transaksi_hari_ini: transaksiHariIni.length > 0 ? transaksiHariIni : validTrx.slice(0, 8),
          is_today_fallback: transaksiHariIni.length === 0,
        },
      }
    })
  },

  /**
   * CEK TAGIHAN SANTRI: Matriks 12 Bulan (Jul - Jun) + Tagihan Umum
   */
  async getCekTagihanMatrix(query, tahunAjaran = '2026/2027') {
    return withDelay(async () => {
      await ensureInitialized()
      const santriList = await loadSantriMaster()
      const raw = String(query || '').trim()
      if (!raw) throw new Error('Pilih santri atau pindai kode QR KTS terlebih dahulu.')

      const normalized = raw.toUpperCase().replace(/^KTS-PPQ-/, '')
      const qLower = raw.toLowerCase()

      const santri =
        santriList.find(
          (s) =>
            s.id === raw ||
            String(s.nomor_induk).toUpperCase() === normalized ||
            String(s.kts_code).toUpperCase() === raw.toUpperCase()
        ) ||
        santriList.find(
          (s) =>
            s.nama_lengkap.toLowerCase().includes(qLower) ||
            String(s.nomor_induk).toLowerCase().includes(qLower)
        )

      if (!santri) {
        throw new Error(`Santri "${raw}" tidak ditemukan pada Buku Induk.`)
      }

      const tagihanSantri = cachedTagihan.filter(
        (t) => t.santri_id === santri.id && (!tahunAjaran || t.tahun_ajaran === tahunAjaran)
      )

      const bulananBills = tagihanSantri.filter((t) => t.jenis_tagihan === 'BULANAN')
      const umumBills = tagihanSantri.filter((t) => t.jenis_tagihan !== 'BULANAN')

      // Susun matriks 12 bulan (Jul s/d Jun)
      const bulanCells = BULAN_TAHUN_AJARAN.map((b) => {
        const found = bulananBills.find(
          (t) => t.bulan_key === b.key || t.periode_bulan === b.label
        )
        if (!found) {
          return {
            key: b.key,
            label: b.label,
            status: 'BELUM_TERBIT',
            nominal_tagihan: 0,
            nominal_terbayar: 0,
            sisa_tagihan: 0,
            tagihan_id: null,
          }
        }
        return {
          key: b.key,
          label: b.label,
          status: found.status,
          nominal_tagihan: found.nominal_tagihan,
          nominal_terbayar: found.nominal_terbayar,
          sisa_tagihan: found.sisa_tagihan,
          tagihan_id: found.id,
        }
      })

      const keringananAktif =
        cachedKeringanan.find((k) => k.santri_id === santri.id && k.status === 'AKTIF') || null

      const tagihanBelumLunas = tagihanSantri.filter((t) => t.status !== 'LUNAS' && t.sisa_tagihan > 0)
      const totalSisaTagihan = tagihanBelumLunas.reduce((s, t) => s + Number(t.sisa_tagihan || 0), 0)

      return {
        status: 'success',
        code: 200,
        message: `Status tagihan ${santri.nama_lengkap} berhasil dimuat`,
        data: {
          tahun_ajaran: tahunAjaran,
          santri,
          keringanan_aktif: keringananAktif,
          bulanan_rows: [
            {
              tipe_pembayaran: `SPP / Syahriah (${santri.kategori_santri})`,
              months: bulanCells,
            },
          ],
          tagihan_umum: umumBills,
          tagihan_belum_lunas: tagihanBelumLunas,
          total_sisa_tagihan: totalSisaTagihan,
        },
      }
    })
  },

  // ==========================================
  // MASTER TIPE PEMBAYARAN & TARIF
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
        message: 'Master tipe pembayaran & tarif berhasil dimuat',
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
        throw new Error('Kode dan nama tipe pembayaran wajib diisi.')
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
        message: payload.id ? 'Tipe pembayaran berhasil diperbarui' : 'Tipe pembayaran baru berhasil ditambahkan',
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
        message: 'Tipe pembayaran berhasil dihapus',
        data: [...cachedTarif],
      }
    })
  },

  // ==========================================
  // MASTER KERINGANAN & BEASISWA SANTRI
  // ==========================================
  async getKeringananList() {
    return withDelay(async () => {
      await ensureInitialized()
      return {
        status: 'success',
        code: 200,
        message: 'Data keringanan & beasiswa santri berhasil dimuat',
        data: [...cachedKeringanan],
      }
    })
  },

  async saveKeringanan(payload) {
    return withDelay(async () => {
      await ensureInitialized()
      if (!payload.santri_id || !payload.jenis_program) {
        throw new Error('Santri dan kategori program keringanan wajib dipilih.')
      }

      const kelompokMap = {
        YATIM_KURANG_MAMPU: 'Anak Yatim / Kurang Mampu',
        BERPRESTASI: 'Santri Berprestasi',
        TAHFIDZ: 'Santri Tahfidz Al-Qur\'an',
        ANAK_GURU: 'Putra / Putri Dewan Guru',
      }

      const kelompok = payload.kategori_kelompok || 'YATIM_KURANG_MAMPU'

      const record = {
        santri_id: payload.santri_id,
        nomor_induk: payload.nomor_induk || '-',
        nama_santri: payload.nama_santri || '-',
        kelas_madin: payload.kelas_madin || '-',
        kategori_santri: payload.kategori_santri || 'REGULER',
        kategori_kelompok: kelompok,
        jenis_program: String(payload.jenis_program || kelompokMap[kelompok] || 'Keringanan Santri').trim(),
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
    periodeBulan = 'Januari 2027',
    tahunAjaran = '2026/2027',
    jatuhTempo = '2027-01-10',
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

      const matchedBulan = BULAN_TAHUN_AJARAN.find((b) => b.label === periodeBulan)
      const periodCode = matchedBulan?.code || periodeBulan.replace(/\s+/g, '').toUpperCase().slice(0, 6)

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
            kode_tagihan: `TAG-${periodCode}-${santri.nomor_induk}`,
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
            bulan_key: matchedBulan?.key || '',
            periode_bulan: periodeBulan,
            semester: matchedBulan?.semester || '1',
            tahun_ajaran: tahunAjaran,
            judul_tagihan: `Syahriah & Paket ${santri.kategori_santri} - ${periodeBulan}`,
            tipe_pembayaran: 'SPP / Syahriah Bulanan',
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
        const pos = cachedTarif.find((t) => t.id === posInsidentalId)
        if (!pos) throw new Error('Tipe pembayaran umum wajib dipilih.')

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
            kode_tagihan: `TAG-${pos.kode}-${santri.nomor_induk}`,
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
            bulan_key: '',
            periode_bulan: periodeBulan,
            semester: matchedBulan?.semester || '1',
            tahun_ajaran: tahunAjaran,
            judul_tagihan: pos.nama,
            tipe_pembayaran: pos.nama,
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
  // TRANSAKSI PEMBAYARAN SANTRI
  // ==========================================
  async lookupSantriPembayaran(query) {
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

      const totalSisaTagihan = tagihanTerbuka.reduce((sum, t) => sum + Number(t.sisa_tagihan || 0), 0)

      return {
        status: 'success',
        code: 200,
        message: `Profil tagihan ${santri.nama_lengkap} berhasil dimuat`,
        data: {
          santri,
          keringanan_aktif: keringananAktif,
          tagihan_terbuka: tagihanTerbuka,
          semua_tagihan: tagihanSantri,
          riwayat_transaksi: riwayatSantri,
          total_sisa_tagihan: totalSisaTagihan,
        },
      }
    })
  },

  async processPayment({
    santriId,
    allocations = [],
    metodePembayaran = 'TUNAI',
    uangDiterima = 0,
    referensiBank = '',
    catatan = '',
    petugasNama = 'Petugas Pembayaran Pondok',
  }) {
    return withDelay(async () => {
      await ensureInitialized()

      if (!santriId || !Array.isArray(allocations) || allocations.length === 0) {
        throw new Error('Pilih minimal satu item tagihan untuk diproses pembayarannya.')
      }

      const santriList = await loadSantriMaster()
      const santri = santriList.find((s) => s.id === santriId)
      if (!santri) throw new Error('Data santri tidak valid.')

      let totalBayar = 0
      let totalTagihanAwal = 0
      const rincianBayar = []
      const tagihanIds = []
      let jenisUtama = 'BULANAN'

      allocations.forEach((alloc) => {
        const bill = cachedTagihan.find((t) => t.id === alloc.tagihan_id)
        if (!bill) throw new Error('Salah satu tagihan tidak ditemukan.')
        const bayar = Math.round(Number(alloc.nominal_bayar || 0))
        if (bayar <= 0) throw new Error(`Nominal bayar untuk ${bill.judul_tagihan} harus lebih dari Rp 0.`)
        if (bayar > bill.sisa_tagihan) {
          throw new Error(`Nominal bayar melebihi sisa tagihan ${bill.judul_tagihan}.`)
        }
        totalBayar += bayar
        totalTagihanAwal += Number(bill.nominal_tagihan || 0)
        if (bill.jenis_tagihan !== 'BULANAN') jenisUtama = bill.jenis_tagihan
      })

      if (metodePembayaran === 'TUNAI' && Number(uangDiterima) < totalBayar) {
        throw new Error('Uang tunai yang diterima kurang dari total pembayaran.')
      }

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
      const noBukti = `BP-PPQ-${ym}-${seq}`

      const diterimaFinal = metodePembayaran === 'TUNAI' ? Number(uangDiterima) : totalBayar
      const kembalian = metodePembayaran === 'TUNAI' ? Math.max(0, diterimaFinal - totalBayar) : 0

      const trxRecord = {
        id: `trx-${Date.now()}`,
        no_kwitansi: noBukti,
        tanggal_bayar: now.toISOString(),
        tahun_ajaran: pembayaranMock.data.tahun_ajaran_aktif,
        semester: '1',
        santri_id: santri.id,
        nomor_induk: santri.nomor_induk,
        nama_santri: santri.nama_lengkap,
        kelas_madin: santri.kelas_madin || '-',
        kamar_pondok: santri.kamar_pondok || '-',
        kategori_santri: santri.kategori_santri,
        nama_wali: santri.nama_wali,
        jenis_tagihan: jenisUtama,
        tipe_pembayaran:
          rincianBayar.length === 1
            ? rincianBayar[0].judul_tagihan
            : `${rincianBayar[0].judul_tagihan} (+${rincianBayar.length - 1} lainnya)`,
        total_tagihan_awal: totalTagihanAwal,
        tagihan_ids: tagihanIds,
        rincian_bayar: rincianBayar,
        total_bayar: totalBayar,
        uang_diterima: diterimaFinal,
        kembalian,
        metode_pembayaran: metodePembayaran,
        referensi_bank:
          metodePembayaran === 'TUNAI' ? '-' : String(referensiBank || `REF-${ym}-${seq}`).trim(),
        petugas_nama: petugasNama,
        catatan: String(catatan || 'Pembayaran diterima oleh Bagian Administrasi PP. Qomaruddin').trim(),
        status_transaksi: 'BERHASIL',
      }

      cachedTransaksi.unshift(trxRecord)
      writeLS(STORAGE_KEYS.TAGIHAN, cachedTagihan)
      writeLS(STORAGE_KEYS.TRANSAKSI, cachedTransaksi)

      return {
        status: 'success',
        code: 200,
        message: `Pembayaran berhasil dicatat. Nomor Bukti: ${noBukti}`,
        data: trxRecord,
      }
    })
  },

  // ==========================================
  // RIWAYAT PEMBAYARAN & VOID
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
            String(t.petugas_nama || '').toLowerCase().includes(q)
        )
      }

      return {
        status: 'success',
        code: 200,
        message: 'Riwayat pembayaran santri berhasil dimuat',
        data: list,
      }
    })
  },

  async voidTransaksi(trxId, alasan = 'Koreksi pencatatan petugas') {
    return withDelay(async () => {
      await ensureInitialized()
      const trx = cachedTransaksi.find((t) => t.id === trxId)
      if (!trx) throw new Error('Transaksi tidak ditemukan.')
      if (trx.status_transaksi === 'DIBATALKAN') {
        throw new Error('Transaksi ini sudah pernah dibatalkan sebelumnya.')
      }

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
        message: `Bukti pembayaran ${trx.no_kwitansi} berhasil dibatalkan dan saldo tagihan dikembalikan.`,
        data: trx,
      }
    })
  },

  // ==========================================
  // DAFTAR TAGIHAN SANTRI (BELUM LUNAS / PER SANTRI)
  // ==========================================
  async getTagihanSantriList(filters = {}) {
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
            sisa_tagihan: 0,
            rincian_tagihan: [],
          })
        }

        const entry = grouped.get(bill.santri_id)
        entry.jumlah_tagihan_belum += 1
        entry.total_kewajiban += Number(bill.nominal_tagihan || 0)
        entry.total_terbayar += Number(bill.nominal_terbayar || 0)
        entry.sisa_tagihan += Number(bill.sisa_tagihan || 0)
        entry.rincian_tagihan.push({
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

      let result = Array.from(grouped.values()).sort((a, b) => b.sisa_tagihan - a.sisa_tagihan)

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
        message: 'Daftar tagihan santri berhasil dimuat',
        data: result,
      }
    })
  },

  // ==========================================
  // LAPORAN: HARIAN, PEMBAYARAN BULANAN, PEMBAYARAN UMUM
  // ==========================================
  async getLaporanHarian(filters = {}) {
    return withDelay(async () => {
      await ensureInitialized()

      const modeRentang = filters.mode_rentang || 'SEMUA' // TANGGAL | SEMUA
      const selectedTanggal = filters.tanggal || new Date().toISOString().slice(0, 10)
      const selectedKategori = filters.kategori || 'SEMUA'
      const selectedMetode = filters.metode || 'SEMUA'

      let trxList = cachedTransaksi.filter((t) => t.status_transaksi === 'BERHASIL')

      if (modeRentang === 'TANGGAL' && selectedTanggal) {
        trxList = trxList.filter((t) => String(t.tanggal_bayar).slice(0, 10) === selectedTanggal)
      }
      if (selectedKategori !== 'SEMUA') {
        trxList = trxList.filter((t) => t.kategori_santri === selectedKategori)
      }
      if (selectedMetode !== 'SEMUA') {
        trxList = trxList.filter((t) => t.metode_pembayaran === selectedMetode)
      }

      const totalMasuk = trxList.reduce((acc, t) => acc + Number(t.total_bayar || 0), 0)
      const tunaiTotal = trxList
        .filter((t) => t.metode_pembayaran === 'TUNAI')
        .reduce((acc, t) => acc + Number(t.total_bayar || 0), 0)

      return {
        status: 'success',
        code: 200,
        message: 'Laporan pembayaran harian berhasil dimuat',
        data: {
          ringkasan: {
            total_masuk: totalMasuk,
            jumlah_transaksi: trxList.length,
            tunai_total: tunaiTotal,
            non_tunai_total: totalMasuk - tunaiTotal,
          },
          items: trxList,
        },
      }
    })
  },

  async getLaporanBulananMatrix(filters = {}) {
    return withDelay(async () => {
      await ensureInitialized()
      const santriMaster = await loadSantriMaster()

      let santriList = santriMaster.filter((s) => !s.status || s.status === 'AKTIF')
      if (filters.kategori && filters.kategori !== 'SEMUA') {
        santriList = santriList.filter((s) => s.kategori_santri === filters.kategori)
      }
      if (filters.search && filters.search.trim()) {
        const q = filters.search.toLowerCase().trim()
        santriList = santriList.filter(
          (s) =>
            s.nama_lengkap.toLowerCase().includes(q) ||
            String(s.nomor_induk).toLowerCase().includes(q) ||
            String(s.kelas_madin || '').toLowerCase().includes(q)
        )
      }

      const rows = santriList.map((s) => {
        const bills = cachedTagihan.filter(
          (t) => t.santri_id === s.id && t.jenis_tagihan === 'BULANAN'
        )
        const monthMap = {}
        let totalBayar = 0
        let totalSisa = 0

        BULAN_TAHUN_AJARAN.forEach((b) => {
          const found = bills.find((t) => t.bulan_key === b.key || t.periode_bulan === b.label)
          if (found) {
            monthMap[b.key] = found.status
            totalBayar += Number(found.nominal_terbayar || 0)
            totalSisa += Number(found.sisa_tagihan || 0)
          } else {
            monthMap[b.key] = 'BELUM_TERBIT'
          }
        })

        return {
          id: s.id,
          nomor_induk: s.nomor_induk,
          nama_santri: s.nama_lengkap,
          kelas_madin: s.kelas_madin || '-',
          kategori_santri: s.kategori_santri,
          months: monthMap,
          total_bayar: totalBayar,
          total_sisa: totalSisa,
        }
      })

      const totalTerkumpul = rows.reduce((acc, r) => acc + r.total_bayar, 0)
      const totalBelumLunas = rows.reduce((acc, r) => acc + r.total_sisa, 0)

      return {
        status: 'success',
        code: 200,
        message: 'Laporan pembayaran bulanan (12 bulan) berhasil dimuat',
        data: {
          months_meta: BULAN_TAHUN_AJARAN,
          total_terkumpul: totalTerkumpul,
          total_belum_lunas: totalBelumLunas,
          items: rows,
        },
      }
    })
  },

  async getLaporanPembayaranUmum(filters = {}) {
    return withDelay(async () => {
      await ensureInitialized()
      let list = cachedTagihan.filter((t) => t.jenis_tagihan !== 'BULANAN')

      if (filters.kategori && filters.kategori !== 'SEMUA') {
        list = list.filter((t) => t.kategori_santri === filters.kategori)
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
            t.judul_tagihan.toLowerCase().includes(q)
        )
      }

      const totalTagihan = list.reduce((acc, t) => acc + Number(t.nominal_tagihan || 0), 0)
      const totalTerbayar = list.reduce((acc, t) => acc + Number(t.nominal_terbayar || 0), 0)
      const totalSisa = list.reduce((acc, t) => acc + Number(t.sisa_tagihan || 0), 0)

      return {
        status: 'success',
        code: 200,
        message: 'Laporan pembayaran umum berhasil dimuat',
        data: {
          ringkasan: {
            total_tagihan: totalTagihan,
            total_terbayar: totalTerbayar,
            total_sisa: totalSisa,
            jumlah_item: list.length,
          },
          items: list,
        },
      }
    })
  },

  // ==========================================
  // MANAJEMEN USER PEMBAYARAN MANDIRI
  // ==========================================
  async getUsersKeuangan() {
    return withDelay(async () => {
      await ensureInitialized()
      return {
        status: 'success',
        code: 200,
        message: 'Daftar user pembayaran berhasil dimuat',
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
        PETUGAS_PEMBAYARAN: 'Petugas Pembayaran Santri',
        PETUGAS_BANK_MINI: 'Petugas Bank Mini & Transfer',
      }

      const record = {
        username,
        nama,
        role: payload.role || 'PETUGAS_PEMBAYARAN',
        role_label: payload.role_label || roleLabelMap[payload.role] || 'Petugas Pembayaran Santri',
        unit_tugas: String(payload.unit_tugas || 'Bagian Administrasi Pondok').trim(),
        no_wa: String(payload.no_wa || '').trim(),
        status: payload.status || 'AKTIF',
      }

      if (payload.id) {
        const idx = cachedUsers.findIndex((u) => u.id === payload.id)
        if (idx === -1) throw new Error('Akun petugas pembayaran tidak ditemukan.')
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
        message: payload.id ? 'Akun petugas berhasil diperbarui' : 'Akun petugas baru berhasil dibuat',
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
        message: 'Akun petugas berhasil dihapus',
        data: [...cachedUsers],
      }
    })
  },
}

export default pembayaranService
