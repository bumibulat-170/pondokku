# Spesifikasi Modul (`docs/modules-specification.md`)

Dokumen ini berisi rincian kebutuhan fitur, tampilan, dan struktur data untuk dua modul awal yang dikerjakan:
1. **Modul Pendaftaran (`docs/module-pendaftaran`)** — Mencakup **Landing Page Buku Induk** & Manajemen Pendaftar.
2. **Modul Buku Induk (`docs/module-buku-induk`)** — Mencakup Pengelolaan Data Induk, Mutasi, dan Cetak Arsip.

---

## MODUL 1: Modul Pendaftaran (`module-pendaftaran`)

### 1.1. Halaman Landing Page Buku Induk (`/pendaftaran` atau `/`)
Halaman ini adalah gerbang informasi utama yang dapat diakses oleh pengunjung publik maupun pengguna internal.

**Komponen & Seksi Halaman:**
1. **Public Sticky Navbar:**
   - Logo & Nama Sistem ("Portal Buku Induk & Pendaftaran Terpadu").
   - Navigasi cepat (*Tentang Buku Induk*, *Alur Pendataan*, *Jadwal & Pengumuman*, *Cek Status*).
   - Tombol **Light / Dark Mode Toggle**.
   - Tombol **Masuk ke Portal (`BaseButton` -> `/login`)**.
2. **Hero Section Buku Induk:**
   - Judul utama yang menjelaskan sistem pendataan Buku Induk digital terintegrasi.
   - Ringkasan singkat manfaat digitalisasi data induk (keamanan arsip, pencarian instan, integrasi pendaftaran baru).
   - Tombol CTA Utama: **"Ajukan Pendaftaran / Pendataan Baru"** (membuka modal/form pendaftaran cepat) dan **"Masuk Portal Petugas"**.
3. **Statistik Ringkas (Highlight Cards menggunakan `<BaseCard>`):**
   - Total Data Induk Terdaftar, Pendaftar Baru Periode Ini, Data Terverifikasi, dan Status Periode Pendaftaran.
4. **Alur Pendaftaran ke Buku Induk (Step-by-Step Section):**
   - Langkah 1: Pengisian Formulir Biodata Awal.
   - Langkah 2: Unggah & Verifikasi Dokumen Pendukung.
   - Langkah 3: Validasi Petugas & Penerbitan Nomor Induk Otomatis.
5. **Fitur Cek Status Pendaftaran Cepat:**
   - Input pencarian (`<BaseInput>`) berdasarkan Nomor Registrasi / NIK untuk melihat status verifikasi tanpa harus login.

### 1.2. Halaman Internal Modul Pendaftaran (`/modules/pendaftaran/...`)
Diakses melalui **Portal Modul** setelah login dan menggunakan `MainLayout.vue`:
- **Dashboard Pendaftaran (`/modules/pendaftaran/dashboard`):** Ringkasan jumlah pendaftar baru, menunggu verifikasi, dan sudah dimigrasikan ke Buku Induk.
- **Verifikasi Pendaftar (`/modules/pendaftaran/verifikasi`):** Tabel daftar pendaftar baru dengan aksi *Setujui & Masukkan ke Buku Induk* atau *Tolak/Revisi*.

---

## MODUL 2: Modul Buku Induk (`module-buku-induk`)

Seluruh halaman di dalam modul ini menggunakan **`MainLayout.vue`** (Sidebar Dinamis dengan fitur Collapse/Extend + Sticky Header dengan Breadcrumb, Notifikasi, Light/Dark Mode, dan User Profile).

### 2.1. Dashboard Buku Induk (`/modules/buku-induk/dashboard`)
- **4 Kartu Ringkasan Statistik (`<BaseCard>`):**
  - Total Peserta Didik / Anggota Aktif.
  - Total Lulus / Alumni.
  - Total Mutasi Masuk & Keluar.
  - Kelengkapan Dokumen Induk (%).
- **Tabel Aktivitas Pembaruan Terakhir:** Menampilkan 5 data induk yang baru saja ditambahkan atau diperbarui.

### 2.2. Daftar Data Pokok Buku Induk (`/modules/buku-induk/data-pokok/list`)
Halaman inti untuk mengelola seluruh arsip induk:
- **Toolbar Filter & Pencarian:**
  - Pencarian berdasarkan Nama / Nomor Induk / NISN / NIK menggunakan `<BaseInput>`.
  - Filter berdasarkan Angkatan/Tahun Masuk dan Status (`Aktif`, `Mutasi`, `Lulus`) menggunakan `<BaseSelect>`.
  - Tombol **"+ Tambah Data Induk"** (`<BaseButton variant="primary">`).
- **Tabel Data Buku Induk (`<BaseTable>`):**
  - Kolom: `No. Induk`, `Nama Lengkap`, `Jenis Kelamin`, `Tempat & Tgl Lahir`, `Tahun Masuk`, `Status` (menggunakan `<BaseBadge>`), dan `Aksi`.
- **Modal Detail & Form Buku Induk (`<BaseModal>`):**
  - Ketika tombol **Detail** atau **Tambah/Edit** diklik, membuka `<BaseModal>` yang menampilkan informasi lengkap:
    1. Identitas Diri (Nomor Induk, NIK, Nama, TTL, Jenis Kelamin, Alamat).
    2. Data Orang Tua / Wali & Kontak Darurat.
    3. Riwayat Pendidikan / Masuk & Status Keaktifan.

### 2.3. Riwayat & Mutasi (`/modules/buku-induk/data-pokok/mutasi`)
- Menampilkan daftar riwayat perpindahan (Mutasi Masuk / Mutasi Keluar) lengkap dengan tanggal surat, alasan mutasi, dan tujuan/asal institusi.

### 2.4. Cetak & Ekspor Arsip (`/modules/buku-induk/cetak`)
- Halaman pratinjau cetak lembar Buku Induk per individu (tampilan rapi siap cetak `window.print()`) maupun ekspor rekapitulasi data.

---

## Contoh Struktur Data Dummy Buku Induk (`src/mocks/buku-induk.json`)
```json
{
  "status": "success",
  "code": 200,
  "message": "Data buku induk berhasil dimuat",
  "data": [
    {
      "id": "bi-1001",
      "nomor_induk": "2026001",
      "nisn": "0081234561",
      "nama_lengkap": "Ahmad Fauzan Pratama",
      "jenis_kelamin": "L",
      "tempat_lahir": "Bandung",
      "tanggal_lahir": "2010-04-15",
      "tahun_masuk": "2025",
      "kelas_rombel": "X-IPA-1",
      "nama_wali": "Hendra Pratama",
      "telepon_wali": "081234567890",
      "alamat": "Jl. Merdeka No. 45, Kota Bandung",
      "status": "AKTIF"
    },
    {
      "id": "bi-1002",
      "nomor_induk": "2026002",
      "nisn": "0081234562",
      "nama_lengkap": "Siti Nabila Azzahra",
      "jenis_kelamin": "P",
      "tempat_lahir": "Jakarta",
      "tanggal_lahir": "2010-08-22",
      "tahun_masuk": "2025",
      "kelas_rombel": "X-IPA-2",
      "nama_wali": "Rahmat Hidayat",
      "telepon_wali": "081398765432",
      "alamat": "Jl. Sudirman Kav. 12, Jakarta Selatan",
      "status": "AKTIF"
    },
    {
      "id": "bi-1003",
      "nomor_induk": "2024089",
      "nisn": "0079876543",
      "nama_lengkap": "Dimas Aditya Nugroho",
      "jenis_kelamin": "L",
      "tempat_lahir": "Surabaya",
      "tanggal_lahir": "2009-01-10",
      "tahun_masuk": "2024",
      "kelas_rombel": "XI-IPS-1",
      "nama_wali": "Agus Nugroho",
      "telepon_wali": "085711223344",
      "alamat": "Jl. Diponegoro No. 88, Surabaya",
      "status": "MUTASI"
    }
  ]
}
```