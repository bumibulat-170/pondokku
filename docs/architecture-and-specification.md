# Arsitektur & Spesifikasi Sistem (`docs/architecture-and-specification.md`)

Dokumen ini mendefinisikan arsitektur teknis Frontend, manajemen *state* (Pinia), konfigurasi *routing*, serta kontrak standar **JSON REST API** yang digunakan untuk pembuatan **Data Dummy JSON** maupun integrasi Backend nantinya.

---

## 1. Alur Arsitektur & State (Application Flow)

```text
[1. Landing Page (/pendaftaran)] ──(Klik Login)──> [2. Halaman Login (/login)]
                                                           │
                                        (POST /api/v1/auth/login -> Simpan Bearer Token)
                                                           ▼
[5. Prototype Design System] <─────────────── [3. Halaman Portal Modul (/portal)]
       (/design-system)                                    │
                                        (GET /api/v1/portal/modules sesuai Role)
                                        (User Klik Modul -> Load Menu Sidebar Modul)
                                                           ▼
                                              [4. MainLayout (/modules/:code/...)]
                                                ├─ AppSidebar (Dinamis + Collapse/Extend)
                                                ├─ AppHeader (Sticky + Breadcrumb + Theme + User)
                                                └─ RouterView (Halaman Modul Aktif)
```

---

## 2. Struktur State Management (Pinia Stores)

### 2.1. `useAuthStore` (`src/stores/authStore.js`)
- **State:**
  - `token`: `localStorage.getItem('access_token') || null`
  - `user`: `JSON.parse(localStorage.getItem('user_profile')) || null`
  - `loading`: `false`
- **Getters:**
  - `isAuthenticated`: `!!state.token`
  - `userRole`: `state.user?.role || 'guest'`
- **Actions:**
  - `login(credentials)`: Memanggil `authService.login()`, menyimpan token & user ke state dan `localStorage`.
  - `logout()`: Menghapus token & user dari state dan `localStorage`, lalu mengarahkan ke `/login`.

### 2.2. `useAppStore` (`src/stores/appStore.js`)
- **State:**
  - `theme`: `localStorage.getItem('app_theme') || 'light'`
  - `isSidebarCollapsed`: `localStorage.getItem('sidebar_collapsed') === 'true'`
  - `isMobileDrawerOpen`: `false`
  - `activeModule`: `JSON.parse(localStorage.getItem('active_module')) || null`
  - `sidebarMenus`: `[]`
  - `notifications`: `[]`
- **Actions:**
  - `toggleTheme()`: Mengubah antara `'light'` dan `'dark'`, menyimpan ke `localStorage`, dan mengupdate atribut `document.documentElement.setAttribute('data-theme', this.theme)`.
  - `toggleSidebarCollapse()`: Mengubah status *collapse/extend* sidebar desktop.
  - `selectModule(moduleItem)`: Menyimpan modul yang dipilih dari halaman Portal dan memanggil `portalService.getModuleMenus(moduleItem.code)` untuk mengisi `sidebarMenus`.

---

## 3. Standar Kontrak JSON REST API & Struktur Dummy JSON (`src/mocks/`)

Seluruh file JSON di dalam `src/mocks/` wajib menggunakan struktur amplop standar berikut agar identik dengan respons REST API backend:

### 3.1. Mock Auth (`src/mocks/auth.json`)
Digunakan untuk menyimulasikan `POST /api/v1/auth/login`:
```json
{
  "status": "success",
  "code": 200,
  "message": "Autentikasi berhasil",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock-bearer-token-2026",
    "token_type": "Bearer",
    "expires_in": 86400,
    "user": {
      "id": "usr-001",
      "username": "admin",
      "name": "Abdullah Syauqillah, S.Kom.",
      "email": "abdullah.syauqillah@institusi.sch.id",
      "role": "ADMIN_UTAMA",
      "role_label": "Administrator Akademik",
      "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Abdullah"
    }
  }
}
```

### 3.2. Mock Daftar Modul Portal (`src/mocks/portal-modules.json`)
Digunakan untuk menyimulasikan `GET /api/v1/portal/modules`:
```json
{
  "status": "success",
  "code": 200,
  "message": "Daftar modul berhasil dimuat sesuai role pengguna",
  "data": [
    {
      "id": "mod-01",
      "code": "BUKU_INDUK",
      "name": "Modul Buku Induk",
      "description": "Pengelolaan data pokok peserta didik, riwayat akademik, mutasi masuk/keluar, dan cetak arsip buku induk.",
      "icon": "BookOpen",
      "route": "/modules/buku-induk/dashboard",
      "badge": "Utama",
      "allowed_roles": ["ADMIN_UTAMA", "OPERATOR_BUKU_INDUK"],
      "is_active": true
    },
    {
      "id": "mod-02",
      "code": "PENDAFTARAN",
      "name": "Modul Pendaftaran",
      "description": "Manajemen halaman depan (Landing Page Buku Induk), verifikasi calon pendaftar baru, dan sinkronisasi ke Buku Induk.",
      "icon": "UserPlus",
      "route": "/modules/pendaftaran/dashboard",
      "badge": "Publik & Seleksi",
      "allowed_roles": ["ADMIN_UTAMA", "PANITIA_PENDAFTARAN"],
      "is_active": true
    }
  ]
}
```

### 3.3. Mock Menu Sidebar Dinamis (`src/mocks/module-menus.json`)
Digunakan untuk menyimulasikan `GET /api/v1/modules/:moduleCode/menus`:
```json
{
  "status": "success",
  "code": 200,
  "message": "Menu sidebar modul berhasil dimuat",
  "data": {
    "BUKU_INDUK": [
      {
        "id": "bi-01",
        "title": "Dashboard Ringkasan",
        "icon": "LayoutDashboard",
        "path": "/modules/buku-induk/dashboard",
        "children": []
      },
      {
        "id": "bi-02",
        "title": "Data Pokok Induk",
        "icon": "Users",
        "path": "/modules/buku-induk/data-pokok",
        "children": [
          {
            "id": "bi-02-1",
            "title": "Daftar Buku Induk",
            "path": "/modules/buku-induk/data-pokok/list"
          },
          {
            "id": "bi-02-2",
            "title": "Riwayat & Mutasi",
            "path": "/modules/buku-induk/data-pokok/mutasi"
          }
        ]
      },
      {
        "id": "bi-03",
        "title": "Cetak & Ekspor Arsip",
        "icon": "Printer",
        "path": "/modules/buku-induk/cetak",
        "children": []
      }
    ],
    "PENDAFTARAN": [
      {
        "id": "pd-01",
        "title": "Dashboard Pendaftaran",
        "icon": "BarChart3",
        "path": "/modules/pendaftaran/dashboard",
        "children": []
      },
      {
        "id": "pd-02",
        "title": "Data Calon Pendaftar",
        "icon": "FileCheck2",
        "path": "/modules/pendaftaran/verifikasi",
        "children": []
      },
      {
        "id": "pd-03",
        "title": "Lihat Landing Page",
        "icon": "Globe",
        "path": "/pendaftaran",
        "children": []
      }
    ]
  }
}
```

---

## 4. Konfigurasi Axios & Bearer Token (`src/services/api.js`)
- Setiap *request* HTTP otomatis membaca `authStore.token` dan menambahkan header:
  `Authorization: Bearer <access_token>`
- Jika *response* mengembalikan HTTP `401 Unauthorized`, *interceptor* otomatis memanggil `authStore.logout()` dan mengarahkan pengguna kembali ke `/login`.