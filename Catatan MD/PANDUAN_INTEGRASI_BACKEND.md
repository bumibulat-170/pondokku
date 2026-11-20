# PANDUAN INTEGRASI BACKEND & SPESIFIKASI KONTRAK API
## Sistem Informasi Buku Induk Santri & PSB — Pondok Pesantren Qomaruddin

Dokumen ini disusun sebagai panduan teknis bagi tim pengembang backend untuk mengintegrasikan REST API / GraphQL dengan frontend Vue 3.

---

## 1. Arsitektur Komunikasi & Kontrak Envelope API

Frontend telah dikonfigurasi dengan **Axios Client Terpadu** (`src/services/api.js`) yang secara otomatis menangani *standard response envelope*, normalisasi error, retry queue, serta injeksi token keamanan.

### A. Format Respon Sukses (Standard Success Envelope)
Seluruh respons API dengan kode status `200 OK` atau `201 Created` diharapkan mengembalikan struktur JSON standar:
```json
{
  "status": "success",
  "code": 200,
  "message": "Operasi berhasil dijalankan",
  "data": {
    /* Objek data atau Array data */
  }
}
```

### B. Format Respon Validasi / Gagal (Standard Error Envelope)
Ketika terjadi kesalahan validasi input (HTTP `422 Unprocessable Entity` atau `400 Bad Request`):
```json
{
  "status": "error",
  "code": 422,
  "message": "Validasi formulir gagal. Silakan periksa kembali isian Anda.",
  "errors": {
    "nik": ["Nomor NIK harus terdiri dari tepat 16 digit angka."],
    "telepon_wali": ["Nomor WhatsApp aktif wajib diisi."]
  }
}
```
*Frontend secara otomatis mengekstrak properti `errors` ini dan memetakannya ke field formulir pengguna.*

---

## 2. Standar Autentikasi & Keamanan Lintas Sistem

Frontend telah dilengkapi fitur keamanan tingkat lanjut:
1. **Bearer Token Injection**: Setiap request secara otomatis menyertakan header `Authorization: Bearer <access_token>`.
2. **Anti-CSRF Defense (Double-Submit Cookie / Laravel Sanctum / Spring Security)**:
   - Jika backend menyetel cookie `XSRF-TOKEN`, frontend secara otomatis mengekstraknya dan menyematkan header `X-XSRF-TOKEN` pada request mutasi (`POST`, `PUT`, `PATCH`, `DELETE`).
3. **Silent Token Refresh Queue**:
   - Jika endpoint mengembalikan status `401 Unauthorized`, frontend tidak langsung me-logout user jika terdapat `refresh_token`.
   - Frontend menahan request yang gagal dalam antrean, memanggil `POST /auth/refresh`, memperbarui token, dan mengulang kembali (*replay*) request yang tertunda tanpa gangguan bagi pengguna.

---

## 3. Spesifikasi Endpoint Modul

### A. Modul Autentikasi (`/api/v1/auth`)
| Method | Endpoint | Deskripsi | Request Body / Params |
|---|---|---|---|
| `POST` | `/auth/login` | Login pengguna/admin | `{ "username": "admin", "password": "..." }` |
| `POST` | `/auth/refresh` | Perpanjangan token | `{ "refresh_token": "..." }` |
| `GET` | `/auth/me` | Profil pengguna saat ini | Header `Bearer Token` |
| `POST` | `/auth/logout` | Revoke token / hapus sesi | Header `Bearer Token` |

#### Payload Sukses `/auth/login`:
```json
{
  "status": "success",
  "code": 200,
  "message": "Login berhasil",
  "data": {
    "access_token": "eyJhbGciOi...",
    "refresh_token": "def5020...",
    "user": {
      "id": "usr-01",
      "name": "H. Ahmad Fauzi, S.Pd.I",
      "username": "admin_induk",
      "role": "SUPERADMIN",
      "role_label": "Administrator Utama",
      "permissions": ["*"]
    }
  }
}
```

---

### B. Modul Pendaftaran Santri Baru (PSB) (`/api/v1/pendaftaran`)
| Method | Endpoint | Deskripsi | Catatan |
|---|---|---|---|
| `GET` | `/pendaftaran` | Daftar calon pendaftar santri | Query params: `search`, `status`, `page`, `limit` |
| `GET` | `/pendaftaran/stats` | Ringkasan metrik dashboard PSB | Total pendaftar, menunggu, terverifikasi, ditolak |
| `GET` | `/pendaftaran/cek-status` | Cek status santri via Landing Page | Query param: `q` (bisa NIK 16 digit atau Nomor Registrasi) |
| `POST` | `/pendaftaran/daftar` | Formulir pendaftaran publik | Payload isian 4 langkah (Data Santri, Domisili, Ortu, Sekolah) |
| `PATCH` | `/pendaftaran/:id/status` | Verifikasi berkas panitia | `{ "status": "TERVERIFIKASI" | "DITOLAK" }` |

---

### C. Modul Buku Induk Santri (`/api/v1/buku-induk`)
| Method | Endpoint | Deskripsi | Catatan |
|---|---|---|---|
| `GET` | `/buku-induk` | Seluruh data pokok buku induk | Query params: `search`, `status`, `tahun_masuk`, `page` |
| `GET` | `/buku-induk/:id` | Rincian lengkap santri & riwayat | Mengembalikan biodata lengkap santri |
| `POST` | `/buku-induk` | Tambah santri baru / migrasi PSB | Input data santri terverifikasi |
| `PUT` | `/buku-induk/:id` | Perbarui data pokok santri | Edit atribut biodata |
| `DELETE` | `/buku-induk/:id` | Hapus arsip santri | Memerlukan izin role `SUPERADMIN` |
| `GET` | `/buku-induk/stats` | Statistik santri (Aktif, Lulus, Mutasi) | Digunakan oleh Dashboard Ringkasan |
| `GET` | `/buku-induk/activities` | Log aktivitas mutasi dan berkas terbaru | Digunakan pada panel aktivitas |
| `GET` | `/buku-induk/mutasi` | Riwayat mutasi masuk/keluar santri | Daftar surat mutasi |
| `POST` | `/buku-induk/mutasi` | Terbitkan mutasi santri | Mutasi masuk / keluar |

---

## 4. Konfigurasi CORS & Header Keamanan di Server Backend

Agar komunikasi API dari frontend tidak diblokir browser, pastikan backend mengizinkan header berikut:

```yaml
Access-Control-Allow-Origin: http://localhost:5173 (dan domain production pondok)
Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-XSRF-TOKEN, Accept
Access-Control-Allow-Credentials: true
```

---

## 5. Beralih dari Mock Data ke Backend Riil

Frontend telah disiapkan agar peralihan dari data mock ke server backend riil hanya memerlukan **1 langkah**:
1. Buka file `.env` di root direktori frontend.
2. Atur URL backend Anda:
   ```bash
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_ENABLE_MOCK=false
   ```
3. Restart dev server: `npm run dev`.
Sistem akan otomatis tersambung ke server backend Anda.

