# AI & Developer Agent Rules (`agent.md`)

Dokumen ini adalah **aturan tertinggi (System Prompt / Strict Guidelines)** yang wajib dipatuhi oleh AI Coding Assistant (seperti Antigravity) maupun Developer saat menulis, mengubah, atau menambahkan kode di dalam repositori ini.

---

## 1. Tech Stack & Standar Penulisan Kode
- **Framework:** Vue.js 3 dengan **Composition API** (`<script setup>`). Dilarang menggunakan Options API.
- **PWA:** Seluruh aset statis dan *routing* harus ramah terhadap konfigurasi `vite-plugin-pwa`.
- **Styling:** Tailwind CSS + **daisyUI**. Gunakan *semantic color classes* dari daisyUI (`bg-base-100`, `bg-base-200`, `text-base-content`, `btn-primary`, `border-base-300`, dll.) agar fitur **Light / Dark Mode** berjalan otomatis tanpa perlu mendefinisikan class `dark:...` secara manual di setiap elemen.
- **State Management:** Pinia (`src/stores/`).
- **HTTP Client:** Axios (`src/services/api.js`) dengan *Bearer Token Interceptor*.

---

## 2. ATURAN UTAMA: Component-First Driven (WAJIB!)

### 2.1. Kewajiban Menggunakan Komponen yang Ada
Setiap kali Anda diminta membuat halaman atau fitur baru:
1. Periksa terlebih dahulu daftar komponen yang tersedia di `src/components/base/` dan dokumentasi di `desain.md`.
2. **WAJIB** menggunakan komponen yang sudah ada (contoh: `<BaseButton>`, `<BaseInput>`, `<BaseSelect>`, `<BaseModal>`, `<BaseCard>`, `<BaseTable>`, `<BaseBadge>`, `<BaseBreadcrumb>`).
3. **DILARANG KERAS** menulis elemen HTML mentah dengan class daisyUI secara berulang di level *views/pages* (misalnya menulis `<button class="btn btn-primary">` langsung di dalam halaman jika `<BaseButton>` sudah tersedia).

### 2.2. Prosedur "STOP & ASK" untuk Komponen Baru
Apabila halaman atau fitur yang sedang dikerjakan membutuhkan komponen UI yang **BELUM ADA** di dalam `src/components/base/` atau `src/components/layout/`:
1. **HENTIKAN** pembuatan komponen tersebut secara sepihak.
2. **TANYAKAN** terlebih dahulu kepada pengguna dengan format berikut:
   > ⚠️ **Konfirmasi Komponen Baru:** Fitur ini membutuhkan komponen **[NamaKomponen]** (fungsi: *[jelaskan singkat]*), namun komponen tersebut belum tersedia di sistem. Apakah Anda ingin saya:
   > 1. Membuat komponen reusable baru `<NamaKomponen>` di `src/components/...` dan mendaftarkannya ke `desain.md` serta halaman Prototype Design System (`/design-system`)?
   > 2. Atau merakit tampilan ini menggunakan kombinasi komponen yang sudah ada?
3. Setelah pengguna menyetujui pembuatan komponen baru, barulah buat file komponennya, perbarui katalog di `desain.md`, dan tambahkan contoh interaktifnya di halaman **Prototype Design System** (`/design-system`).

---

## 3. Aturan Data Layer & REST API (Dummy JSON ke Production)
- Semua data pada aplikasi ini akan disuplai oleh **REST API** menggunakan autentikasi **Bearer Token**.
- Untuk tahap pengembangan awal (sebelum Backend selesai), gunakan **Data Dummy JSON** yang disimpan di dalam folder `src/mocks/`.
- **Aturan Pemanggilan Data (Decoupled Frontend):**
  - File `.vue` **DILARANG** melakukan `import` langsung ke file `.json` di folder `src/mocks/`.
  - Semua komunikasi data harus melewati *Service Layer* di `src/services/` (contoh: `authService.js`, `portalService.js`, `bukuIndukService.js`).
  - Di dalam *Service Layer*, bungkus data dummy JSON menggunakan `Promise` dengan sedikit *delay* (`setTimeout` 300-500ms) untuk mensimulasikan *loading state* dari REST API asli.
- **Standar Format JSON:** Seluruh respons API/Mock wajib mengikuti format amplop standar:
  ```json
  {
    "status": "success",
    "code": 200,
    "message": "Pesan deskriptif",
    "data": {}
  }
  ```

---

## 4. Aturan Layout & Navigasi
1. **Halaman Publik / Auth:** Menggunakan layout bersih tanpa sidebar (contoh: `/login` dan `/pendaftaran` untuk Landing Page Buku Induk).
2. **Halaman Portal (`/portal`):** Menampilkan daftar kartu modul sesuai *role* user yang didapat dari response backend/mock API.
3. **Halaman Dalam Modul (`/modules/:moduleCode/...`):**
   - Wajib dibungkus oleh `MainLayout.vue`.
   - Memiliki **Sidebar Dinamis (`AppSidebar.vue`)** yang merender daftar menu sesuai modul yang dipilih di Portal, dilengkapi tombol **Collapse / Extend** (mode penuh & mode *icon-only*).
   - Memiliki **Sticky Header (`AppHeader.vue`)** yang memuat: Breadcrumb dinamis, Toggle Light/Dark Mode, Ikon Notifikasi, dan Ikon Profil User (beserta navigasi kembali ke Portal Modul atau Logout).

---

## 5. Checklist Sebelum Menyelesaikan Tugas
Sebelum memberikan hasil kode kepada pengguna, pastikan:
- [ ] Tidak ada komponen baru yang dibuat tanpa izin (patuhi aturan *Stop & Ask*).
- [ ] Semua komponen mendukung tampilan *Light Mode* dan *Dark Mode* daisyUI.
- [ ] Pemanggilan data menggunakan *Service Layer* (`src/services/`) dan memiliki penanganan *loading state* serta *error state*.
- [ ] Dokumentasi tetap sinkron dengan kode yang ditulis.