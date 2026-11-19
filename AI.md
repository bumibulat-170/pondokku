# PANDUAN PENGEMBANGAN AI - SISTEM INFORMASI PONDOK PESANTREN QOMARUDDIN

> **PETUNJUK CEPAT UNTUK AI AGENT BARU**:
> Dokumen handover dan operasional arsitektur terlengkap untuk AI Agent berada di **[AI_HANDOVER.md](file:///C:/Users/Nobita/.gemini/antigravity/worktrees/Buku%20Induk%20Pondok/analyze_project_roadmap/AI_HANDOVER.md)** dan aturan developer di **[agent.md](file:///C:/Users/Nobita/.gemini/antigravity/worktrees/Buku%20Induk%20Pondok/analyze_project_roadmap/agent.md)**.
> Silakan baca dokumen tersebut untuk memahami seluruh modul, arsitektur, Design System, serta aturan sinkronisasi git dua repository.

---

## 1. STATUS MODUL TERKINI (Fase 1 s/d Fase 5)

- **Fase 1 (Design System & Fondasi)**: **100% Selesai**. Vue 3 Composition API (`<script setup>`), Vite PWA, Pinia, DaisyUI 4, Base Components (`@/components/base`), Mode Midnight Deep Obsidian.
- **Fase 2 (Buku Induk Santri - `BUKU_INDUK`)**: **100% Selesai**. Data Pokok (VIP, Reguler, Biasa), Dossier Santri, Cetak KTS (QR Code), Mutasi, Master Guru (89 Asatidz), Master Kamar, Master Kelas, Master Kelompok.
- **Fase 3 (Penerimaan Santri Baru - `PENDAFTARAN` / PSB)**: **100% Selesai**. Landing Page Publik PSB (`/pendaftaran`), Portal Calon Santri (`/portal-santri`), Verifikasi Berkas & Migrasi Santri (`/modules/pendaftaran/verifikasi`), CMS Landing Page.
- **Fase 4 (Absensi & Kedisiplinan - `ABSENSI`)**: **100% Selesai**.
  - Dashboard Presensi bersih & adaptif (terkoneksi langsung ke profil `authStore.user`).
  - 3 Alur Presensi: **Absen Madin** (Dual Mapel, PA/PI, inline roster workspace tanpa popup bersarang), **Absen Sholat** (QR KTS dengan sakelar kamera depan/belakang), **Absen Ngaji** (Subuh & Sore terintegrasi Buku Induk).
  - 6 Master Absensi (Mapel, Kelas Madin, Kelompok Belajar, Jadwal Pelajaran, Jadwal Ngaji, Jadwal Sholat).
  - Menu khusus **User Presensi** (`/modules/absensi/users`) dengan 6 peran presensi dan fitur 1-klik **"Login Akun"** instan.
  - Rekapitulasi Presensi Mingguan, Bulanan, Tahunan dengan generator Excel Spreadsheet XML (`src/utils/excelReportGenerator.js`) berpenampilan hijau emerald dan rumus native Excel (`=SUM`, `=ROUND`, `=IF`), serta modal pratinjau Dokumen Cetak resmi ber-Kop Surat **Pondok Pesantren Qomaruddin Bungah Gresik** (kolektif dan per-santri).
- **Fase 5 (Pembayaran & Keuangan Santri - `PEMBAYARAN`)**: **PRIORITAS UTAMA BERIKUTNYA**.
  - Tagihan SPP / Syahriah bulanan berjenjang kategori santri (VIP, Reguler, Biasa).
  - Uang Asrama, Katering, Madin.
  - Kasir Pembayaran, Cetak Kwitansi Resmi, Laporan Kas Masuk.

---

## 2. ATURAN KERJA & DUAL-WORKSPACE PROTOCOL

1. **Worktree Pengembangan**:  
   `C:\Users\Nobita\.gemini\antigravity\worktrees\Buku Induk Pondok\analyze_project_roadmap` (branch: `analyze_project_roadmap`)
2. **Direktori Proyek Nyata Developer**:  
   `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok` (branch: `master` dan `main`)
3. **Setiap Selesai Modifikasi File**:
   - Jalankan `npm run build` (wajib exit code 0 tanpa error).
   - Salin file ke direktori proyek nyata `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok\...`.
   - Lakukan commit & push pada real dev directory (`origin master` dan `origin master:main`).
   - Lakukan commit & push pada worktree directory (`origin analyze_project_roadmap`).

---

## 3. STRICT ANTI-SLOP & CODE CONVENTIONS

- **DILARANG KERAS menggunakan tanda em-dash (strip panjang)**. Gunakan tanda hubung biasa (`-`), tanda kurung, atau titik dua.
- **WAJIB Component-First**: Gunakan komponen dari `@/components/base/` (`BaseButton`, `BaseBadge`, `BaseCard`, `BaseInput`, `BaseSelect`, `BaseModal`, `BaseTable`). Jangan menulis tag HTML mentah seperti `<button class="btn btn-primary">`.
- **DILARANG membuat popup modal bersarang (nested popup modal)** untuk data besar. Gunakan *inline full-page workspace*.
- **Pemisahan Data**: File `.vue` tidak boleh mengimpor file json langsung. Gunakan *Service Layer* di `src/services/`.
