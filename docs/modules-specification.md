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

## 2.5. Standardisasi Skema Data Buku Induk & PSB (Acuan Riil Google Form PP. Qomaruddin)

Struktur data santri telah diselaraskan dengan Google Form Pendaftaran Santri Baru (PSB) resmi dengan pengelompokan 4 Tab:
1. **Identitas Santri:** `id`, `nomor_induk`, `nik`, `nisn`, `nomor_kk`, `nama_lengkap`, `jenis_kelamin`, `tempat_lahir`, `tanggal_lahir`, `anak_ke`, `riwayat_sakit`, `foto_santri`.
2. **Alamat Domisili:** `alamat`, `rt`, `rw`, `dusun`, `desa`, `kecamatan`, `kabupaten`, `provinsi`, `kode_pos`.
3. **Orang Tua & Wali:** `nama_ayah`, `nik_ayah`, `tempat_lahir_ayah`, `tanggal_lahir_ayah`, `pekerjaan_ayah`, `pendidikan_ayah`, `nama_ibu`, `nik_ibu`, `tempat_lahir_ibu`, `tanggal_lahir_ibu`, `pekerjaan_ibu`, `pendidikan_ibu`, `nama_wali`, `telepon_wali`, `email_wali`.
4. **Akademik & Asal:** `kelas_madin` (Jenjang Diniyah: Sifir, Ula, Wustho, Ulya), `kelompok_belajar` (Sifir/Halaqah), `status_mondok` (Santri Mukim / Santri Kalong), `kamar_pondok` (Komplek Asrama & Kamar), `sekolah_asal`, `tahun_lulus`, `sekolah_tujuan` (Sekolah Formal di Pondok), `kelas_rombel`, `tahun_masuk`, `status` (`AKTIF`, `MUTASI`, `LULUS`).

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
      "nik": "3525011504100001",
      "nisn": "0081234561",
      "nomor_kk": "3525010101180001",
      "nama_lengkap": "Ahmad Fauzan Pratama",
      "jenis_kelamin": "L",
      "tempat_lahir": "Gresik",
      "tanggal_lahir": "2010-04-15",
      "anak_ke": 1,
      "riwayat_sakit": "Tidak ada",
      "alamat": "Jl. Raya Bungah No. 45",
      "rt": "002",
      "rw": "001",
      "dusun": "Bungah Krajan",
      "desa": "Bungah",
      "kecamatan": "Bungah",
      "kabupaten": "Kab. Gresik",
      "provinsi": "Jawa Timur",
      "kode_pos": "61152",
      "nama_ayah": "Hendra Pratama",
      "nik_ayah": "3525011005750002",
      "tempat_lahir_ayah": "Gresik",
      "tanggal_lahir_ayah": "1975-05-10",
      "pekerjaan_ayah": "Wiraswasta",
      "pendidikan_ayah": "S1",
      "nama_ibu": "Siti Aminah",
      "nik_ibu": "3525015012800003",
      "tempat_lahir_ibu": "Lamongan",
      "tanggal_lahir_ibu": "1980-12-10",
      "pekerjaan_ibu": "Guru",
      "pendidikan_ibu": "S1",
      "nama_wali": "Hendra Pratama",
      "telepon_wali": "081234567890",
      "email_wali": "hendra.pratama@gmail.com",
      "kelas_madin": "Sifir Awal A PA",
      "kelompok_belajar": "Kelompok Sifir Awal (Tahsin & Pegon)",
      "status_mondok": "Mondok (Santri Mukim)",
      "kamar_pondok": "Komplek Al-Fattah / Kamar A.01",
      "sekolah_asal": "MI Assa'adah Bungah",
      "tahun_lulus": "2026",
      "sekolah_tujuan": "MTs Assa'adah II",
      "kelas_rombel": "Sifir Awal A PA",
      "tahun_masuk": "2026",
      "status": "AKTIF"
    }
  ]
}
```