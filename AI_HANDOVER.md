# DOKUMEN HANDOVER AI (AI_HANDOVER.md)
# SISTEM INFORMASI PONDOK PESANTREN QOMARUDDIN (BUNGAH, GRESIK)

> **PENTING UNTUK ASISTEN AI BERIKUTNYA**:  
> Harap baca dokumen ini secara menyeluruh sebelum membuat perubahan apa pun pada kode sumber. Dokumen ini adalah panduan operasional lengkap mengenai status proyek, aturan arsitektur, konvensi antarmuka (Design System), riwayat instruksi user, dan protokol kerja multi-repository yang wajib dipatuhi.

---

## 1. IKHTISAR SISTEM & IDENTITAS LEMBAGA

- **Nama Lembaga**: Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik, Jawa Timur).
- **Domain Aplikasi**: Sistem Informasi Terpadu Pondok Pesantren berbasis Web (SPA + PWA) dengan arsitektur multi-modul:
  1. **Fase 1: Fondasi Arsitektur & Prototype Design System (100% Selesai)**: Vue 3 Composition API, Vite PWA, Pinia, Tailwind CSS + DaisyUI 4, Base Components, Dark Mode Midnight Deep Obsidian.
  2. **Fase 2: Modul Buku Induk Santri (`BUKU_INDUK`) (100% Selesai)**: Data Pokok Santri (kategori VIP, Reguler, Biasa), Detail Dossier, Cetak KTS dengan QR Code, Mutasi Santri, Master Dewan Guru (89 Asatidz), Master Kamar Asrama, Master Kelas Madin, Master Kelompok Belajar, Master Tahun Ajaran.
  3. **Fase 3: Modul Penerimaan Santri Baru (`PENDAFTARAN` / PSB) (100% Selesai)**:
     - Landing Page Publik PSB (`/pendaftaran`): Banner hero zamrud, stats counter, keunggulan salaf-modern, fasilitas 24 jam, cek status pendaftaran instan.
     - Portal Calon Santri (`/portal-santri`): Formulir pendaftaran bertahap, upload berkas, cetak bukti formulir dan tanda terima.
     - Verifikasi & Seleksi Berkas (`/modules/pendaftaran/verifikasi`): Panel panitia verifikasi berkas dan migrasi otomatis data santri ke Buku Induk.
     - CMS Landing Page (`/modules/pendaftaran/cms`): Pengaturan kuota, gelombang, dan pengumuman.
  4. **Fase 4: Modul Absensi & Kedisiplinan (`ABSENSI`) (100% Selesai)**:
     - Dashboard Presensi Adaptif (bersih dari widget simulasi dan tombol ganda, otomatis membaca profil `authStore.user`).
     - 3 Presensi Utama Terpadu (Absen Madin, Absen Sholat QR KTS, Absen Ngaji Kitab).
     - Fitur 1 Guru mengampu 2 Mapel sekaligus (`mapel_2`).
     - Pemisahan rombel Putra (PA) dan Putri (PI) dengan prioritas gender pengampu.
     - Fitur Putar Kamera Depan & Belakang pemindai QR KTS Sholat.
     - Alokasi santri rombel format *full-page inline workspace* (bebas modal popup bertingkat).
     - Menu tersendiri **User Presensi** (`/modules/absensi/users`) dengan fitur 1-klik **Login Akun** instan dan 6 peran presensi.
     - Rekapitulasi Presensi Mingguan, Bulanan, dan Semester/Tahunan.
     - Generator Excel Spreadsheet XML (`.xls`) profesional dengan rumus asli (`=SUM`, `=ROUND`, `=IF`) dan tema emerald pondok.
     - Pratinjau Dokumen Cetak resmi ber-Kop Surat **Pondok Pesantren Qomaruddin Bungah Gresik** (kolektif dan per-santri).
  5. **Fase 5: Modul Pembayaran Santri (`PEMBAYARAN`) (100% Selesai)**:
     - Dashboard Pembayaran Santri (Status WhatsApp Notifikasi Online, 8 metrik santri/kelas/kelompok keringanan, 4 metrik penerimaan & sisa tagihan, tabel Transaksi Pembayaran Hari Ini, tren penerimaan 7 hari, dan realisasi VIP/Reguler/Biasa).
     - Cek Tagihan Santri (`/modules/pembayaran/cek-tagihan`): Pencarian santri & Scan QR KTS, Matriks 12 Bulan (Jul-Jun) dengan penanda hijau Lunas / kuning Cicilan / merah Belum Lunas, Tagihan Umum, dan tombol Kirim Tagihan (WhatsApp).
     - Transaksi Pembayaran Santri (`/modules/pembayaran/transaksi/bayar`): Alur 3 tahap (Pilih Santri -> Pembayaran Sekarang [Tagihan, Diskon, Total Tagihan, Nominal Bayar, Keterangan] -> Lakukan Pembayaran), dukungan lunas & cicilan, serta Cetak Bukti Pembayaran Resmi ber-Kop PP. Qomaruddin & terbilang otomatis.
     - Riwayat Pembayaran (`/modules/pembayaran/transaksi`): Arsip bukti pembayaran, cetak ulang, dan Void transaksi.
     - Tagihan Santri (`/modules/pembayaran/tagihan-santri` & `/modules/pembayaran/tagihan`): Daftar Tagihan Santri belum lunas (Cetak Surat Tagihan Wali, Kirim WhatsApp, Ekspor Excel) serta Generate Tagihan Massal format *full-page inline workspace*.
     - Laporan Pembayaran 3 Tab (`/modules/pembayaran/laporan`): Harian (Excel rumus & PDF resmi), Pembayaran Bulanan (matriks 12 bulan), dan Pembayaran Umum.
     - Master Pembayaran: Tipe Pembayaran & Tarif (VIP, Reguler, Biasa), Keringanan & Beasiswa (Anak Yatim/Kurang Mampu, Berprestasi, Tahfidz, Putra/Putri Guru), dan User Pembayaran Mandiri (`/modules/pembayaran/users`) dengan 1-klik Login Akun.
  6. **Fase 6: Modul Akademik & Raport Madin / Tahfidz (`AKADEMIK`) (PRIORITAS UTAMA SELANJUTNYA)**:
     - Penilaian Mapel Diniyah, Ujian Semester, Setoran Hafalan Al-Qur'an, dan Cetak Raport resmi.

---

## 2. ATURAN KERJA & WORKSPACE SYNCHRONIZATION (WAJIB DIPATUHI)

Proyek ini dikembangkan menggunakan git worktree terisolasi. Setiap perubahan kode **WAJIB** disinkronkan ke direktori kerja utama developer riil:

- **Worktree Pengembangan (Tempat Agent Bekerja)**:  
  `C:\Users\Nobita\.gemini\antigravity\worktrees\Buku Induk Pondok\fase5_modul_keuangan`  
  (Branch aktif: `fase5_modul_keuangan` - atau sesuai branch worktree sesi berjalan)
- **Direktori Proyek Nyata Developer (Real Dev Directory)**:  
  `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok`  
  (Branch aktif: `master` dan `main`)

### Protokol Wajib Setiap Selesai Mengedit File:
1. **Verifikasi Build**:
   ```bash
   npm run build
   ```
   Pastikan exit code 0 tanpa error kompilasi Vite/Vue.
2. **Salin File ke Real Dev Project**:
   Gunakan script sinkronisasi Node.js atau perintah copy PowerShell yang aman untuk setiap file yang diedit/dibuat baru ke direktori:
   `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok\...`
3. **Git Commit & Push di Kedua Repository**:
   - Di Real Dev Directory (`D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok`):
     ```powershell
     git -C "D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok" add <files>
     git -C "D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok" commit -m "..."
     git -C "D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok" push origin master
     git -C "D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok" push origin master:main
     ```
   - Di Worktree:
     ```powershell
     git add <files>
     git commit -m "..."
     git push origin analyze_project_roadmap
     ```

---

## 3. TECH STACK UTAMA

| Bagian | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Framework** | Vue 3 (Composition API) | Menggunakan `<script setup>` secara murni |
| **Build Tool** | Vite 6.x + PWA | Menggunakan `vite-plugin-pwa` |
| **CSS Framework** | Tailwind CSS 3.x | Utilitas tata letak responsif |
| **UI Components** | DaisyUI 4.x | Komponen base (themes: light, dark, emerald) |
| **State Management**| Pinia | `authStore`, `appStore`, `landingPageCmsStore`, dll |
| **Routing** | Vue Router 4.x | History mode, dynamic auth & role guards |
| **Icons** | Lucide Vue Next | `lucide-vue-next` (impor eksplisit per ikon) |
| **Typography** | Plus Jakarta Sans / Inter | Font modern & berwibawa khas korporat |
| **QR Scanner** | html5-qrcode & native mediaDevices | Pemindai QR KTS Sholat dengan switch facingMode |
| **Spreadsheet** | Native XML Spreadsheet 2003 | Generator Excel di `excelReportGenerator.js` dengan formula asli |

---

## 4. STANDAR UI & DESIGN SYSTEM (ANTI-SLOP GUIDELINES)

> **ATURAN KERAS DESIGN SYSTEM**:
> Jangan membuat tag mentah `<button>` dengan inline class bertumpuk secara liar. Gunakan **Base Components** yang telah disediakan di `src/components/base/`.

### A. Katalog Base Components (`src/components/base/`)
1. **`BaseButton`** (`BaseButton.vue`):
   - Variant: `primary`, `secondary`, `accent`, `neutral`, `ghost`, `outline`, `error`, `success`.
   - Size: `xs`, `sm`, `md`, `lg`.
   - Mendukung prop `loading`, `block`, `disabled`, dan slot `#icon-left`, `#icon-right`.
2. **`BaseBadge`** (`BaseBadge.vue`):
   - Untuk status kehadiran, kategori santri, tag rombel, atau indikator verifikasi.
3. **`BaseCard`** (`BaseCard.vue`):
   - Kontainer konten wajib memiliki border tegas (`border-base-300`), surface solid, dan padding proporsional.
4. **`BaseInput` & `BaseSelect`** (`BaseInput.vue`, `BaseSelect.vue`):
   - Untuk seluruh field formulir dan filter tabel. Lengkap dengan label, hint, status error, dan slot ikon.
5. **`BaseModal`** (`BaseModal.vue`):
   - Untuk dialog konfirmasi, reset password, dan pratinjau dokumen cetak.
6. **`BaseTable`** (`BaseTable.vue`):
   - Komponen tabel terpadu dengan pagination, loading state, custom slots, dan horizontal scrolling.

### B. Palet Token Warna
- `primary`: `#0d9488` / `#047857` (Hijau zamrud / teal khas Pesantren Qomaruddin)
- `secondary`: `#0284c7` (Sky Blue)
- `accent`: `#f59e0b` (Amber Gold)
- `neutral`: `#1e293b` (Slate Dark)
- `base-100`: Permukaan kartu (putih bersih di light mode, slate gelap di dark mode).
- `base-200`: Latar belakang aplikasi (`#f8fafc` / `#f1f5f9`).
- `base-300`: Garis batas / border tegas (`#cbd5e1` / `#94a3b8`) untuk nuansa korporat terstruktur.

### C. Prinsip Anti-AI Slop (Wajib Dipatuhi!)
- **Dilarang keras menggunakan tanda em-dash (strip panjang)**. Gunakan tanda hubung biasa (`-`), kurung, atau titik dua.
- **Dilarang memakai borderless flat cards** di light mode. Kartu wajib memiliki batas visual (`border border-base-300`).
- **Jarak & Breathing Room**: Teks tidak boleh berdempetan (*mepet*) dengan dinding kartu. Berikan padding minimal `px-4 py-3.5` atau `p-5 sm:p-6`.
- **Dilarang membuat popup modal bersarang (nested popup modal)** untuk pemilihan/alokasi data besar (seperti memilih ratusan santri). Gunakan *inline full-page workspace* dengan pencarian instan dan tombol aksi yang jelas di bawah.
- **Mode Malam (Dark Mode) yang Berkarakter**:
  - Gunakan palet **Midnight Deep Obsidian** (`from-[#09151c] via-[#0c1f27] to-[#050f14]`) dengan aksen teks gradient (`from-emerald-300 via-teal-200 to-cyan-300`) dan tombol CTA glowing (`from-emerald-400 to-teal-500`).

---

## 5. DETAIL ARSITEKTUR & FITUR YANG TELAH SELESAI

### 1. Landing Page Publik PSB (`/pendaftaran`)
- Rute: `/pendaftaran` & `/pendaftaran/daftar`
- Hero zamrud bersusun dengan stats banner menempel (`-mt-14 sm:-mt-20`) tanpa gap berlebih.
- Konten profil lengkap, fasilitas 24 jam santri, testimoni alumni, alur pendaftaran 5 langkah, dan widget cek status registrasi / NIK instan.

### 2. Portal Calon Santri (`/portal-santri`)
- Formulir pendaftaran terstruktur 4 seksi: Data Diri, Data Registrasi, Prestasi Santri, dan Upload Berkas.
- Sinkron 1-to-1 dengan format database Buku Induk Santri.
- Fitur cetak formulir resmi dan cetak tanda terima berkas pendaftaran.

### 3. Modul Buku Induk Santri (`/modules/buku-induk/...`)
- Data Pokok Santri (`DataPokokListView.vue`) dengan filter kategori (VIP, Reguler, Biasa).
- Cetak KTS (Kartu Tanda Santri) dengan QR Code yang terhubung langsung ke pemindai absensi sholat.
- Master Data Lengkap: Guru/Ustadz (89 Asatidz), Kamar Asrama, Kelas Madin, Kelompok Belajar, dan Tahun Ajaran.

### 4. Modul Absensi & Kedisiplinan (`/modules/absensi/...`)
- **Dashboard Presensi (`DashboardAbsensiView.vue`)**:
  - Tampilan bersih tanpa bar simulasi buatan atau tombol header duplikat.
  - Membaca peran pengguna aktif langsung dari Pinia `authStore.user`:
    * Guru Madin: Melihat kartu "Jadwal Mengajar Anda Hari Ini" dengan tombol 1-klik presensi ke kelas.
    * Kepala Madin: Panel monitoring real-time persentase KBM malam ini dan daftar kelas terisi vs belum terisi, serta tombol sakelar ke jadwal ngajar pribadi.
    * Superadmin IT & Pengurus: 4 metrik utama, ikhtisar 3 kegiatan harian, pos scan sholat, dan santri izin aktif.
- **3 Jenis Presensi Terpadu**:
  1. **Absen Madin (`AbsenMadinView.vue`)**:
     - Presensi 39 kelas Sifir (Awal s/d Sadis).
     - Dukungan 1 guru mengampu 2 mapel sekaligus (`mapel_2`).
     - Pemisahan kelas Putra (PA) dan Putri (PI) dengan prioritas gender pengampu.
     - Alokasi santri format *full-page inline workspace* (bebas modal popup).
  2. **Absen Sholat Berjamaah (`AbsenSholatView.vue`)**:
     - Presensi 3 waktu sholat (Subuh, Maghrib, Isya').
     - Pemindai kamera QR Code KTS dengan sakelar putar kamera depan dan belakang (`facingMode`) serta penanganan lifecycle stream yang aman.
  3. **Absen Ngaji Kitab (`AbsenNgajiView.vue`)**:
     - Presensi pengajian kitab kuning & tahfidz sesi Subuh dan Sore.
     - Seleksi santri peserta dan ustadz pengampu dari database Buku Induk.
- **6 Master Absensi**:
  1. Master Mapel (`/modules/absensi/master/mapel`): 15 kitab diniyah.
  2. Master Kelas Madin (`/modules/absensi/master/kelas-madin`): 39 kelas Sifir PA/PI.
  3. Master Kelompok Belajar (`/modules/absensi/master/kelompok-belajar`): Tabel: Nama Kelompok, Kategori, Jumlah Santri, Mapel Aktif, Aksi.
  4. Master Jadwal Pelajaran (`/modules/absensi/master/jadwal-pelajaran`): Tabel: Mata Pelajaran, Guru Pengampu PA & PI, Susunan Jadwal KBM, Status, Aksi.
  5. Master Jadwal Ngaji (`/modules/absensi/master/jadwal-ngaji`): Jadwal sesi Ngaji Subuh & Sore.
  6. Master Jadwal Waktu Sholat (`/modules/absensi/master/jadwal-sholat`): Jadwal buka/tutup scan Subuh, Maghrib, Isya'.
- **Manajemen User Presensi Mandiri (`/modules/absensi/users`)**:
  - Halaman terisolasi khusus pengelolaan akun pengguna modul presensi.
  - Mendukung 6 peran: `SUPERADMIN_IT`, `PENGURUS_ABSENSI`, `GURU_MADIN`, `USTADZ_NGAJI`, `KEPALA_MADIN`, `PETUGAS_SHOLAT`.
  - Fitur 1-klik **"Login Akun"** instan untuk berpindah sesi aktif pengguna tanpa login ulang.
  - Auto-fill dari database Dewan Guru Buku Induk saat registrasi akun baru.
- **Rekapitulasi Presensi, Ekspor Excel & Cetak PDF (`/modules/absensi/rekapitulasi`)**:
  - Filter Mingguan, Bulanan, dan Semester/Tahunan.
  - Generator Excel Spreadsheet XML (`.xls`) di `src/utils/excelReportGenerator.js` dengan palet hijau emerald resmi dan rumus asli Excel (`=SUM`, `=ROUND`, `=IF`).
  - Pratinjau Dokumen Cetak resmi ber-Kop Surat **Pondok Pesantren Qomaruddin Bungah Gresik** (kolektif maupun rapor per-santri).
- **Perizinan Santri (`/modules/absensi/perizinan`)**:
  - Pengajuan izin keluar pondok / kesehatan santri yang otomatis mengunci status "IZIN" atau "SAKIT" pada presensi harian.

---

## 6. DAFTAR RUTE & FILE KOMPONEN LENGKAP

| Rute URL | Komponen View | Keterangan |
| :--- | :--- | :--- |
| `/` | `LandingPageView.vue` (redirect) | Pengalihan awal |
| `/pendaftaran` | `LandingPageView.vue` | Landing Page Publik PSB |
| `/pendaftaran/daftar` | `FormPendaftaranPublicView.vue` | Form Pendaftaran Publik Luar |
| `/portal-santri` | `PortalSantriView.vue` | Portal Calon Santri & Cetak Bukti |
| `/portal` | `PortalView.vue` | Portal Pemilihan Modul Utama |
| `/login` | `LoginView.vue` | Login Petugas / Santri |
| `/design-system` | `DesignSystemView.vue` | Showcase Base Components & Token |
| `/modules/buku-induk/dashboard` | `DashboardView.vue` | Dashboard Buku Induk |
| `/modules/buku-induk/santri` | `DataPokokListView.vue` | Data Pokok Santri (VIP, Reguler, Biasa) |
| `/modules/buku-induk/santri/:id` | `DetailSantriView.vue` | Lembar Rincian Santri Buku Induk |
| `/modules/buku-induk/santri/tambah`| `FormSantriView.vue` | Tambah Santri Baru Buku Induk |
| `/modules/buku-induk/mutasi` | `MutasiView.vue` | Kelola Mutasi Masuk/Keluar |
| `/modules/buku-induk/master/user` | `MasterUserView.vue` | Master User Admin |
| `/modules/buku-induk/master/guru` | `MasterGuruView.vue` | Master Data Guru/Ustadz (89 Asatidz) |
| `/modules/buku-induk/master/kamar`| `MasterKamarAsramaView.vue` | Master Kamar Asrama Santri |
| `/modules/buku-induk/master/kelas-madin`| `MasterKelasMadinView.vue` | Master Kelas Madin & Alokasi Santri |
| `/modules/buku-induk/master/kelompok`| `MasterKelompokBelajarView.vue` | Master Kelompok Belajar / Halaqah Kitab |
| `/modules/buku-induk/master/tahun-ajaran`| `MasterTahunAjaranView.vue` | Master Tahun Akademik |
| `/modules/buku-induk/set-data/status`| `SetDataStatusView.vue` | Set Status Santri Aktif/Nonaktif |
| `/modules/buku-induk/set-data/kelompok`| `SetDataKelompokView.vue` | Set Kelompok Kamar Santri |
| `/modules/pendaftaran/dashboard`| `DashboardPendaftaranView.vue` | Dashboard PSB Admin |
| `/modules/pendaftaran/verifikasi`| `VerifikasiPendaftarView.vue` | Verifikasi & Seleksi Berkas |
| `/modules/pendaftaran/akun` | `AkunPendaftarView.vue` | Akun Calon Santri |
| `/modules/pendaftaran/pengaturan`| `PengaturanSpmbView.vue` | Pengaturan Gelombang & Status |
| `/modules/pendaftaran/cms` | `CmsLandingPageView.vue` | CMS Pengaturan Landing Page |
| `/modules/absensi/dashboard` | `DashboardAbsensiView.vue` | Dashboard Presensi & Kedisiplinan Adaptif |
| `/modules/absensi/madin` | `AbsenMadinView.vue` | Absen Madin (Dual Mapel & PA/PI) |
| `/modules/absensi/sholat` | `AbsenSholatView.vue` | Absen Sholat QR KTS (Putar Kamera Depan/Belakang) |
| `/modules/absensi/ngaji` | `AbsenNgajiView.vue` | Absen Ngaji Kitab (Subuh & Sore) |
| `/modules/absensi/master/mapel` | `MasterMapelMadinView.vue` | 15 Kitab Diniyah Sifir Awal s/d Sadis |
| `/modules/absensi/master/kelas-madin` | `MasterKelasMadinView.vue` | 39 Kelas Sifir & Roster Alokasi Santri |
| `/modules/absensi/master/kelompok-belajar` | `MasterKelompokBelajarView.vue` | Kelompok Ngaji Subuh & Sore |
| `/modules/absensi/master/jadwal-pelajaran` | `MasterJadwalPelajaranView.vue` | Jadwal KBM Madin Dual Mapel |
| `/modules/absensi/master/jadwal-ngaji` | `MasterJadwalNgajiView.vue` | Jadwal Sesi Ngaji Subuh & Sore |
| `/modules/absensi/master/jadwal-sholat` | `MasterJadwalSholatView.vue` | Jadwal Pos Scan Subuh, Maghrib, Isya' |
| `/modules/absensi/users` | `MasterUserAbsensiView.vue` | Manajemen User Presensi & 1-Klik Login Akun |
| `/modules/absensi/perizinan` | `PerizinanSantriView.vue` | Kelola Surat Izin Keluar Pondok (SIP) |
| `/modules/absensi/rekapitulasi` | `RekapitulasiAbsensiView.vue` | Rekapitulasi Presensi, Excel Rumus & Cetak PDF |
| `/modules/absensi/pengaturan` | `PengaturanAbsensiView.vue` | Pengaturan Jam Sesi & Toleransi |
| `/modules/pembayaran/dashboard` | `DashboardPembayaranView.vue` | Dashboard Pembayaran Santri & Transaksi Hari Ini |
| `/modules/pembayaran/cek-tagihan` | `CekTagihanView.vue` | Cek Tagihan Matriks 12 Bulan (Jul-Jun) & Scan QR KTS |
| `/modules/pembayaran/transaksi/bayar` | `PembayaranSantriView.vue` | Transaksi Pembayaran Santri & Cetak Bukti Resmi |
| `/modules/pembayaran/transaksi` | `RiwayatTransaksiView.vue` | Riwayat Pembayaran, Cetak Ulang Bukti & Void |
| `/modules/pembayaran/tagihan-santri` | `TagihanSantriView.vue` | Daftar Tagihan Santri, Surat Tagihan Wali & Kirim WA |
| `/modules/pembayaran/tagihan` | `GenerateTagihanView.vue` | Generate Tagihan Massal Inline |
| `/modules/pembayaran/master/tarif` | `MasterTarifView.vue` | Master Tipe Pembayaran & Tarif VIP/Reguler/Biasa |
| `/modules/pembayaran/master/keringanan` | `MasterKeringananView.vue` | Keringanan & Beasiswa (Yatim, Berprestasi, Tahfidz, Anak Guru) |
| `/modules/pembayaran/laporan` | `LaporanKeuanganView.vue` | Laporan Harian, Pembayaran Bulanan (12 Bln) & Pembayaran Umum |
| `/modules/pembayaran/users` | `MasterUserKeuanganView.vue` | Manajemen User Pembayaran & 1-Klik Login Akun |

---

## 7. PREFERENSI USER & CATATAN KUNCI PENGEMBANGAN FASE 6 (AKADEMIK & RAPORT)

### A. Preferensi Wajib User (Berdasarkan Feedback Sesi Sebelumnya)
1. **100% Murni Frontend**:
   - Jangan membuat backend, API server, ataupun skrip migrasi database karena tugas developer khusus di sisi Frontend (Vue 3 SPA + PWA). Gunakan `src/mocks/*.json` + `src/services/*Service.js` + `localStorage`.
2. **UI Clean, Ringkas & Tanpa Elemen Redundan**:
   - **Hapus kotak/banner "Petugas Aktif" / "Sesi Login"** di dalam halaman modul karena nama pengguna login sudah tampil di header atas (`AppHeader.vue`).
   - **Jangan menduplikasi tombol menu sidebar** di pojok kanan header halaman.
   - **Teks deskripsi (*subtitle*) di bawah judul halaman dan kartu** harus singkat, padat, dan langsung pada intinya (maksimal 1 baris pendek).
   - **Jangan memunculkan popup modal** apabila informasi/tabel sudah langsung terlihat lengkap secara *inline* di halaman utama.
3. **Terminologi Pesantren yang Autentik**:
   - Hindari istilah ritel/komersial seperti "Kasir", "Loket", atau "Utang/Piutang" pada modul pembayaran santri. Gunakan istilah **Pembayaran Santri**, **Petugas Pembayaran**, dan **Tagihan Santri**.

### B. Acuan Awal Fase 6: Modul Akademik & Raport Madin / Tahfidz (`/modules/akademik`)
Ketika user meminta melanjutkan ke **Fase 6**, siapkan rancangan berbasis *Component-First* dan sinkronisasi data dari Buku Induk (`bukuIndukService.getAll()`) serta Master Mapel & Kelas Madin (`absensiService`):
1. **Dashboard Akademik & Tahfidz**: Ringkasan progres input nilai semester aktif, statistik tahfidz santri, dan status kelengkapan raport per kelas Sifir.
2. **Penilaian Mapel Diniyah & Ujian Semester**: Input nilai harian, sorogan kitab, ujian lisan (*ikhtibar syafahi*), dan ujian tulis per kelas Sifir & Mapel.
3. **Buku Mutaba'ah Tahfidz Al-Qur'an**: Pencatatan setoran hafalan harian (Juz, Surat, Ayat, Predikat Lancar/Mutqin/Muroja'ah).
4. **Cetak Raport Madrasah Diniyah & Ekspor Excel**: Pratinjau cetak raport resmi ber-Kop Surat Pondok Pesantren Qomaruddin Bungah Gresik serta rekap nilai Excel berumus asli (`excelReportGenerator.js`).
5. **User Akademik Mandiri**: Pemisahan akun petugas/wali kelas akademik dengan 1-klik Login Akun.

---

## 8. CHECKLIST SEBELUM MENUTUP PERCAKAPAN / SESI

- [ ] Jalankan `npm run build` dan pastikan sukses (exit code 0).
- [ ] Sinkronkan file yang diubah ke `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok`.
- [ ] Lakukan commit dan push ke git repository (kedua repositori: real dev dan worktree).
- [ ] Laporkan ringkasan pengerjaan kepada user dengan bahasa yang ramah, sopan, dan terstruktur.
