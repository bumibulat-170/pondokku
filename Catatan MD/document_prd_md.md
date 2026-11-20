# Product Requirements Document (PRD)

**Nama Proyek:** Sistem Informasi Modular Berbasis Web (PWA)  
**Versi Dokumen:** 1.0.0  
**Status:** Siap Eksekusi (Frontend Decoupled)

---

## 1. Ikhtisar Proyek (Project Overview)
Aplikasi ini adalah platform web modular berbasis **Vue.js 3** yang mendukung fitur **Progressive Web App (PWA)** dan menggunakan **Tailwind CSS + daisyUI** sebagai kerangka kerja antarmuka. Sistem dirancang dengan pendekatan *Multi-Module Portal*, di mana pengguna yang berhasil login akan diarahkan ke halaman **Portal Modul** yang disesuaikan dengan hak akses (*role*) dari Backend. Saat pengguna memilih salah satu modul, aplikasi akan menampilkan template utama dengan menu sidebar dinamis sesuai modul yang aktif.

---

## 2. Spesifikasi Teknis (Tech Stack)
- **Frontend Framework:** Vue.js 3 (Composition API, `<script setup>`)
- **Build Tool & PWA:** Vite + `vite-plugin-pwa` (Service Worker, Offline Capability, Web App Manifest)
- **CSS Framework:** Tailwind CSS + daisyUI (Mendukung *Theming* Light & Dark Mode)
- **State Management:** Pinia (Manajemen sesi Auth, State Modul Aktif, Menu Sidebar, dan Tema)
- **Routing:** Vue Router 4 (Dilengkapi *Navigation Guards* untuk proteksi autentikasi & *role*)
- **HTTP Client:** Axios (Dengan *Request/Response Interceptors* untuk injeksi *Bearer Token*)
- **Icon Library:** Lucide Vue Next (`lucide-vue-next`)

---

## 3. Struktur Direktori & Dokumentasi
```text
project-root/
├── agent.md                                  # Instruksi & aturan wajib untuk AI Agent / Developer
├── PRD.md                                    # Product Requirements Document utama
├── desain.md                                 # Panduan Design System & katalog komponen daisyUI
├── docs/
│   ├── architecture-and-specification.md     # Arsitektur aplikasi, state flow & standar JSON REST API
│   └── modules-specification.md              # Spesifikasi Modul Buku Induk & Modul Pendaftaran
└── src/
    ├── assets/
    ├── components/
    │   ├── base/                             # Komponen reusable (BaseButton, BaseInput, BaseModal, dll)
    │   ├── layout/                           # AppHeader, AppSidebar, MainLayout
    │   └── modules/                          # Komponen spesifik per modul
    ├── mocks/                                # Data Dummy JSON berstandar REST API
    ├── router/                               # Vue Router & Navigation Guards
    ├── services/                             # Axios instance & API Service Layer
    ├── stores/                               # Pinia Stores (authStore, appStore, moduleStore)
    └── views/
        ├── auth/                             # LoginView.vue
        ├── portal/                           # PortalView.vue
        ├── design-system/                    # DesignSystemView.vue (Prototype Design System)
        └── modules/
            ├── buku-induk/                   # Halaman-halaman Modul Buku Induk
            └── pendaftaran/                  # LandingPageView.vue & manajemen pendaftaran
```

---

## 4. Spesifikasi Template & Layout Utama
Ketika pengguna berada di dalam sebuah modul, tampilan utama menggunakan `MainLayout.vue` yang terdiri dari:

### 4.1. Sidebar Dinamis (`AppSidebar.vue`)
- **Menu Berdasarkan Backend:** Menu dan sub-menu dirender secara dinamis dari *payload* JSON API sesuai modul yang sedang dipilih.
- **Fitur Collapse & Extend:**
  - Tombol *toggle* untuk memperkecil sidebar menjadi mode *icon-only* (`w-20`) lengkap dengan *tooltip* saat kursor diarahkan, atau memperlebar kembali ke mode penuh (`w-64`).
  - Pada layar *mobile*, sidebar otomatis berfungsi sebagai *off-canvas drawer* responsif.

### 4.2. Sticky Header (`AppHeader.vue`)
- **Sticky Position:** Selalu menempel di bagian atas layar (`sticky top-0 z-30`).
- **Breadcrumb Dinamis:** Menampilkan posisi halaman saat ini secara otomatis (contoh: `Portal > Buku Induk > Data Pokok`).
- **Light / Dark Mode Switcher:** Mengubah tema aplikasi secara instan (`data-theme` daisyUI) dan menyimpannya di `localStorage`.
- **Notification Icon:** Ikon lonceng dengan indikator *badge* jumlah notifikasi belum dibaca dan *dropdown* daftar pesan.
- **User Icon & Profile Menu:** Menampilkan foto/inisial user, nama, *role* aktif, tombol **Pindah Modul (Kembali ke Portal)**, dan tombol **Logout**.

---

## 5. Spesifikasi Halaman & Alur Pengguna (User Flows)

1. **Landing Page Buku Induk (`/pendaftaran` atau `/`):**
   - Bagian dari `module-pendaftaran` yang dapat diakses publik.
   - Menampilkan informasi pengantar sistem Buku Induk, alur pendaftaran, jadwal/pengumuman, statistik ringkas, serta tombol *Call to Action* menuju halaman Login atau Formulir Pendaftaran.
2. **Halaman Login (`/login`):**
   - Form input Username/Email dan Password dengan validasi error dan indikator *loading*.
   - Menyimpan **Bearer Token** dan profil user ke Pinia Store & `localStorage`, lalu mengarahkan pengguna ke `/portal`.
3. **Halaman Portal Modul (`/portal`):**
   - Menampilkan daftar modul yang dapat diakses sesuai `role` pengguna dari API (contoh: **Modul Buku Induk**, **Modul Pendaftaran**, dan pintasan ke **Prototype Design System**).
   - Saat kartu modul diklik, sistem memuat daftar menu sidebar untuk modul tersebut dari API dan mengarahkan pengguna masuk ke halaman utama modul terkait.
4. **Halaman Modul Buku Induk (`/modules/buku-induk/...`):**
   - Menampilkan `MainLayout.vue` dengan menu sidebar khusus Buku Induk.
   - Mencakup halaman **Dashboard Buku Induk**, **Daftar Data Induk** (pencarian, filter, tambah/edit/detail via modal), serta **Mutasi & Riwayat**.
5. **Halaman Prototype Design System (`/design-system`):**
   - Katalog visual interaktif yang menampilkan seluruh *Base Components* dalam berbagai variasi dan state untuk memastikan konsistensi UI.