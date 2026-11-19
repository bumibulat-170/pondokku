# ROADMAP PENGEMBANGAN SISTEM INFORMASI PONDOK TERPADU
## Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik)

Dokumen ini memuat peta jalan (*roadmap*) pengembangan menyeluruh, rekapitulasi capaian fitur yang telah diselesaikan (*completed milestones*), serta prioritas modul berikutnya yang siap dikerjakan.

---

## Ringkasan Status Proyek (Progress Tracker)

| Fase | Modul / Cakupan | Status | Rincian Utama |
| :--- | :--- | :---: | :--- |
| **Fase 1** | Fondasi Arsitektur & Prototype Design System | **SELESAI (100%)** | Vue 3, Vite PWA, Pinia, DaisyUI 4, Base Components, Dark Mode Obsidian |
| **Fase 2** | Modul Buku Induk Santri (`BUKU_INDUK`) | **SELESAI (100%)** | Data Pokok, Detail Dossier, Cetak KTS (QR Code), Mutasi, Master Guru (89 Asatidz) |
| **Fase 3** | Modul Penerimaan Santri Baru (`PENDAFTARAN`) | **SELESAI (100%)** | Landing Page Publik, Portal Calon Santri, Verifikasi Berkas, CMS Web, Pengaturan PSB |
| **Fase 4** | Modul Absensi & Kedisiplinan (`ABSENSI`) | **SELESAI (100%)** | 3 Absen Terpadu, Dual Mapel, PA/PI, Putar Kamera Sholat, User Presensi, Ekspor Excel Rumus & Cetak PDF |
| **Fase 5** | Modul Pembayaran Santri (`PEMBAYARAN`) | **SELESAI (100%)** | Cek Tagihan 12 Bln, Transaksi Pembayaran & QR KTS, Bukti Resmi, Tagihan Santri, Laporan 3 Tab, Tarif VIP/Reguler/Biasa, Keringanan 4 Kelompok |
| **Fase 6** | Modul Akademik & Raport Madin / Tahfidz | **SELANJUTNYA (Prioritas Utama)** | Penilaian Mapel Diniyah, Ujian Semester, Setoran Hafalan Al-Qur'an, Cetak Raport |
| **Fase 7** | Modul Kamtib, Poin Pelanggaran & Takzir | **TERENCANA** | Buku Saku Pelanggaran, Poin Kedisiplinan, Surat Panggilan Wali, Catatan Takzir |
| **Fase 8** | Integrasi Backend REST API (Tim Backend) | **TERENCANA** | Sambungan Service Layer ke API eksternal & Autentikasi JWT/Sanctum |

---

## 1. Capaian Fitur yang Telah Selesai (Completed Milestones)

### Fase 1: Fondasi Arsitektur & Prototype Design System
- [x] Portal Modul Terpadu (`/portal`) dengan pendeteksian role dan hak akses berbasis backend.
- [x] Template Utama (`MainLayout.vue`) dengan Sidebar Dinamis multi-modul dan Sticky Header responsif.
- [x] Transisi tema Light & Dark Mode (Midnight Obsidian `#09151c` berkarakter khas pesantren).
- [x] Katalog *Base Components* lengkap di `src/components/base/` (`BaseCard`, `BaseButton`, `BaseBadge`, `BaseInput`, `BaseSelect`, `BaseModal`, `BaseTable`).
- [x] Proteksi responsivitas smartphone (zero horizontal overflow pada popover dropdown).

---

### Fase 2: Modul Buku Induk Santri (`/modules/buku-induk`)
- [x] **Dashboard Buku Induk**:
  - Statistik total santri aktif (301), guru (41), rombel (12), alumni lulus, dan santri mutasi.
  - Grafik distribusi rombel madin dan diagram donat status santri.
  - Tabel aktivitas pembaruan terakhir (kolom waktu update telah dibersihkan sesuai instruksi user).
- [x] **Data Pokok Santri (`/modules/buku-induk/santri`)**:
  - Pencarian multi-parameter, filter angkatan, kelas madin, dan status.
  - Penambahan penandaan **Kategori Santri (VIP, REGULER, BIASA)** yang disiapkan sebagai basis integrasi tarif Modul Pembayaran.
  - Tindakan bulk import/export dan aksi `Aksi v` seragam.
- [x] **Detail Lembar Buku Induk, Cetak Arsip & Cetak KTS (`/modules/buku-induk/kts`)**:
  - Tampilan dossier digital santri mencakup biodata diri, orang tua/wali, riwayat pendidikan, asrama, dan dokumen pendukung.
  - Pencetakan **Kartu Tanda Santri (KTS)** berteknologi QR Code (`KTS-PPQ-<NIS>`) dalam mode satuan maupun massal per Kelas Madin (tampak depan identitas & tampak belakang matriks QR untuk presensi sholat).
  - Fitur cetak arsip lembar buku induk resmi siap cetak (A4 format).
- [x] **Mutasi Santri (`/modules/buku-induk/mutasi`)**:
  - Pencatatan santri mutasi masuk, mutasi keluar, dan pencetakan surat keterangan mutasi.
- [x] **Master Data Terpadu**:
  - **Master User Admin**: Manajemen akun petugas.
  - **Master Guru / Asatidz**: 89 Dewan Guru & Wali Kelas Madrasah Diniyah PP. Qomaruddin (2025/2026) yang tersinkronisasi langsung dengan Modul Absensi.
  - **Master Tahun Ajaran**: Pengelolaan tahun ajaran aktif, dilengkapi tombol **Hapus** pada menu aksi.
  - **Master Kamar Asrama**: Komplek Al-Fattah, Al-Ghazali, Khadijah.
  - *(Master Kelas Madin & Kelompok Belajar telah di-rolling penuh ke dalam menu Master Modul Absensi).*
- [x] **Set Data**:
  - Pengaturan status santri aktif/nonaktif dan pemetaan kelompok kamar santri.

---

### Fase 3: Modul Penerimaan Santri Baru / PSB (`/modules/pendaftaran`)
- [x] **Landing Page Publik PSB (`/pendaftaran`)**:
  - Hero banner bernuansa hijau zamrud & midnight obsidian (foto utama kampus dibersihkan agar lebih minimalis dan fokus).
  - Statistik kuota pendaftaran, visi & misi pesantren, program keunggulan, jadwal, alur pendaftaran 5 langkah, cek status pendaftaran instan, testimoni, dan FAQ.
- [x] **Portal Calon Santri (`/portal-santri`)**:
  - Formulir pendaftaran bertahap (Data Diri, Data Registrasi, Prestasi, Unggah Dokumen KK/Akta/Ijazah).
  - Cetak tanda terima pendaftaran dan kartu bukti registrasi santri.
- [x] **Verifikasi & Seleksi Berkas Pendaftar (`/modules/pendaftaran/verifikasi`)**:
  - Panel validasi berkas pendaftar baru oleh panitia dengan mode Dossier.
  - Migrasi data calon santri yang lolos seleksi langsung menjadi Data Pokok Buku Induk.
- [x] **Pengaturan PSB (`/modules/pendaftaran/pengaturan`)**:
  - Status pendaftaran, tahun ajaran PSB, gelombang, jadwal kegiatan, dan manajemen template/informasi (lengkap dengan tombol **Upload** dan **Unduh** berkas template).
- [x] **CMS Landing Page (`/modules/pendaftaran/cms`)**:
  - Pengaturan teks judul web hero, jadwal penting, fasilitas, prestasi, dan kontak pesantren.

---

### Fase 4: Modul Absensi & Kedisiplinan Santri (`/modules/absensi`)
- [x] **Navigasi Menu & Submenu Terkelompok (Header & Sidebar)**:
  - Menu dikelompokkan rapi ke dalam induk submenu (`Absensi Santri`, `Master Absensi`, `Izin & Rekapitulasi`, dan `User Presensi`) baik pada dropdown Header desktop maupun akordeon Sidebar mobile/desktop.
- [x] **Dashboard Presensi & Kedisiplinan (`/modules/absensi/dashboard`)**:
  - Header bersih bebas dari tombol duplikasi atau widget simulasi buatan.
  - Tampilan dashboard adaptif secara otomatis membaca profil pengguna aktif dari `authStore.user`:
    - **Mode Guru Madin**: Menyajikan kartu "Jadwal Mengajar Anda Hari Ini" dengan tombol 1-click presensi langsung ke kelas (ramah bagi guru sepuh).
    - **Mode Kepala Madin**: Menyajikan panel pemantauan real-time progress pelaporan KBM malam ini (persentase & tabel status kelas terisi vs belum) serta tombol sakelar ke jadwal mengajar pribadi (Fathul Qorib).
    - **Mode Superadmin & Pengurus**: Menyajikan 4 kartu metrik utama, ikhtisar 3 kegiatan presensi, jadwal pos scan sholat, dan pemantauan santri izin aktif.
- [x] **Manajemen User Presensi Mandiri (`/modules/absensi/users`)**:
  - Halaman khusus pengelolaan akun pengguna presensi terpisah dari modul lain sesuai prinsip pemisahan peran dan wewenang.
  - Mendukung 6 peran operasional presensi: `SUPERADMIN_IT`, `PENGURUS_ABSENSI`, `GURU_MADIN`, `USTADZ_NGAJI`, `KEPALA_MADIN`, dan `PETUGAS_SHOLAT`.
  - Fitur 1-click **"Login Akun"** untuk beralih sesi aktif pengguna secara instan tanpa perlu logout dan input password ulang.
  - Formulir pendaftaran akun baru dengan fitur auto-fill dari database Dewan Guru Buku Induk, ubah data user, reset kata sandi, dan hapus akun.
- [x] **3 Jenis Absensi Utama (Sesuai Konsep Pondok Pesantren Qomaruddin)**:
  1. **Absen Madin (`/modules/absensi/madin`)**:
     - Diabsen oleh masing-masing Guru Madin pengampu sesuai **Mata Pelajaran** dan **Kelas Madin** (39 kelas Sifir Awal s/d Sadis & Mahasiswa).
     - **Dukungan 1 Guru 2 Matkul Sekaligus**: Penambahan selector `mapel_2` (Mata Pelajaran Kedua) opsional.
     - **Pemisahan Kelas Putra (PA) & Putri (PI)**: Filter rombel PA/PI yang otomatis menyesuaikan prioritas dewan guru (Ustadz untuk PA dan Ustadzah untuk PI, dengan dukungan pengampu khusus).
     - **Workspace Inline Roster Santri**: Bebas dari popup modal bersarang, alokasi santri rombel dari Buku Induk menggunakan workspace satu halaman penuh dengan pencarian instan dan filter tab.
  2. **Absen Sholat Berjamaah (`/modules/absensi/sholat`)**:
     - Dipantau oleh Pengurus Pondok khusus untuk **3 waktu sholat**: **Subuh**, **Maghrib**, dan **Isya'**.
     - Menggunakan pemindai kamera **QR Code Kartu Tanda Santri (KTS)** pada HP/Laptop pos pengurus yang terhubung langsung dengan menu Cetak KTS di Buku Induk.
     - **Fitur Putar Kamera Depan & Belakang**: Mendukung pergantian kamera (`facingMode: 'user'` vs `'environment'`) dengan penanganan MediaStream lifecycle aman (`track.stop()`) untuk mencegah kebocoran kamera.
  3. **Absen Ngaji Kitab (`/modules/absensi/ngaji`)**:
     - Khusus untuk **2 waktu ngaji**: **Ngaji Subuh** dan **Ngaji Sore** bersama Ustadz/Ustadzah pengampu masing-masing.
     - Seleksi santri peserta dan guru pengampu langsung dari database Buku Induk dengan workspace inline tanpa popup modal.
- [x] **6 Menu Master Absensi (Mendukung Lihat Detail, Tambah, Edit, Hapus)**:
  1. **Master Mata Pelajaran (`/modules/absensi/master/mapel`)**: 15 mata pelajaran Madin (`A` Tahaji s/d `O` Tarikh) beserta kitab rujukan dan guru pengampu.
  2. **Master Kelas Madin (`/modules/absensi/master/kelas-madin`)**: 39 kelas Sifir hasil rolling dari Buku Induk, lengkap dengan wali kelas dan alokasi santri.
  3. **Master Kelompok Belajar (`/modules/absensi/master/kelompok-belajar`)**: Kelompok Ngaji Subuh & Ngaji Sore hasil rolling dari Buku Induk, dengan pemilihan peserta santri & pengampu.
  4. **Master Jadwal Pelajaran (`/modules/absensi/master/jadwal-pelajaran`)**: Jadwal Malam Sabtu s/d Malam Kamis (Jam I & Jam II) dengan dukungan dual mapel dan gender pengampu.
  5. **Master Jadwal Ngaji (`/modules/absensi/master/jadwal-ngaji`)**: Jadwal sesi Ngaji Subuh dan Ngaji Sore.
  6. **Master Jadwal Waktu Sholat (`/modules/absensi/master/jadwal-sholat`)**: Jadwal buka/tutup scan QR KTS Sholat Subuh, Maghrib, dan Isya' beserta daftar pengurus pemantau.
- [x] **Perizinan Santri, Rekapitulasi, Ekspor Excel & Cetak PDF**:
  - **Penerbitan Surat Izin Santri (`/modules/absensi/perizinan`)**: Pengajuan izin pulang/kesehatan santri yang langsung tersinkronisasi mengunci status "IZIN" atau "SAKIT" pada lembar presensi Madin, Sholat, dan Ngaji.
  - **Filter Periode Lengkap**: Mingguan (Pekan KBM), Bulanan (Bulan Berjalan), dan Tahunan (Semester) pada [RekapitulasiAbsensiView.vue](file:///D:/Projek/PROJEK%20REAL/Projek%20pondok/Buku%20Induk%20Pondok/src/views/modules/absensi/RekapitulasiAbsensiView.vue).
  - **Generator Excel Profesional (`.xls`)**: Generator spreadsheet XML terpadu ([excelReportGenerator.js](file:///D:/Projek/PROJEK%20REAL/Projek%20pondok/Buku%20Induk%20Pondok/src/utils/excelReportGenerator.js)) dengan warna tema emerald pondok (`#047857`), zebra striping, dan rumus asli Excel (`=SUM`, `=ROUND`, `=IF`) baik mode Kolektif maupun Rapor Per-Santri.
  - **Dokumen Cetak & PDF Resmi**: Modal pratinjau cetak resmi ber-Kop Surat **Pondok Pesantren Qomaruddin Bungah Gresik**, rincian akumulasi 3 kegiatan wajib, dan kolom tanda tangan pimpinan pondok yang terhubung langsung ke dialog `window.print()` / Simpan PDF.

---

### Fase 5: Modul Pembayaran Santri (`/modules/pembayaran`)
*100% Frontend (Service Layer + localStorage), menindaklanjuti kategori santri (`VIP`, `REGULER`, `BIASA`) dari Buku Induk dengan alur administrasi pesantren yang bersih (tanpa istilah kasir/loket/piutang).*

- [x] **Dashboard Pembayaran Santri (`/modules/pembayaran/dashboard`)**:
  - Banner status **WhatsApp Online** untuk notifikasi tagihan.
  - 8 kartu ringkasan inti: Tahun Ajaran Aktif (`2026/2027`), Semester Aktif (`1 Ganjil`), Jumlah Kelas Madin, Jumlah Santri Aktif, Anak Yatim / Kurang Mampu, Santri Berprestasi, Santri Tahfidz, dan Putra / Putri Guru.
  - Tabel **Transaksi Pembayaran Hari Ini** lengkap (`Tanggal`, `Tahun Ajaran`, `Nama Santri`, `Kelas`, `Tipe Pembayaran`, `Total Tagihan`, `Nominal Bayar`, `Keterangan`, `Metode Pembayaran`, `Petugas`), ditambah tren penerimaan 7 hari dan realisasi kategori `VIP`, `REGULER`, `BIASA`.
- [x] **Cek Tagihan Santri (`/modules/pembayaran/cek-tagihan`)**:
  - Pencarian santri (NIS/nama) dan pemindai kamera **QR Code KTS** (depan/belakang).
  - Tampilan *inline* penuh (bebas popup redundan) berupa **Matriks 12 Bulan (`Jul` s/d `Jun`)** dengan indikator kontras tinggi (`✓` Lunas hijau, Cicilan kuning, `✕` Belum Lunas merah), tabel Pembayaran Umum, tombol **Kirim Tagihan (WA)**, dan pintasan **Lanjut Pembayaran Santri**.
- [x] **Transaksi Pembayaran Santri (`/modules/pembayaran/transaksi/bayar`)**:
  - Alur 3 seksi terstruktur: **1. Pilih Santri** (Tahun Ajaran, Semester, Searchable Santri, Scan QR, Refresh) -> **2. Pembayaran Sekarang** (`No`, `Tipe Pembayaran`, `Tagihan`, `Diskon`, `Total Tagihan`, `Nominal Bayar`, `Keterangan`, `Total Nominal Bayar` + Terbilang otomatis) -> **3. Lakukan Pembayaran** (Tunai/Transfer/QRIS/VA, dukungan lunas & cicilan).
  - Cetak **Bukti Pembayaran Resmi** ber-Kop Surat Pondok Pesantren Qomaruddin Bungah Gresik dengan nomor seri otomatis (`BP-PPQ-...`).
- [x] **Riwayat Pembayaran (`/modules/pembayaran/transaksi`)**:
  - Filter riwayat berdasarkan metode, kategori, status, dan pencarian, cetak ulang Bukti Pembayaran, ekspor Excel, serta pembatalan (**Void**) yang otomatis mengembalikan saldo tagihan.
- [x] **Tagihan Santri (`/modules/pembayaran/tagihan-santri` & `/modules/pembayaran/tagihan`)**:
  - **Daftar Tagihan Santri**: Pemantauan santri dengan sisa tagihan belum lunas, pintasan ke Matriks 12 Bulan, Cetak Surat Pemberitahuan Tagihan Wali Santri, kirim pengingat WhatsApp, dan ekspor Excel Tagihan Santri berumus asli.
  - **Generate Tagihan Massal**: Format *full-page inline workspace* dengan seleksi santri massal, kalkulasi otomatis tarif kategori + potongan beasiswa, dan proteksi anti-duplikat.
- [x] **Laporan Pembayaran 3 Tab (`/modules/pembayaran/laporan`)**:
  - **Harian** (`?tab=harian`): Jurnal penerimaan per tanggal/periode, ekspor Excel berumus (`=SUM`, `=AVERAGE`) dan Pratinjau Cetak PDF resmi.
  - **Pembayaran Bulanan** (`?tab=bulanan`): Matriks pelunasan syahriah 12 bulan (`Jul-Jun`) per santri.
  - **Pembayaran Umum** (`?tab=umum`): Rekap tagihan non-bulanan (Kitab Kuning, Uang Gedung, Ujian Semester, Poskestren).
- [x] **Master Pembayaran**:
  - **Tipe Pembayaran & Tarif (`/modules/pembayaran/master/tarif`)**: Ringkasan paket bulanan `VIP` (Rp 1.300.000), `REGULER` (Rp 775.000), `BIASA` (Rp 250.000) serta CRUD biaya rutin & umum.
  - **Keringanan & Beasiswa (`/modules/pembayaran/master/keringanan`)**: 4 kelompok filter (`Anak Yatim / Kurang Mampu`, `Santri Berprestasi`, `Santri Tahfidz`, `Putra / Putri Guru`) dengan potongan persen (`%`) atau nominal (`Rp`).
  - **User Pembayaran (`/modules/pembayaran/users`)**: Manajemen akun petugas terisolasi (`Superadmin IT`, `Bendahara Umum Pondok`, `Petugas Pembayaran Santri`, `Petugas Bank Mini`) dengan 1-klik **Login Akun**.

---

## 2. Fase Berikutnya (Upcoming Milestones & Prioritas Utama)

### 📚 FASE 6: Modul Akademik & Raport Madin / Tahfidz (`/modules/akademik`) - PRIORITAS UTAMA
1. **Master Mata Pelajaran Madin & Kitab**:
   - Nahwu, Shorof, Fiqih, Aqidah, Akhlaq, Hadits, Tarikh Islam, Tahsin, dan Pegon.
2. **Penilaian Asatidz & Ujian Semester**:
   - Input nilai harian, nilai sorogan kitab, ujian lisan (*ikhtibar syafahi*), dan ujian tulis.
3. **Buku Mutaba'ah Tahfidz Al-Qur'an**:
   - Pencatatan setoran hafalan harian (Juz, Surat, Ayat, Status Kelancaran / Mutqin).
4. **Cetak Raport Madrasah Diniyah**:
   - Format raport pesantren resmi (cetak nilai angka, predikat huruf Arab/Indonesia, catatan wali kelas madin, dan tanda tangan Pengasuh).

---

### ⚖️ FASE 7: Modul Kamtib, Poin Pelanggaran & Mahkamah Santri (`/modules/kamtib`)
1. **Buku Saku Tata Tertib & Poin Pelanggaran**:
   - Daftar klasifikasi pelanggaran (Ringan, Sedang, Berat) beserta bobot poin.
2. **Pencatatan Pelanggaran Santri**:
   - Formulir input kejadian pelanggaran santri oleh pengurus keamanan.
   - Riwayat akumulasi poin santri.
3. **Sanksi, Takzir & Pemanggilan Wali**:
   - Penugasan takzir edukatif (hafalan nadhom Imrithi/Alfiyah, bakti kebersihan pondok).
   - Penerbitan Surat Peringatan (SP 1, SP 2, SP 3) dan Surat Pemanggilan Wali Santri.

---

### 🔌 FASE 8: Integrasi Backend REST API & Multi-Tenant Deployment
1. Penggantian seluruh Mock Data (`src/mocks/*.json`) dengan endpoint REST API riil.
2. Integrasi sistem token JWT / Laravel Sanctum pada `axios` interceptor.
3. Sinkronisasi penyimpanan berkas upload dokumen pendaftaran ke cloud storage (S3 / Cloudinary / local storage server).
4. Pengujian beban (*load testing*) & optimasi caching PWA Service Worker.

---

## 3. Protokol & Standar Pengerjaan

1. **Sinkronisasi Antar Repositori (Wajib Dipatuhi)**:
   - Setiap pembaruan kode harus dibangun lewat `npm run build` dengan exit code 0.
   - Salin file dari worktree ke direktori proyek nyata developer:
     `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok`
   - Push commit ke kedua remote repository (`read_roadmap_notes` pada worktree; `master` dan `main` pada dev repo).
2. **Prinsip Desain & Komponen**:
   - Wajib menggunakan `@/components/base/` (`BaseCard`, `BaseButton`, `BaseBadge`, `BaseTable`, `BaseModal`).
   - Warna semantik tema DaisyUI 4 dengan palet Midnight Obsidian pada dark mode.
   - Menggunakan format link file markdown lengkap (`file://...`).
