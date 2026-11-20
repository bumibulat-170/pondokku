# KONSEP MODEL & TABEL DATABASE - MODUL PEMBAYARAN SANTRI (`PEMBAYARAN`)
## Sistem Informasi Terpadu Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik)

> **Catatan Penting untuk Tim Backend:**
> Dokumen ini adalah **spesifikasi konsep model dan perancangan tabel database (blueprint dokumentasi)** hasil analisis mendalam atas seluruh kode frontend Modul Pembayaran Santri (`src/views/modules/pembayaran/`, `src/services/pembayaranService.js`, dan `src/mocks/pembayaran.json`).
>
> **Aturan Terminologi Pesantren (Wajib Diikuti pada API, Pesan Error & Dokumentasi):**
> Hindari istilah ritel/komersial seperti "Kasir", "Loket", maupun "Utang/Piutang". Gunakan istilah resmi administrasi pesantren: **Pembayaran Santri**, **Petugas Pembayaran**, **Tagihan Santri**, dan **Bukti Pembayaran**.

---

## 1. Identitas Modul & Pemetaan Frontend

| Komponen | Detail di Frontend |
| :--- | :--- |
| **Kode Modul** | `PEMBAYARAN` (`mod-04`) |
| **Prefix Rute Frontend** | `/modules/pembayaran/dashboard`, `/cek-tagihan`, `/transaksi/bayar`, `/transaksi`, `/tagihan-santri`, `/tagihan`, `/laporan?tab=harian\|bulanan\|umum`, `/master/tarif`, `/master/keringanan`, `/users` |
| **Service Layer** | `src/services/pembayaranService.js` (mengimpor langsung `bukuIndukService`) |
| **Mock Data Sumber** | `src/mocks/pembayaran.json` (15 Tipe Pembayaran & Tarif, 8 Keringanan/Beasiswa, 5 User Pembayaran) + auto-seeding tagihan 12 bulan (`Jul-Jun`) & umum berdasarkan data `santri` Buku Induk |
| **5 Kunci `localStorage` Saat Ini** | `ppq_pembayaran_tarif_v2`, `ppq_pembayaran_keringanan_v2`, `ppq_pembayaran_tagihan_v2`, `ppq_pembayaran_transaksi_v2`, `ppq_pembayaran_users_v2` |
| **Ketergantungan Lintas Modul** | Membaca `santri` dari Buku Induk (`id`, `nomor_induk`, `kts_code`, `nama_lengkap`, `kategori_santri`, `kelas_madin`, `kamar_pondok`, `nama_wali`, `telepon_wali`) serta `tahun_ajaran` aktif |

---

## 2. Diagram Relasi Antar-Tabel (ERD)

```mermaid
erDiagram
    tahun_ajaran ||--o{ pembayaran_tagihan : "periode_ajaran (Modul Buku Induk)"
    santri ||--o{ pembayaran_keringanan : "menerima_beasiswa (Modul Buku Induk)"
    santri ||--o{ pembayaran_tagihan : "memiliki_tagihan (Modul Buku Induk)"
    santri ||--o{ pembayaran_transaksi : "melakukan_pembayaran (Modul Buku Induk)"

    pembayaran_keringanan ||--o{ pembayaran_tagihan : "potongan_diterapkan"
    pembayaran_tagihan ||--o{ pembayaran_tagihan_rincian_pos : "terdiri_dari_komponen"
    pembayaran_tarif_pos ||--o{ pembayaran_tagihan_rincian_pos : "referensi_tarif"

    pembayaran_users ||--o{ pembayaran_transaksi : "menerima_dan_mencatat"
    pembayaran_transaksi ||--o{ pembayaran_transaksi_detail : "alokasi_pembayaran"
    pembayaran_tagihan ||--o{ pembayaran_transaksi_detail : "dibayar_atau_dicicil"
    santri ||--o{ pembayaran_notifikasi_wa_log : "pengingat_wa_wali"
```

---

## 3. Daftar Konsep Model & Tabel Database Modul Pembayaran Santri

Secara menyeluruh, Modul Pembayaran membutuhkan **8 tabel** (3 tabel Master, 4 tabel Transaksi Tagihan & Pembayaran, dan 1 tabel Log Notifikasi WA):

1. `pembayaran_tarif_pos` - Master Tipe Pembayaran & Paket Tarif (`VIP`, `REGULER`, `BIASA`, `SEMUA`)
2. `pembayaran_keringanan` - Master Keringanan & Beasiswa Santri (4 Kelompok)
3. `pembayaran_users` - Master User Pembayaran Mandiri (4 Peran)
4. `pembayaran_tagihan` - Tagihan Santri (Bulanan Matriks 12 Bulan `Jul-Jun` & Tagihan Umum/Tahunan/Insidental)
5. `pembayaran_tagihan_rincian_pos` - Rincian Komponen Pos Pembentuk Nilai Bruto Tagihan
6. `pembayaran_transaksi` - Header Transaksi & Bukti Pembayaran Resmi (`BP-PPQ-YYYYMM-NNNN`)
7. `pembayaran_transaksi_detail` - Detail Alokasi Pembayaran per Tagihan (Mendukung Multi-Tagihan & Cicilan)
8. `pembayaran_notifikasi_wa_log` - Log Pengiriman Pengingat Tagihan & Bukti Pembayaran via WhatsApp

---

### Tabel 1: `pembayaran_tarif_pos` (Master Tipe Pembayaran & Tarif)
*Sumber Frontend:* `MasterTarifView.vue`, `src/mocks/pembayaran.json` (`tarif_pos`, 15 pos bawaan).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `pos-01` s/d `pos-15` |
| `kode` | `VARCHAR(30)` | `UNIQUE, NOT NULL` | Kode pos unik kapital, contoh: `SYH-VIP`, `KTR-VIP`, `SYH-REG`, `SYH-BSA`, `GDG-ALL`, `KTB-ALL`, `UJI-ALL`, `KES-ALL` |
| `nama` | `VARCHAR(150)` | `NOT NULL` | Nama tipe pembayaran, contoh: `Syahriah / SPP Bulanan (VIP)` |
| `kategori_santri` | `ENUM('VIP','REGULER','BIASA','SEMUA')` | `NOT NULL, INDEX` | Menentukan pos masuk ke paket bulanan kategori santri tertentu (`santri.kategori_santri`) atau berlaku umum (`SEMUA`) |
| `frekuensi` | `ENUM('BULANAN','SEMESTERAN','TAHUNAN','INSIDENTAL')` | `NOT NULL, INDEX` | `BULANAN` ikut paket otomatis bulanan; lainnya masuk tab Pembayaran Umum |
| `nominal` | `BIGINT UNSIGNED` | `NOT NULL, DEFAULT 0` | Nominal dalam Rupiah (bilangan bulat tanpa desimal pecahan agar presisi akuntansi terjaga) |
| `keterangan` | `TEXT` | `NULL` | Uraian peruntukan iuran |
| `aktif` | `BOOLEAN` | `NOT NULL, DEFAULT TRUE, INDEX` | Hanya pos dengan `aktif = true` yang dijumlahkan saat generate tagihan massal |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

#### Ringkasan Paket Bulanan Otomatis (Sesuai `computePaketBulanan` di `pembayaranService.js`)
- **Paket `VIP` (Total Rp 1.300.000/bulan):** `SYH-VIP` (350.000) + `KTR-VIP` (550.000) + `ASR-VIP` (300.000) + `MDN-VIP` (100.000).
- **Paket `REGULER` (Total Rp 775.000/bulan):** `SYH-REG` (200.000) + `KTR-REG` (375.000) + `ASR-REG` (125.000) + `MDN-REG` (75.000).
- **Paket `BIASA` (Total Rp 250.000/bulan):** `SYH-BSA` (125.000) + `MDN-BSA` (75.000) + `PNG-BSA` (50.000).
- **Tagihan Umum (`SEMUA`):** `GDG-ALL` (1.500.000 Insidental), `KTB-ALL` (350.000 Tahunan), `UJI-ALL` (100.000 Semesteran), `KES-ALL` (75.000 Tahunan).

---

### Tabel 2: `pembayaran_keringanan` (Master Keringanan & Beasiswa Santri)
*Sumber Frontend:* `MasterKeringananView.vue`, `DashboardPembayaranView.vue` (4 kartu statistik kelompok keringanan), `src/mocks/pembayaran.json` (`keringanan`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `krg-01` s/d `krg-08` |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Penerima keringanan dari Buku Induk |
| `kategori_kelompok` | `ENUM('YATIM_KURANG_MAMPU','BERPRESTASI','TAHFIDZ','ANAK_GURU')` | `NOT NULL, INDEX` | **4 Kelompok Baku Dashboard:** Menghitung 4 kartu ringkasan di Dashboard Pembayaran |
| `jenis_program` | `VARCHAR(150)` | `NOT NULL` | Label program, misal: `Anak Yatim / Kurang Mampu`, `Santri Tahfidz Al-Qur'an`, `Putra / Putri Dewan Guru`, `Santri Berprestasi` |
| `tipe_potongan` | `ENUM('PERSEN','NOMINAL')` | `NOT NULL` | `PERSEN` (dihitung `%` dari `nominal_bruto`) atau `NOMINAL` (potongan langsung dalam Rupiah, capped max `nominal_bruto`) |
| `nilai_potongan` | `BIGINT UNSIGNED` | `NOT NULL, DEFAULT 0` | Jika `PERSEN`: `0 - 100`; jika `NOMINAL`: nominal Rupiah |
| `berlaku_hingga` | `DATE` | `NOT NULL, INDEX` | Batas masa berlaku SK beasiswa/keringanan (misal `2027-06-30`) |
| `status` | `ENUM('AKTIF','NONAKTIF','KADALUARSA')` | `NOT NULL, DEFAULT 'AKTIF', INDEX` | Hanya record `AKTIF` dan `berlaku_hingga >= CURRENT_DATE` yang memotong tagihan baru |
| `keterangan` | `TEXT` | `NULL` | Dasar persetujuan Pengasuh / nomor surat keterangan |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

---

### Tabel 3: `pembayaran_users` (User Pembayaran Mandiri - 4 Peran)
*Sumber Frontend:* `MasterUserKeuanganView.vue`, `src/mocks/pembayaran.json` (`users_keuangan`).
*Catatan Integrasi:* Sama seperti `absensi_users`, di backend sangat direkomendasikan menautkan `user_id FK -> users.id` agar autentikasi terpusat (SSO) tetap menjaga isolasi hak akses modul pembayaran.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `uk-01` s/d `uk-05` |
| `user_id` | `UUID` / `VARCHAR(36)` | `FK -> users.id, UNIQUE, NULL` | Tautan ke tabel `users` pusat |
| `username` | `VARCHAR(60)` | `UNIQUE, NOT NULL` | Contoh: `bendahara.umum`, `admin.bayar.putra` |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hash kata sandi |
| `nama` | `VARCHAR(150)` | `NOT NULL` | Nama lengkap petugas (tercetak pada kolom Petugas di Bukti Pembayaran) |
| `role` | `ENUM('SUPERADMIN_IT','BENDAHARA_PONDOK','PETUGAS_PEMBAYARAN','PETUGAS_BANK_MINI')` | `NOT NULL, INDEX` | 4 peran resmi Modul Pembayaran |
| `role_label` | `VARCHAR(100)` | `NOT NULL` | Label tampilan peran |
| `unit_tugas` | `VARCHAR(120)` | `NULL` | Contoh: `Kantor Bendahara Pusat`, `Administrasi Pembayaran Putra`, `Bank Mini Pondok` |
| `no_wa` | `VARCHAR(25)` | `NULL` | Nomor WA petugas |
| `status` | `ENUM('AKTIF','NONAKTIF')` | `NOT NULL, DEFAULT 'AKTIF'` | Status aktif akun |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

---

### Tabel 4: `pembayaran_tagihan` (Tagihan Santri Bulanan 12 Bulan & Umum)
*Sumber Frontend:* `pembayaranService.js` (`ensureInitialized`, `generateBulkTagihan`, `getTagihanList`, `getCekTagihanMatrix`, `getTagihanSantriList`, `getLaporanBulananMatrix`, `getLaporanPembayaranUmum`), `GenerateTagihanView.vue`, `CekTagihanView.vue`, `TagihanSantriView.vue`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `tgh-202607-2501`, `tgh-2026-KTB-2501` |
| `kode_tagihan` | `VARCHAR(50)` | `UNIQUE, NOT NULL` | Format baku: `TAG-{YYYYMM}-{NIS}` (bulanan) atau `TAG-{KODEPOS}-{NIS}` (umum) |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Santri tertagih |
| `tahun_ajaran_id` | `UUID` / `VARCHAR(36)` | `FK -> tahun_ajaran.id, NULL` | Referensi Tahun Ajaran Buku Induk |
| `tahun_ajaran` | `VARCHAR(20)` | `NOT NULL, INDEX` | Contoh: `2026/2027` |
| `semester` | `ENUM('1','2')` | `NOT NULL, INDEX` | `1` (Jul-Des Ganjil) atau `2` (Jan-Jun Genap) |
| `bulan_key` | `ENUM('Jul','Agu','Sep','Okt','Nov','Des','Jan','Feb','Mar','Apr','Mei','Jun')` | `NULL, INDEX` | **Kunci Matriks 12 Bulan** pada `CekTagihanView.vue` & Tab Pembayaran Bulanan di `LaporanKeuanganView.vue` (`NULL` untuk tagihan non-bulanan) |
| `periode_bulan` | `VARCHAR(60)` | `NOT NULL, INDEX` | Contoh: `Juli 2026` s/d `Juni 2027`, atau `Tahun Ajaran 2026/2027` |
| `judul_tagihan` | `VARCHAR(200)` | `NOT NULL` | Contoh: `Syahriah & Paket REGULER - Juli 2026`, `Paket Kitab Kuning & Seragam Madin` |
| `tipe_pembayaran` | `VARCHAR(150)` | `NOT NULL` | Contoh: `SPP / Syahriah Bulanan` atau nama pos umum |
| `jenis_tagihan` | `ENUM('BULANAN','SEMESTERAN','TAHUNAN','INSIDENTAL')` | `NOT NULL, INDEX` | Memisahkan baris **Matriks 12 Bulan (`BULANAN`)** vs **Tagihan Umum (`!= BULANAN`)** |
| `kategori_santri_snapshot` | `ENUM('VIP','REGULER','BIASA')` | `NOT NULL, INDEX` | Snapshot kategori santri saat tagihan diterbitkan agar riwayat historis tidak berubah jika kategori santri diubah di masa depan |
| `nominal_bruto` | `BIGINT UNSIGNED` | `NOT NULL` | Total paket sebelum potongan keringanan |
| `keringanan_id` | `UUID` / `VARCHAR(36)` | `FK -> pembayaran_keringanan.id, NULL` | Referensi beasiswa yang memotong tagihan ini |
| `potongan_keringanan` | `BIGINT UNSIGNED` | `NOT NULL, DEFAULT 0` | Besaran potongan dalam Rupiah (`Diskon` di UI Pembayaran Santri) |
| `nama_keringanan` | `VARCHAR(150)` | `NULL` | Snapshot nama program keringanan |
| `nominal_tagihan` | `BIGINT UNSIGNED` | `NOT NULL` | Nilai bersih (`nominal_bruto - potongan_keringanan`) |
| `nominal_terbayar` | `BIGINT UNSIGNED` | `NOT NULL, DEFAULT 0` | Akumulasi nominal yang sudah dibayar |
| `sisa_tagihan` | `BIGINT UNSIGNED` | `NOT NULL` | Sisa kewajiban (`nominal_tagihan - nominal_terbayar`) |
| `jatuh_tempo` | `DATE` | `NOT NULL, INDEX` | Tanggal jatuh tempo (default tanggal 10 tiap bulan) |
| `status` | `ENUM('BELUM_LUNAS','CICILAN','LUNAS')` | `NOT NULL, DEFAULT 'BELUM_LUNAS', INDEX` | Jika bulan belum punya baris di tabel ini, UI Matriks 12 Bulan menampilkan status `BELUM_TERBIT` |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

> **Proteksi Anti-Duplikat (Constraint WAJIB):**
> - Untuk tagihan bulanan: `UNIQUE(santri_id, tahun_ajaran, bulan_key, jenis_tagihan)` (ketika `jenis_tagihan = 'BULANAN'`).
> - Untuk tagihan umum: `UNIQUE(santri_id, periode_bulan, judul_tagihan)`.
> - **Aturan Hapus Tagihan (`deleteTagihan`):** Dilarang menghapus baris `pembayaran_tagihan` jika `nominal_terbayar > 0` (harus dilakukan Void pada transaksi pembayarannya terlebih dahulu).

---

### Tabel 5: `pembayaran_tagihan_rincian_pos` (Rincian Komponen Tagihan)
*Sumber Frontend:* Array `rincian_pos[]` pada setiap objek tagihan di `pembayaranService.js`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK` | Primary Key |
| `tagihan_id` | `UUID` / `VARCHAR(36)` | `FK -> pembayaran_tagihan.id, NOT NULL, INDEX` | Header tagihan (`ON DELETE CASCADE`) |
| `tarif_pos_id` | `UUID` / `VARCHAR(36)` | `FK -> pembayaran_tarif_pos.id, NULL` | Referensi pos tarif asal |
| `kode` | `VARCHAR(30)` | `NOT NULL` | Snapshot kode pos (`SYH-REG`, `KTR-REG`, dll.) |
| `nama` | `VARCHAR(150)` | `NOT NULL` | Snapshot nama pos saat tagihan diterbitkan |
| `nominal` | `BIGINT UNSIGNED` | `NOT NULL` | Snapshot nominal pos saat tagihan diterbitkan |

---

### Tabel 6: `pembayaran_transaksi` (Header Transaksi & Bukti Pembayaran Resmi)
*Sumber Frontend:* `PembayaranSantriView.vue`, `RiwayatTransaksiView.vue`, `DashboardPembayaranView.vue` (tabel Transaksi Pembayaran Hari Ini), `LaporanKeuanganView.vue` (Tab Harian).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `trx-BP-PPQ-202611-0001` |
| `no_kwitansi` | `VARCHAR(40)` | `UNIQUE, NOT NULL, INDEX` | **Nomor Seri Bukti Pembayaran Resmi:** Format baku `BP-PPQ-{YYYYMM}-{NNNN}` |
| `tanggal_bayar` | `TIMESTAMP` | `NOT NULL, INDEX` | Tanggal & waktu pembayaran diterima |
| `tahun_ajaran` | `VARCHAR(20)` | `NOT NULL, INDEX` | Tahun ajaran transaksi (`2026/2027`) |
| `semester` | `ENUM('1','2')` | `NOT NULL` | Semester aktif |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Santri pembayar |
| `kategori_santri_snapshot` | `ENUM('VIP','REGULER','BIASA')` | `NOT NULL, INDEX` | Snapshot kategori santri saat bayar |
| `jenis_tagihan` | `ENUM('BULANAN','SEMESTERAN','TAHUNAN','INSIDENTAL','CAMPURAN')` | `NOT NULL` | Jenis dominan atau campuran bila membayar tagihan bulanan + umum dalam 1 bukti bayar |
| `tipe_pembayaran` | `VARCHAR(255)` | `NOT NULL` | Ringkasan tipe pembayaran untuk tampilan tabel cepat |
| `total_tagihan_awal` | `BIGINT UNSIGNED` | `NOT NULL` | Total nilai tagihan awal dari item-item yang dibayar |
| `total_bayar` | `BIGINT UNSIGNED` | `NOT NULL` | Total nominal pembayaran yang sah dicatat (juga dikonversi ke `terbilangRupiah` pada cetak bukti) |
| `uang_diterima` | `BIGINT UNSIGNED` | `NOT NULL` | Jumlah uang tunai diterima (untuk non-tunai sama dengan `total_bayar`) |
| `kembalian` | `BIGINT UNSIGNED` | `NOT NULL, DEFAULT 0` | Uang kembalian tunai (`uang_diterima - total_bayar`) |
| `metode_pembayaran` | `ENUM('TUNAI','TRANSFER_BANK','QRIS','VIRTUAL_ACCOUNT')` | `NOT NULL, INDEX` | Metode pembayaran resmi pondok |
| `referensi_bank` | `VARCHAR(100)` | `NULL` | Nomor referensi transfer / QRIS / VA (`-` untuk tunai) |
| `petugas_id` | `UUID` / `VARCHAR(36)` | `FK -> pembayaran_users.id, NULL` | Akun petugas penerima pembayaran |
| `petugas_nama` | `VARCHAR(150)` | `NOT NULL` | Snapshot nama petugas pada bukti bayar |
| `catatan` | `TEXT` | `NULL` | Keterangan tambahan transaksi |
| `status_transaksi` | `ENUM('BERHASIL','DIBATALKAN')` | `NOT NULL, DEFAULT 'BERHASIL', INDEX` | Status aktif transaksi (transaksi `DIBATALKAN`/Void tidak dihitung di laporan pemasukan) |
| `catatan_void` | `TEXT` | `NULL` | Alasan pembatalan (diisi saat aksi Void di `RiwayatTransaksiView.vue`) |
| `voided_by` | `UUID` / `VARCHAR(36)` | `FK -> pembayaran_users.id, NULL` | Petugas/Bendahara yang melakukan Void |
| `voided_at` | `TIMESTAMP` | `NULL` | Waktu pembatalan transaksi |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

---

### Tabel 7: `pembayaran_transaksi_detail` (Alokasi Detail per Tagihan)
*Sumber Frontend:* Array `rincian_bayar[]` & `allocations[]` pada `processPayment` dan `voidTransaksi` di `pembayaranService.js`.
*Fungsi Utama:* 1 transaksi pembayaran dapat melunasi atau mencicil **beberapa item tagihan sekaligus** (misal SPP Juli + Agustus + Paket Kitab Kuning dalam 1 nomor bukti `BP-PPQ-...`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK` | Primary Key |
| `transaksi_id` | `UUID` / `VARCHAR(36)` | `FK -> pembayaran_transaksi.id, NOT NULL, INDEX` | Header bukti pembayaran (`ON DELETE CASCADE`) |
| `tagihan_id` | `UUID` / `VARCHAR(36)` | `FK -> pembayaran_tagihan.id, NOT NULL, INDEX` | Tagihan santri yang dialokasikan pembayarannya |
| `nominal_dibayar` | `BIGINT UNSIGNED` | `NOT NULL` | Nominal yang dibayarkan untuk tagihan ini (bisa lunas penuh atau cicilan sebagian) |
| `sisa_setelah_bayar` | `BIGINT UNSIGNED` | `NOT NULL` | Snapshot sisa tagihan setelah pembayaran ini dicatat |
| `status_akhir` | `ENUM('CICILAN','LUNAS')` | `NOT NULL` | Status tagihan setelah transaksi ini |
| `keterangan_item` | `VARCHAR(255)` | `NULL` | Catatan per baris item dari tabel "Pembayaran Sekarang" |

---

### Tabel 8: `pembayaran_notifikasi_wa_log` (Rekomendasi Log WhatsApp Notifikasi)
*Sumber Frontend:* Banner **WhatsApp Online** di `DashboardPembayaranView.vue`, tombol **Kirim Tagihan (WA)** di `CekTagihanView.vue` dan `TagihanSantriView.vue`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Primary Key |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Santri terkait |
| `jenis_pesan` | `ENUM('PENGINGAT_TAGIHAN','BUKTI_PEMBAYARAN','VOID_TRANSAKSI')` | `NOT NULL` | Jenis notifikasi WhatsApp |
| `nomor_tujuan` | `VARCHAR(25)` | `NOT NULL` | Nomor WA wali santri |
| `isi_pesan` | `TEXT` | `NOT NULL` | Teks pesan yang dikirim |
| `status_kirim` | `ENUM('TERKIRIM','GAGAL','ANTRIAN')` | `NOT NULL` | Status pengiriman gateway WA |
| `dikirim_oleh` | `UUID` / `VARCHAR(36)` | `FK -> pembayaran_users.id, NULL` | Petugas pengirim |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Waktu kirim |

---

## 4. Aturan Transaksi Atomik Kritis untuk Tim Backend

1. **Proses Pembayaran (`POST /api/v1/pembayaran/transaksi` - `processPayment`):**
   - Wajib berjalan di dalam `DB::transaction` dengan **Row-Level Lock (`SELECT ... FOR UPDATE`)** pada seluruh baris `pembayaran_tagihan` yang masuk di `allocations[]` untuk mencegah *double payment* jika 2 petugas membuka tagihan santri yang sama bersamaan.
   - Validasi ketat di server: `nominal_bayar > 0` dan `nominal_bayar <= sisa_tagihan`.
   - Update `pembayaran_tagihan` (`nominal_terbayar += bayar`, `sisa_tagihan = nominal_tagihan - nominal_terbayar`, `status = sisa_tagihan === 0 ? 'LUNAS' : 'CICILAN'`).
   - Buat nomor seri `BP-PPQ-{YYYYMM}-{NNNN}` secara aman menggunakan *database sequence* agar tidak pernah bentrok.
2. **Pembatalan / Void Transaksi (`POST /api/v1/pembayaran/transaksi/:id/void` - `voidTransaksi`):**
   - Wajib berjalan di dalam `DB::transaction` dengan lock pada `pembayaran_transaksi` dan semua `pembayaran_tagihan` terkait.
   - Tolak jika `status_transaksi === 'DIBATALKAN'`.
   - Kembalikan saldo pada setiap `pembayaran_tagihan` (`nominal_terbayar -= nominal_dibayar`, hitung ulang `sisa_tagihan` dan kembalikan `status` ke `BELUM_LUNAS` atau `CICILAN`).
   - Ubah `pembayaran_transaksi.status_transaksi = 'DIBATALKAN'`, simpan `catatan_void`, `voided_by`, dan `voided_at` (JANGAN pernah `DELETE` baris transaksi demi jejak audit keuangan).

---

## 5. Kontrak Endpoint API yang Diharapkan Frontend (`pembayaranService.js`)

| Method | Endpoint | Tabel Terlibat | Fungsi di Frontend |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/pembayaran/dashboard` | Semua tabel `pembayaran_*` + `santri` | 8 kartu ringkasan, 4 metrik penerimaan, tabel Transaksi Hari Ini, tren 7 hari, realisasi VIP/Reguler/Biasa |
| `GET` | `/api/v1/pembayaran/cek-tagihan?q=...&tahun_ajaran=...` | `santri`, `pembayaran_tagihan`, `pembayaran_keringanan` | Lookup NIS / Nama / Scan QR KTS (`KTS-PPQ-<NIS>`) -> Matriks 12 Bulan (`Jul-Jun`) + Tagihan Umum |
| `GET` | `/api/v1/pembayaran/lookup-santri?q=...` | `santri`, `pembayaran_tagihan`, `pembayaran_transaksi`, `pembayaran_keringanan` | Profil tagihan terbuka pada layar Transaksi Pembayaran Santri |
| `POST` | `/api/v1/pembayaran/transaksi` | `pembayaran_transaksi`, `pembayaran_transaksi_detail`, `pembayaran_tagihan` | Proses pembayaran lunas/cicilan + terbitkan Bukti Pembayaran `BP-PPQ-...` |
| `GET` | `/api/v1/pembayaran/transaksi` | `pembayaran_transaksi`, `pembayaran_transaksi_detail` | Riwayat pembayaran (filter metode, kategori, status, rentang tanggal, pencarian) |
| `POST` | `/api/v1/pembayaran/transaksi/:id/void` | `pembayaran_transaksi`, `pembayaran_tagihan` | Void transaksi & pengembalian saldo tagihan otomatis |
| `GET` | `/api/v1/pembayaran/tagihan` | `pembayaran_tagihan`, `pembayaran_tagihan_rincian_pos` | Daftar tagihan (filter periode, kategori, status, pencarian) |
| `POST` | `/api/v1/pembayaran/tagihan/generate` | `pembayaran_tagihan`, `pembayaran_tarif_pos`, `pembayaran_keringanan`, `santri` | Generate tagihan massal (`PAKET_BULANAN` atau pos insidental/umum) dengan proteksi anti-duplikat |
| `DELETE` | `/api/v1/pembayaran/tagihan/:id` | `pembayaran_tagihan` | Hapus tagihan yang belum ada pembayarannya |
| `GET` | `/api/v1/pembayaran/tagihan-santri` | `pembayaran_tagihan` (grouped by `santri_id`) | Daftar santri dengan sisa tagihan belum lunas untuk Surat Tagihan Wali & WA |
| `GET` | `/api/v1/pembayaran/laporan/harian` | `pembayaran_transaksi` | Tab Harian (Excel rumus & Cetak PDF resmi) |
| `GET` | `/api/v1/pembayaran/laporan/bulanan` | `santri`, `pembayaran_tagihan` | Tab Pembayaran Bulanan (Matriks 12 Bulan seluruh santri) |
| `GET` | `/api/v1/pembayaran/laporan/umum` | `pembayaran_tagihan` (`jenis_tagihan != 'BULANAN'`) | Tab Pembayaran Umum |
| `GET/POST/PUT/DELETE` | `/api/v1/pembayaran/master/tarif` | `pembayaran_tarif_pos` | CRUD Tipe Pembayaran & Tarif + kalkulasi paket VIP/Reguler/Biasa |
| `GET/POST/PUT/DELETE` | `/api/v1/pembayaran/master/keringanan` | `pembayaran_keringanan` | CRUD Keringanan & Beasiswa 4 kelompok |
| `GET/POST/PUT/DELETE` | `/api/v1/pembayaran/users` | `pembayaran_users`, `users` | CRUD User Pembayaran & `POST /:id/reset-password` |
| `POST` | `/api/v1/pembayaran/notifikasi-wa` | `pembayaran_notifikasi_wa_log` | Pengiriman pengingat tagihan / bukti bayar via WhatsApp |
