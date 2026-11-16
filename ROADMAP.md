# ROADMAP PENGEMBANGAN SISTEM INFORMASI PONDOK TERPADU
## Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik)

Dokumen ini memuat peta jalan (*roadmap*) pengembangan menyeluruh, rekapitulasi capaian fitur yang telah diselesaikan (*completed milestones*), serta prioritas modul berikutnya yang siap dikerjakan.

---

## Ringkasan Status Proyek (Progress Tracker)

| Fase | Modul / Cakupan | Status | Rincian Utama |
| :--- | :--- | :---: | :--- |
| **Fase 1** | Fondasi Arsitektur & Prototype Design System | **SELESAI (100%)** | Vue 3, Vite PWA, Pinia, DaisyUI 4, Base Components, Dark Mode Obsidian |
| **Fase 2** | Modul Buku Induk Santri (`BUKU_INDUK`) | **SELESAI (100%)** | Data Pokok, Detail Dossier, Mutasi, Master Terpadu, Set Data, Sinkronisasi |
| **Fase 3** | Modul Penerimaan Santri Baru (`PENDAFTARAN`) | **SELESAI (100%)** | Landing Page Publik, Portal Calon Santri, Verifikasi Berkas, CMS Web, Pengaturan PSB |
| **Fase 4** | Modul Absensi & Kedisiplinan (`ABSENSI`) | **SELESAI (100%)** | 3 Jenis Absen: Absen Madin, Absen Sholat, Absen Ngaji, Perizinan Santri, Rekapitulasi |
| **Fase 5** | Modul Pembayaran & Keuangan Santri (`PEMBAYARAN`) | **SELANJUTNYA (Prioritas Utama)** | Kategori Santri (VIP, Reguler, Biasa), Tagihan SPP/Syahriah, Kasir, Kwitansi |
| **Fase 6** | Modul Akademik & Raport Madin / Tahfidz | **TERENCANA** | Penilaian Mapel Diniyah, Ujian Semester, Setoran Hafalan Al-Qur'an, Cetak Raport |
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
- [x] **Detail Lembar Buku Induk & Cetak Arsip**:
  - Tampilan dossier digital santri mencakup biodata diri, orang tua/wali, riwayat pendidikan, asrama, dan dokumen pendukung.
  - Fitur cetak arsip lembar buku induk resmi siap cetak (A4 format).
- [x] **Mutasi Santri (`/modules/buku-induk/mutasi`)**:
  - Pencatatan santri mutasi masuk, mutasi keluar, dan pencetakan surat keterangan mutasi.
- [x] **Master Data Terpadu**:
  - **Master User Admin**: Manajemen akun petugas (kolom login terakhir dibersihkan agar antarmuka ringkas).
  - **Master Guru / Asatidz**: Daftar dewan guru madin dan pembina kitab.
  - **Master Tahun Ajaran**: Pengelolaan tahun ajaran aktif, dilengkapi tombol **Hapus** pada menu aksi.
  - **Master Kamar Asrama**: Komplek Al-Fattah, Al-Ghazali, Khadijah.
  - **Master Kelas Madin**: Menu terpisah dengan fitur *bulk assignment* (penempatan santri massal) yang otomatis tersinkron ke formulir dan tabel data santri.
  - **Master Kelompok Belajar / Halaqah Kitab**: Menu mandiri untuk alokasi santri halaqah kajian kitab kuning & tahfidz (kolom pembina & tempat telah dibersihkan, tampilan lebar penuh tanpa batasan sempit).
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
- [x] Terdaftar di Portal Modul Terpadu dengan lencana `Presensi & Disiplin` dan dynamic sidebar navigation.
- [x] **Dashboard Presensi & Kedisiplinan (`/modules/absensi/dashboard`)**:
  - 3 Kartu statistik performa kehadiran: Absen Madin (98%), Absen Sholat (96%), dan Absen Ngaji (97%).
  - Jadwal sesi wajib harian dengan status langsung (*Selesai*, *Berlangsung*, *Menunggu*) dan tombol cepat pencatatan.
  - Pemantauan khusus santri sakit di poskestren, izin resmi, dan alpha.
- [x] **3 Jenis Absensi Utama (Khusus Alur Pondok Pesantren)**:
  1. **Absen Madin (`/modules/absensi/madin`)**:
     - Presensi Madrasah Diniyah (Diniyah Sore & Diniyah Pagi/Wustho).
     - Filter berbasis **Kelas Madin** (*Sifir Awal, 1 Ula, 1 Wustho, dll.*).
     - Kolom catatan materi pelajaran / keaktifan diniyah per santri.
  2. **Absen Sholat (`/modules/absensi/sholat`)**:
     - Presensi Sholat Fardhu Berjamaah 5 Waktu (*Shubuh, Ashar, Maghrib, Isya*) di Masjid Jami' dan apel malam santri mukim.
     - Filter berbasis **Komplek Asrama & Kamar Santri** serta gender (PA/PI).
     - Kolom catatan ketertiban / uzur syar'i / masbuq di saf.
  3. **Absen Ngaji (`/modules/absensi/ngaji`)**:
     - Presensi Pengajian Kitab Kuning Ba'da Maghrib, Tahfidz Al-Qur'an Ba'da Shubuh, dan Bimbingan Pegon Ba'da Ashar.
     - Filter terhubung langsung dengan **Kelompok Belajar / Halaqah Kitab**.
     - Kolom input capaian bab / halaman kitab yang dikaji santri dan catatan musyrif.
  - Tersedia **Top Tab Switcher 1-Klik** di ketiga halaman untuk berpindah cepat antar absensi.
  - Tombol cepat **"Tandai Semua Hadir"** dan **Sticky Bottom Bar** untuk simpan instan ke penyimpanan data.
- [x] **Perizinan Santri & Keluar Masuk (`/modules/absensi/perizinan`)**:
  - Pengelolaan surat izin pulang santri, dispensasi berobat, dan sambang wali.
  - Pemilihan santri otomatis tersambung dari database Buku Induk.
  - Pratinjau cetak resmi **Surat Izin Keluar Pondok (SIP)** berkop resmi Pondok Pesantren Qomaruddin.
  - Aksi konfirmasi santri kembali ke pondok untuk memulihkan status kehadiran.
- [x] **Rekapitulasi Kehadiran (`/modules/absensi/rekapitulasi`)**:
  - Akumulasi total sesi pertemuan, jumlah H, S, I, A, persentase kehadiran, dan kategori disiplin santri (*Sangat Baik*, *Baik*, *Peringatan*).
  - Filter kategori (*Semua Absen*, *Absen Madin*, *Absen Sholat*, *Absen Ngaji*).
  - Ekspor laporan presensi santri ke format CSV / Excel.
- [x] **Pengaturan Presensi (`/modules/absensi/pengaturan`)**:
  - Konfigurasi jam operasional jadwal wajib santri.
  - Toleransi menit keterlambatan dan batas waktu buka presensi.
  - Integrasi aturan sanksi alpha dan notifikasi WhatsApp wali santri.

---

## 2. Fase Berikutnya (Upcoming Milestones & Prioritas Utama)

### 🚀 FASE 5: Modul Pembayaran & Keuangan Santri (`/modules/pembayaran`)
*Menindaklanjuti kategori santri (VIP, REGULER, BIASA) yang telah disiapkan pada Buku Induk.*

1. **Dashboard Keuangan Pesantren**:
   - Total penerimaan SPP/Syahriah bulan berjalan.
   - Sisa piutang / tunggakan santri per jenjang & kamar.
   - Grafik arus kas pemasukan harian dan metode pembayaran terfavorit.
2. **Master Tarif & Pos Pembayaran**:
   - Pengaturan tarif tagihan berkala berdasarkan **Kategori Santri**:
     - **Santri VIP**: Tarif fasilitas kamar ber-AC, katering khusus, laundry terpadu, madin reguler.
     - **Santri Reguler**: Tarif standar asrama mukim, makan 3x sehari, madin, dan listrik.
     - **Santri Biasa / Non-Mukim**: Tarif madin & iuran pengembangan pesantren.
   - Pos pembayaran lain: Uang Gedung/Pangkal, Biaya Kitab Kuning, Seragam, Ujian Semester, dan Iuran Kesehatan (Poskestren).
3. **Billing & Pembuatan Tagihan Santri**:
   - Pembuatan invoice / tagihan bulanan massal (*bulk billing generator*) per tahun ajaran aktif.
   - Diskon beasiswa / keringanan santri berprestasi atau yatim piatu.
4. **Kasir Loket Pesantren & Transaksi Pembayaran**:
   - Pencatatan setoran tunai santri/wali di loket administrasi.
   - Dukungan pembayaran non-tunai (Transfer Bank, QRIS, Virtual Account).
   - Cetak Kwitansi Resmi Pembayaran Pesantren dengan nomor seri unik dan tanda tangan bendahara.
5. **Riwayat Transaksi & Buku Piutang (Tunggakan)**:
   - Pemantauan santri yang belum melunasi kewajiban syahriah.
   - Cetak Surat Tagihan / Pemberitahuan Tunggakan untuk wali santri.
   - Ekspor rekapitulasi keuangan kas pesantren (Excel / PDF).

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
