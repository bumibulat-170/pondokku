# 📚 Catatan Khusus & Panduan Pembelajaran Frontend
### Sistem Informasi Buku Induk & Pendaftaran Pondok Pesantren
**Tech Stack:** Vue.js 3 (Composition API `<script setup>`) • Vite • Tailwind CSS + daisyUI • Pinia • Vue Router • PWA

---

## DAFTAR ISI
1. [Arsitektur Proyek & Mengapa Dibuat Seperti Ini](#1-arsitektur-proyek--mengapa-dibuat-seperti-ini)
2. [Konsep daisyUI & Pemetaan Komponen Resmi](#2-konsep-daisyui--pemetaan-komponen-resmi)
3. [Panduan & Contoh Pemanggilan Base Components](#3-panduan--contoh-pemanggilan-base-components)
4. [Alur Komunikasi Data: Dari Mock JSON ke Backend Asli](#4-alur-komunikasi-data-dari-mock-json-ke-backend-asli)
5. [Struktur Layout, Navigasi Dinamis & Light/Dark Theme](#5-struktur-layout-navigasi-dinamis--lightdark-theme)
6. [Cheat Sheet Menjawab Pertanyaan Dosen / Tim Backend](#6-cheat-sheet-menjawab-pertanyaan-dosen--tim-backend)
7. [Standarisasi Skema Real Google Form (PSB PP. Qomaruddin 2026/2027)](#7-standarisasi-skema-real-google-form-psb-pp-qomaruddin-20262027)
8. [Spesifikasi Kontrak REST API Handover ke Tim Backend](#8-spesifikasi-kontrak-rest-api-handover-ke-tim-backend)
9. [Standar Desain Bebas-Popup, Responsivitas Multi-Device & CRUD Master Data](#9-standar-desain-bebas-popup-responsivitas-multi-device--crud-master-data)
10. [Standar Tombol Tunggal Simpan & Isolasi Total Dialog Hapus (Zero-Leakage UX)](#10-standar-tombol-tunggal-simpan--isolasi-total-dialog-hapus-zero-leakage-ux)
11. [Upload Foto Galeri/Kamera, Anti-Tabrakan Kolom Tabel & Integrasi Master Santri ke Rombel](#11-upload-foto-galerikamera-anti-tabrakan-kolom-tabel--integrasi-master-santri-ke-rombel)
12. [Master Kamar Asrama & Kelompok Kamar (Roster Hunian Santri Terpadu)](#12-master-kamar-asrama--kelompok-kamar-roster-hunian-santri-terpadu)
13. [Standarisasi Menu Icons & Separator Garis Pembatas Sidebar](#13-standarisasi-menu-icons--separator-garis-pembatas-sidebar)
14. [Pemisahan Konseptual: Buku Induk vs Modul PSB Eksternal](#14-pemisahan-konseptual-buku-induk-vs-modul-psb-eksternal)
15. [Arsitektur Portal Modul & Public Landing Page PSB](#15-arsitektur-portal-modul--public-landing-page-psb)
16. [Perbaikan Responsivitas Mobile & Penyelarasan Kontras Tema Gelap/Terang](#16-perbaikan-responsivitas-mobile--penyelarasan-kontras-tema-gelapterang)
17. [Standarisasi Modul Pendaftaran & Isolasi Tema Terang Default](#17-standarisasi-modul-pendaftaran--isolasi-tema-terang-default)
18. [Pembaruan Profil Lembaga Resmi: Pondok Pesantren Qomaruddin (Berdiri Sejak 1775 M)](#18-pembaruan-profil-lembaga-resmi-pondok-pesantren-qomaruddin-berdiri-sejak-1775-m)
19. [Standardisasi Tipografi Framework: Penghapusan Total font-serif & Konsistensi Plus Jakarta Sans](#19-standardisasi-tipografi-framework-penghapusan-total-font-serif--konsistensi-plus-jakarta-sans)
20. [Arsitektur Navbar Anti-Truncation, Scrollspy Pills & Native Scroll Animations](#20-arsitektur-navbar-anti-truncation-scrollspy-pills--native-scroll-animations)
21. [Migrasi Formulir Pendaftaran Santri: Dari Popup Modal ke Dedicated Public Form (/pendaftaran/daftar)](#21-migrasi-formulir-pendaftaran-santri-dari-popup-modal-ke-dedicated-public-form-pendaftarandaftar)

---

## 1. Arsitektur Proyek & Mengapa Dibuat Seperti Ini

Proyek ini dibangun dengan standar arsitektur **Enterprise Frontend Decoupled**:

```text
src/
├── assets/             # File statis & Tailwind entry (main.css)
├── components/
│   ├── base/           # Komponen UI inti pembungkus daisyUI (Reusability)
│   ├── layout/         # AppHeader, AppSidebar, MainLayout
│   └── modules/        # Komponen modular spesifik
├── mocks/              # Data dummy JSON berstandar REST API
├── router/             # Konfigurasi Vue Router & Navigation Guards
├── services/           # Service Layer (Penghubung UI dengan API / Mock)
├── stores/             # Pinia State Management (authStore, appStore)
└── views/              # Halaman-halaman aplikasi
    ├── auth/           # LoginView.vue
    ├── portal/         # PortalView.vue
    ├── design-system/  # DesignSystemView.vue (Katalog Interaktif)
    └── modules/
        ├── buku-induk/ # Dashboard, Data Pokok CRUD, Mutasi, Cetak
        └── pendaftaran/# Landing Page Publik, Dashboard, Verifikasi
```

### Mengapa struktur ini sangat menguntungkan Anda?
1. **Pemisahan Tugas (Decoupled)**: Tim Backend Anda belum selesai? Tidak masalah! Semua halaman bisa berjalan normal dengan data dummy di `src/mocks/`.
2. **Tidak "Amburadul" (Component-First)**: Tidak ada satupun tag HTML mentah seperti `<button class="...">` yang ditulis berulang-ulang di puluhan file. Semua style daisyUI terpusat di `src/components/base/`.
3. **PWA Ready**: Aplikasi dapat di-install di smartphone/PC seperti aplikasi native berkat `vite-plugin-pwa` dan web manifest otomatis.

---

## 2. Konsep daisyUI & Pemetaan Komponen Resmi

daisyUI bukanlah pustaka komponen JavaScript (seperti Bootstrap JS atau Vuetify), melainkan **Tailwind CSS Plugin yang menyediakan kumpulan semantic class resmi**.

Sumber pusat resmi: **[daisyui.com/components](https://daisyui.com/components/)**

### Tabel Pemetaan Komponen Proyek vs daisyUI Official:

| Komponen Proyek Kita | URL Dokumentasi Resmi daisyUI | Class daisyUI yang Dibungkus |
| :--- | :--- | :--- |
| `<BaseButton>` | [daisyui.com/components/button](https://daisyui.com/components/button/) | `btn`, `btn-primary`, `btn-outline`, `btn-ghost`, `btn-error`, `btn-sm`, `loading loading-spinner` |
| `<BaseInput>` | [daisyui.com/components/input](https://daisyui.com/components/input/) | `form-control`, `label`, `label-text`, `input`, `input-bordered`, `input-error`, `input-sm` |
| `<BaseSelect>` | [daisyui.com/components/select](https://daisyui.com/components/select/) | `form-control`, `label`, `label-text`, `select`, `select-bordered`, `select-error`, `select-sm` |
| `<BaseCard>` | [daisyui.com/components/card](https://daisyui.com/components/card/) | `card`, `card-body`, `card-title`, `card-actions`, `bg-base-100`, `border-base-300` |
| `<BaseModal>` | [daisyui.com/components/modal](https://daisyui.com/components/modal/) | `modal`, `modal-open`, `modal-box`, `modal-action`, `modal-backdrop` |
| `<BaseTable>` | [daisyui.com/components/table](https://daisyui.com/components/table/) | `table`, `table-zebra`, paginasi `join` & `join-item`, skeleton `skeleton` |
| `<BaseBadge>` | [daisyui.com/components/badge](https://daisyui.com/components/badge/) | `badge`, `badge-primary`, `badge-success`, `badge-warning`, `badge-outline`, `badge-sm` |
| `<BaseBreadcrumb>` | [daisyui.com/components/breadcrumbs](https://daisyui.com/components/breadcrumbs/) | `breadcrumbs` |
| `AppHeader.vue` | [daisyui.com/components/dropdown](https://daisyui.com/components/dropdown/) | `dropdown`, `dropdown-content`, `menu`, `avatar` |
| `AppSidebar.vue` | [daisyui.com/components/tooltip](https://daisyui.com/components/tooltip/) | `tooltip`, `tooltip-right` (muncul saat sidebar dalam mode mengecil/collapsed) |

---

## 3. Panduan & Contoh Pemanggilan Base Components

Semua komponen dapat diimpor langsung dalam satu baris dari `@/components/base`:

```javascript
import { 
  BaseButton, 
  BaseInput, 
  BaseSelect, 
  BaseCard, 
  BaseBadge, 
  BaseModal, 
  BaseTable 
} from '@/components/base'
```

### A. Tombol (`<BaseButton>`)
```vue
<!-- Tombol Biasa -->
<BaseButton variant="primary" size="md" @click="handleSave">
  Simpan Data
</BaseButton>

<!-- Tombol Outline dengan Loading State Otomatis -->
<BaseButton variant="outline" :loading="isSubmitting" @click="handleSubmit">
  Kirim Berkas
</BaseButton>

<!-- Tombol dengan Ikon Lucide -->
<BaseButton variant="error" size="sm" @click="handleDelete">
  <template #icon-left>
    <Trash2 class="w-4 h-4" />
  </template>
  Hapus
</BaseButton>
```

### B. Input Teks (`<BaseInput>`)
```vue
<!-- Input biasa dengan v-model -->
<BaseInput
  v-model="studentName"
  label="Nama Lengkap Santri"
  placeholder="Sesuai akta lahir"
  hint="Gunakan huruf kapital di awal kata"
  required
/>

<!-- Input dengan validasi error (border otomatis merah daisyUI) -->
<BaseInput
  v-model="nik"
  label="NIK"
  :error="nikError ? 'NIK harus 16 digit angka' : ''"
  required
/>
```

### C. Pilihan Dropdown (`<BaseSelect>`)
```vue
<script setup>
const statusOptions = [
  { label: 'Aktif Belajar', value: 'AKTIF' },
  { label: 'Mutasi / Pindah', value: 'MUTASI' },
  { label: 'Lulus / Alumni', value: 'LULUS' },
]
const selectedStatus = ref('AKTIF')
</script>

<template>
  <BaseSelect
    v-model="selectedStatus"
    label="Status Santri"
    :options="statusOptions"
    placeholder="Pilih salah satu status..."
    required
  />
</template>
```

### D. Kartu Konten (`<BaseCard>`)
```vue
<!-- Kartu Standar -->
<BaseCard title="Data Orang Tua" subtitle="Informasi wali santri">
  <p>Isi form atau data di sini...</p>
  <template #footer>
    <BaseButton size="sm">Simpan</BaseButton>
  </template>
</BaseCard>

<!-- Kartu Interaktif Hoverable (Seperti di Portal Modul) -->
<BaseCard title="Modul Buku Induk" hoverable @click="goToModule">
  <template #header-action>
    <BaseBadge variant="primary">Aktif</BaseBadge>
  </template>
  <p>Deskripsi modul di sini...</p>
</BaseCard>
```

### E. Dialog Modal (`<BaseModal>`)
```vue
<script setup>
const isModalOpen = ref(false)
</script>

<template>
  <BaseButton @click="isModalOpen = true">Buka Modal</BaseButton>

  <BaseModal v-model="isModalOpen" title="Formulir Santri Baru" max-width="lg">
    <!-- Konten di dalam modal -->
    <div class="space-y-3">
      <BaseInput v-model="name" label="Nama" />
    </div>

    <!-- Tombol Aksi di Bawah -->
    <template #footer>
      <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">Batal</BaseButton>
      <BaseButton variant="primary" size="sm" @click="saveData">Simpan</BaseButton>
    </template>
  </BaseModal>
</template>
```

### F. Tabel Dinamis (`<BaseTable>`)
```vue
<script setup>
const columns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono' },
  { key: 'nama_lengkap', label: 'Nama Santri' },
  { key: 'status', label: 'Status' },
]
const studentList = ref([...])
const isLoading = ref(false)
</script>

<template>
  <BaseTable
    :columns="columns"
    :items="studentList"
    :loading="isLoading"
    searchable
    search-placeholder="Ketik untuk mencari..."
    paginated
    :page-size="5"
  >
    <!-- Kustomisasi Sel Status menggunakan Badge -->
    <template #cell-status="{ value }">
      <BaseBadge :variant="value === 'AKTIF' ? 'success' : 'warning'" size="xs">
        {{ value }}
      </BaseBadge>
    </template>

    <!-- Kolom Aksi -->
    <template #actions="{ item }">
      <BaseButton size="xs" variant="ghost" @click="editItem(item)">Edit</BaseButton>
    </template>
  </BaseTable>
</template>
```

---

## 4. Alur Komunikasi Data: Dari Mock JSON ke Backend Asli

### Arsitektur Alur Data Saat Ini:
```text
Halaman (.vue) 
      │ 
      ▼ memanggil
Service Layer (src/services/bukuIndukService.js)
      │
      ▼ membungkus dengan Promise + Delay 300ms
Data Mock JSON (src/mocks/buku-induk.json)
```

### Standar Format Amplop JSON REST API:
Seluruh data di proyek ini (baik mock maupun backend nantinya) wajib dibungkus dalam amplop standar:
```json
{
  "status": "success",
  "code": 200,
  "message": "Pesan deskriptif dari server",
  "data": { ... }
}
```

### 🚀 Cara Menghubungkan ke Backend Asli Teman Anda Nanti (Hanya 1 Langkah!):
Ketika tim Backend Anda sudah selesai membuat REST API asli, Anda **TIDAK PERLU mengubah kode di halaman `.vue` satu pun!**

Cukup buka [src/services/api.js](file:///d:/Projek/PROJEK%20REAL/Projek%20pondok/Buku%20Induk%20Pondok/src/services/api.js) dan ubah baseURL:
```javascript
// Ganti baris ini:
baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1'

// Menjadi URL server backend teman Anda, contoh:
baseURL: 'http://localhost:8000/api/v1'
```
Lalu di file service (misal `authService.js`), ubah pemanggilan mock menjadi pemanggilan Axios:
```javascript
// Dari:
return Promise.resolve(authMock)

// Menjadi:
const response = await api.post('/auth/login', credentials)
return response.data
```
Seluruh halaman, tabel, validasi error, dan modal akan langsung berfungsi dengan Backend asli tanpa ada yang rusak!

---

## 5. Struktur Layout, Navigasi Dinamis & Light/Dark Theme

### A. Layout Utama (`MainLayout.vue`)
- **Desktop**: Sidebar memiliki fitur **Collapse (Mengecil jadi ikon saja, `w-20`)** dan **Extend (Melebar penuh, `w-64`)**. Konten utama secara dinamis menyesuaikan padding (`lg:pl-20` atau `lg:pl-64`) dengan transisi halus (`transition-all duration-300`).
- **Mobile (< 1024px)**: Sidebar otomatis menjadi *off-canvas drawer* yang keluar dari sisi kiri dengan latar gelap (*backdrop*).

### B. Light / Dark Mode daisyUI Otomatis
Tema diatur di level elemen HTML utama:
```html
<html data-theme="light"> atau <html data-theme="dark">
```
- Tema disimpan di `localStorage.getItem('app_theme')`.
- daisyUI memiliki kelas semantik:
  - `bg-base-100` (warna kartu: putih di Light, biru gelap di Dark).
  - `bg-base-200` (warna latar body: abu-abu terang di Light, hitam/slate di Dark).
  - `text-base-content` (warna teks: gelap di Light, terang di Dark).
- **Keuntungan**: Kita tidak perlu menulis class manual `dark:bg-gray-900 dark:text-white` di ribuan tag HTML! Ganti tema berjalan 100% instan dan otomatis.

---

## 6. Cheat Sheet Menjawab Pertanyaan Dosen / Tim Backend

Berikut jawaban siap pakai jika Anda ditanya saat presentasi atau sidang proyek:

**Q1: Mengapa komponen UI dibungkus menjadi Base Component, bukan langsung tulis class daisyUI di halaman?**
> *"Kami menerapkan prinsip Component-First Driven dan Single Source of Truth. Dengan membungkus class daisyUI ke dalam `<BaseButton>`, `<BaseInput>`, dan `<BaseCard>`, kita menjamin konsistensi UI di seluruh halaman. Jika ada perubahan desain atau ukuran dari sistem, kita hanya perlu mengubah 1 file di folder `base/`, tanpa merombak puluhan halaman."*

**Q2: Bagaimana sistem berkomunikasi dengan data jika Backend belum siap?**
> *"Kami menerapkan pendekatan Decoupled Frontend dengan Mock API First. Semua pemanggilan data wajib melalui Service Layer di `src/services/` yang mensimulasikan latensi jaringan (Promise asynchronous) dengan amplop respons REST API standar `{ status, code, message, data }`. Begitu tim Backend selesai, kita hanya tinggal mengganti endpoint di Axios tanpa menyentuh tampilan antarmuka sama sekali."*

**Q3: Bagaimana cara kerja fitur Light Mode dan Dark Mode?**
> *"Kami memanfaatkan Theming Engine bawaan daisyUI dengan atribut `data-theme` pada tag `<html>` yang sinkron dengan Pinia `appStore` dan `localStorage`. Seluruh komponen menggunakan semantic color token daisyUI (`bg-base-100`, `bg-base-200`, `text-base-content`), sehingga pergantian tema berjalan otomatis secara global tanpa perlu konfigurasi class dark mode manual di setiap elemen."*

**Q4: Apa saja modul yang sudah dibuat di sistem ini?**
> *"Terdapat 2 Modul Inti:*
> 1. *Modul Buku Induk: Dashboard statistik, data pokok santri lengkap dengan pencarian, filter, CRUD modal ber-tab, riwayat mutasi masuk/keluar, dan lembar arsip siap cetak (A4 print layout).*
> 2. *Modul Pendaftaran: Landing page publik dengan fitur cek status pendaftaran instan, form pendaftaran online cepat, dashboard pendaftaran internal, serta verifikasi kelulusan berkas yang dapat otomatis memigrasikan data calon santri ke Buku Induk.*
> 3. *Prototype Design System di rute `/design-system` sebagai katalog uji interaktif seluruh komponen."*

---

## 7. Standarisasi Skema Real Google Form (PSB PP. Qomaruddin 2026/2027)

Sesuai sumber acuan riil pada Google Sheet PSB PP. Qomaruddin (*Form Responses 1*), struktur data telah distandarisasi ke dalam **4 Kelompok Tab** di Frontend:

```text
┌────────────────────────────────────────────────────────────────────────┐
│                   ARSIP BUKU INDUK & PSB TERINTEGRASI                  │
├───────────────────┬───────────────────┬───────────────────┬────────────┤
│ 1. IDENTITAS      │ 2. ALAMAT         │ 3. ORANG TUA/     │ 4. AKADEMIK│
│    SANTRI         │    DOMISILI       │    WALI           │    & ASAL  │
└───────────────────┴───────────────────┴───────────────────┴────────────┘
```

### Tabel Kamus Data Lengkap (Acuan Tim Frontend & Tim Backend):

| # | Kolom Asli Google Sheet | Key JSON di Frontend | Tipe Data | Rekomendasi Kolom SQL | Keterangan & Validasi |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TAB 1: IDENTITAS SANTRI** | | | | | |
| 1 | - (Dibuat sistem) | `id` | `String` | `VARCHAR(36) PK` | UUID v4 / Unique string |
| 2 | - (Dibuat otomatis/PSB) | `nomor_induk` | `String` | `VARCHAR(20) UNIQUE` | No. Induk Pondok (misal: `2026001`) |
| 3 | NIK Calon Santri | `nik` | `String` | `VARCHAR(16) UNIQUE` | 16 digit KTP/KIA santri |
| 4 | NISN Calon Santri | `nisn` | `String` | `VARCHAR(10)` | 10 digit Dapodik/EMIS Kemenag |
| 5 | Nomor Kartu Keluarga | `nomor_kk` | `String` | `VARCHAR(16)` | 16 digit Kepala Keluarga |
| 6 | Nama Lengkap Santri | `nama_lengkap` | `String` | `VARCHAR(150)` | Nama lengkap huruf kapital/titlecase |
| 7 | Jenis Kelamin | `jenis_kelamin` | `Enum('L','P')`| `CHAR(1)` | `L` (Laki-laki) / `P` (Perempuan) |
| 8 | Tempat Lahir | `tempat_lahir` | `String` | `VARCHAR(80)` | Kota / Kabupaten kelahiran |
| 9 | Tanggal Lahir | `tanggal_lahir` | `String (YYYY-MM-DD)` | `DATE` | Format standar ISO |
| 10| Anak Ke- | `anak_ke` | `Number` | `INT` | Urutan anak dalam keluarga |
| 11| Riwayat Sakit Berat / Alergi | `riwayat_sakit` | `String` | `TEXT NULL` | Catatan riwayat kesehatan santri |
| 12| Foto Santri (3x4) | `foto_santri` | `String (URL/Base64)` | `VARCHAR(255) NULL` | Tautan file foto santri |
| **TAB 2: ALAMAT DOMISILI** | | | | | |
| 13| Alamat Rumah (Jalan / Gang) | `alamat` | `String` | `TEXT` | Nama jalan, nomor rumah, blok |
| 14| RT | `rt` | `String` | `VARCHAR(5)` | Nomor RT (contoh: `003`) |
| 15| RW | `rw` | `String` | `VARCHAR(5)` | Nomor RW (contoh: `002`) |
| 16| Dusun / Lingkungan | `dusun` | `String` | `VARCHAR(80)` | Nama dusun |
| 17| Desa / Kelurahan | `desa` | `String` | `VARCHAR(80)` | Nama desa / kelurahan |
| 18| Kecamatan | `kecamatan` | `String` | `VARCHAR(80)` | Nama kecamatan |
| 19| Kabupaten / Kota | `kabupaten` | `String` | `VARCHAR(80)` | Nama kabupaten/kota asal |
| 20| Provinsi | `provinsi` | `String` | `VARCHAR(80)` | Nama provinsi asal santri |
| 21| Kode Pos | `kode_pos` | `String` | `VARCHAR(10)` | Kode pos pos Indonesia |
| **TAB 3: ORANG TUA & WALI** | | | | | |
| 22| Nama Ayah Kandung | `nama_ayah` | `String` | `VARCHAR(150)` | Nama lengkap ayah |
| 23| NIK Ayah | `nik_ayah` | `String` | `VARCHAR(16)` | 16 digit NIK ayah |
| 24| Tempat Lahir Ayah | `tempat_lahir_ayah`| `String` | `VARCHAR(80)` | Kota lahir ayah |
| 25| Tanggal Lahir Ayah | `tanggal_lahir_ayah`| `String (YYYY-MM-DD)` | `DATE NULL` | Tanggal lahir ayah |
| 26| Pekerjaan Ayah | `pekerjaan_ayah` | `String` | `VARCHAR(100)` | Wiraswasta/PNS/Petani/dll |
| 27| Pendidikan Terakhir Ayah | `pendidikan_ayah`| `String` | `VARCHAR(50)` | SD/SMP/SMA/S1/S2/Pesantren |
| 28| Nama Ibu Kandung | `nama_ibu` | `String` | `VARCHAR(150)` | Nama lengkap ibu kandung |
| 29| NIK Ibu | `nik_ibu` | `String` | `VARCHAR(16)` | 16 digit NIK ibu |
| 30| Tempat Lahir Ibu | `tempat_lahir_ibu` | `String` | `VARCHAR(80)` | Kota lahir ibu |
| 31| Tanggal Lahir Ibu | `tanggal_lahir_ibu` | `String (YYYY-MM-DD)` | `DATE NULL` | Tanggal lahir ibu |
| 32| Pekerjaan Ibu | `pekerjaan_ibu` | `String` | `VARCHAR(100)` | Ibu Rumah Tangga/Guru/dll |
| 33| Pendidikan Terakhir Ibu | `pendidikan_ibu` | `String` | `VARCHAR(50)` | SD/SMP/SMA/S1/S2/Pesantren |
| 34| Nama Wali (Bila Ada) | `nama_wali` | `String` | `VARCHAR(150) NULL` | Jika ikut wali/bukan orang tua |
| 35| Nomor Telepon / WA Wali | `telepon_wali` | `String` | `VARCHAR(20)` | No. WhatsApp aktif darurat |
| 36| Email Orang Tua / Wali | `email_wali` | `String` | `VARCHAR(100) NULL` | Email notifikasi |
| **TAB 4: AKADEMIK & ASAL** | | | | | |
| 37| Sekolah / Madrasah Asal | `sekolah_asal` | `String` | `VARCHAR(150)` | MI/SD/SMP/MTs sebelumnya |
| 38| Tahun Lulus Sekolah Asal | `tahun_lulus` | `String` | `VARCHAR(4)` | Contoh: `2026` |
| 39| Lembaga Pendidikan Tujuan | `sekolah_tujuan` | `String` | `VARCHAR(100)` | MTs / MA / SMK / Asrama Pondok |
| 40| Kelas / Rombongan Belajar | `kelas_rombel` | `String` | `VARCHAR(50)` | Contoh: `VII-A`, `X-IPA-1` |
| 41| Tahun Masuk Pondok | `tahun_masuk` | `String` | `VARCHAR(4)` | Contoh: `2026` |
| 42| Status Santri di Pondok | `status` | `Enum('AKTIF','MUTASI','LULUS')` | `VARCHAR(20)` | Default: `AKTIF` |

---

## 8. Spesifikasi Kontrak REST API Handover ke Tim Backend

Ketika teman satu tim Anda membuat Backend (menggunakan Laravel, Express, NestJS, Go, FastAPI, atau Supabase), mereka cukup mengimplementasikan endpoint berikut dengan struktur response standar JSON:

### A. Format Standar Wrapper Response
Setiap response endpoint backend **WAJIB** membungkus output ke dalam format:
```json
{
  "status": "success",
  "code": 200,
  "message": "Operasi berhasil",
  "data": { ... }
}
```

### B. Daftar Endpoint Kunci:

#### 1. Modul Buku Induk (Master Santri)
- **`GET /api/v1/buku-induk/santri`**
  - **Query Params**: `?q=ahmad&status=AKTIF&tahun_masuk=2026&page=1&per_page=10`
  - **Fungsi**: Mengembalikan daftar santri dengan fitur multi-field search (mencakup `nama_lengkap`, `nomor_induk`, `nisn`, `nik`, `desa`, `kabupaten`, `sekolah_asal`).
- **`GET /api/v1/buku-induk/santri/:id`**
  - **Fungsi**: Mengambil profil lengkap satu santri (untuk tampilan modal detail & lembar cetak arsip A4).
- **`POST /api/v1/buku-induk/santri`**
  - **Payload**: Seluruh 42 field data santri dari form 4-tab.
  - **Fungsi**: Menambahkan santri baru secara manual oleh staf tata usaha.
- **`PUT /api/v1/buku-induk/santri/:id`**
  - **Fungsi**: Memperbarui biodata santri.
- **`DELETE /api/v1/buku-induk/santri/:id`**
  - **Fungsi**: Menghapus santri dari buku induk.
- **`GET /api/v1/buku-induk/statistik`**
  - **Response**: `{ tahun_ajaran: "2026/2027", total_siswa: 301, total_guru: 41, total_kelas: 12, alumni_lulus: 196, siswa_keluar: 37 }`

#### 2. Modul Pendaftaran (PSB)
- **`POST /api/v1/pendaftaran/register`**
  - **Fungsi**: Pendaftaran mandiri dari Landing Page publik oleh wali santri.
  - **Otomasi**: Backend meng-generate `no_registrasi` unik (misal: `PSB-2026-0045`).
- **`GET /api/v1/pendaftaran/cek-status?q=PSB-2026-0001`**
  - **Fungsi**: Pengecekan status pendaftaran publik instan tanpa login.
- **`GET /api/v1/pendaftaran/list`**
  - **Fungsi**: Menampilkan daftar seluruh calon santri di panel verifikasi admin.
- **`POST /api/v1/pendaftaran/:id/approve`**
  - **Fungsi**: Panitia PSB mengklik tombol *"Setujui & Migrasikan ke Buku Induk"*.
  - **Otomasi Backend**: Backend mengubah status pendaftaran menjadi `DITERIMA`, meng-generate `nomor_induk` resmi santri, dan menyalin seluruh 42 field ke tabel `buku_induk_santri`.

### C. Alur Pengalihan Dari Mock ke Backend Nyata:
Hanya perlu mengedit file `src/services/api.js`:
```javascript
// Aktifkan URL Backend nyata:
baseURL: 'https://api.pondok-qomaruddin.sch.id/api/v1'
```
Semua tampilan Vue, modal, validasi input, tabel pagination, dan print preview akan langsung beroperasi 100% tanpa ada kode visual yang perlu ditulis ulang!

---

## 9. Standar Desain Bebas-Popup, Responsivitas Multi-Device & CRUD Master Data

Untuk menjaga tampilan tetap **elegan, profesional, dan konsisten (tidak amburadul)** di seluruh device, arsitektur UI kita menerapkan 4 pilar standar:

### A. Mengapa Menggunakan Tampilan Penuh / Dedikasi (Bukan Popup Modal)?
1. **Masalah Popup Tradisional di Perangkat Nyata:**
   - Di smartphone/tablet, popup sering terpotong oleh keyboard virtual.
   - Sering terjadi bug *"double-scroll"* (halaman di belakang ikut tergeser saat form di-scroll).
   - Form kompleks dengan 10+ field terasa sangat sesak dan tidak nyaman di dalam kotak modal kecil.
2. **Keunggulan Dedicated View Mode (`viewMode = ref('list' | 'form' | 'detail')`):**
   - Area pengisian formulir luas dan lega (full-width card responsif).
   - Dilengkapi *Breadcrumb Navigation* (`Dashboard > Master > [Nama Menu] > Ubah Data`) dan tombol **Batal / Kembali** yang jelas.
   - Tetap berada dalam satu rute komponen tanpa reload, sangat cepat dan mulus.

### B. Penyederhanaan Master Kelas Madin (Bebas dari Kode Kelas)
- **Keputusan:** Field `kode` dihilangkan sepenuhnya dari tabel dan formulir Kelas Madin.
- **Alasan Teknis Backend:** Tim backend tidak perlu lagi memikirkan regex/validasi kode unik (misal: `1_ula_a_pa`). Cukup simpan nama resmi (`Sifir Awal A PA`, `1 Ula B PI`), tingkatan marhalah (`Sifir`, `Ula`, `Wustho`, `Ulya`), kelompok gender (`PA` / `PI`), nama wali kelas, dan ruang belajar.

### C. Standarisasi Tombol Aksi Lengkap (Edit & Hapus Fleksibel)
Setiap menu pengelolaan data (Master User, Master Guru, Master Kelas Madin, Master Tahun Ajaran, Set Data Status, Set Data Kelompok, dan Riwayat Mutasi) kini memiliki kontrol lengkap:
1. **Tombol Ubah (`Edit`):** Mengaktifkan mode formulir dengan nilai lama yang sudah terisi otomatis (*prefilled*).
2. **Tombol Hapus (`Trash2`):** Membuka dialog konfirmasi yang terpusat dan aman.
3. **Banner Notifikasi Toast:** Otomatis muncul saat operasi berhasil dan hilang secara otomatis dalam 3,5 detik.

### D. Formula Responsivitas Anti-Terpotong
1. **Grid Metrik:** `grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6` memberikan lebar minimal 300px per kartu di laptop, sehingga teks dan tahun ajaran `2026/2027` tidak pernah terpotong elipsis (`...`).
2. **Grafik Batang Madin:** Menggunakan kontainer `overflow-x-auto` dengan safe clearance overhead (`pt-12 sm:pt-14`), sehingga tooltip pill angka santri tidak akan pernah terpotong garis tepi atas wadah.
3. **Sidebar Collapse:** Mulus dengan transisi CSS `duration-300 ease-in-out` dan lebar maksimum `max-w-[1600px]`, sehingga saat menu ditutup dashboard langsung melebar secara optimal tanpa memicu horizontal scrollbar.

---

## 10. Standar Tombol Tunggal Simpan & Isolasi Total Dialog Hapus (Zero-Leakage UX)

Untuk memastikan pengalaman pengguna selalu konsisten, bersih, dan bebas bug tata letak:

### A. Aturan Tombol Tunggal Simpan (Anti Tombol Ganda)
- **Problem**: Menaruh tombol simpan ganda (satu di header atas dan satu di bawah kartu) membingungkan pengguna dan membuat header sempit/berantakan di layar smartphone/tablet.
- **Standar**:
  1. **Header Formulir**: Hanya berisi judul mode (`Tambah` / `Ubah`), deskripsi singkat, *breadcrumbs*, dan **satu tombol `Batal`** untuk kembali ke daftar.
  2. **Bawah Formulir**: Menjadi **satu-satunya tempat** bagi tombol aksi utama `Simpan Data` / `Simpan Perubahan`. Pengguna mengisi form dari atas ke bawah, lalu menyimpan saat tiba di akhir form.

### B. Isolasi Dialog Konfirmasi Hapus (`BaseModal`)
- **Problem**: Jika konfirmasi hapus dirender secara inline dalam alur dokumen dan `itemToDelete` tidak di-reset saat pindah ke mode ubah/tambah, banner konfirmasi hapus akan tertinggal dan muncul di atas formulir edit!
- **Standar**:
  1. Konfirmasi hapus selalu menggunakan `<BaseModal max-width="md">` yang di-teleport ke `body` dengan backdrop fokus.
  2. Klik tombol `Hapus` pada tabel langsung memunculkan dialog konfirmasi di depan layar pengguna tanpa memengaruhi tata letak halaman.
  3. Setiap fungsi pembuka mode formulir (`handleOpenCreate`, `handleOpenEdit`, `handleCancelForm`) **wajib mereset** `itemToDelete.value = null` dan `isDeleteModalOpen.value = false`.
  4. Tombol aksi tabel menampilkan teks dan icon yang proporsional (`Ubah` dan `Hapus`) dengan `@click.stop="promptDelete(item)"` agar target klik selalu responsif di semua perangkat.

---

## 11. Upload Foto Galeri/Kamera, Anti-Tabrakan Kolom Tabel & Integrasi Master Santri ke Rombel

Untuk menjamin standar aplikasi siap pakai di lapangan (*production-ready*), terdapat 3 penyempurnaan utama:

### A. Upload Foto Langsung (File Picker PC & Galeri/Kamera HP)
- **Eliminasi Google Drive Link:**
  Link Google Drive tidak dapat dirender secara konsisten di tag `<img>` browser web akibat aturan CORS (*Cross-Origin Resource Sharing*) dan otentikasi Google, menyebabkan icon gambar rusak (*broken image icon*).
- **Implementasi Native Input & Base64 Data URL:**
  1. Menggunakan input berkas tersembunyi `<input ref="fileInputRef" type="file" accept="image/*" class="hidden" />` yang dipicu tombol cantik daisyUI `[Pilih Berkas Foto]`.
  2. Mendukung pembukaan file explorer di komputer/laptop serta pemilihan dari **Galeri Foto** atau **Kamera Langsung** di smartphone (Android & iOS).
  3. Konversi otomatis ke format **Base64 Data URL** (`data:image/jpeg;base64,...`) menggunakan JavaScript `FileReader`. Foto langsung tersimpan di *state* dan dummy JSON tanpa bergantung pada cloud storage eksternal.
  4. Dilengkapi kotak pratinjau pasfoto rasio standar **3x4** dengan badge resmi, tombol ganti foto, dan tombol hapus foto.
  5. Jika foto belum diunggah atau tautan rusak, sistem secara anggun merender siluet avatar profesional (*fallback silhouette*) bertuliskan *"Foto 3x4 - Arsip Resmi"*.

### B. Arsitektur Tabel Anti-Tabrakan Kolom (*No Column Collision Layout*)
- **Penyebab Tabrakan Mendalam (CSS Table Layout Engine):**
  1. Standar CSS W3C (CSS 2.1 Section 17.5.2) menyatakan bahwa efek `min-width` pada elemen `display: table-cell` (`<th>` dan `<td>`) adalah *undefined* (tidak distandardisasi).
  2. Ketika `<table>` diberi kelas `w-full` (`width: 100%`), peramban (Chromium / Firefox / Safari) akan berusaha memampatkan (*squeeze*) seluruh kolom agar muat di dalam lebar kartu kontainer.
  3. Ketika kolom Aksi termampatkan (misal hanya tersisa 160px padahal 3 tombol aksi membutuhkan 240px), kontainer flexbox dengan aturan `justify-content: flex-end` secara spesifikasi CSS akan membuang kelebihan lebar ke arah **kiri** (*overflow to start side*).
  4. Akibatnya, tombol sebelah kiri (`Detail` atau `Santri`) melompat keluar dari selnya dan menimpa teks kolom di sebelahnya (`Ruang Belajar` atau `Status Aktif Mengajar`).
- **Solusi Tuntas & Permanen:**
  1. **Tabel Wajib Memiliki `min-w-max`:**
     `<table class="table table-zebra w-full min-w-max text-sm">`
     Dengan `min-width: max-content`, peramban **dilarang keras** memampatkan kolom tabel di bawah lebar intrinsik aslinya. Jika kontainer layar lebih sempit, pembungkus `.overflow-x-auto` langsung mengaktifkan scrollbar horizontal tanpa ada satu pun sel yang terhimpit.
  2. **Kolom Aksi Diberi Lebar Dedikasi `w-[260px] min-w-[260px]`:**
     Header dan sel aksi diberikan lebar definitif 260px, dan elemen `div` pembungkus di dalamnya dikunci dengan `min-w-[240px] whitespace-nowrap`, sehingga layout engine DOM memperlakukan konten sebagai balok lebar tetap yang tidak dapat ditekan.
  3. **Penyesuaian Batas Lebar Kolom Data Lapang:**
     - `Ruang Belajar`: Diberi `min-w-[240px]` (menampung teks panjang seperti *"Gedung Madin Putra Lt. 1"* dengan ruang tersisa).
     - `Status Asatidz`: Diberi `min-w-[170px]` (menampung badge *"Aktif Mengajar"* dengan jarak aman >50px dari kolom aksi).
     - Seluruh sel `td` otomatis mewarisi `whitespace-nowrap`, menjaga kerapian baris di semua resolusi gawai.

### C. Integrasi Penuh Master Kelas Madin ke Master Data Santri (Single Source of Truth)
- **Konsep Arsitektur Data:**
  Data rombel/kelompok belajar tidak boleh menyimpan duplikasi array data santri terpisah yang rentan inkonsistensi (*data drift*).
- **Implementasi Terpadu:**
  1. Di `MasterKelompokBelajarView.vue`, klik tombol `[Santri]` membuka tampilan dedikasi **Roster Santri Rombel** (`viewMode = 'roster'`).
  2. Roster ini membaca langsung santri yang terdaftar pada kelas tersebut dari `bukuIndukService.getAll()` berdasarkan field `kelas_madin`.
  3. Fitur **"+ Tambah Santri dari Master Data"** menampilkan modal pencarian live dengan filter status santri (menampilkan santri yang belum memiliki kelas atau santri aktif lainnya).
  4. Pemilihan santri (multi-select checklist) dan klik simpan akan langsung memperbarui atribut `kelas_madin` santri terkait di Master Data Buku Induk via `bukuIndukService.update(id, { kelas_madin, kelas_rombel })`.
  5. Fitur **"Keluarkan"** melepaskan santri dari rombel tersebut dan mengembalikan status penempatan kelasnya menjadi kosong di Master Data.
  6. Angka kuota terisi (`terisi / kapasitas`) pada daftar kelompok belajar dihitung secara dinamis dari jumlah santri aktif riil di Master Data.

---

## 12. Master Kamar Asrama & Kelompok Kamar (Roster Hunian Santri Terpadu)

Untuk pengelolaan tempat tinggal dan hunian asrama santri mukim yang rapi dan terukur:

### A. Penamaan & Restrukturisasi Menu
- Menu lama *"Kelompok Santri"* pada sub-menu **Set Data** telah diperbarui secara resmi menjadi **"Kelompok Kamar"** ([`SetDataKelompokView.vue`](file:///d:/Projek/PROJEK%20REAL/Projek%20pondok/Buku%20Induk%20Pondok/src/views/modules/buku-induk/set-data/SetDataKelompokView.vue)).
- Ditambahkan menu master baru di bawah sub-menu **Master**: **"Kamar Asrama"** ([`MasterKamarAsramaView.vue`](file:///d:/Projek/PROJEK%20REAL/Projek%20pondok/Buku%20Induk%20Pondok/src/views/modules/buku-induk/master/MasterKamarAsramaView.vue)) dengan tautan rute `/modules/buku-induk/master/kamar-asrama`.

### B. Arsitektur Relasi Kamar ke Master Data Santri
- **Atribut Terpusat:**
  Atribut kamar santri disimpan dalam satu sumber data resmi (*Single Source of Truth*): field `kamar_pondok` dan `status_mondok` pada data Master Santri (`src/mocks/buku-induk.json`).
- **Kapasitas & Kuota Dinamis:**
  Jumlah penghuni (`terisi / kuota`) dihitung secara otomatis saat halaman dibuka dari jumlah santri yang memiliki `kamar_pondok` sesuai nama kamar tersebut. Tidak ada lagi data kuota statis palsu.

### C. Alur Kerja Roster Kamar (Tambah & Keluarkan Santri)
1. **Buka Roster:** Mengklik tombol `[Santri]` atau mengklik nama kamar pada tabel akan membuka halaman dedikasi **Roster Santri Penghuni Kamar**.
2. **Tambah Santri dari Master Data:**
   - Menekan tombol `+ Tambah Santri dari Master` memunculkan modal daftar santri resmi.
   - Dilengkapi filter cerdas: santri yang berjenis kelamin sesuai (PA untuk Asrama Putra, PI untuk Asrama Putri), filter santri yang belum menempati kamar tersebut, dan pencarian instan (nama/NIS).
   - Admin dapat mencentang banyak santri (*multi-select*) lalu menekan `Tempatkan Santri ke Kamar`.
   - Sistem memperbarui field `kamar_pondok` dan menyetel `status_mondok: 'Mondok (Santri Mukim)'` di `bukuIndukService`.
3. **Keluarkan Santri dari Kamar:**
   - Tombol `[Keluarkan]` pada tabel roster akan melepas penempatan kamar santri tersebut dan menyetelnya kembali menjadi santri kalong/non-mukim di Master Data.
   - Angka hunian kamar langsung berkurang secara dinamis.

---

## 13. Visual Hierarchy Sidebar: Submenu Icons & Vertical Guide Divider

Untuk memperjelas hierarki navigasi dan meningkatkan estetika antarmuka:

### A. Ikon Lucide untuk Setiap Submenu
- Titik bulat (*dot/bullet*) bawaan diganti dengan ikon kontekstual dari Lucide Vue Next sesuai peruntukan menu:
  - **Master User:** `ShieldCheck`
  - **Master Santri:** `GraduationCap`
  - **Master Guru:** `Award`
  - **Master Tahun Ajaran:** `CalendarCheck`
  - **Master Kelas Madin:** `BookOpen`
  - **Master Kamar Asrama:** `Home`
  - **Set Data Status Santri:** `CheckCircle2`
  - **Set Data Kelompok Kamar:** `Layers`
- Semua ikon dirender secara dinamis melalui helper `resolveIcon` di [`AppSidebar.vue`](file:///d:/Projek/PROJEK%20REAL/Projek%20pondok/Buku%20Induk%20Pondok/src/components/layout/AppSidebar.vue).

### B. Garis Pembatas Vertikal (Vertical Tree Guideline)
- Menambahkan garis vertikal penuntun (*tree guide divider*) pada kontainer submenu:
  ```html
  <div
    v-if="(!appStore.isSidebarCollapsed || appStore.isMobileDrawerOpen) && openSubmenus[menu.id]"
    class="ml-[22px] pl-3 py-1 my-0.5 space-y-1 border-l-2 border-base-300 dark:border-base-content/20 transition-all"
  >
  ```
- **Kalkulasi Presisi Titik Sumbu (`ml-[22px]`):**
  - Padding tombol induk adalah `px-3` (12px).
  - Ikon induk berdimensi `w-5 h-5` (20px lebar, titik tengah = 10px).
  - Posisi garis vertikal diatur tepat pada `12px + 10px = 22px`, sehingga garis pembatas jatuh lurus sempurna di bawah sumbu ikon menu induk seperti hierarki pohon (*tree view*) IDE modern.

---

## 14. Pemurnian Domain Scope Dashboard Buku Induk (Pemisahan Alur PSB & Buku Induk)

Untuk menjaga batas tanggung jawab domain (*Domain Boundary Decoupling*) yang ketat:

### A. Prinsip Domain Buku Induk vs PSB
- **PSB (Penerimaan Santri Baru):** Menangani pendaftaran mentah, seleksi masuk, wawancara, tes baca Qur'an, serta verifikasi kelengkapan berkas fisik (raport & ijazah).
- **Buku Induk (Sistem Arsip Resmi):** Hanya menaungi santri yang telah dinyatakan **LOLOS/DITERIMA secara resmi di PSB (acc & valid)** dan telah tercatat resmi di buku induk pesantren.

### B. Penghapusan Kartu Operasional Pendaftaran pada Dashboard
- Menghilangkan 2 kartu operasional pendaftaran dari [`DashboardView.vue`](file:///d:/Projek/PROJEK%20REAL/Projek%20pondok/Buku%20Induk%20Pondok/src/views/modules/buku-induk/DashboardView.vue):
  1. *Card "20 Santri Baru - 15 berkas pendaftar menunggu konfirmasi kelengkapan dokumen"*
  2. *Card "3 Calon Santri - dalam antrean wawancara & tes baca Al-Qur'an"*
- Menghapus dependency service yang tidak relevan (`pendaftaranService`) dari Dashboard Buku Induk, sehingga beban request jaringan dashboard lebih ringan dan terfokus murni pada statistik santri aktif, alumni lulus, rombel madin, dan hunian kamar asrama.

---

## 15. Pembangunan Tampilan Publik Modul PSB (SPMB Landing Page Mandiri Terpadu)

Sesuai rancangan referensi tim di lapangan, telah dibangun tampilan luar (*public-facing landing page*) untuk sistem **Penerimaan Santri / Murid Baru (SPMB / PSB)** pada [`LandingPageView.vue`](file:///d:/Projek/PROJEK%20REAL/Projek%20pondok/Buku%20Induk%20Pondok/src/views/modules/pendaftaran/LandingPageView.vue) yang terhubung langsung ke rute `/pendaftaran`:

### A. Keselarasan Tema & Desain (Unified Framework & Components)
1. **Palet Warna & Tipografi:**
   - Nuansa warna dasar kertas hangat (*soft warm cream paper tone* `#faf8f5` pada mode terang dan adaptif `base-200` pada mode gelap).
   - Aksen utama hijau zamrud Islam (*Islamic forest emerald green* `emerald-600` / `emerald-700`).
   - Tipografi judul bergaya serif agung (*prestige serif typography*) untuk mencerminkan identitas madrasah/pesantren unggulan.
2. **Komponen Resmi & Desain Sistem:**
   - Tetap menggunakan komponen baku dari `@/components/base` (`BaseButton`, `BaseInput`, `BaseSelect`, `BaseModal`, `BaseBadge`) serta ikon resmi Lucide.
   - Mendukung penuh *theme switcher* (Light / Dark mode) secara *seamless*.

### B. Struktur Lengkap 14 Bagian Halaman Publik
1. **Header & Sticky Navbar:**
   - Logo madrasah/pesantren, identitas nama lembaga, tautan navigasi mulus (*smooth scrolling* ke masing-masing *section*), tombol Login Petugas, dan tombol Daftar Cepat.
   - Dilengkapi *mobile hamburger menu* yang responsif di smartphone.
2. **Hero Section & Highlight Statistik:**
   - Tag resmi tahun ajaran aktif, salam pembuka Islami (*Basmalah & Assalamu'alaikum*).
   - Judul utama SPMB dengan penekanan akronim.
   - Kartu statistik sorotan (*Tahun Pengabdian, Alumni Tersebar, Tenaga Pendidik, Penghargaan*) dan *badge* Terakreditasi A — Unggul.
3. **Mengapa Memilih Kami (Kenapa Kami):**
   - 6 pilar keunggulan (Nilai-Nilai Islami, Keunggulan Akademik, Guru Profesional, Pendidikan Karakter, Pembelajaran Modern, Lingkungan Aman) dengan daftar periksa detail.
4. **Program Pendidikan Kami (Program Unggulan):**
   - 4 pilar program utama: Tahfidz & Al-Qur'an, Sains & Teknologi, Bahasa Arab & Inggris, serta Ekstrakurikuler.
5. **Fasilitas Sekolah & Pesantren:**
   - 6 fasilitas unggulan (Perpustakaan Digital, Lab IPA, Lab Komputer, Musholla & Masjid Jami', Lapangan Olahraga, Kantin Sehat) dengan aksen kartu modern dan *gradient label bar*.
6. **Kegiatan Siswa / Santri (Aktivitas):**
   - 6 kegiatan ekstrakurikuler & keorganisasian santri (Pramuka, Seni Kaligrafi/Hadrah, Bakti Sosial, Kompetisi/KSM, Olahraga/Silat, Jurnalistik/Mading).
7. **Prestasi:**
   - Portofolio kejuaraan yang diraih para santri di tingkat kabupaten, provinsi, hingga nasional.
8. **Apa Kata Mereka (Testimoni):**
   - Ulasan nyata dari wali santri dan alumni sukses lengkap dengan bintang apresiasi.
9. **Cara Mendaftar (Proses SPMB):**
   - 4 tahapan alur registrasi mudah: Buat Akun &rarr; Unggah Dokumen &rarr; Verifikasi &rarr; Konfirmasi & Daftar Ulang.
10. **Tanggal Penting (Jadwal Agenda):**
    - Tabel kalender jadwal resmi (Pendaftaran Inden, Tes Observasi & Wawancara, Pengumuman, Daftar Ulang).
11. **Cek Status Pendaftaran Cepat:**
    - Fitur interaktif pencarian status kelulusan/verifikasi calon santri menggunakan Nomor Registrasi atau NIK dengan umpan balik visual instan.
12. **Pertanyaan Umum (FAQ Accordion):**
    - Jawaban atas 5 pertanyaan mendasar seputar pendaftaran yang dapat diklik buka/tutup secara interaktif.
13. **Call To Action (CTA Card & WhatsApp):**
    - Kartu ajakan bergabung dengan tombol pendaftaran dan tautan konsultasi langsung ke WhatsApp panitia.
14. **Footer Penutup & Legalitas:**
    - Salam penutup resmi, semboyan madrasah, navigasi cepat kaki halaman, dan hak cipta.

---

## 16. Penanganan Kontras Light Mode & Optimalisasi Tampilan Mobile Android

Untuk mengatasi masalah teks tidak terlihat pada mode terang (*light mode*) dan tampilan yang kurang rapi di layar ponsel Android:

### A. Solusi Sinkronisasi Tema & Kontras Teks (Zero White-on-White)
1. **Konfigurasi `darkMode` Tailwind CSS:**
   - Menambahkan konfigurasi eksplisit pada `tailwind.config.js`:
     ```javascript
     darkMode: ['selector', '[data-theme="dark"], [data-theme="night"], .dark'],
     ```
   - Hal ini mencegah Tailwind mengaktifkan kelas `dark:text-white` secara otomatis hanya karena sistem operasi pengguna (Windows/Android) berada dalam tema gelap, sementara tema aplikasi disetel `light`.
2. **Sinkronisasi Kelas `.dark` di Pinia Store (`appStore.js`):**
   - `initTheme()`, `toggleTheme()`, dan `setTheme()` kini secara otomatis menambahkan atau menghapus kelas `.dark` pada `document.documentElement`.
3. **Penggunaan Token Semantik DaisyUI (`LandingPageView.vue`):**
   - Menghilangkan warna *hardcoded* `text-stone-900 dark:text-white` dan menggantinya dengan `text-base-content`, `text-base-content/75`, serta `text-emerald-700 dark:text-emerald-400`.
   - Menggunakan `bg-white dark:bg-base-100` pada seluruh kartu konten sehingga teks selalu memiliki rasio kontras tinggi (>7:1) di atas latar belakang kertas krem lembut `#faf8f5`.

### B. Optimalisasi Khusus Perangkat Mobile Android (360px - 480px)
1. **Header Kompak & Responsif:**
   - Ketinggian navbar disesuaikan menjadi `h-16 sm:h-20` dengan tombol aksi `btn-xs sm:btn-sm` sehingga tidak berdesakan di layar sempit.
   - Judul madrasah menggunakan pemotongan teks rapi (`truncate`).
2. **Hero Section & Tombol Penuh (Full-Width Touch Targets):**
   - Tombol pendaftaran dan informasi tersusun rapi secara vertikal penuh (`w-full sm:w-auto`) yang ergonomis untuk jangkauan jempol di smartphone.
   - Ukuran judul responsif `text-2xl sm:text-4xl lg:text-5xl` agar tidak terjadi pemenggalan kata yang canggung.
3. **Grid Fasilitas & Aktivitas 2 Kolom (App-Like Grid):**
   - Pada layar Android, fasilitas dan aktivitas tampil rapi dalam 2 kolom (`grid-cols-2`) dengan tinggi kartu `h-36 sm:h-48` dan gradasi label yang proporsional.
4. **Jadwal Responsif (Dual-Mode View):**
   - Layar besar (>= 640px): Tabel resmi yang luas.
   - Layar ponsel Android (< 640px): Ditampilkan sebagai *stacked card list* rapi, menghilangkan keharusan *scroll* horizontal yang sering memotong teks di HP.
5. **Formulir Cek Status & CTA:**
   - Input dan tombol aksi terbentang penuh (`w-full`) di Android, mempermudah pengisian dan pengecekan nomor registrasi.

---

## 17. Standardisasi Dark Mode Bebas-Bug Menggunakan Pure DaisyUI Semantic Tokens & Head Script

Untuk menyelesaikan bug mode malam (*dark mode*) yang sempat mengalami ketidakkonsistenan warna/tampilan:

### A. Evaluasi Akar Masalah (*Root Cause Analysis*)
1. **Sintaks Selector Tailwind CSS v3**:
   - Penggunaan array selector majemuk `darkMode: ['selector', '[data-theme="dark"], [data-theme="night"], .dark']` pada Tailwind v3 menghasilkan output selector CSS yang tidak valid secara spesifisitas, sehingga kelas dark mode dapat aktif secara tidak terduga atau sebaliknya.
2. **Tabrakan Token Warna Hardcoded**:
   - Pencampuran kelas Tailwind statis (`bg-stone-`, `border-stone-`, `bg-[#faf8f5]`) dengan variabel tema DaisyUI (`--b1`, `--b2`, `--b3`, `--bc`) membuat beberapa elemen mempertahankan warna latar terang saat tema beralih ke mode malam.
3. **Flash of Unstyled Content (FOUC)**:
   - Nilai tema pada `<html>` baru diinisialisasi saat Vue `onMounted()` selesai berjalan, menyebabkan loncatan visual sekilas bila user memuat halaman dalam mode malam.

### B. Solusi Arsitektur yang Diterapkan
1. **Konfigurasi Rock-Solid `darkMode: 'class'`**:
   - Diatur ke mode standar `darkMode: 'class'` pada `tailwind.config.js`. Sinkronisasi `.dark` dikontrol penuh oleh Pinia Store (`appStore.js`) bersamaan dengan penyesuaian atribut `data-theme`.
2. **Pembersihan Total ke Token Semantik DaisyUI**:
   - Semua permukaan komponen Landing Page diubah 100% menggunakan token resmi DaisyUI:
     - Latar halaman: `bg-base-200/50 text-base-content`
     - Navbar: `bg-base-100/90 border-b border-base-300`
     - Kartu statistik, fitur, program, testimoni, FAQ, dan CTA: `bg-base-100 border border-base-300`
     - Highlight badge: `bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25`
     - Tabel jadwal & daftar: `divide-base-300/60 bg-base-100`
   - Dengan ini, DaisyUI secara native dan otomatis memetakan variabel warna latar dan teks saat pengguna menekan tombol tema (Moon/Sun) tanpa konflik visual.
3. **Head Script Initialization (`index.html`)**:
   - Menambahkan skrip inisialisasi awal di `<head>` untuk membaca `localStorage.getItem('app_theme')` dan menyematkan kelas `.dark` serta `data-theme` sebelum browser merender DOM pertama kali.

---

## 18. Pembaruan Identitas Institusi Resmi: Pondok Pesantren Qomaruddin (Profil, Visi, Misi & Ekosistem Terpadu YPPQ)

Berdasarkan penetapan identitas entitas utama sistem aplikasi untuk **Pondok Pesantren Qomaruddin** (Sampurnan, Bungah, Gresik):

### A. Latar Belakang & Sejarah Kelembagaan
1. **Pondok Pesantren Qomaruddin**:
   - Salah satu pondok pesantren tertua di pulau Jawa (khususnya kawasan pesisir utara Jawa Timur), didirikan oleh **Kiai Qomaruddin (Mbah Qomaruddin)** pada kisaran tahun **1753–1775 M** (berusia lebih dari 270 tahun).
   - Merupakan penerus estafet dakwah Islam dari **Pesantren Giri (Giri Kedhaton / Sunan Giri)** dalam mencetak ulama dan memberdayakan masyarakat.
   - Menaungi **Yayasan Pondok Pesantren Qomaruddin (YPPQ)** dengan ekosistem pendidikan formal terpadu: MI Assa'adah, MTs Assa'adah I & II, SMP Assa'adah, MA Assa'adah, SMA Assa'adah, SMK Assa'adah, hingga Universitas Qomaruddin (UNQ).

### B. Visi dan Misi Resmi yang Diintegrasikan
- **Visi Utama**:
  > *"Pusat Pembentukan Generasi Ulul Albab yang Berwawasan Pesantren, Berakhlaqul Karimah dan Peduli Terhadap Pemberdayaan Masyarakat."*
- **6 Butir Misi Utama**:
  1. **Kemantapan Aqidah & Keluhuran Akhlaq**: Mengantarkan santri memiliki kemantapan aqidah, kedalaman spiritual, dan keluhuran akhlaq karimah berlandaskan nilai-nilai salafush sholih.
  2. **Adab ad-Diin wa ad-Dunya**: Mendorong santri agar memiliki keahlian dalam bidang pemikiran keagamaan serta kemasyarakatan yang membawa kemaslahatan.
  3. **Iptek & Kesenian Islami**: Mengembangkan ilmu pengetahuan, teknologi, keterampilan, dan kesenian yang Islami melalui pengkajian dan penelitian ilmiah.
  4. **Keteladanan Ahlussunnah wal Jama'ah**: Memberikan keteladanan nyata atas dasar nilai-nilai Islam *Ahlussunnah wal Jama'ah an-Nahdliyyah* dan budaya luhur bangsa.
  5. **Kemandirian & Wawasan Global**: Mendidik santri berpikir kritis, mandiri, peduli lingkungan hidup dan sosial, serta berwawasan peradaban global.
  6. **Pelayanan & Pemberdayaan Umat**: Memberikan pelayanan dakwah dan bimbingan aktif berkelanjutan kepada masyarakat luas.

### C. Pembaruan Komponen & Modul Sistem
1. **Landing Page PSB Publik (`LandingPageView.vue`)**:
   - Header & Navbar: Memuat nama resmi **Pondok Pesantren Qomaruddin** (*Sampurnan, Bungah, Gresik — Berdiri Sejak 1775 M*).
   - Dedicated Section Visi & Misi: Menampilkan kartu kutipan visi agung bersanding dengan 6 butir misi kelembagaan.
   - Program Kepesantrenan: Madrasah Diniyah Salafiyah (Sifir, Ula, Wustho, Ulya), Halaqah Tahfidzul Qur'an 30 Juz, Kajian Wetonan/Sorogan/Bahtsul Masail, dan Pendidikan Formal Terpadu YPPQ.
   - Fasilitas & Keseharian Santri: Masjid Jami' Qomaruddin, Kompleks Asrama Putra & Putri, Perpustakaan Kitab Salaf, CBT & Lab TI, Poskestren, serta Kopontren.
   - Formulir Registrasi: Menambahkan pilihan unit sekolah formal / takhasus pondok (`MTs Assa'adah I/II, SMP, MA, SMA, SMK Assa'adah, Takhasus`).
2. **Kop Dokumen Resmi Cetak Arsip (`CetakView.vue`)**:
   - Mengganti kop surat placeholder menjadi: **YAYASAN PONDOK PESANTREN QOMARUDDIN (YPPQ)**, Dusun Sampurnan, Desa Bungah, Kec. Bungah, Gresik.
3. **Portal & Layout Global (`PortalView.vue`, `MainLayout.vue`, `index.html`)**:
   - Menyelaraskan seluruh branding footer, metadata HTML, dan title browser ke Pondok Pesantren Qomaruddin.

---

## 19. Standardisasi Tipografi Framework: Penghapusan Total `font-serif` & Konsistensi Plus Jakarta Sans

Untuk mengatasi inkonsistensi tipografi (di mana font tiba-tiba berubah menjadi serif bergaya koran/buku lama di halaman Landing Page):

### A. Evaluasi Masalah Tipografi
- **Standar Desain Framework Antigravity**:
  - Font resmi sistem aplikasi yang terpasang di `index.html` dan `tailwind.config.js` adalah **Plus Jakarta Sans** (`font-sans`).
  - Font ini memberikan impresi modern, bersih, profesional, berkarakter tegas, serta sangat nyaman dibaca di layar monitor desktop maupun ponsel smartphone.
- **Penyebab Inkonsistensi**:
  - Pada pembuatan Landing Page sebelumnya, terdapat 43 instansiasi kelas `font-serif` yang disematkan pada judul, angka metrik, dan kartu konten.
  - Kelas `font-serif` memaksa browser merender font serif default (seperti *Times New Roman* atau *Georgia*), yang terasa sangat kontras dan tidak harmonis (*mencla-mencle*) dengan modul Dashboard, Portal, Formulir, dan Komponen Baku `@/components/base`.

### B. Solusi Standardisasi yang Diterapkan
1. **Penghapusan Total 43 Kelas `font-serif`**:
   - Seluruh elemen judul (`h1`, `h2`, `h3`, `h4`), angka sorotan statistik, kutipan visi-misi, serta label tombol kini seragam mewarisi **Plus Jakarta Sans** (`font-sans`).
2. **Harmonisasi Hierarki Tipografi Melalui Font-Weight**:
   - Judul Hero & Heading Utama: Menggunakan `font-extrabold` / `font-black` dengan `tracking-tight` untuk mempertahankan wibawa dan daya tarik visual modern tanpa harus mengubah jenis font.
   - Angka Statistik & Badge: Menggunakan `font-extrabold text-2xl sm:text-3xl`.
   - Subtitle & Teks Penjelas: Menggunakan `font-medium` dan `font-semibold text-xs sm:text-sm`.
3. **Hasil Akhir**:
   - Seluruh halaman web (Landing Page PSB, Portal Modul, Dashboard Buku Induk, Master Data, hingga Cetak Arsip) kini memiliki konsistensi desain visual 100% satu tema dan satu identitas tipografi.

---

## 20. Arsitektur Navbar Anti-Truncation, Scrollspy Pills & Native Scroll Animations

Menjawab kebutuhan penyempurnaan kerapian navbar desktop (bebas pemotongan teks judul & bebas pemenggalan kata tombol navigasi) serta pengayaan animasi interaktif modern berkelas profesional tanpa merusak framework dasar:

### A. Evaluasi Masalah Navbar Desktop
1. **Pemotongan Teks Branding (*Truncation*)**:
   - Judul institusi sebelumnya terpotong menjadi `Pondok Pesantren Qoma...` dan `Sampurnan, Bungah, Gresik — Berdiri S...` pada resolusi standar laptop (1280px–1440px) akibat pembungkus induk berkontainer `min-w-0` yang dipaksa menciut oleh banyaknya elemen menu di kanannya.
2. **Pemenggalan Kata Tombol Vertikal (*Multi-line Wrapping*)**:
   - Tombol menu navigasi di tengah (`Visi & Misi`, `Alur PSB`) tidak memiliki kelas `whitespace-nowrap`, sehingga ketika ruang horizontal menipis, teks terpecah menjadi 2–3 baris (`Visi` \n `&` \n `Misi`).
3. **Redundansi Tombol CTA**:
   - Terdapat link teks `Daftar Santri` di barisan menu tengah yang berdampingan langsung dengan tombol aksi utama hijau `Daftar Santri` di sebelah kanan, menciptakan kepadatan visual yang mubazir.

### B. Solusi Kerapian Navbar (Zero-Truncation Architecture)
1. **Pemberian `flex-shrink-0` & `whitespace-nowrap` pada Brand Identity**:
   - Logo dan teks `Pondok Pesantren Qomaruddin` dijamin tidak akan pernah terpotong (`truncate`) atau mengalami ellipsis di semua resolusi desktop.
   - Subtitle institusi diberi penanganan responsif `hidden sm:block whitespace-nowrap`.
2. **Standardisasi Menu Navigasi Tengah**:
   - Menghilangkan tombol link duplikat `Daftar Santri` dari menu tengah (fokus pada tombol aksi hijau di sebelah kanan).
   - Menyematkan `whitespace-nowrap` pada seluruh tautan navigasi (`Tentang`, `Visi & Misi`, `Program`, `Fasilitas`, `Prestasi`, `Alur PSB`, `Jadwal`, `FAQ`).

### C. Sistem Animasi Scroll Modern & Canggih (Native Vue 3 & DaisyUI)
Seluruh animasi dibangun **100% murni menggunakan Vue 3 Composition API dan Tailwind CSS** tanpa dependensi pihak ketiga yang berat:

1. **Reading Progress Bar di Atas Layar**:
   - Indikator bar tipis (`h-[3px]`) dengan gradien zamrud halus (`from-emerald-500 via-teal-400 to-emerald-600 z-50 fixed top-0 left-0`) yang memanjang dinamis sesuai persentase scroll pengguna dari 0% hingga 100%.
2. **Dynamic Scrollspy Pills**:
   - Navigasi navbar secara otomatis mendeteksi posisi seksi yang sedang aktif (`activeSection`) menggunakan listener scroll terakselerasi `requestAnimationFrame`.
   - Menu yang aktif diberi sorotan kapsul hijau zamrud elegan (`bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold`) yang memberikan pengalaman visual interaktif tingkat tinggi.
3. **Fade-In-Up Reveal IntersectionObserver**:
   - Menggunakan `IntersectionObserver` native yang mendeteksi setiap section saat masuk ke dalam viewport (`threshold: 0.1`).
   - Memicu transisi CSS ultra-halus `reveal-on-scroll` dari `opacity-0 translate-y-6` menuju `opacity-100 translate-y-0` dengan kurva cubic-bezier profesional.
4. **Animasi Counter Angka Metrik Hero**:
   - Angka statistik penting (`270+` Tahun Pengabdian, `15.000+` Alumni, `120+` Masyayikh & Guru, `8 Lembaga`) menghitung naik secara mulus (*smooth counting up*) dari angka 0 ke target akhir menggunakan formula *ease-out cubic*.
5. **Floating "Back to Top" Button**:
   - Tombol bulat mengapung di pojok kanan bawah (`fixed bottom-6 right-6 z-40`) yang muncul secara anggun ketika scroll melewati 350px.
   - Dilengkapi transisi Vue, efek elevasi hover, ikon panah ke atas (`ArrowUp`), dan fungsi `window.scrollTo({ top: 0, behavior: 'smooth' })`.
6. **Live Pulsing Status Badge**:
   - Badge status penerimaan santri baru dilengkapi indikator lampu hijau berdenyut halus (`animate-ping`) untuk memberikan kesan sistem yang aktif, mutakhir, dan dinamis.

---

## 21. Migrasi Formulir Pendaftaran Santri: Dari Popup Modal ke Dedicated Public Form (`/pendaftaran/daftar`)

Berdasarkan evaluasi UX formulir pendaftaran santri baru, penggunaan dialog modal (*popup*) dengan puluhan kolom isian menimbulkan kendala *cramped layout*, scroll ganda (*double scrollbar*), dan ketidaknyamanan pengisian pada perangkat smartphone Android/iOS.

### A. Alasan Utama Penghapusan Dialog Modal Pendaftaran
1. **Beban Data Google Form yang Komprehensif**:
   - Mengadopsi instrumen riil Google Form PSB PP. Qomaruddin yang memuat lebih dari 30 atribut (NIK 16 digit, No KK, NISN, domisili lengkap hingga RT/RW/Dusun/Desa/Kecamatan, data orang tua/wali, kontak WhatsApp, pilihan sekolah formal YPPQ, keasramaan, dan pilihan program madin/tahfidz/kitab).
   - Memaksakan isian selengkap ini ke dalam kotak popup modal sempit berukuran `max-w-2xl` membuat antarmuka terasa sesak, sulit di-scroll, dan rawan terpotong oleh keyboard virtual ponsel.
2. **Kebutuhan Halaman Berbagi Langsung (*Direct Shareable URL*)**:
   - Panitia PSB membutuhkan tautan mandiri yang dapat langsung disebarkan ke media sosial (Instagram, Facebook, brosur cetak, dan pesan siaran WhatsApp): `.../pendaftaran/daftar` atau `.../daftar`.

### B. Implementasi Dedicated Public Form (`FormPendaftaranPublicView.vue`)
1. **Rute Baru Terdaftar di Vue Router**:
   - URL: `/pendaftaran/daftar` dengan alias `/daftar`.
   - Menggunakan mode halaman penuh publik (*standalone public view*) yang konsisten dengan tema hijau zamrud dan tipografi Plus Jakarta Sans.
2. **Alur 4 Langkah Terstruktur (*Multi-Step Stepper Wizard*)**:
   - **Langkah 1: Identitas Calon Santri**: Nama lengkap, NIK 16 digit, No KK, NISN, jenis kelamin, tempat/tanggal lahir, anak ke-, riwayat sakit, dan unggah pas foto 3x4 (mendukung preview langsung dan tangkapan kamera/galeri).
   - **Langkah 2: Alamat Domisili**: Jalan/Gang/No. Rumah, RT, RW, Dusun, Desa/Kelurahan, Kecamatan, Kabupaten/Kota, Provinsi, dan Kode Pos.
   - **Langkah 3: Data Orang Tua & Kontak Notifikasi**: Data ayah kandung (NIK, pekerjaan, pendidikan), data ibu kandung (NIK, pekerjaan, pendidikan), nama wali, serta nomor WhatsApp aktif wajib untuk pengiriman hasil seleksi.
   - **Langkah 4: Akademik & Pilihan Lembaga YPPQ**: Sekolah asal, tahun lulus, pilihan unit sekolah formal (MTs Assa'adah I/II, SMP, MA, SMA, SMK Assa'adah, Takhasus Pondok), status mondok (mukim/non-mukim), pilihan program pesantren (Madin reguler, Tahfidz 30 juz, Bahtsul masail), serta checkbox persetujuan kebenaran data & tata tertib.
3. **Resi Tanda Terima Digital Resmi (*Step 5 - Official Receipt Card*)**:
   - Setelah formulir dikirim, sistem secara otomatis menampilkan tanda terima resmi dengan Nomor Registrasi (misal: `REG2027003`).
   - Dilengkapi fitur salin nomor sekali klik, tombol cetak bukti pendaftaran ramah cetak A4 (`window.print()`), dan tombol konfirmasi otomatis langsung ke nomor WhatsApp Panitia PSB.
4. **Pembaruan Tombol Navigasi Landing Page**:
   - Seluruh tombol pendaftaran di Navbar, Hero, Alur PSB, CTA banner, Drawer mobile, dan Footer kini mengarahkan pengunjung secara mulus ke halaman mandiri via `router.push('/pendaftaran/daftar')`. Dialog modal lama beserta kodenya telah dihapus bersih.

---

## 22. Penguatan Fondasi Frontend & Arsitektur Keamanan Lintas Modul (Zero-Crash & Resilient Architecture)

Berdasarkan investigasi terhadap *uncaught errors* di konsol peramban (`TypeError: Cannot read properties of undefined`, `registerForm was accessed during render`, dan `uncaught error during route navigation`), seluruh modul sistem telah diperkuat dengan arsitektur pertahanan berlapis (*Defense-in-Depth*):

### A. Global Error Boundary & Exception Interception (`main.js` & `App.vue`)
1. **Vue Global Error Handler (`app.config.errorHandler`)**:
   - Mencegah error rendering atau watcher komponen menghentikan thread JavaScript utama.
   - Mengisolasi stack trace ke konsol pengembang tanpa merusak sesi pengguna.
2. **Global Window Event Interceptors**:
   - Menangani `window.addEventListener('unhandledrejection')` untuk mencegah peringatan Promise liar (seperti pembatalan navigasi route yang wajar atau pemutusan koneksi jaringan sementara).
   - Menangani `window.addEventListener('error')` sebagai jaring pengaman terakhir untuk script eksternal atau runtime browser.
3. **Komponen Error Boundary di `App.vue` (`onErrorCaptured`)**:
   - Menangkap segala *unhandled lifecycle error* dari komponen anak di dalam `<RouterView>`.
   - Mengganti *white-screen of death* dengan kartu kendali ramah pengguna bertema DaisyUI yang menyediakan tombol *"Muat Ulang Halaman"* dan *"Kembali ke Beranda"* tanpa menghilangkan state sesi pengguna.

### B. Ketahanan Navigasi & Auto-Recovery Chunk Gagal (`router/index.js`)
1. **Try-Catch Navigation Guards**:
   - `router.beforeEach` dibungkus dalam blok proteksi `try ... catch` sehingga jika pembacaan store atau token otentikasi mengalami anomali, navigasi tetap berlanjut dengan aman ke rute fallback tanpa melempar peringatan rute uncaught.
2. **Chunk Load Failure Auto-Recovery (`router.onError`)**:
   - Mengintersepsi error `Failed to fetch dynamically imported module` yang biasa terjadi saat pengguna membuka aplikasi tepat di sela-sela pembaruan build (HMR / deployment).
   - Dilengkapi *anti-loop lock* di `sessionStorage` (maksimal 1x reload per 10 detik) untuk memuat ulang aset bersih secara otomatis.

### C. Keamanan Penyimpanan Lokal (*Safe Storage Layer* - `src/utils/storage.js`)
1. **Memory Fallback & Quota Protection**:
   - Mencegah *security quota exception* atau kegagalan mode penyamaran (*Safari Private Browsing / strict cookies*). Jika `window.localStorage` diblokir, sistem otomatis beralih ke cache `Map()` di memori tanpa melempar exception.
2. **JSON Safe Parsing (`safeGetJSON`, `safeSetJSON`)**:
   - Nilai JSON korup di storage tidak lagi merusak bootstrapping Pinia Store (`authStore.js` dan `appStore.js`).

### D. Sanitasi Input & Pencegahan Serangan XSS (`src/utils/security.js`)
1. **Sanitasi String & Payload Objek (`sanitizeString`, `sanitizeObject`)**:
   - Menghapus tag berbahaya (`<script>`, `javascript:`, `onerror=`) dari seluruh isian formulir pendaftaran sebelum dikirimkan ke layer service atau disimpan.
2. **Validasi Defensif NIK & NISN**:
   - Validasi ketat format NIK 16 digit dan NISN 10 digit guna memastikan integritas data calon santri sebelum masuk ke Buku Induk.

### E. Penanganan Akses Objek Defensif (*Optional Chaining Everywhere*)
1. **Perbaikan Transisi Keluar `searchStatusResult` di `LandingPageView.vue`**:
   - Selama animasi `<transition leave>`, Vue mengevaluasi ulang elemen yang sedang keluar saat state `searchStatusResult` disetel kembali menjadi `null`.
   - Penambahan *optional chaining* (`searchStatusResult?.nama_lengkap`, `searchStatusResult?.status_verifikasi`, dsb.) menjamin bahwa elemen yang sedang bertransisi tidak akan pernah melempar `Cannot read properties of undefined`.
2. **Penyempurnaan Filter Service (`pendaftaranService.js` & `bukuIndukService.js`)**:
   - Mengubah seluruh operasi pencarian teks menjadi `String(item?.nama_lengkap || '').toLowerCase().includes(q)` sehingga ketiadaan atribut pada satu record data tidak akan mematikan fungsi filter admin.
3. **Penyelarasan API Method**:
   - Menambahkan alias method `verifyApplicant(id, status)` di `pendaftaranService.js` yang terhubung langsung ke `updateStatus()` agar aksi verifikasi di `VerifikasiPendaftarView.vue` berjalan mulus dan solid.

---

## 23. Implementasi CMS Frontend Interaktif & Dynamic Content Management (Landing Page PSB)

Untuk memenuhi kebutuhan pengelolaan konten publik pendaftaran santri baru secara mandiri tanpa harus mengubah kode sumber (*zero-code modifications*), dibangun sistem CMS Frontend terintegrasi:

### A. Arsitektur Store CMS Terpusat (`src/stores/landingPageCmsStore.js`)
1. **Pola State & Reaktivitas Instan**:
   - CMS store mengelola seluruh teks, angka statistik, visi-misi, program unggulan, fasilitas, aktivitas harian, testimoni, prestasi, jadwal gelombang PSB, kontak, hingga pilihan tipografi/font secara terpusat.
   - Perubahan di admin panel langsung reaktif (*two-way binding*) dan tersimpan di penyimpanan lokal melalui utility `safeSetJSON`/`safeGetJSON` dengan fallback memory cache.
2. **Kemampuan Reset Standar Pabrik (*Factory Reset*)**:
   - Dilengkapi fungsi `resetToDefault()` yang mengembalikan seluruh data konten landing page ke konfigurasi resmi Pondok Pesantren Qomaruddin kapan saja dibutuhkan jika pengelola ingin membatalkan semua perubahan kustom.

### B. Kompresi Gambar Berbasis Canvas Client-Side (`src/utils/imageHelper.js`)
1. **Tantangan Quota LocalStorage**:
   - Mengunggah foto beresolusi tinggi langsung dari galeri kamera ponsel (biasanya 3–8 MB per file) dalam format Base64 mentah akan langsung memicu error `DOMException: QuotaExceededError` karena batas kuota LocalStorage per domain hanyalah 5–10 MB.
2. **Solusi Native HTML5 Canvas Compressor**:
   - Dibuat fungsi utilitas `compressImage(file, maxWidth = 1000, maxHeight = 750, quality = 0.8)`.
   - Menggunakan objek `Image` dan elemen `<canvas>` standar peramban untuk membaca berkas foto, menghitung rasio aspek proporsional, menggambar ulang ke kanvas berdimensi optimal, dan mengekspornya menjadi Data URL JPEG/WebP berbobot ringan (~40–80 KB).
   - Zero dependensi pustaka luar: tidak membebani ukuran bundle JavaScript dan bekerja secepat kilat di semua peramban desktop maupun mobile.

### C. Panel Manajemen CMS Multi-Tab (`src/views/modules/pendaftaran/CmsLandingPageView.vue`)
1. **Organisasi 10 Tab Konfigurasi**:
   - **Tab 1: Hero & Pengumuman**: Mengubah judul utama, tagline, deskripsi hero, teks tombol CTA, teks lencana, hingga running text pengumuman (marquee).
   - **Tab 2: Statistik**: Mengubah angka metrik (santri aktif, asrama, dewan asatidz, alumni) beserta labelnya.
   - **Tab 3: Visi & Misi**: Mengedit deskripsi visi pondok dan daftar butir misi secara dinamis (tambah/hapus butir misi).
   - **Tab 4: Program Unggulan**: Mengelola daftar program (Tahfidz, Salafiyah, Bilingual, Riset, dll) dengan icon picker dan fitur list.
   - **Tab 5: Fasilitas**: Mengelola kartu fasilitas lengkap dengan opsi upload foto galeri lokal, pemilih icon Lucide, dan deskripsi fasilitas.
   - **Tab 6: Aktivitas Harian**: Mengelola timeline jadwal santri (waktu, nama kegiatan, deskripsi kegiatan) dengan dukungan foto kegiatan dari galeri.
   - **Tab 7: Prestasi & Testimoni**: Mengelola trofi prestasi santri dan testimoni alumni/wali santri (nama, peran, angkatan, kutipan).
   - **Tab 8: Jadwal Gelombang PSB**: Mengatur gelombang pendaftaran, status pembukaan gelombang, kuota santri, dan tanggal pelaksanaan.
   - **Tab 9: Kontak & FAQ**: Memperbarui nomor telepon, email, alamat kantor sekretariat, WhatsApp panitia, jam layanan, serta daftar tanya jawab (FAQ) umum.
   - **Tab 10: Tipografi & Font Tampilan**: Memilih jenis font global untuk landing page (*Plus Jakarta Sans*, *Inter*, *Poppins*, *Outfit*, atau *DM Sans*) dan mengaktifkan/menonaktifkan komponen seperti running marquee atau section tertentu.
2. **Pratinjau Foto Langsung (*Live Gallery Preview*)**:
   - Saat admin memilih foto dari laptop atau kamera/galeri HP, foto langsung dikompresi dan ditayangkan pada thumbnail kartu sebelum disimpan.
   - Admin dapat menghapus foto kustom dan kembali menggunakan icon bawaan (*vector icon fallback*) dengan satu klik.

### D. Konsumsi Data Dinamis & Isolasi Total CMS dari Tampilan Publik (`LandingPageView.vue`)
1. **Isolasi Penuh CMS (Zero Public Leakage)**:
   - Sesuai standar tata letak profesional, seluruh tautan, tombol navbar, dan *floating button* CMS telah dieliminasi total dari halaman landing page publik.
   - Panel CMS hanya dapat diakses dari dalam modul admin (`/modules/pendaftaran/cms`), menjaga tampilan publik tetap murni, elegan, dan steril bagi calon santri dan wali santri.
2. **Redesain Total Bar Pengumuman (Ultra-Clean Sleek Banner)**:
   - Mengganti tampilan banner lama yang kaku dengan desain modern minimalis:
     - Efek gradasi halus berpadu palet warna yang dapat dipilih (Emerald Islami, Emas Amber, Biru Pesantren, Slate Gelap).
     - Indikator beacon berkedip (*pulsing live dot*), lencana dengan kerning elegan, teks berita berjalan dengan jeda saat di-hover, serta tombol silang (*dismiss button*) untuk menutup banner.
3. **Kustomisasi Logo & Foto Utama Kampus (Hero Showcase)**:
   - **Logo Lembaga**: Admin dapat mengunggah logo resmi dari memori perangkat (laptop/HP) dengan pratinjau langsung, atau menggunakan ikon vektor bawaan dengan pilihan warna latar.
   - **Foto Hero Pesantren**: Admin dapat mengunggah foto gerbang/gedung pesantren beresolusi tinggi yang otomatis dikompresi dan ditayangkan berdampingan dengan judul utama lengkap dengan overlay kartu statistik melayang.
4. **Palet Warna Aksen Dinamis & Warna Ikon Per Komponen**:
   - Mendukung 6 varian warna aksen global (*Emerald, Amber, Sky, Teal, Indigo, Rose*) yang secara otomatis memengaruhi tombol aksi utama, lencana sorotan, nomor statistik, dan navbar brand.
   - Setiap kartu Fasilitas, Aktivitas, Program, dan Keunggulan memiliki pemilih warna ikon tersendiri (*per-item icon coloring*) agar tampilan visual tetap kaya dan harmonis.
5. **Dukungan Tipografi Multi-Font**:
   - Terintegrasi dengan Google Fonts yang memuat jenis font modern dan berwibawa: *Plus Jakarta Sans*, *Inter*, *Poppins*, *Outfit*, *DM Sans*, dan font kaligrafi pesantren *Amiri*.








