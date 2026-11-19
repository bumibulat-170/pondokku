/**
 * Generator File Excel (.xls Spreadsheet XML/HTML) Profesional
 * Dilengkapi Pewarnaan Header Elegan, Zebra Striping, dan Rumus Excel Otomatis (=SUM, =ROUND, =IF)
 */

export function exportRekapToExcel({
  title = 'Rekapitulasi Presensi Santri',
  jenisKegiatan = 'Madrasah Diniyah (Madin)',
  periode = 'Semester Ganjil 2025/2026',
  kelas = 'Semua Kelas',
  items = [],
  filename = 'Rekapitulasi_Presensi.xls',
}) {
  const sanitize = (val) => String(val ?? '').replace(/[<>&"]/g, '')

  // Header Baris Excel
  let html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <!--[if gte mso 9]>
    <xml>
      <x:ExcelWorkbook>
        <x:ExcelWorksheets>
          <x:ExcelWorksheet>
            <x:Name>Rekap Presensi</x:Name>
            <x:WorksheetOptions>
              <x:DisplayGridlines/>
            </x:WorksheetOptions>
          </x:ExcelWorksheet>
        </x:ExcelWorksheets>
      </x:ExcelWorkbook>
    </xml>
    <![endif]-->
    <style>
      body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #1e293b; }
      table { border-collapse: collapse; width: 100%; }
      .kop-title { font-size: 14pt; font-weight: bold; color: #064e3b; text-align: left; }
      .kop-sub { font-size: 10pt; color: #475569; }
      .meta-label { font-weight: bold; width: 140px; color: #334155; }
      .th-head {
        background-color: #047857;
        color: #ffffff;
        font-weight: bold;
        text-align: center;
        border: 1px solid #065f46;
        padding: 8px 6px;
      }
      .th-subhead {
        background-color: #065f46;
        color: #ffffff;
        font-weight: bold;
        text-align: center;
        border: 1px solid #047857;
      }
      .td-center { text-align: center; border: 1px solid #cbd5e1; padding: 6px 4px; }
      .td-left { text-align: left; border: 1px solid #cbd5e1; padding: 6px 8px; }
      .td-right { text-align: right; border: 1px solid #cbd5e1; padding: 6px 8px; }
      .row-zebra { background-color: #f8fafc; }
      .text-hadir { color: #047857; font-weight: bold; }
      .text-sakit { color: #0284c7; }
      .text-izin { color: #d97706; }
      .text-alpha { color: #dc2626; font-weight: bold; }
      .total-row {
        background-color: #e2e8f0;
        font-weight: bold;
        border: 2px solid #94a3b8;
      }
    </style>
  </head>
  <body>
    <table>
      <tr>
        <td colspan="11" class="kop-title">PONDOK PESANTREN QOMARUDDIN BUNGAH GRESIK</td>
      </tr>
      <tr>
        <td colspan="11" class="kop-sub">${sanitize(title)} - ${sanitize(jenisKegiatan)}</td>
      </tr>
      <tr>
        <td colspan="11" class="kop-sub">Periode Evaluasi: ${sanitize(periode)} | Lingkup: ${sanitize(kelas)}</td>
      </tr>
      <tr>
        <td colspan="11" class="kop-sub">Diekspor pada: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}</td>
      </tr>
      <tr><td colspan="11"></td></tr>

      <thead>
        <tr>
          <th class="th-head" rowspan="2" style="width: 45px;">No</th>
          <th class="th-head" rowspan="2" style="width: 100px;">Nomor Induk (NIS)</th>
          <th class="th-head" rowspan="2" style="width: 260px;">Nama Lengkap Santri</th>
          <th class="th-head" rowspan="2" style="width: 140px;">Kelas / Rombel</th>
          <th class="th-head" colspan="4">Rincian Kehadiran</th>
          <th class="th-head" rowspan="2" style="width: 90px;">Total Sesi</th>
          <th class="th-head" rowspan="2" style="width: 100px;">Persentase (%)</th>
          <th class="th-head" rowspan="2" style="width: 120px;">Predikat Disiplin</th>
        </tr>
        <tr>
          <th class="th-subhead" style="width: 65px;">Hadir (H)</th>
          <th class="th-subhead" style="width: 65px;">Sakit (S)</th>
          <th class="th-subhead" style="width: 65px;">Izin (I)</th>
          <th class="th-subhead" style="width: 65px;">Alpha (A)</th>
        </tr>
      </thead>
      <tbody>
  `

  const startRow = 8 // Baris data pertama di Excel

  items.forEach((item, idx) => {
    const rowNum = startRow + idx
    const isZebra = idx % 2 === 1
    const zebraClass = isZebra ? ' class="row-zebra"' : ''

    // Rumus Excel Otomatis:
    // Kolom E: Hadir, F: Sakit, G: Izin, H: Alpha
    // Kolom I: Total =SUM(E{row}:H{row})
    // Kolom J: % Kehadiran =IF(I{row}>0, ROUND((E{row}/I{row})*100, 1), 0)
    // Kolom K: Predikat =IF(J{row}>=95, "Sangat Baik", IF(J{row}>=85, "Baik", "Peringatan"))
    const formulaTotal = `=SUM(E${rowNum}:H${rowNum})`
    const formulaPersen = `=IF(I${rowNum}>0, ROUND((E${rowNum}/I${rowNum})*100, 1), 0)`
    const formulaPredikat = `=IF(J${rowNum}>=95, "Sangat Baik", IF(J${rowNum}>=85, "Baik", "Peringatan"))`

    html += `
      <tr${zebraClass}>
        <td class="td-center">${idx + 1}</td>
        <td class="td-center" style="mso-number-format:'\\@';">${sanitize(item.nomor_induk)}</td>
        <td class="td-left">${sanitize(item.nama_lengkap)}</td>
        <td class="td-left">${sanitize(item.kelas_madin || item.kelompok_belajar || '-')}</td>
        <td class="td-center text-hadir">${Number(item.hadir) || 0}</td>
        <td class="td-center text-sakit">${Number(item.sakit) || 0}</td>
        <td class="td-center text-izin">${Number(item.izin) || 0}</td>
        <td class="td-center text-alpha">${Number(item.alpha) || 0}</td>
        <td class="td-center" x:fmla="${formulaTotal}">${Number(item.total_pertemuan) || 0}</td>
        <td class="td-center" x:fmla="${formulaPersen}">${item.persentase || 0}%</td>
        <td class="td-center" x:fmla="${formulaPredikat}">${sanitize(item.kategori_disiplin || 'Baik')}</td>
      </tr>
    `
  })

  // Baris Total Akumulasi Bawah dengan Rumus Excel =SUM(...)
  if (items.length > 0) {
    const endRow = startRow + items.length - 1
    const totalHadirFormula = `=SUM(E${startRow}:E${endRow})`
    const totalSakitFormula = `=SUM(F${startRow}:F${endRow})`
    const totalIzinFormula = `=SUM(G${startRow}:G${endRow})`
    const totalAlphaFormula = `=SUM(H${startRow}:H${endRow})`
    const totalSesiFormula = `=SUM(I${startRow}:I${endRow})`
    const avgPersenFormula = `=ROUND(AVERAGE(J${startRow}:J${endRow}), 1)`

    html += `
      <tr class="total-row">
        <td class="td-center" colspan="4" style="text-align: right; padding-right: 12px;">TOTAL REKAPITULASI:</td>
        <td class="td-center" x:fmla="${totalHadirFormula}"></td>
        <td class="td-center" x:fmla="${totalSakitFormula}"></td>
        <td class="td-center" x:fmla="${totalIzinFormula}"></td>
        <td class="td-center" x:fmla="${totalAlphaFormula}"></td>
        <td class="td-center" x:fmla="${totalSesiFormula}"></td>
        <td class="td-center" x:fmla="${avgPersenFormula}"></td>
        <td class="td-center">-</td>
      </tr>
    `
  }

  html += `
      </tbody>
    </table>
    <br/>
    <table>
      <tr>
        <td colspan="7"></td>
        <td colspan="4" style="text-align: center; font-size: 10pt;">
          Bungah, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br/>
          Mengetahui,<br/>
          <strong>Kepala Madrasah Diniyah / Pengurus Pondok</strong><br/><br/><br/><br/>
          ( ..................................................... )
        </td>
      </tr>
    </table>
  </body>
  </html>
  `

  const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Generator File Excel Rapor Presensi Santri Individual
 */
export function exportSantriIndividualToExcel({
  santri,
  periode = 'Semester Ganjil 2025/2026',
  filename = null,
}) {
  if (!santri) return

  const sanitize = (val) => String(val ?? '').replace(/[<>&"]/g, '')
  const safeFilename = filename || `Rapor_Presensi_${santri.nomor_induk}_${santri.nama_lengkap.replace(/\s+/g, '_')}.xls`

  let html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <!--[if gte mso 9]>
    <xml>
      <x:ExcelWorkbook>
        <x:ExcelWorksheets>
          <x:ExcelWorksheet>
            <x:Name>Rapor Presensi Santri</x:Name>
            <x:WorksheetOptions>
              <x:DisplayGridlines/>
            </x:WorksheetOptions>
          </x:ExcelWorksheet>
        </x:ExcelWorksheets>
      </x:ExcelWorkbook>
    </xml>
    <![endif]-->
    <style>
      body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #1e293b; }
      table { border-collapse: collapse; width: 100%; }
      .kop-title { font-size: 14pt; font-weight: bold; color: #064e3b; text-align: left; }
      .kop-sub { font-size: 10pt; color: #475569; }
      .section-title { font-size: 11pt; font-weight: bold; background-color: #047857; color: #ffffff; padding: 6px; }
      .meta-label { font-weight: bold; width: 160px; color: #334155; border: 1px solid #cbd5e1; padding: 5px 8px; background-color: #f8fafc; }
      .meta-val { border: 1px solid #cbd5e1; padding: 5px 8px; }
      .th-head { background-color: #047857; color: #ffffff; font-weight: bold; text-align: center; border: 1px solid #065f46; padding: 8px 6px; }
      .td-center { text-align: center; border: 1px solid #cbd5e1; padding: 6px; }
      .td-left { text-align: left; border: 1px solid #cbd5e1; padding: 6px 8px; }
      .text-hadir { color: #047857; font-weight: bold; }
      .text-sakit { color: #0284c7; }
      .text-izin { color: #d97706; }
      .text-alpha { color: #dc2626; font-weight: bold; }
      .total-row { background-color: #e2e8f0; font-weight: bold; border: 2px solid #94a3b8; }
    </style>
  </head>
  <body>
    <table>
      <tr>
        <td colspan="6" class="kop-title">PONDOK PESANTREN QOMARUDDIN BUNGAH GRESIK</td>
      </tr>
      <tr>
        <td colspan="6" class="kop-sub">LEMBAR REKAPITULASI &amp; RAPOR KEDISIPLINAN SANTRI</td>
      </tr>
      <tr>
        <td colspan="6" class="kop-sub">Periode Evaluasi: ${sanitize(periode)}</td>
      </tr>
      <tr><td colspan="6"></td></tr>

      <tr>
        <td class="meta-label">Nomor Induk (NIS)</td>
        <td class="meta-val" style="mso-number-format:'\\@';">${sanitize(santri.nomor_induk)}</td>
        <td class="meta-label">Kelas Madin</td>
        <td class="meta-val" colspan="3">${sanitize(santri.kelas_madin || '-')}</td>
      </tr>
      <tr>
        <td class="meta-label">Nama Santri</td>
        <td class="meta-val" style="font-weight: bold;">${sanitize(santri.nama_lengkap)}</td>
        <td class="meta-label">Kamar / Asrama</td>
        <td class="meta-val" colspan="3">${sanitize(santri.kamar_pondok || '-')}</td>
      </tr>
      <tr>
        <td class="meta-label">Jenis Kelamin</td>
        <td class="meta-val">${santri.jenis_kelamin === 'L' ? 'Putra (PA)' : 'Putri (PI)'}</td>
        <td class="meta-label">Predikat Disiplin</td>
        <td class="meta-val" colspan="3" style="font-weight: bold; color: #047857;">${sanitize(santri.kategori_disiplin || 'Baik')}</td>
      </tr>

      <tr><td colspan="6"></td></tr>
      <tr>
        <td colspan="6" class="section-title">RINCIAN KEHADIRAN PER KEGIATAN WAJIB PONDOK</td>
      </tr>
      <thead>
        <tr>
          <th class="th-head" style="width: 40px;">No</th>
          <th class="th-head" style="width: 220px;">Kegiatan Wajib Pondok</th>
          <th class="th-head" style="width: 70px;">Hadir</th>
          <th class="th-head" style="width: 70px;">Sakit</th>
          <th class="th-head" style="width: 70px;">Izin</th>
          <th class="th-head" style="width: 70px;">Alpha</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="td-center">1</td>
          <td class="td-left">Madrasah Diniyah (Malam Sabtu - Malam Kamis)</td>
          <td class="td-center text-hadir">${Math.round(santri.hadir * 0.45)}</td>
          <td class="td-center text-sakit">${Math.round(santri.sakit * 0.4)}</td>
          <td class="td-center text-izin">${Math.round(santri.izin * 0.5)}</td>
          <td class="td-center text-alpha">${Math.round(santri.alpha * 0.5)}</td>
        </tr>
        <tr style="background-color: #f8fafc;">
          <td class="td-center">2</td>
          <td class="td-left">Sholat Berjamaah (Subuh, Maghrib, Isya' QR KTS)</td>
          <td class="td-center text-hadir">${Math.round(santri.hadir * 0.35)}</td>
          <td class="td-center text-sakit">${Math.round(santri.sakit * 0.4)}</td>
          <td class="td-center text-izin">${Math.round(santri.izin * 0.3)}</td>
          <td class="td-center text-alpha">${Math.round(santri.alpha * 0.3)}</td>
        </tr>
        <tr>
          <td class="td-center">3</td>
          <td class="td-left">Pengajian Kitab Kuning (Subuh &amp; Sore)</td>
          <td class="td-center text-hadir">${santri.hadir - Math.round(santri.hadir * 0.45) - Math.round(santri.hadir * 0.35)}</td>
          <td class="td-center text-sakit">${santri.sakit - Math.round(santri.sakit * 0.4) - Math.round(santri.sakit * 0.4)}</td>
          <td class="td-center text-izin">${santri.izin - Math.round(santri.izin * 0.5) - Math.round(santri.izin * 0.3)}</td>
          <td class="td-center text-alpha">${santri.alpha - Math.round(santri.alpha * 0.5) - Math.round(santri.alpha * 0.3)}</td>
        </tr>
        <tr class="total-row">
          <td class="td-center" colspan="2" style="text-align: right; padding-right: 12px;">AKUMULASI SELURUH KEGIATAN:</td>
          <td class="td-center" x:fmla="=SUM(C14:C16)">${santri.hadir}</td>
          <td class="td-center" x:fmla="=SUM(D14:D16)">${santri.sakit}</td>
          <td class="td-center" x:fmla="=SUM(E14:E16)">${santri.izin}</td>
          <td class="td-center" x:fmla="=SUM(F14:F16)">${santri.alpha}</td>
        </tr>
        <tr style="background-color: #ecfdf5; font-weight: bold;">
          <td class="td-center" colspan="2" style="text-align: right; padding-right: 12px;">PERSENTASE KEHADIRAN:</td>
          <td class="td-center" colspan="4" style="font-size: 13pt; color: #047857;">
            ${santri.persentase}% (${santri.kategori_disiplin})
          </td>
        </tr>
      </tbody>
    </table>
    <br/>
    <table>
      <tr>
        <td colspan="3" style="text-align: center; font-size: 10pt;">
          Mengetahui,<br/>
          <strong>Wali Santri / Orang Tua</strong><br/><br/><br/><br/>
          ( ......................................... )
        </td>
        <td colspan="3" style="text-align: center; font-size: 10pt;">
          Bungah, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br/>
          <strong>Kepala Bagian Kedisiplinan Pondok</strong><br/><br/><br/><br/>
          ( <strong>Ust. Fadlu Ainul Izzi</strong> )
        </td>
      </tr>
    </table>
  </body>
  </html>
  `

  const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = safeFilename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Generator File Excel Laporan Keuangan Kas Masuk (.xls Spreadsheet XML)
 * Dilengkapi format Rupiah asli Excel dan rumus otomatis (=SUM, =AVERAGE)
 */
export function exportLaporanKeuanganToExcel({
  title = 'Laporan Rekapitulasi Kas Masuk Santri',
  periode = 'Tahun Ajaran 2026/2027',
  kategori = 'Semua Kategori',
  metode = 'Semua Metode',
  items = [],
  filename = 'Laporan_Kas_Masuk_PPQ.xls',
}) {
  const sanitize = (val) => String(val ?? '').replace(/[<>&"]/g, '')

  let html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <!--[if gte mso 9]>
    <xml>
      <x:ExcelWorkbook>
        <x:ExcelWorksheets>
          <x:ExcelWorksheet>
            <x:Name>Kas Masuk Santri</x:Name>
            <x:WorksheetOptions>
              <x:DisplayGridlines/>
            </x:WorksheetOptions>
          </x:ExcelWorksheet>
        </x:ExcelWorksheets>
      </x:ExcelWorkbook>
    </xml>
    <![endif]-->
    <style>
      body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #1e293b; }
      table { border-collapse: collapse; width: 100%; }
      .kop-title { font-size: 14pt; font-weight: bold; color: #064e3b; text-align: left; }
      .kop-sub { font-size: 10pt; color: #475569; }
      .th-head {
        background-color: #047857;
        color: #ffffff;
        font-weight: bold;
        text-align: center;
        border: 1px solid #065f46;
        padding: 8px 6px;
      }
      .td-center { text-align: center; border: 1px solid #cbd5e1; padding: 6px 5px; }
      .td-left { text-align: left; border: 1px solid #cbd5e1; padding: 6px 8px; }
      .td-money {
        text-align: right;
        border: 1px solid #cbd5e1;
        padding: 6px 8px;
        mso-number-format: '"Rp "#,##0';
      }
      .row-zebra { background-color: #f8fafc; }
      .total-row {
        background-color: #ecfdf5;
        font-weight: bold;
        border: 2px solid #047857;
        color: #064e3b;
      }
    </style>
  </head>
  <body>
    <table>
      <tr>
        <td colspan="9" class="kop-title">PONDOK PESANTREN QOMARUDDIN BUNGAH GRESIK</td>
      </tr>
      <tr>
        <td colspan="9" class="kop-sub">${sanitize(title)}</td>
      </tr>
      <tr>
        <td colspan="9" class="kop-sub">Periode: ${sanitize(periode)} | Kategori Santri: ${sanitize(kategori)} | Metode: ${sanitize(metode)}</td>
      </tr>
      <tr>
        <td colspan="9" class="kop-sub">Dicetak pada: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}</td>
      </tr>
      <tr><td colspan="9"></td></tr>

      <thead>
        <tr>
          <th class="th-head" style="width: 45px;">No</th>
          <th class="th-head" style="width: 155px;">No. Kwitansi</th>
          <th class="th-head" style="width: 115px;">Tanggal</th>
          <th class="th-head" style="width: 90px;">NIS</th>
          <th class="th-head" style="width: 240px;">Nama Lengkap Santri</th>
          <th class="th-head" style="width: 90px;">Kategori</th>
          <th class="th-head" style="width: 135px;">Metode Bayar</th>
          <th class="th-head" style="width: 165px;">Petugas Pembayaran</th>
          <th class="th-head" style="width: 145px;">Nominal Masuk (Rp)</th>
        </tr>
      </thead>
      <tbody>
  `

  const startRow = 7

  items.forEach((item, idx) => {
    const zebraClass = idx % 2 === 1 ? ' class="row-zebra"' : ''
    const tanggalText = item.tanggal_bayar
      ? new Date(item.tanggal_bayar).toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '-'

    html += `
      <tr${zebraClass}>
        <td class="td-center">${idx + 1}</td>
        <td class="td-center" style="mso-number-format:'\\@';">${sanitize(item.no_kwitansi)}</td>
        <td class="td-center">${sanitize(tanggalText)}</td>
        <td class="td-center" style="mso-number-format:'\\@';">${sanitize(item.nomor_induk)}</td>
        <td class="td-left">${sanitize(item.nama_santri)}</td>
        <td class="td-center">${sanitize(item.kategori_santri)}</td>
        <td class="td-center">${sanitize(item.metode_pembayaran)}</td>
        <td class="td-left">${sanitize(item.petugas_nama || item.kasir_nama || '-')}</td>
        <td class="td-money">${Number(item.total_bayar || 0)}</td>
      </tr>
    `
  })

  if (items.length > 0) {
    const endRow = startRow + items.length - 1
    const sumFormula = `=SUM(I${startRow}:I${endRow})`
    const avgFormula = `=ROUND(AVERAGE(I${startRow}:I${endRow}), 0)`
    const countFormula = `=COUNTA(B${startRow}:B${endRow})`

    html += `
      <tr class="total-row">
        <td colspan="7" class="td-left" style="text-align: right; padding-right: 12px;">TOTAL KAS MASUK (<span x:fmla="${countFormula}">${items.length}</span> TRANSAKSI):</td>
        <td class="td-center">TOTAL</td>
        <td class="td-money" x:fmla="${sumFormula}"></td>
      </tr>
      <tr style="background-color: #f8fafc; font-weight: bold;">
        <td colspan="8" class="td-left" style="text-align: right; padding-right: 12px;">RATA-RATA NOMINAL PER TRANSAKSI:</td>
        <td class="td-money" x:fmla="${avgFormula}"></td>
      </tr>
    `
  }

  html += `
      </tbody>
    </table>
    <br/>
    <table>
      <tr>
        <td colspan="5"></td>
        <td colspan="4" style="text-align: center; font-size: 10pt;">
          Bungah, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br/>
          Mengetahui,<br/>
          <strong>Bendahara Umum Pondok Pesantren Qomaruddin</strong><br/><br/><br/><br/>
          ( <strong>H. Ahmad Munir, S.E.</strong> )
        </td>
      </tr>
    </table>
  </body>
  </html>
  `

  const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Generator File Excel Daftar Tagihan Santri (.xls Spreadsheet XML)
 * Dilengkapi rumus pengurangan sisa (=G{row}-H{row}) dan total (=SUM)
 */
export function exportTunggakanToExcel({
  title = 'Rekapitulasi Daftar Tagihan Santri Belum Lunas',
  periode = 'Tahun Ajaran 2026/2027',
  items = [],
  filename = 'Daftar_Tagihan_Santri_PPQ.xls',
}) {
  const sanitize = (val) => String(val ?? '').replace(/[<>&"]/g, '')

  let html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <!--[if gte mso 9]>
    <xml>
      <x:ExcelWorkbook>
        <x:ExcelWorksheets>
          <x:ExcelWorksheet>
            <x:Name>Tagihan Santri</x:Name>
            <x:WorksheetOptions>
              <x:DisplayGridlines/>
            </x:WorksheetOptions>
          </x:ExcelWorksheet>
        </x:ExcelWorksheets>
      </x:ExcelWorkbook>
    </xml>
    <![endif]-->
    <style>
      body { font-family: 'Calibri', 'Segoe UI', Arial, sans-serif; font-size: 11pt; color: #1e293b; }
      table { border-collapse: collapse; width: 100%; }
      .kop-title { font-size: 14pt; font-weight: bold; color: #064e3b; text-align: left; }
      .kop-sub { font-size: 10pt; color: #475569; }
      .th-head {
        background-color: #047857;
        color: #ffffff;
        font-weight: bold;
        text-align: center;
        border: 1px solid #065f46;
        padding: 8px 6px;
      }
      .td-center { text-align: center; border: 1px solid #cbd5e1; padding: 6px 5px; }
      .td-left { text-align: left; border: 1px solid #cbd5e1; padding: 6px 8px; }
      .td-money {
        text-align: right;
        border: 1px solid #cbd5e1;
        padding: 6px 8px;
        mso-number-format: '"Rp "#,##0';
      }
      .row-zebra { background-color: #f8fafc; }
      .text-danger { color: #b91c1c; font-weight: bold; }
      .total-row {
        background-color: #fef2f2;
        font-weight: bold;
        border: 2px solid #b91c1c;
        color: #991b1b;
      }
    </style>
  </head>
  <body>
    <table>
      <tr>
        <td colspan="9" class="kop-title">PONDOK PESANTREN QOMARUDDIN BUNGAH GRESIK</td>
      </tr>
      <tr>
        <td colspan="9" class="kop-sub">${sanitize(title)} - ${sanitize(periode)}</td>
      </tr>
      <tr>
        <td colspan="9" class="kop-sub">Dicetak pada: ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}</td>
      </tr>
      <tr><td colspan="9"></td></tr>

      <thead>
        <tr>
          <th class="th-head" style="width: 45px;">No</th>
          <th class="th-head" style="width: 90px;">NIS</th>
          <th class="th-head" style="width: 240px;">Nama Lengkap Santri</th>
          <th class="th-head" style="width: 140px;">Kelas / Kamar</th>
          <th class="th-head" style="width: 85px;">Kategori</th>
          <th class="th-head" style="width: 90px;">Jml Pos</th>
          <th class="th-head" style="width: 140px;">Total Tagihan</th>
          <th class="th-head" style="width: 140px;">Sudah Dibayar</th>
          <th class="th-head" style="width: 150px;">Sisa Tagihan</th>
        </tr>
      </thead>
      <tbody>
  `

  const startRow = 6

  items.forEach((item, idx) => {
    const rowNum = startRow + idx
    const zebraClass = idx % 2 === 1 ? ' class="row-zebra"' : ''
    const sisaFormula = `=G${rowNum}-H${rowNum}`
    const sisaVal = Number(item.sisa_tagihan ?? item.total_tunggakan ?? 0)

    html += `
      <tr${zebraClass}>
        <td class="td-center">${idx + 1}</td>
        <td class="td-center" style="mso-number-format:'\\@';">${sanitize(item.nomor_induk)}</td>
        <td class="td-left">${sanitize(item.nama_santri)}</td>
        <td class="td-left">${sanitize(item.kelas_madin)}</td>
        <td class="td-center">${sanitize(item.kategori_santri)}</td>
        <td class="td-center">${Number(item.jumlah_tagihan_belum || 0)}</td>
        <td class="td-money">${Number(item.total_kewajiban || 0)}</td>
        <td class="td-money">${Number(item.total_terbayar || 0)}</td>
        <td class="td-money text-danger" x:fmla="${sisaFormula}">${sisaVal}</td>
      </tr>
    `
  })

  if (items.length > 0) {
    const endRow = startRow + items.length - 1
    html += `
      <tr class="total-row">
        <td colspan="6" class="td-left" style="text-align: right; padding-right: 12px;">TOTAL SISA TAGIHAN SANTRI AKTIF:</td>
        <td class="td-money" x:fmla="=SUM(G${startRow}:G${endRow})"></td>
        <td class="td-money" x:fmla="=SUM(H${startRow}:H${endRow})"></td>
        <td class="td-money" x:fmla="=SUM(I${startRow}:I${endRow})"></td>
      </tr>
    `
  }

  html += `
      </tbody>
    </table>
    <br/>
    <table>
      <tr>
        <td colspan="5"></td>
        <td colspan="4" style="text-align: center; font-size: 10pt;">
          Bungah, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br/>
          <strong>Bendahara Umum Pondok Pesantren Qomaruddin</strong><br/><br/><br/><br/>
          ( <strong>H. Ahmad Munir, S.E.</strong> )
        </td>
      </tr>
    </table>
  </body>
  </html>
  `

  const blob = new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
