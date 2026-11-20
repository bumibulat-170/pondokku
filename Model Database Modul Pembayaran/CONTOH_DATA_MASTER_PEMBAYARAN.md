# CONTOH DATA MASTER (SAMPLE SEED DATA) - MODUL PEMBAYARAN SANTRI
## Acuan Seeder Database & Testing API untuk Tim Backend

> **Fungsi Dokumen Ini:**
> Berisi **contoh isi data riil (Sample Master Data / Seeder)** lengkap untuk seluruh master dan transaksi pada **Modul Pembayaran Santri (`PEMBAYARAN`)**: **15 Tipe Pembayaran & Tarif** (`VIP`, `REGULER`, `BIASA`, `SEMUA`), **8 Keringanan & Beasiswa** (4 kelompok), **5 User Pembayaran** (4 peran), serta contoh hasil generate **Tagihan Santri** dan **Bukti Pembayaran (`BP-PPQ-...`)**.
> *(Dataset JSON mentah tersedia pada `src/mocks/pembayaran.json`).*

---

## 1. Master 1: `pembayaran_tarif_pos` (Lengkap 15 Tipe Pembayaran & Tarif)
*Sumber Frontend:* `src/mocks/pembayaran.json` (`tarif_pos`) & `MasterTarifView.vue`.

| `id` | `kode` | `nama` | `kategori_santri` | `frekuensi` | `nominal` (Rp) | `aktif` |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| `pos-01` | `SYH-VIP` | Syahriah / SPP Bulanan (VIP) | `VIP` | `BULANAN` | `350000` | `true` |
| `pos-02` | `KTR-VIP` | Katering & Konsumsi Khusus 3x (VIP) | `VIP` | `BULANAN` | `550000` | `true` |
| `pos-03` | `ASR-VIP` | Fasilitas Asrama AC & Laundry (VIP) | `VIP` | `BULANAN` | `300000` | `true` |
| `pos-04` | `MDN-VIP` | Iuran Madin & Kegiatan Diniyah (VIP) | `VIP` | `BULANAN` | `100000` | `true` |
| `pos-05` | `SYH-REG` | Syahriah / SPP Bulanan (Reguler) | `REGULER` | `BULANAN` | `200000` | `true` |
| `pos-06` | `KTR-REG` | Katering / Makan Harian 3x (Reguler) | `REGULER` | `BULANAN` | `375000` | `true` |
| `pos-07` | `ASR-REG` | Uang Asrama, Listrik & Air (Reguler) | `REGULER` | `BULANAN` | `125000` | `true` |
| `pos-08` | `MDN-REG` | Iuran Madin & Kitab (Reguler) | `REGULER` | `BULANAN` | `75000` | `true` |
| `pos-09` | `SYH-BSA` | Syahriah Madin Bulanan (Biasa) | `BIASA` | `BULANAN` | `125000` | `true` |
| `pos-10` | `MDN-BSA` | Iuran Madin & Kitab (Biasa) | `BIASA` | `BULANAN` | `75000` | `true` |
| `pos-11` | `PNG-BSA` | Infaq Pengembangan Pesantren (Biasa) | `BIASA` | `BULANAN` | `50000` | `true` |
| `pos-12` | `GDG-ALL` | Uang Gedung / Infaq Pembangunan | `SEMUA` | `INSIDENTAL` | `1500000` | `true` |
| `pos-13` | `KTB-ALL` | Paket Kitab Kuning & Seragam Madin | `SEMUA` | `TAHUNAN` | `350000` | `true` |
| `pos-14` | `UJI-ALL` | Biaya Ujian Semester (Imtihan Madin) | `SEMUA` | `SEMESTERAN` | `100000` | `true` |
| `pos-15` | `KES-ALL` | Iuran Kesehatan Poskestren | `SEMUA` | `TAHUNAN` | `75000` | `true` |

> **Verifikasi Kalkulasi Paket Bulanan Otomatis:**
> - `VIP` = `350.000 + 550.000 + 300.000 + 100.000` = **Rp 1.300.000 / bulan**
> - `REGULER` = `200.000 + 375.000 + 125.000 + 75.000` = **Rp 775.000 / bulan**
> - `BIASA` = `125.000 + 75.000 + 50.000` = **Rp 250.000 / bulan**

---

## 2. Master 2: `pembayaran_keringanan` (Lengkap 8 Penerima / 4 Kelompok)
*Sumber Frontend:* `src/mocks/pembayaran.json` (`keringanan`) & `MasterKeringananView.vue`.

| `id` | `santri_id` | Nama Santri (Referensi) | `kategori_kelompok` | `tipe_potongan` | `nilai_potongan` | `berlaku_hingga` | `status` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :---: |
| `krg-01` | `mdn-007` | MOH. AHSAN KAMALI | `YATIM_KURANG_MAMPU` | `PERSEN` | `50` | `2027-06-30` | `AKTIF` |
| `krg-02` | `mdn-012` | ANDHINI AMALIA | `TAHFIDZ` | `PERSEN` | `25` | `2027-06-30` | `AKTIF` |
| `krg-03` | `mdn-032` | ABDULLAH GHIFA ANEQ RIDHO | `ANAK_GURU` | `PERSEN` | `50` | `2027-06-30` | `AKTIF` |
| `krg-04` | `mdn-049` | AHMAD ANSHORI | `BERPRESTASI` | `PERSEN` | `30` | `2027-06-30` | `AKTIF` |
| `krg-05` | `bi-1000` | AFANIN HURIYAH HUWAIDA | `BERPRESTASI` | `NOMINAL` | `150000` | `2027-06-30` | `AKTIF` |
| `krg-06` | `mdn-018` | MUHAMMAD KANZA AL FANNAJAH | `TAHFIDZ` | `PERSEN` | `20` | `2027-06-30` | `AKTIF` |
| `krg-07` | `mdn-026` | SAIDATUR ROCHMAH | `YATIM_KURANG_MAMPU` | `PERSEN` | `50` | `2027-06-30` | `AKTIF` |
| `krg-08` | `mdn-041` | AISYAH NIKMATUL MAULA | `ANAK_GURU` | `PERSEN` | `50` | `2027-06-30` | `AKTIF` |

---

## 3. Master 3: `pembayaran_users` (Lengkap 5 Akun / 4 Peran)
*Sumber Frontend:* `src/mocks/pembayaran.json` (`users_keuangan`) & `MasterUserKeuanganView.vue`.

| `id` | `username` | `nama` | `role` | `unit_tugas` | `no_wa` | `status` |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| `uk-01` | `bendahara.umum` | H. Ahmad Munir, S.E. | `BENDAHARA_PONDOK` | Kantor Bendahara Pusat | `081231004411` | `AKTIF` |
| `uk-02` | `admin.bayar.putra` | Ust. Khoirul Anam | `PETUGAS_PEMBAYARAN` | Bagian Administrasi Putra Al-Fattah | `085645112201` | `AKTIF` |
| `uk-03` | `admin.bayar.putri` | Ustd. Siti Aminah, S.Pd. | `PETUGAS_PEMBAYARAN` | Bagian Administrasi Putri Khadijah | `085645112202` | `AKTIF` |
| `uk-04` | `bankmini.ppq` | M. Rizal Efendi | `PETUGAS_BANK_MINI` | Unit Bank Mini Syariah PP. Qomaruddin | `081330558899` | `AKTIF` |
| `uk-05` | `admin.keuangan` | Abdullah Syauqillah, S.Kom. | `SUPERADMIN_IT` | Pusat Data & IT Pesantren | `085645312755` | `AKTIF` |

---

## 4. Contoh Data Transaksi: `pembayaran_tagihan` & `pembayaran_transaksi` (JSON Siap Seeder)
*Contoh skenario nyata: Santri `bi-1000` (Afanin Huriyah Huwaida, kategori `VIP` Rp 1.300.000, penerima keringanan `krg-05` potongan `NOMINAL` Rp 150.000 -> netto Rp 1.150.000) membayar lunas Syahriah Juli 2026.*

```json
{
  "pembayaran_tagihan": {
    "id": "tgh-202607-2026000",
    "kode_tagihan": "TAG-202607-2026000",
    "santri_id": "bi-1000",
    "tahun_ajaran": "2026/2027",
    "semester": "1",
    "bulan_key": "Jul",
    "periode_bulan": "Juli 2026",
    "judul_tagihan": "Syahriah & Paket VIP - Juli 2026",
    "tipe_pembayaran": "SPP / Syahriah Bulanan",
    "jenis_tagihan": "BULANAN",
    "kategori_santri_snapshot": "VIP",
    "nominal_bruto": 1300000,
    "keringanan_id": "krg-05",
    "potongan_keringanan": 150000,
    "nama_keringanan": "Santri Berprestasi",
    "nominal_tagihan": 1150000,
    "nominal_terbayar": 1150000,
    "sisa_tagihan": 0,
    "jatuh_tempo": "2026-07-10",
    "status": "LUNAS"
  },
  "pembayaran_tagihan_rincian_pos": [
    { "tagihan_id": "tgh-202607-2026000", "tarif_pos_id": "pos-01", "kode": "SYH-VIP", "nama": "Syahriah / SPP Bulanan (VIP)", "nominal": 350000 },
    { "tagihan_id": "tgh-202607-2026000", "tarif_pos_id": "pos-02", "kode": "KTR-VIP", "nama": "Katering & Konsumsi Khusus 3x (VIP)", "nominal": 550000 },
    { "tagihan_id": "tgh-202607-2026000", "tarif_pos_id": "pos-03", "kode": "ASR-VIP", "nama": "Fasilitas Asrama AC & Laundry (VIP)", "nominal": 300000 },
    { "tagihan_id": "tgh-202607-2026000", "tarif_pos_id": "pos-04", "kode": "MDN-VIP", "nama": "Iuran Madin & Kegiatan Diniyah (VIP)", "nominal": 100000 }
  ],
  "pembayaran_transaksi": {
    "id": "trx-BP-PPQ-202607-0001",
    "no_kwitansi": "BP-PPQ-202607-0001",
    "tanggal_bayar": "2026-07-05T09:15:00.000Z",
    "tahun_ajaran": "2026/2027",
    "semester": "1",
    "santri_id": "bi-1000",
    "kategori_santri_snapshot": "VIP",
    "jenis_tagihan": "BULANAN",
    "tipe_pembayaran": "Syahriah & Paket VIP - Juli 2026",
    "total_tagihan_awal": 1150000,
    "total_bayar": 1150000,
    "uang_diterima": 1150000,
    "kembalian": 0,
    "metode_pembayaran": "TRANSFER_BANK",
    "referensi_bank": "TRA-20260710013",
    "petugas_id": "uk-03",
    "petugas_nama": "Ustd. Siti Aminah, S.Pd.",
    "catatan": "Pembayaran lunas periode berjalan",
    "status_transaksi": "BERHASIL"
  },
  "pembayaran_transaksi_detail": [
    {
      "transaksi_id": "trx-BP-PPQ-202607-0001",
      "tagihan_id": "tgh-202607-2026000",
      "nominal_dibayar": 1150000,
      "sisa_setelah_bayar": 0,
      "status_akhir": "LUNAS",
      "keterangan_item": "Pelunasan Syahriah Juli 2026"
    }
  ]
}
```
