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

