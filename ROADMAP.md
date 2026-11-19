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
| **Fase 5** | Modul Pembayaran & Keuangan Santri (`PEMBAYARAN`) | **SELESAI (100%)** | Tarif VIP/Reguler/Biasa, Bulk Billing, Loket Kasir & QR KTS, Kwitansi Resmi, Buku Piutang, Laporan Excel/PDF, User Keuangan |
| **Fase 6** | Modul Akademik & Raport Madin / Tahfidz | **SELANJUTNYA (Prioritas Utama)** | Penilaian Mapel Diniyah, Ujian Semester, Setoran Hafalan Al-Qur'an, Cetak Raport |
| **Fase 7** | Modul Kamtib, Poin Pelanggaran & Takzir | **TERENCANA** | Buku Saku Pelanggaran, Poin Kedisiplinan, Surat Panggilan Wali, Catatan Takzir |
| **Fase 8** | Integrasi Backend REST API & Multi-Tenant DB | **TERENCANA** | Sambungan Service Layer ke API Laravel/Node.js, Autentikasi JWT/Sanctum |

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

## 2. Fase Berikutnya (Upcoming Milestones & Prioritas Utama)

### ✅ FASE 5: Modul Pembayaran & Keuangan Santri (`/modules/pembayaran`) - SELESAI (100%)
*Menindaklanjuti kategori santri (VIP, REGULER, BIASA) yang telah disiapkan pada Buku Induk.*

- [x] **Dashboard Keuangan Pesantren (`/modules/pembayaran/dashboard`)**:
  - Total kas masuk hari ini, akumulatif kas masuk, sisa piutang, dan rasio kolektibilitas.
  - Grafik arus kas harian 7 hari terakhir, realisasi per kategori (VIP, Reguler, Biasa), dan distribusi metode pembayaran.
- [x] **Master Tarif & Pos Pembayaran (`/modules/pembayaran/master/tarif`)**:
  - Ringkasan paket bulanan otomatis untuk Santri VIP, Reguler, dan Biasa + CRUD pos biaya insidental/tahunan.
- [x] **Beasiswa & Keringanan Santri (`/modules/pembayaran/master/keringanan`)**:
  - Diskon persentase (%) dan nominal tetap (Rp) terhubung otomatis ke penerbitan tagihan.
- [x] **Billing & Pembuatan Tagihan Santri (`/modules/pembayaran/tagihan`)**:
  - Generator tagihan massal (*bulk billing generator*) berformat *full-page inline workspace* dengan anti-duplikat otomatis.
- [x] **Kasir Loket Pesantren & Kwitansi Resmi (`/modules/pembayaran/kasir`)**:
  - Pencarian nama/NIS santri dan pemindai kamera QR KTS, dukungan pembayaran Lunas & Cicilan, metode Tunai / Transfer / QRIS / VA, serta Cetak Kwitansi Resmi ber-Kop Surat PP. Qomaruddin & terbilang otomatis.
- [x] **Riwayat Transaksi (`/modules/pembayaran/transaksi`) & Buku Piutang (`/modules/pembayaran/tunggakan`)**:
  - Cetak ulang kwitansi, Void transaksi dengan pengembalian saldo tagihan, Cetak Surat Tagihan Resmi wali santri, pengingat WhatsApp, dan ekspor Excel piutang berumus asli.
- [x] **Laporan Keuangan (`/modules/pembayaran/laporan`) & User Keuangan (`/modules/pembayaran/users`)**:
  - Laporan kas masuk harian/bulanan/tahunan (Excel rumus & Cetak PDF resmi) serta manajemen user keuangan dengan 1-klik Login Akun.

---

### 📚 FASE 6: Modul Akademik & Raport Madin / Tahfidz (`/modules/akademik`)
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
