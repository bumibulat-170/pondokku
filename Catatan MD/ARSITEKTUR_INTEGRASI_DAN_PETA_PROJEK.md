# ARSITEKTUR SPESIFIKASI SISTEM, PETA LETAK PROJEK & INTEGRASI LINTAS MODUL
## Sistem Informasi Terpadu Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik)

> **Tujuan Dokumen Ini:**
> Catatan khusus ini disusun sebagai **Buku Panduan Utama (Master Blueprint)** bagi Tim Backend maupun Developer baru agar memahami secara utuh:
> 1. Letak seluruh folder dan file di dalam proyek Frontend Vue 3 ini.
> 2. Arsitektur spesifikasi teknis (Router, State Pinia, Service Layer, Keamanan HTTP/CSRF/Refresh Token, dan Utilitas).
> 3. Peta sambungan (*cross-module integration*) yang memperlihatkan persis di file mana saja antar-modul saling terhubung.
> 4. Pemetaan seluruh kunci `localStorage` frontend ke tabel database backend, serta urutan pembuatan tabel/migrasi agar seluruh *Foreign Key* valid tanpa konflik.

---

## 1. Spesifikasi Arsitektur & Tech Stack Aktual (`package.json`)

Proyek ini dibangun **100% Murni Frontend (Decoupled SPA + PWA)** yang siap disambungkan ke REST API Backend (Laravel / NestJS / Express / Go / Spring Boot) dengan kontrak amplop JSON standar.

| Lapisan | Teknologi & Versi (`package.json`) | Peran dalam Sistem |
| :--- | :--- | :--- |
| **Core Framework** | Vue `^3.5.13` (Composition API `<script setup>`) | Seluruh UI & reaktivitas komponen |
| **Build Tool & PWA** | Vite `^6.1.0` + `vite-plugin-pwa ^0.21.1` | Bundling modul dinamis, precache offline, manifest PWA |
| **Routing** | Vue Router `^4.5.0` | History mode, Auth Guard, RBAC Role Guard, Chunk Error Recovery |
| **State Management** | Pinia `^2.3.1` | `authStore`, `appStore`, `landingPageCmsStore` |
| **HTTP Client** | Axios `^1.7.9` (`src/services/api.js`) | Bearer Token, Anti-CSRF `X-XSRF-TOKEN`, Silent Refresh Queue 401, Error Normalization |
| **UI & Styling** | Tailwind CSS `^3.4.17` + DaisyUI `^4.12.23` | Semantic theme Light & Dark Mode (Midnight Deep Obsidian) |
| **Ikonografi** | `lucide-vue-next ^0.475.0` | Ikon eksplisit per komponen |
| **Ekspor Excel & Cetak** | `src/utils/excelReportGenerator.js` + `window.print()` | Generator Excel XML 2003 berumus asli (`=SUM`, `=ROUND`, `=IF`, `=AVERAGE`) & pratinjau cetak A4 ber-Kop PP. Qomaruddin |
| **QR Code KTS** | Format `KTS-PPQ-<NIS>` + kamera native `mediaDevices` | Cetak KTS di Buku Induk -> Scan di Absen Sholat, Cek Tagihan & Pembayaran Santri |

---

## 2. Peta Lengkap Struktur Folder & Letak Projek

### A. Struktur Direktori Root & Dokumentasi
```text
Buku Induk Pondok/
├── Catatan MD/                                     # Pusat seluruh dokumen acuan proyek & arsitektur
│   ├── ARSITEKTUR_INTEGRASI_DAN_PETA_PROJEK.md     # (Dokumen ini) Peta projek & integrasi lintas modul
│   ├── AI_HANDOVER.md                              # Handover operasional proyek
│   ├── AI.md / agent.md / ROADMAP.md / PRD.md      # Panduan developer & peta jalan Fase 1 - 8
│   └── PANDUAN_INTEGRASI_BACKEND.md                # Spesifikasi envelope API, CORS & .env
├── Model Database Modul Buku Induk/
│   └── MODEL_DATABASE_BUKU_INDUK.md                # Blueprint 9 tabel Modul Buku Induk
├── Model Database Modul Pendaftaran/
│   └── MODEL_DATABASE_PENDAFTARAN.md               # Blueprint 12 tabel Modul Pendaftaran (PSB & CMS)
├── Model Database Modul Absensi/
│   └── MODEL_DATABASE_ABSENSI.md                   # Blueprint 15 tabel Modul Absensi (6 Master + 3 Presensi)
├── Model Database Modul Pembayaran/
│   └── MODEL_DATABASE_PEMBAYARAN.md                # Blueprint 8 tabel Modul Pembayaran Santri
├── docs/                                           # Dokumentasi arsitektur & spesifikasi dasar
├── public/                                         # Aset statis publik (ikon, logo)
├── src/                                            # Seluruh kode sumber Frontend Vue 3
├── .env / .env.example                             # Konfigurasi VITE_API_BASE_URL & VITE_ENABLE_MOCK
├── package.json / vite.config.js / tailwind.config.js
```

### B. Peta Lengkap Direktori Kode Sumber (`src/`)

| Folder / File | Isi & Tanggung Jawab |
| :--- | :--- |
| `src/main.js`, `src/App.vue` | Entry point aplikasi, registrasi Pinia & Vue Router |
| `src/router/index.js` | Pusat seluruh rute publik, auth, portal, dan 4 modul + Navigation Guards (Auth, RBAC, Title, Chunk Reload) |
| `src/components/base/` | 9 komponen UI wajib (`BaseButton`, `BaseInput`, `BaseSelect`, `BaseCard`, `BaseTable`, `BaseModal`, `BaseBadge`, `BaseBreadcrumb`, `BaseActionMenu`) |
| `src/components/layout/` | `MainLayout.vue`, `AppSidebar.vue` (sidebar dinamis per modul), `AppHeader.vue` (breadcrumb, theme toggle, notifikasi, profil user) |
| `src/stores/` | `authStore.js` (token, refreshToken, user, RBAC `hasRole`/`hasPermission`), `appStore.js` (theme, sidebar, activeModule, sidebarMenus), `landingPageCmsStore.js` (14 blok CMS Landing Page PSB) |
| `src/services/` | **Jembatan Tunggal ke Backend API:** `api.js` (Axios Client), `authService.js`, `portalService.js`, `bukuIndukService.js`, `pendaftaranService.js`, `absensiService.js`, `pembayaranService.js` |
| `src/mocks/` | 9 file JSON kontrak data sementara (`auth.json`, `portal-modules.json`, `module-menus.json`, `buku-induk.json`, `santri-madin.json`, `guru.json`, `pendaftaran.json`, `absensi.json`, `pembayaran.json`) |
| `src/utils/` | `storage.js` (safe localStorage), `security.js` (sanitasi XSS `sanitizeObject`, baca cookie `XSRF-TOKEN`), `throttle.js`, `formatCurrency.js` (`formatRupiah`, `terbilangRupiah`), `imageHelper.js`, `excelReportGenerator.js` |
| `src/views/auth/LoginView.vue` | Halaman login petugas (`/login`) |
| `src/views/portal/PortalView.vue` | Halaman pemilihan 4 modul sesuai role (`/portal`) |
| `src/views/modules/buku-induk/` | 13 halaman: `DashboardView`, `DataPokokListView`, `DetailSantriView`, `FormSantriView`, `MutasiView`, `CetakKtsView`, `CetakView`, `master/` (`MasterUserView`, `MasterGuruView`, `MasterTahunAjaranView`, `MasterKamarAsramaView`), `set-data/` (`SetDataStatusView`, `SetDataKelompokView`) |
| `src/views/modules/pendaftaran/` | 8 halaman: `LandingPageView`, `FormPendaftaranPublicView`, `PortalSantriView`, `DashboardPendaftaranView`, `AkunPendaftarView`, `VerifikasiPendaftarView`, `PengaturanSpmbView`, `CmsLandingPageView` |
| `src/views/modules/absensi/` | 14 halaman: `DashboardAbsensiView`, `AbsenMadinView`, `AbsenSholatView`, `AbsenNgajiView`, `PerizinanSantriView`, `RekapitulasiAbsensiView`, `PengaturanAbsensiView`, `master/` (`MasterMapelMadinView`, `MasterKelasMadinView`, `MasterKelompokBelajarView`, `MasterJadwalPelajaranView`, `MasterJadwalNgajiView`, `MasterJadwalSholatView`, `MasterUserAbsensiView`) |
| `src/views/modules/pembayaran/` | 10 halaman: `DashboardPembayaranView`, `CekTagihanView`, `PembayaranSantriView`, `RiwayatTransaksiView`, `TagihanSantriView`, `GenerateTagihanView`, `LaporanKeuanganView`, `master/` (`MasterTarifView`, `MasterKeringananView`, `MasterUserKeuanganView`) |

---

## 3. Peta Sambungan & Integrasi Lintas Modul (Cross-Module Integration Map)

Keempat modul dalam sistem ini **TIDAK berdiri terpisah**, melainkan saling terhubung secara ketat dengan **Modul Buku Induk (`santri`, `guru`, `tahun_ajaran`, `users`) sebagai pusat data**.

```mermaid
flowchart LR
    subgraph MOD2["2. MODUL PENDAFTARAN (PSB)"]
        PSB_FORM["Form Publik & Portal Santri"]
        PSB_VER["VerifikasiPendaftarView"]
        PSB_CMS["Landing Page CMS"]
    end

    subgraph MOD1["1. MODUL BUKU INDUK (PUSAT DATA)"]
        BI_SANTRI[("Tabel santri + kts_code + kategori_santri")]
        BI_GURU[("Tabel guru (89 Asatidz)")]
        BI_TA[("Tabel tahun_ajaran & kamar_asrama")]
        BI_USER[("Tabel users (Admin Pusat)")]
    end

    subgraph MOD3["3. MODUL ABSENSI"]
        ABS_MASTER["6 Master Absensi (Kelas 39, Kelompok 9, Mapel 15, Jadwal)"]
        ABS_PRES["Absen Madin, Sholat QR KTS & Ngaji"]
        ABS_IZIN["Perizinan SIP & Rekapitulasi"]
    end

    subgraph MOD4["4. MODUL PEMBAYARAN SANTRI"]
        PAY_MASTER["Master Tarif VIP/Reguler/Biasa & Keringanan 4 Kelompok"]
        PAY_TAG["Tagihan 12 Bln & Generate Massal"]
        PAY_TRX["Cek Tagihan QR, Pembayaran Santri, Void & Laporan 3 Tab"]
    end

    PSB_FORM --> PSB_VER
    PSB_VER -- "1. Migrasi Santri Lolos (handleApproveAndMigrate)" --> BI_SANTRI
    PSB_FORM -. "2. Sync Portal (sync_psb_buku_induk)" .-> BI_SANTRI
    MOD2 -- "3. Share Menu User Admin" --> BI_USER

    BI_SANTRI -- "4. Daftar Santri Aktif & QR KTS-PPQ-NIS" --> ABS_PRES
    BI_GURU -- "5. Wali Kelas, Pengampu PA/PI, Auto-fill User Presensi" --> ABS_MASTER
    ABS_MASTER -- "6. Tulis Balik Alokasi kelas_madin & kelompok_belajar" --> BI_SANTRI
    ABS_MASTER -- "7. Referensi Dropdown Kelas & Kelompok di FormSantriView" --> BI_SANTRI

    BI_SANTRI -- "8. Kategori VIP/REGULER/BIASA, QR KTS & Kontak WA Wali" --> PAY_TAG
    BI_TA -- "9. Periode Tahun Ajaran & Semester Aktif" --> PAY_TAG
    PAY_MASTER --> PAY_TAG --> PAY_TRX
```

### Rincian Eksak Titik Sambungan di Kode Sumber Frontend

| No | Arah Sambungan | Lokasi File Sumber | Metode / Kunci Penghubung | Lokasi File / Data Tujuan | Implikasi untuk Backend |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | **PSB -> Buku Induk** | `src/views/modules/pendaftaran/VerifikasiPendaftarView.vue` (`handleApproveAndMigrate`) | Memanggil `pendaftaranService.verifyApplicant()` lalu `bukuIndukService.create()` | `src/services/bukuIndukService.js` (`santri`) | Buat 1 endpoint atomik `POST /pendaftaran/:id/approve-migrate` dengan `DB::transaction` & cegah migrasi ganda via `psb_pendaftar.migrated_santri_id`. |
| **2** | **Portal Santri -> Buku Induk** | `src/views/modules/pendaftaran/PortalSantriView.vue` (`handleSaveData`) | Menulis `localStorage.setItem('sync_psb_buku_induk', ...)` | `src/services/bukuIndukService.js` (`syncWithSPMB()`) | Di backend, update biodata di Portal Santri mengupdate `psb_pendaftar`, dan bila sudah `migrated_santri_id != null`, sinkronkan juga ke `santri`. |
| **3** | **PSB -> User Admin Buku Induk** | `src/mocks/module-menus.json` (`pd-user-admin`) | Path menunjuk langsung `/modules/buku-induk/master/user` | `src/views/modules/buku-induk/master/MasterUserView.vue` | Akun panitia PSB dan admin Buku Induk berbagi tabel `users` pusat. |
| **4** | **Buku Induk -> Absensi (Read Santri & Guru)** | `src/services/absensiService.js` | `import { bukuIndukService }` -> `getAll()`, `getAllGuru()` | `AbsenMadinView`, `AbsenSholatView`, `AbsenNgajiView`, `PerizinanSantriView`, `RekapitulasiAbsensiView`, `MasterUserAbsensiView` | Gunakan Foreign Key langsung ke `santri.id` dan `guru.id`. Filter `santri.status = 'AKTIF'` dan khusus Sholat filter santri mukim (`status_mondok` tidak mengandung `non-mondok`). |
| **5** | **Absensi -> Buku Induk (Write Alokasi Kelas & Kelompok)** | `src/services/absensiService.js` (`assignSantriToKelas`, `assignSantriToKelompok`, `remove...`) | Memanggil `bukuIndukService.assignSantriKelas()` & `assignSantriKelompok()` | `santri.kelas_madin_id` & `santri.kelompok_belajar_id` | Endpoint alokasi santri di Absensi mengupdate langsung FK `kelas_madin_id` dan `kelompok_belajar_id` pada tabel `santri`. |
| **6** | **Absensi -> Buku Induk (Dropdown Referensi & Redirect Rute)** | `src/views/modules/buku-induk/FormSantriView.vue` (`loadMasterReferences`) & `src/router/index.js` | `import { absensiService }` -> `getMasterKelasMadin()`, `getMasterKelompokBelajar()`; rute `/buku-induk/master/kelas-madin` & `/kelompok-belajar` redirect ke Absensi | `absensi_kelas_madin` & `absensi_kelompok_belajar` | Pastikan user dengan role `OPERATOR_BUKU_INDUK` memiliki izin `READ` pada endpoint `GET /absensi/master/kelas-madin` dan `GET /absensi/master/kelompok-belajar`. |
| **7** | **Cetak KTS Buku Induk -> Scan QR Absensi & Pembayaran** | `src/views/modules/buku-induk/CetakKtsView.vue` & `bukuIndukService.js` | Format baku `kts_code = "KTS-PPQ-" + nomor_induk` | `AbsenSholatView.vue` (`scanQrKtsSholat`), `CekTagihanView.vue` (`getCekTagihanMatrix`), `PembayaranSantriView.vue` (`lookupSantriPembayaran`) | Kolom `santri.kts_code` wajib `UNIQUE` dan `INDEXED` agar pencarian scan QR dari 3 halaman berbeda sangat cepat (<50ms). |
| **8** | **Buku Induk -> Pembayaran Santri** | `src/services/pembayaranService.js` (`loadSantriMaster`) | `import { bukuIndukService }` -> membaca `santri.kategori_santri` (`VIP`/`REGULER`/`BIASA`), `nama_wali`, `telepon_wali`, `kelas_madin`, `kamar_pondok` | `GenerateTagihanView`, `CekTagihanView`, `PembayaranSantriView`, `TagihanSantriView`, `MasterKeringananView`, `LaporanKeuanganView` | `santri.kategori_santri` adalah penentu paket tarif bulanan otomatis. Perubahan kategori santri di Buku Induk berlaku untuk tagihan baru berikutnya, tanpa merusak snapshot tagihan historis. |

---

## 4. Arsitektur Autentikasi, Keamanan & Penyatuan User Lintas Modul

### A. Mekanisme Keamanan yang Sudah Terpasang di Frontend (`src/services/api.js`)
1. **Standard Response Envelope:** Seluruh endpoint wajib mengembalikan `{ status: "success"|"error", code: 200|201|4xx|5xx, message: "...", data: ... }`. Error validasi `422` menyertakan objek `errors: { field: ["pesan"] }`.
2. **Bearer Token Injection:** Otomatis menyisipkan `Authorization: Bearer <access_token>` dari `localStorage`.
3. **Silent Token Refresh Queue (`401`):** Saat token kedaluwarsa, Axios menahan request paralel dalam antrean (`failedQueue`), memanggil `POST /auth/refresh`, lalu mengulang semua request yang tertunda secara transparan.
4. **Anti-CSRF Double-Submit Cookie:** Jika server menyetel cookie `XSRF-TOKEN` (Laravel Sanctum / Spring), Axios otomatis menyematkan header `X-XSRF-TOKEN`.
5. **Client-side Sanitasi XSS:** `src/utils/security.js` (`sanitizeObject`) membersihkan input formulir publik sebelum dikirim.

### B. Rekomendasi Penyatuan Tabel User di Backend (Single Sign-On)
Di frontend saat ini terdapat 3 halaman manajemen user petugas (`MasterUserView` Buku Induk/PSB, `MasterUserAbsensiView` Absensi, `MasterUserKeuanganView` Pembayaran) + 1 halaman akun calon santri (`AkunPendaftarView`).
Agar tim backend memiliki arsitektur RBAC yang bersih dan tidak duplikatif:
- **Gunakan 1 tabel autentikasi pusat `users`** untuk seluruh petugas/guru/bendahara/pengurus, dilengkapi tabel pivot **`user_module_roles (user_id, module_code, role_code, role_label, unit_tugas)`**.
- Dengan pola ini:
  - Endpoint `GET /buku-induk/master/users` memfilter `module_code IN ('BUKU_INDUK', 'PENDAFTARAN')`.
  - Endpoint `GET /absensi/users` memfilter `module_code = 'ABSENSI'` (dengan join `guru`).
  - Endpoint `GET /pembayaran/users` memfilter `module_code = 'PEMBAYARAN'`.
  - Fitur **1-Klik Login Akun** di frontend (yang saat ini digunakan pada demo/pengujian role di Absensi & Pembayaran) di produksi hanya boleh diizinkan untuk role `SUPERADMIN_IT` / `ADMIN_UTAMA` (impersonation token) dan dicatat pada audit log.
- **Pisahkan `psb_akun_pendaftar`** pada tabel tersendiri (guard auth terpisah untuk calon santri publik) agar tidak tercampur dengan akun internal staf pondok.

---

## 5. Inventaris Lengkap Kunci `localStorage` Frontend -> Target Tabel Backend

Seluruh persistensi sementara di browser frontend berikut ini akan digantikan oleh database backend saat `VITE_ENABLE_MOCK=false`:

| Kunci `localStorage` di Frontend | File Pengelola | Target Tabel Database Backend |
| :--- | :--- | :--- |
| `access_token`, `refresh_token`, `user_profile` | `authStore.js`, `api.js` | Session / JWT / Sanctum `personal_access_tokens` + `users` |
| `app_theme`, `sidebar_collapsed`, `active_module` | `appStore.js` | Tetap di sisi client (`localStorage` preferensi UI) |
| `buku_induk_santri_records_v2` | `bukuIndukService.js` | `santri`, `santri_orang_tua`, `santri_prestasi` |
| `buku_induk_guru_records_v2` | `bukuIndukService.js` | `guru` |
| `sync_psb_buku_induk` / `sync_spmb_buku_induk` | `PortalSantriView.vue` -> `bukuIndukService.js` | Dihapus saat backend aktif (digantikan transaksi `psb_pendaftar` -> `santri`) |
| `psb_landing_cms_data_v1` | `landingPageCmsStore.js` | `psb_cms_pengaturan`, `psb_cms_items`, `psb_cms_testimoni` |
| `absensi_master_mapel_v2` | `absensiService.js` | `absensi_mapel_madin`, `absensi_mapel_guru` |
| `absensi_master_kelas_v2` | `absensiService.js` | `absensi_kelas_madin` |
| `absensi_master_kelompok_v3` | `absensiService.js` | `absensi_kelompok_belajar` |
| `absensi_jadwal_pelajaran_v3` | `absensiService.js` | `absensi_jadwal_pelajaran`, `absensi_jadwal_pelajaran_slot` |
| `absensi_jadwal_ngaji_v2` | `absensiService.js` | `absensi_jadwal_ngaji` |
| `absensi_jadwal_sholat_v2` | `absensiService.js` | `absensi_jadwal_sholat`, `absensi_jadwal_sholat_pemantau` |
| `absensi_sheet_madin_v2` | `absensiService.js` | `absensi_madin_sesi`, `absensi_madin_detail` |
| `absensi_scan_sholat_v2` | `absensiService.js` | `absensi_sholat_log` |
| `absensi_sheet_ngaji_v2` | `absensiService.js` | `absensi_ngaji_sesi`, `absensi_ngaji_detail` |
| `absensi_perizinan_v2` | `absensiService.js` | `absensi_perizinan` |
| `absensi_pengaturan_v2` | `absensiService.js` | `absensi_pengaturan` |
| `absensi_users_v2` | `absensiService.js` | `absensi_users` / `users` + `user_module_roles` |
| `ppq_pembayaran_tarif_v2` | `pembayaranService.js` | `pembayaran_tarif_pos` |
| `ppq_pembayaran_keringanan_v2` | `pembayaranService.js` | `pembayaran_keringanan` |
| `ppq_pembayaran_tagihan_v2` | `pembayaranService.js` | `pembayaran_tagihan`, `pembayaran_tagihan_rincian_pos` |
| `ppq_pembayaran_transaksi_v2` | `pembayaranService.js` | `pembayaran_transaksi`, `pembayaran_transaksi_detail` |
| `ppq_pembayaran_users_v2` | `pembayaranService.js` | `pembayaran_users` / `users` + `user_module_roles` |

---

## 6. Rekap Total Tabel & Urutan Migrasi Database yang Benar (Anti Error Foreign Key)

Total keseluruhan konsep database lintas 4 modul adalah **44 tabel** (atau **42 tabel** jika `absensi_users` dan `pembayaran_users` disatukan ke `users` + `user_module_roles`). Tim Backend disarankan membuat migrasi mengikuti **urutan ketergantungan (*dependency order*)** berikut agar tidak terjadi error *Foreign Key constraint*:

1. **Tahap 1 - Fondasi Independen (Tanpa FK Keluar):**
   - `guru`, `tahun_ajaran`, `users` (dan opsional `user_module_roles`), `absensi_pengaturan`, `psb_cms_pengaturan`, `pembayaran_tarif_pos`.
2. **Tahap 2 - Master Berbasis Guru & Tahun Ajaran:**
   - `kamar_asrama` (FK `guru`), `absensi_mapel_madin`, `absensi_mapel_guru` (FK `mapel`, `guru`), `absensi_kelas_madin` (FK `guru`), `absensi_kelompok_belajar` (FK `guru`), `absensi_jadwal_pelajaran` & `absensi_jadwal_pelajaran_slot`, `absensi_jadwal_ngaji`, `absensi_jadwal_sholat` & `absensi_jadwal_sholat_pemantau`, `psb_tahun_ajaran` (FK `tahun_ajaran`), `psb_gelombang`, `psb_pengaturan`, `psb_status_logs`, `psb_kegiatan`, `psb_dokumen_template`, `psb_cms_items`, `psb_cms_testimoni`, `absensi_users`, `pembayaran_users`.
3. **Tahap 3 - Entitas Inti Santri & Pendaftar:**
   - `psb_pendaftar` (FK `psb_gelombang`, `users`; `migrated_santri_id` nullable dulu), `psb_akun_pendaftar`, `psb_pendaftar_prestasi`, `psb_pendaftar_dokumen`.
   - `santri` (FK `psb_pendaftar`, `kamar_asrama`, `absensi_kelas_madin`, `absensi_kelompok_belajar`), `santri_orang_tua`, `santri_prestasi`, `santri_mutasi`, `santri_riwayat_status`.
   - Tambahkan FK balik `psb_pendaftar.migrated_santri_id -> santri.id` via *alter table* setelah tabel `santri` terbentuk.
4. **Tahap 4 - Transaksi Absensi & Pembayaran (Bergantung pada `santri`):**
   - Absensi: `absensi_perizinan`, `absensi_madin_sesi`, `absensi_madin_detail`, `absensi_sholat_log`, `absensi_ngaji_sesi`, `absensi_ngaji_detail`.
   - Pembayaran: `pembayaran_keringanan`, `pembayaran_tagihan`, `pembayaran_tagihan_rincian_pos`, `pembayaran_transaksi`, `pembayaran_transaksi_detail`, `pembayaran_notifikasi_wa_log`.

---

## 7. Checklist Integrasi Frontend ke Backend Riil

Karena frontend sudah menerapkan pola **Decoupled Service Layer** (tidak ada satupun file `.vue` yang mengimpor file `.json` secara langsung), penyambungan ke backend hanya membutuhkan 3 langkah terstruktur:
1. Atur `.env` frontend:
   ```env
   VITE_API_BASE_URL=https://api.domain-pondok.id/api/v1
   VITE_ENABLE_MOCK=false
   VITE_API_WITH_CREDENTIALS=true
   ```
2. Ganti implementasi di 6 file `src/services/` (`authService.js`, `portalService.js`, `bukuIndukService.js`, `pendaftaranService.js`, `absensiService.js`, `pembayaranService.js`) dari `Promise + setTimeout` menjadi pemanggilan `api.get/post/put/patch/delete(...)` dengan tetap mempertahankan nama fungsi dan format return amplop JSON yang sama.
3. Ganti state lokal pada 5 halaman Master/Pengaturan yang sebelumnya masih memakai `ref([...])` internal (`MasterUserView`, `MasterTahunAjaranView`, `MasterKamarAsramaView`, `SetDataStatusView`, `SetDataKelompokView`, `AkunPendaftarView`, `PengaturanSpmbView`, dan `landingPageCmsStore.js`) agar memanggil metode baru pada service masing-masing.
