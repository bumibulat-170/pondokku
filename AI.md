# PANDUAN PENGEMBANGAN AI - SISTEM INFORMASI PONDOK PESANTREN QOMARUDDIN

> **PETUNJUK CEPAT UNTUK AI AGENT BARU**:
> Dokumen handover dan operasional arsitektur terlengkap untuk AI Agent berada di **[AI_HANDOVER.md](AI_HANDOVER.md)**, peta jalan proyek di **[ROADMAP.md](ROADMAP.md)**, dan aturan developer di **[agent.md](agent.md)**.
> Silakan baca dokumen tersebut secara menyeluruh sebelum menulis atau mengubah kode apa pun.

---

## 1. RUANG LINGKUP PROYEK (WAJIB DIPATUHI)

- **100% Murni Frontend (Vue 3 SPA + PWA)**: Jangan membuat kode backend, server API, maupun database server karena backend bukan ruang lingkup tugas developer ini.
- Seluruh data dikelola melalui mock JSON di `src/mocks/` dan *Service Layer* di `src/services/` dengan persistensi `localStorage` serta amplop respons standar `{ status, code, message, data }` (siap disambungkan ke REST API oleh tim backend pada tahap integrasi).

---

## 2. STATUS MODUL TERKINI (Fase 1 s/d Fase 6)

- **Fase 1 (Design System & Fondasi)**: **100% Selesai**. Vue 3 Composition API (`<script setup>`), Vite PWA, Pinia, DaisyUI 4, Base Components (`@/components/base`), Mode Midnight Deep Obsidian.
- **Fase 2 (Buku Induk Santri - `BUKU_INDUK`)**: **100% Selesai**. Data Pokok (VIP, Reguler, Biasa), Dossier Santri, Cetak KTS (QR Code `KTS-PPQ-<NIS>`), Mutasi, Master Guru (89 Asatidz), Master Kamar, Master Tahun Ajaran.
- **Fase 3 (Penerimaan Santri Baru - `PENDAFTARAN` / PSB)**: **100% Selesai**. Landing Page Publik PSB (`/pendaftaran`), Portal Calon Santri (`/portal-santri`), Verifikasi Berkas & Migrasi Santri (`/modules/pendaftaran/verifikasi`), Pengaturan PSB, CMS Landing Page.
- **Fase 4 (Absensi & Kedisiplinan - `ABSENSI`)**: **100% Selesai**.
  - Dashboard Presensi bersih & adaptif (`authStore.user`).
  - 3 Alur Presensi: **Absen Madin** (Dual Mapel, PA/PI, inline workspace), **Absen Sholat** (QR KTS kamera depan/belakang), **Absen Ngaji** (Subuh & Sore).
  - 6 Master Absensi, Perizinan Santri, Rekapitulasi (Excel rumus & Cetak PDF resmi), serta **User Presensi** (`/modules/absensi/users`) dengan 1-klik Login Akun.
- **Fase 5 (Pembayaran Santri - `PEMBAYARAN`)**: **100% Selesai**.
  - **Dashboard Pembayaran Santri** (`/modules/pembayaran/dashboard`): Status WhatsApp Online, 8 kartu ringkasan (Tahun Ajaran, Semester, Kelas, Santri Aktif, Anak Yatim/Kurang Mampu, Berprestasi, Tahfidz, Putra/Putri Guru), tabel **Transaksi Pembayaran Hari Ini**, tren penerimaan 7 hari, dan realisasi VIP/Reguler/Biasa.
  - **Cek Tagihan** (`/modules/pembayaran/cek-tagihan`): Pencarian santri & Scan QR KTS, langsung menampilkan matriks 12 bulan (`Jul-Jun`) inline tanpa popup redundan, tagihan umum, tombol Kirim Tagihan WA, dan Lanjut Pembayaran Santri.
  - **Transaksi Pembayaran Santri** (`/modules/pembayaran/transaksi/bayar`): Alur 3 seksi (1. Pilih Santri, 2. Pembayaran Sekarang dengan tabel Tagihan/Diskon/Total/Nominal Bayar/Keterangan, 3. Lakukan Pembayaran) + Cetak Bukti Pembayaran Resmi ber-Kop PP. Qomaruddin & terbilang otomatis.
  - **Riwayat Pembayaran** (`/modules/pembayaran/transaksi`): Arsip bukti pembayaran, cetak ulang, ekspor Excel, dan pembatalan (Void).
  - **Tagihan Santri** (`/modules/pembayaran/tagihan-santri` & `/modules/pembayaran/tagihan`): Daftar santri dengan sisa tagihan (Cetak Surat Tagihan Wali, Kirim WA, Ekspor Excel) serta Generate Tagihan Massal inline.
  - **Laporan 3 Tab** (`/modules/pembayaran/laporan`): Harian (Excel rumus & PDF resmi), Pembayaran Bulanan (matriks 12 bulan), dan Pembayaran Umum.
  - **Master Pembayaran**: Tipe Pembayaran & Tarif (`VIP`, `REGULER`, `BIASA`), Keringanan & Beasiswa (4 kelompok: Yatim/Kurang Mampu, Berprestasi, Tahfidz, Putra/Putri Guru), dan **User Pembayaran** (`/modules/pembayaran/users`) dengan 1-klik Login Akun.
- **Fase 6 (Akademik & Raport Madin / Tahfidz - `AKADEMIK`)**: **PRIORITAS UTAMA BERIKUTNYA**.
  - Penilaian Mapel Diniyah, Ujian Semester (Lisan & Tulis), Buku Mutaba'ah Setoran Tahfidz Al-Qur'an, dan Cetak Raport Madrasah Diniyah resmi.

---

## 3. ATURAN KERJA & DUAL-WORKSPACE PROTOCOL

1. **Worktree Pengembangan**:  
   `C:\Users\Nobita\.gemini\antigravity\worktrees\Buku Induk Pondok\fase5_modul_keuangan` (atau worktree aktif sesuai fase berjalan)
2. **Direktori Proyek Nyata Developer**:  
   `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok` (branch: `master` dan `main`)
3. **Setiap Selesai Modifikasi File**:
   - Jalankan `npm run build` (wajib exit code 0 tanpa error).
   - Salin seluruh file yang diubah/ditambahkan ke `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok\...`.
   - Lakukan commit & push pada real dev directory (`origin master` dan `origin master:main`).
   - Lakukan commit & push pada worktree branch aktif.

---

## 4. STRICT ANTI-SLOP & PREFERENSI UI/UX USER (WAJIB!)

- **DILARANG KERAS menggunakan tanda em-dash (strip panjang)**. Gunakan tanda hubung biasa (`-`), tanda kurung, atau titik dua.
- **WAJIB Component-First**: Gunakan komponen dari `@/components/base/` (`BaseButton`, `BaseBadge`, `BaseCard`, `BaseInput`, `BaseSelect`, `BaseModal`, `BaseTable`, `BaseActionMenu`). Jangan menulis tag HTML mentah seperti `<button class="btn btn-primary">`.
- **UI Clean & Minimalis (Instruksi Langsung User)**:
  - **Hapus kotak/banner "Petugas Aktif" atau "Sesi Login Saat Ini"** di dalam halaman modul karena nama user login sudah tampil di top bar header.
  - **Hindari tombol duplikasi menu sidebar** di header halaman (misalnya tombol pintasan yang sudah jelas ada di menu samping).
  - **Persingkat teks deskripsi (*subtitle*)** di bawah judul halaman dan kartu menjadi 1 kalimat pendek yang langsung pada intinya.
  - **Jangan buat popup modal redundan** jika informasi sudah terlihat lengkap secara *inline* di halaman utama (serta dilarang membuat nested popup modal untuk seleksi data besar).
  - **Terminologi Pesantren yang Tepat**: Pada modul pembayaran santri, **jangan gunakan istilah "Kasir", "Loket", maupun "Utang / Piutang"** (karena ini administrasi pendidikan santri, bukan toko/pembelanjaan). Gunakan istilah **Pembayaran Santri**, **Petugas Pembayaran**, dan **Tagihan Santri**.
- **Pemisahan Data**: File `.vue` tidak boleh mengimpor file `.json` langsung. Gunakan *Service Layer* di `src/services/`.
