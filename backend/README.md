# Backend RESTful API - Sistem Informasi Pondok Pesantren Qomaruddin
## Modul: Buku Induk Santri (`BUKU_INDUK`)

Selamat datang di proyek backend **Sistem Informasi Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik)**.
Backend ini dibangun menggunakan **Node.js + Express.js + Prisma ORM + PostgreSQL**, dirancang dengan arsitektur bersih (*layered architecture*), mudah dipelajari, aman (standar *Cloudflare Security Audit*), dan siap dideploy ke **Firebase / Google Cloud Run**.

---

## 📁 Struktur Direktori Backend

```text
backend/
├── prisma/
│   ├── schema.prisma         # Definisi 9 tabel & relasi database PostgreSQL
│   └── seed.js               # Seeder data awal (Admin, Guru, Kamar, Santri VIP/Reguler/Biasa)
├── src/
│   ├── config/
│   │   └── database.js       # Instance koneksi Prisma Client Singleton
│   ├── controllers/          # Menerima request HTTP & memanggil Service
│   │   ├── authController.js
│   │   ├── masterController.js
│   │   └── santriController.js
│   ├── middlewares/          # Filter keamanan & error handler
│   │   ├── authMiddleware.js # JWT Bearer Token & Role-Based Access Control (RBAC)
│   │   ├── errorMiddleware.js# Standar error envelope & proteksi kebocoran stack trace
│   │   └── validateMiddleware.js
│   ├── routes/               # Routing URL endpoint REST API
│   │   ├── authRoutes.js
│   │   ├── bukuIndukRoutes.js
│   │   └── index.js
│   ├── services/             # Logika bisnis inti & interaksi database Prisma
│   │   ├── authService.js
│   │   ├── masterService.js
│   │   └── santriService.js
│   ├── utils/                # Helper respon standar JSON & pagination
│   │   ├── apiResponse.js
│   │   ├── apiError.js
│   │   └── pagination.js
│   ├── app.js                # Konfigurasi Express, CORS, Helmet & Routes
│   └── server.js             # Entry point server (port listener)
├── .env                      # Kredensial database & kunci rahasia JWT
├── .env.example
├── .gitignore
└── package.json
```

---

## 🚀 Panduan Cepat Menjalankan Backend (Lokal)

### Langkah 1: Masuk ke folder backend
Buka terminal PowerShell Anda:
```powershell
cd backend
```

### Langkah 2: Install Dependencies
```powershell
npm install
```

### Langkah 3: Siapkan Database PostgreSQL
Buka file `.env` di folder `backend/.env`, lalu pastikan koneksi PostgreSQL Anda sudah benar:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/db_pondok_qomaruddin?schema=public"
```
*(Tip: Jika belum memiliki PostgreSQL lokal, Anda bisa membuat database PostgreSQL gratis di [Supabase.com](https://supabase.com) atau [Neon.tech](https://neon.tech), lalu tempel `DATABASE_URL` yang diberikan ke file `.env`)*.

### Langkah 4: Jalankan Migrasi Database
Perintah ini akan secara otomatis membuat 9 tabel database di PostgreSQL Anda:
```powershell
npm run prisma:migrate
```
*(Beri nama migrasi, misalnya: `init_buku_induk`)*.

### Langkah 5: Isi Data Awal (Seeding)
Isi database dengan akun admin, kamar asrama, dewan guru, dan data santri contoh:
```powershell
npm run prisma:seed
```
*Akun Login Bawaan:*
- **Username:** `admin` | **Password:** `admin123` (Superadmin)
- **Username:** `operator_induk` | **Password:** `admin123` (Petugas Buku Induk)

### Langkah 6: Jalankan Server Development
```powershell
npm run dev
```
Server akan berjalan di: **`http://localhost:8000`**

---

## 🖥️ Fitur Keren: Prisma Studio (Visual Database Web UI)

Untuk melihat dan mengedit isi tabel database PostgreSQL seperti menggunakan **Microsoft Excel / Google Sheets**, cukup ketik:
```powershell
npm run prisma:studio
```
Browser Anda akan otomatis membuka halaman visual di `http://localhost:5555`.

---

## 📡 Daftar Endpoint API Modul Buku Induk

### 1. Autentikasi (`/api/v1/auth`)
| Method | Endpoint | Deskripsi | Akses |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Login user & dapatkan token JWT | Publik |
| `POST` | `/api/v1/auth/refresh`| Perpanjang token sesi | Publik |
| `GET` | `/api/v1/auth/me` | Dapatkan data profil user aktif | Bearer Token |
| `POST` | `/api/v1/auth/logout` | Logout | Bearer Token |

### 2. Data Pokok Santri (`/api/v1/buku-induk/santri`)
| Method | Endpoint | Deskripsi | Parameter Query |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/buku-induk/stats` | Statistik dashboard (VIP, Reguler, Biasa, Total Santri/Guru) | - |
| `GET` | `/api/v1/buku-induk/santri` | Ambil daftar santri | `search`, `kategori_santri`, `status_santri`, `gender`, `page`, `limit` |
| `GET` | `/api/v1/buku-induk/santri/:id` | Detail dossier santri lengkap (Orang tua, prestasi, mutasi) | ID / NIS / KTS Code |
| `POST` | `/api/v1/buku-induk/santri` | Tambah santri baru | Request Body JSON |
| `PUT` | `/api/v1/buku-induk/santri/:id`| Update biodata santri & orang tua | Request Body JSON |
| `DELETE`| `/api/v1/buku-induk/santri/:id`| Hapus santri | - |
| `POST` | `/api/v1/buku-induk/mutasi` | Rekam mutasi santri masuk / keluar | Request Body JSON |

### 3. Master Data Terpadu (`/api/v1/buku-induk/master`)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/v1/buku-induk/master/tahun-ajaran` | Pengelolaan Tahun Ajaran & Semester |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/v1/buku-induk/master/kamar` | Pengelolaan Kamar Asrama & Musyrif |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/v1/buku-induk/master/guru` | Pengelolaan 89 Dewan Asatidz |
| `GET`, `POST`, `PUT`, `DELETE` | `/api/v1/buku-induk/master/user` | Pengelolaan Akun Petugas Sistem |

---

## 🔒 Format Respon Standar (API Envelope Contract)

Semua respon mengikuti kontrak amplop standar yang 100% klop dengan file frontend Axios kita (`src/services/api.js`):

**Respon Sukses:**
```json
{
  "status": "success",
  "code": 200,
  "message": "Operasi berhasil dijalankan",
  "data": { ... }
}
```

**Respon Error / Validasi:**
```json
{
  "status": "error",
  "code": 422,
  "message": "Validasi formulir gagal. Silakan periksa kembali isian Anda.",
  "errors": {
    "nis": ["Nomor Induk Santri (NIS) sudah terdaftar."]
  }
}
```

---

## 📦 Memisahkan Push ke GitHub (Repository Khusus Backend)

Agar backend ini memiliki repository GitHub sendiri dan tidak tercampur dengan frontend tim Anda:
1. Buka terminal di dalam folder `backend`:
   ```powershell
   cd backend
   git init
   git add .
   git commit -m "feat: inisialisasi backend buku induk qomaruddin (express + prisma + postgresql)"
   ```
2. Buat repository baru di GitHub (misal: `backend-pondok-qomaruddin`).
3. Hubungkan remote dan push:
   ```powershell
   git remote add origin https://github.com/username-anda/backend-pondok-qomaruddin.git
   git branch -M main
   git push -u origin main
   ```
Folder `backend/` pada project frontend sudah otomatis terdaftar di file `.gitignore` frontend, sehingga repository frontend tim Anda tetap bersih dan tidak terganggu.
