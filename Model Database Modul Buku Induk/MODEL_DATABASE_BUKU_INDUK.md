# KONSEP MODEL & TABEL DATABASE - MODUL BUKU INDUK SANTRI (`BUKU_INDUK`)
## Sistem Informasi Terpadu Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik)

> **Catatan Penting untuk Tim Backend:**
> Dokumen ini adalah **spesifikasi konsep model dan perancangan tabel database (blueprint dokumentasi)** berdasarkan hasil analisis mendalam terhadap seluruh kode frontend Vue 3 (`src/views/modules/buku-induk/`, `src/services/bukuIndukService.js`, `src/mocks/buku-induk.json`, `src/mocks/santri-madin.json`, dan `src/mocks/guru.json`). Modul **Buku Induk** merupakan **Single Source of Truth (Sumber Data Utama)** bagi seluruh modul lain (Pendaftaran, Absensi, dan Pembayaran).

---

## 1. Identitas Modul & Pemetaan Frontend

| Komponen | Detail di Frontend |
| :--- | :--- |
| **Kode Modul** | `BUKU_INDUK` (`mod-01`) |
| **Prefix Rute Frontend** | `/modules/buku-induk/*` |
| **Service Layer** | `src/services/bukuIndukService.js` |
| **Mock Data Sumber** | `src/mocks/buku-induk.json` (26 santri detail lengkap), `src/mocks/santri-madin.json` (52 santri rombel Madin), `src/mocks/guru.json` (89 Dewan Asatidz) |
| **Kunci `localStorage` Saat Ini** | `buku_induk_santri_records_v2`, `buku_induk_guru_records_v2`, serta membaca jembatan sinkronisasi `sync_psb_buku_induk` / `sync_spmb_buku_induk` |
| **Menu Sidebar Aktif** | Dashboard, Master (User, Santri, Guru, Tahun Ajaran, Kamar Asrama), Set Data (Status Santri, Kelompok Kamar), Cetak & Kartu (KTS QR Code, Lembar Buku Induk), serta Riwayat & Mutasi |

> **Catatan Rolling Master:** Menu `Master Kelas Madin` dan `Master Kelompok Belajar` pada modul Buku Induk telah di-redirect secara resmi di `src/router/index.js` menuju `/modules/absensi/master/kelas-madin` dan `/modules/absensi/master/kelompok-belajar`. Namun tabel `santri` tetap menyimpan relasi referensi (`kelas_madin_id` / `kelas_madin` dan `kelompok_belajar_id` / `kelompok_belajar`) yang diperbarui dua arah oleh Modul Absensi.

---

## 2. Diagram Relasi Antar-Tabel (ERD)

```mermaid
erDiagram
    users ||--o{ santri_mutasi : "mencatat"
    users ||--o{ santri_riwayat_status : "menetapkan"
    tahun_ajaran ||--o{ santri : "tahun_masuk_periode"
    guru ||--o{ kamar_asrama : "musyrif_pembina"
    kamar_asrama ||--o{ santri : "menempati"
    absensi_kelas_madin ||--o{ santri : "rombel_madin (lintas modul)"
    absensi_kelompok_belajar ||--o{ santri : "halaqah_ngaji (lintas modul)"
    psb_pendaftar ||--o| santri : "migrasi_pendaftaran (lintas modul)"

    santri ||--|| santri_orang_tua : "memiliki_data_ortu_wali"
    santri ||--o{ santri_prestasi : "memiliki_prestasi"
    santri ||--o{ santri_mutasi : "memiliki_riwayat_mutasi"
    santri ||--o{ santri_riwayat_status : "memiliki_riwayat_status"

    santri ||--o{ absensi_madin_detail : "presensi_madin (Modul Absensi)"
    santri ||--o{ absensi_sholat_log : "scan_qr_kts (Modul Absensi)"
    santri ||--o{ absensi_perizinan : "surat_izin (Modul Absensi)"
    santri ||--o{ pembayaran_tagihan : "tagihan_syahriah (Modul Pembayaran)"
    santri ||--o{ pembayaran_keringanan : "beasiswa (Modul Pembayaran)"
```

---

## 3. Daftar Konsep Model & Tabel Database Modul Buku Induk

Secara menyeluruh, Modul Buku Induk membutuhkan **9 tabel inti** (termasuk 4 tabel master, 1 tabel induk santri, 2 tabel anak biodata santri, dan 2 tabel transaksi riwayat status/mutasi):

1. `users` - Master User Admin & Autentikasi Pusat
2. `tahun_ajaran` - Master Tahun Ajaran & Semester
3. `kamar_asrama` - Master Kamar Asrama & Gedung Komplek
4. `guru` - Master Dewan Guru & Asatidz (Terintegrasi ke Absensi)
5. `santri` - Data Pokok Santri & Identitas KTS (Single Source of Truth)
6. `santri_orang_tua` - Biodata Ayah Kandung, Ibu Kandung, dan Wali Santri
7. `santri_prestasi` - Daftar Prestasi Akademik & Non-Akademik Santri
8. `santri_mutasi` - Pencatatan Mutasi Masuk & Mutasi Keluar Santri
9. `santri_riwayat_status` - Riwayat Penetapan Status Santri & Nomor SK

---

### Tabel 1: `users` (Master User Admin & Autentikasi Global)
*Sumber Frontend:* `src/views/modules/buku-induk/master/MasterUserView.vue`, `src/mocks/auth.json`, `src/stores/authStore.js`.
*Catatan Lintas Modul:* Menu `User Admin` pada Modul Pendaftaran (`/modules/pendaftaran/...`) juga diarahkan langsung ke `/modules/buku-induk/master/user`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Nilai / Format & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `usr-01`, `usr-001` |
| `username` | `VARCHAR(60)` | `UNIQUE, NOT NULL` | Contoh: `admin`, `akademik`, `psb_operator`, `pengasuh` |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hash bcrypt / Argon2 (jangan pernah dikembalikan ke response JSON) |
| `nama` | `VARCHAR(150)` | `NOT NULL` | Mapping JSON: `nama` (MasterUser) / `name` (Auth login payload) |
| `email` | `VARCHAR(150)` | `UNIQUE, NULL` | Email resmi petugas |
| `role` | `VARCHAR(50)` | `NOT NULL, INDEX` | ENUM role utama: `ADMIN_UTAMA`, `SUPERADMIN`, `ADMIN`, `OPERATOR_BUKU_INDUK`, `STAF_AKADEMIK`, `PANITIA_PENDAFTARAN`, `PETUGAS_PSB`, `PENGASUH` (dapat menampung juga role modul Absensi & Pembayaran jika disatukan via tabel pivot `user_module_roles`) |
| `role_label` | `VARCHAR(100)` | `NOT NULL` | Label tampilan UI, misal: `Administrator Sistem`, `Petugas Buku Induk` |
| `permissions` | `JSONB` / `JSON` | `NULL` | Array izin RBAC, misal: `["*"]` |
| `avatar_url` | `VARCHAR(255)` | `NULL` | URL foto profil / Dicebear fallback |
| `no_wa` | `VARCHAR(25)` | `NULL` | Nomor WhatsApp petugas (opsional, berguna jika disatukan dengan user Absensi/Pembayaran) |
| `guru_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Opsional, menautkan akun login jika petugas berasal dari Dewan Guru |
| `status` | `ENUM('AKTIF','NONAKTIF')` | `NOT NULL, DEFAULT 'AKTIF'` | Status aktif/nonaktif login |
| `last_login_at` | `TIMESTAMP` | `NULL` | Waktu login terakhir |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 2: `tahun_ajaran` (Master Tahun Ajaran & Semester)
*Sumber Frontend:* `src/views/modules/buku-induk/master/MasterTahunAjaranView.vue`.
*Relasi Lintas Modul:* Menjadi acuan periode aktif bagi Modul Pendaftaran (`psb_tahun_ajaran`), Modul Absensi (rekapitulasi semester/tahunan), dan Modul Pembayaran (`pembayaran_tagihan.tahun_ajaran` & `semester`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Nilai / Format & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `th-01`, `th-02` |
| `tahun` | `VARCHAR(20)` | `NOT NULL` | Format `YYYY/YYYY`, contoh: `2026/2027`, `2025/2026` |
| `semester` | `ENUM('Ganjil','Genap')` | `NOT NULL` | `Ganjil` (Semester 1) atau `Genap` (Semester 2) |
| `tanggal_mulai` | `DATE` | `NOT NULL` | Tanggal mulai periode ajaran |
| `tanggal_selesai` | `DATE` | `NOT NULL` | Tanggal berakhir periode ajaran |
| `status` | `ENUM('AKTIF','MENDATANG','SELESAI')` | `NOT NULL, INDEX` | **Aturan Bisnis:** Hanya boleh ada **1 record** berstatus `AKTIF` pada satu waktu (saat 1 diaktifkan, yang lain otomatis berubah ke `SELESAI`). |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

> **Unique Constraint Rekomendasi:** `UNIQUE(tahun, semester)` agar tidak ada duplikasi semester pada tahun ajaran yang sama.

---

### Tabel 3: `kamar_asrama` (Master Kamar Asrama & Kelompok Kamar)
*Sumber Frontend:* `src/views/modules/buku-induk/master/MasterKamarAsramaView.vue` (12 kamar default) dan `src/views/modules/buku-induk/set-data/SetDataKelompokView.vue`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Nilai / Format & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `kmr-01` s/d `kmr-12` |
| `nama_kamar` | `VARCHAR(120)` | `UNIQUE, NOT NULL` | Contoh: `Komplek Al-Fattah / Kamar A.01`, `Komplek Khadijah / Kamar D.01` |
| `gedung` | `VARCHAR(150)` | `NOT NULL` | Contoh: `Gedung Asrama Putra Al-Fattah Lt. 1` |
| `gender_group` | `ENUM('PA','PI')` | `NOT NULL, INDEX` | `PA` (Asrama Putra) atau `PI` (Asrama Putri) |
| `tipe` | `ENUM('ASRAMA','HALAQAH','KELOMPOK_BELAJAR')` | `NOT NULL, DEFAULT 'ASRAMA'` | Digunakan di halaman Set Data Kelompok (`SetDataKelompokView.vue`) |
| `musyrif_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Relasi ke tabel `guru` (pembina/musyrif kamar) |
| `musyrif_nama` | `VARCHAR(150)` | `NULL` | Nama tampilan musyrif (mapping JSON: `musyrif` / `pembina`) |
| `kuota` | `SMALLINT UNSIGNED` | `NOT NULL, DEFAULT 12` | Kapasitas maksimal penghuni kamar (`kuota` / `kapasitas`) |
| `status` | `ENUM('AKTIF','NONAKTIF','PENUH')` | `NOT NULL, DEFAULT 'AKTIF'` | Status ketersediaan kamar (`terisi` dihitung dinamis dari `COUNT(santri.id)` yang aktif di kamar tersebut) |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 4: `guru` (Master Dewan Guru / Asatidz)
*Sumber Frontend:* `src/views/modules/buku-induk/master/MasterGuruView.vue`, `src/mocks/guru.json` (89 Dewan Guru & Wali Kelas Madin PP. Qomaruddin), dan `src/services/bukuIndukService.js` (`getAllGuru`, `createGuru`, `updateGuru`, `deleteGuru`).
*Relasi Lintas Modul:* Dibaca langsung oleh Modul Absensi (`absensiService.getGuruBukuInduk`) untuk Wali Kelas Madin, Pengampu Mapel PA/PI, Pengampu Kelompok Ngaji, Pengawas Sholat, dan auto-fill registrasi akun `User Presensi`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Nilai / Format & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `gr-01` s/d `gr-89` |
| `kode_guru` | `VARCHAR(20)` | `UNIQUE, NOT NULL` | Kode singkat jadwal Madin, contoh: `AL`, `G1` |
| `nip` | `VARCHAR(40)` | `UNIQUE, NULL` | Nomor Induk Pegawai / Guru Pondok, contoh: `PPQ-MDN-001` |
| `nama` | `VARCHAR(150)` | `NOT NULL, INDEX` | Nama lengkap beserta gelar/sapaan (`K.H.`, `Ust.`, `Ustd.`, `Nyai`) |
| `jenis_kelamin` | `ENUM('L','P')` | `NOT NULL, INDEX` | Penting untuk filter prioritas pengampu kelas `PA` (`L`) vs `PI` (`P`) di Modul Absensi |
| `jabatan` | `VARCHAR(150)` | `NULL` | Contoh: `Dewan Masyayikh & Pengampu Madin`, `Wali Kelas Madin` |
| `mapel_utama` | `VARCHAR(120)` | `NULL` | Mapping JSON: `mapel` (bidang/kitab utama yang diampu) |
| `total_jam` | `SMALLINT UNSIGNED` | `NOT NULL, DEFAULT 4` | Beban jam mengajar per pekan |
| `telepon` | `VARCHAR(25)` | `NULL` | Nomor HP / WhatsApp guru |
| `status` | `ENUM('AKTIF','NONAKTIF')` | `NOT NULL, DEFAULT 'AKTIF'` | Status keaktifan mengajar |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 5: `santri` (Tabel Inti Buku Induk Santri - Single Source of Truth)
*Sumber Frontend:* `src/mocks/buku-induk.json`, `src/mocks/santri-madin.json`, `src/services/bukuIndukService.js`, `src/views/modules/buku-induk/FormSantriView.vue`, `DetailSantriView.vue`, `DataPokokListView.vue`, `CetakKtsView.vue`.

| Kelompok | Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- | :--- |
| **Kunci & Kode** | `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `bi-1000`, `mdn-001` |
| | `nomor_induk` | `VARCHAR(30)` | `UNIQUE, NOT NULL, INDEX` | NIS resmi pondok, contoh: `2026000`, `2501`, `1532` |
| | `kts_code` | `VARCHAR(50)` | `UNIQUE, NOT NULL, INDEX` | Format baku: `KTS-PPQ-{nomor_induk}`. **Kunci QR Code** lintas modul (Cetak KTS -> Absen Sholat QR -> Cek Tagihan & Transaksi Pembayaran QR) |
| | `no_registrasi` | `VARCHAR(30)` | `UNIQUE, NULL` | Nomor registrasi asal dari PSB, contoh: `REG2026001` |
| | `pendaftaran_id` | `UUID` / `VARCHAR(36)` | `FK -> psb_pendaftar.id, NULL` | Jejak asal data jika santri berasal dari migrasi Modul Pendaftaran |
| **Identitas Diri** | `nisn` | `VARCHAR(20)` | `INDEX, NULL` | Nomor Induk Siswa Nasional (10 digit) |
| | `nik` | `VARCHAR(20)` | `UNIQUE, NULL, INDEX` | NIK kependudukan (16 digit) |
| | `nomor_kk` | `VARCHAR(20)` | `NULL` | Nomor Kartu Keluarga (16 digit) |
| | `nama_lengkap` | `VARCHAR(150)` | `NOT NULL, INDEX` | Nama sesuai ijazah/akta |
| | `jenis_kelamin` | `ENUM('L','P')` | `NOT NULL, INDEX` | `L` (Putra) atau `P` (Putri) |
| | `tempat_lahir` | `VARCHAR(100)` | `NULL` | Kota/kabupaten lahir |
| | `tanggal_lahir` | `DATE` | `NULL` | Format ISO `YYYY-MM-DD` |
| | `anak_ke` | `TINYINT UNSIGNED` | `DEFAULT 1` | Urutan anak |
| | `jumlah_saudara` | `TINYINT UNSIGNED` | `DEFAULT 1` | Jumlah bersaudara |
| | `kewarganegaraan` | `VARCHAR(50)` | `DEFAULT 'Indonesia (WNI)'` | Status kewarganegaraan |
| | `negara` | `VARCHAR(60)` | `DEFAULT 'Indonesia'` | Negara asal |
| | `tempat_tinggal` | `VARCHAR(80)` | `NULL` | Contoh: `Bersama Orang Tua` |
| | `transportasi` | `VARCHAR(80)` | `NULL` | Contoh: `Mobil Pribadi` |
| | `no_whatsapp` | `VARCHAR(25)` | `NULL` | Kontak WA santri/keluarga |
| | `riwayat_sakit` | `TEXT` | `NULL` | Riwayat penyakit berat / alergi |
| | `foto_santri` | `VARCHAR(500)` | `NULL` | URL file storage pas foto 3x4 (di backend gunakan object storage/path, hindari simpan base64 raksasa di kolom DB) |
| **Domisili** | `alamat` | `TEXT` | `NULL` | Jalan / gang / nomor rumah |
| | `rt` | `VARCHAR(10)` | `NULL` | RT |
| | `rw` | `VARCHAR(10)` | `NULL` | RW |
| | `dusun` | `VARCHAR(100)` | `NULL` | Dusun / lingkungan |
| | `desa` | `VARCHAR(100)` | `NULL` | Desa / kelurahan |
| | `kecamatan` | `VARCHAR(100)` | `NULL` | Kecamatan |
| | `kabupaten` | `VARCHAR(100)` | `NULL` | Kabupaten / kota |
| | `provinsi` | `VARCHAR(100)` | `NULL` | Provinsi |
| | `kode_pos` | `VARCHAR(10)` | `NULL` | Kode pos |
| **Akademik & Asrama** | `kategori_santri` | `ENUM('VIP','REGULER','BIASA')` | `NOT NULL, DEFAULT 'REGULER', INDEX` | **Kunci Tarif Pembayaran!** Menentukan paket syahriah otomatis di Modul Pembayaran (`VIP` Rp 1.300.000, `REGULER` Rp 775.000, `BIASA` Rp 250.000) |
| | `sekolah_asal_kategori` | `VARCHAR(60)` | `NULL` | Kategori sekolah asal |
| | `sekolah_asal` | `VARCHAR(150)` | `NULL` | Nama SD/MI/SMP/MTs asal |
| | `tahun_lulus` | `VARCHAR(10)` | `NULL` | Tahun lulus sekolah asal |
| | `sekolah_tujuan` | `VARCHAR(150)` | `NULL` | Unit formal naungan YPPQ (`MTs Assa'adah II`, `MA Assa'adah`, dll.) |
| | `kelas_madin_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_kelas_madin.id, NULL, INDEX` | Relasi resmi ke Master Kelas Madin (di JSON response tetap sertakan string `kelas_madin` & `kelas_rombel`) |
| | `kelompok_belajar_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_kelompok_belajar.id, NULL, INDEX` | Relasi resmi ke Master Kelompok Ngaji Subuh/Sore (di JSON response sertakan string `kelompok_belajar`) |
| | `kamar_asrama_id` | `UUID` / `VARCHAR(36)` | `FK -> kamar_asrama.id, NULL, INDEX` | Relasi resmi ke Master Kamar Asrama (di JSON response sertakan string `kamar_pondok`) |
| | `status_mondok` | `VARCHAR(100)` | `NOT NULL, DEFAULT 'Mondok (Santri Mukim)'` | Membedakan santri mukim (wajib Absen Sholat QR) vs Non-Mondok / Kalong |
| | `tahun_masuk` | `VARCHAR(10)` | `NOT NULL, INDEX` | Tahun masuk pondok, contoh: `2026`, `2025` |
| | `status` | `ENUM('AKTIF','MUTASI','LULUS','NONAKTIF')` | `NOT NULL, DEFAULT 'AKTIF', INDEX` | Status keaktifan santri di Buku Induk |
| **Info PSB** | `jenis_pendaftaran` | `VARCHAR(50)` | `NULL` | Contoh: `Siswa Baru`, `Pindahan` |
| | `gelombang` | `VARCHAR(80)` | `NULL` | Gelombang masuk, contoh: `Gelombang Inden 2027/2028` |
| | `hafalan_quran` | `ENUM('Ya','Tidak')` | `DEFAULT 'Tidak'` | Apakah sudah memiliki hafalan Al-Qur'an |
| | `jumlah_juz` | `TINYINT UNSIGNED` | `DEFAULT 0` | Jumlah juz hafalan Al-Qur'an |
| **Audit** | `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |
| | `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |
| | `deleted_at` | `TIMESTAMP` | `NULL` | Soft delete (sangat disarankan agar riwayat transaksi pembayaran & absensi santri tidak rusak) |

---

### Tabel 6: `santri_orang_tua` (Biodata Ayah, Ibu & Wali Santri - Relasi 1:1 dengan `santri`)
*Sumber Frontend:* `src/mocks/buku-induk.json` & `src/views/modules/buku-induk/FormSantriView.vue`.
*Catatan Desain:* Dipisahkan dari tabel `santri` agar tabel `santri` tetap ramping dan terindeks cepat saat di-query oleh Modul Absensi & Pembayaran, namun saat API `GET /buku-induk/:id` dipanggil, backend dapat mengembalikan field secara *flattened* agar 100% kompatibel dengan payload frontend saat ini.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Primary Key |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, UNIQUE, NOT NULL` | Relasi 1:1 dengan `santri` (`ON DELETE CASCADE`) |
| `nama_ayah` | `VARCHAR(150)` | `NULL` | Nama lengkap ayah kandung |
| `nik_ayah` | `VARCHAR(20)` | `NULL` | NIK ayah (16 digit) |
| `tempat_lahir_ayah` | `VARCHAR(100)` | `NULL` | Kota/kabupaten lahir ayah |
| `tanggal_lahir_ayah` | `DATE` | `NULL` | Tanggal lahir ayah |
| `telepon_ayah` | `VARCHAR(25)` | `NULL` | No. HP/WA ayah |
| `status_ayah` | `VARCHAR(40)` | `DEFAULT 'Masih Hidup'` | `Masih Hidup` / `Almarhum` |
| `pekerjaan_ayah` | `VARCHAR(100)` | `NULL` | Pekerjaan ayah |
| `pendidikan_ayah` | `VARCHAR(100)` | `NULL` | Pendidikan terakhir ayah |
| `penghasilan_ayah` | `VARCHAR(100)` | `NULL` | Rentang penghasilan ayah |
| `nama_ibu` | `VARCHAR(150)` | `NULL` | Nama lengkap ibu kandung |
| `nik_ibu` | `VARCHAR(20)` | `NULL` | NIK ibu (16 digit) |
| `tempat_lahir_ibu` | `VARCHAR(100)` | `NULL` | Kota/kabupaten lahir ibu |
| `tanggal_lahir_ibu` | `DATE` | `NULL` | Tanggal lahir ibu |
| `telepon_ibu` | `VARCHAR(25)` | `NULL` | No. HP/WA ibu |
| `status_ibu` | `VARCHAR(40)` | `DEFAULT 'Masih Hidup'` | `Masih Hidup` / `Almarhumah` |
| `pekerjaan_ibu` | `VARCHAR(100)` | `NULL` | Pekerjaan ibu |
| `pendidikan_ibu` | `VARCHAR(100)` | `NULL` | Pendidikan terakhir ibu |
| `penghasilan_ibu` | `VARCHAR(100)` | `NULL` | Rentang penghasilan ibu |
| `status_wali` | `VARCHAR(60)` | `DEFAULT 'Sama dengan orang tua'` | Penanda apakah wali sama dengan orang tua atau wali lain |
| `nama_wali` | `VARCHAR(150)` | `NULL` | Nama wali santri (dibaca Modul Pembayaran untuk Bukti Bayar & Surat Tagihan) |
| `nik_wali` | `VARCHAR(20)` | `NULL` | NIK wali |
| `pekerjaan_wali` | `VARCHAR(100)` | `NULL` | Pekerjaan wali |
| `telepon_wali` | `VARCHAR(25)` | `NULL, INDEX` | **Nomor WA Utama Wali** (dibaca Modul Pembayaran untuk Kirim Tagihan WA dan Modul Absensi untuk Perizinan) |
| `email_wali` | `VARCHAR(150)` | `NULL` | Email wali santri |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 7: `santri_prestasi` (Riwayat Prestasi Santri - Relasi 1:N dengan `santri`)
*Sumber Frontend:* Array `prestasi[]` di `src/mocks/buku-induk.json` & `FormSantriView.vue`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` / `UUID` | `PK` | Primary Key |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Relasi ke santri (`ON DELETE CASCADE`) |
| `jenis` | `VARCHAR(60)` | `NOT NULL` | Contoh: `Sains`, `Tahfidz`, `Kitab Kuning`, `Seni`, `Olahraga`, `Lain-lain` |
| `tingkat` | `VARCHAR(60)` | `NOT NULL` | Contoh: `Sekolah`, `Kecamatan`, `Kabupaten`, `Provinsi`, `Nasional`, `Internasional` |
| `nama` | `VARCHAR(255)` | `NOT NULL` | Nama kejuaraan / penghargaan |
| `tahun` | `VARCHAR(10)` | `NOT NULL` | Tahun perolehan prestasi |
| `penyelenggara` | `VARCHAR(150)` | `NULL` | Lembaga penyelenggara lomba |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |

---

### Tabel 8: `santri_mutasi` (Riwayat Mutasi Masuk & Keluar)
*Sumber Frontend:* `src/services/bukuIndukService.js` (`localMutasi`, `getMutasiRecords`, `createMutasi`) dan `src/views/modules/buku-induk/MutasiView.vue`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `mut-001`, `mut-002` |
| `nomor_surat` | `VARCHAR(80)` | `UNIQUE, NOT NULL` | Format surat resmi, contoh: `421.3/088/PONDOK/2025` |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Santri yang dimutasi |
| `jenis_mutasi` | `ENUM('MUTASI_MASUK','MUTASI_KELUAR')` | `NOT NULL, INDEX` | **Aturan Bisnis:** Jika `MUTASI_KELUAR`, backend wajib otomatis mengubah `santri.status = 'MUTASI'` dalam satu transaksi atomik. |
| `tanggal_mutasi` | `DATE` | `NOT NULL` | Tanggal efektif mutasi |
| `sekolah_asal` | `VARCHAR(150)` | `NULL` | Diisi saat `MUTASI_MASUK` |
| `sekolah_tujuan` | `VARCHAR(150)` | `NULL` | Diisi saat `MUTASI_KELUAR` |
| `alasan` | `TEXT` | `NOT NULL` | Alasan perpindahan/mutasi |
| `keterangan` | `TEXT` | `NULL` | Catatan verifikasi berkas / penerbitan surat pindah |
| `created_by` | `UUID` / `VARCHAR(36)` | `FK -> users.id, NULL` | Petugas pencatat mutasi |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |

---

### Tabel 9: `santri_riwayat_status` (Penetapan Status Santri & SK)
*Sumber Frontend:* `src/views/modules/buku-induk/set-data/SetDataStatusView.vue`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `st-01` s/d `st-05` |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Santri yang diubah statusnya |
| `rombel_snapshot` | `VARCHAR(80)` | `NULL` | Snapshot kelas/rombel saat penetapan (`rombel`) |
| `status_awal` | `ENUM('MENUNGGU','AKTIF','MUTASI_KELUAR','LULUS','NONAKTIF')` | `NOT NULL` | Status sebelum perubahan |
| `status_sekarang` | `ENUM('AKTIF','MUTASI_KELUAR','LULUS','NONAKTIF')` | `NOT NULL, INDEX` | Status baru (sekaligus sinkron mengubah kolom `santri.status`) |
| `tanggal_sk` | `DATE` | `NOT NULL` | Tanggal penetapan SK / mutasi (`tanggal`) |
| `nomor_sk` | `VARCHAR(100)` | `NOT NULL` | Nomor surat keputusan, contoh: `SK-DIR/081/2026`, `SK-LULUS/099/2026` |
| `ditetapkan_oleh` | `UUID` / `VARCHAR(36)` | `FK -> users.id, NULL` | Petugas / pimpinan yang menetapkan |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |

---

## 4. Kontrak Endpoint API yang Diharapkan Frontend (`bukuIndukService.js`)

| Method | Endpoint | Tabel Terlibat | Fungsi di Frontend |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/buku-induk` | `santri`, `santri_orang_tua`, `kamar_asrama`, `absensi_kelas_madin`, `absensi_kelompok_belajar` | Daftar Buku Induk (`search`, `status`, `tahun_masuk`, `kategori_santri`, `kelas_madin`, `kelompok_belajar`) |
| `GET` | `/api/v1/buku-induk/:id` | `santri`, `santri_orang_tua`, `santri_prestasi` | Dossier detail santri & cetak lembar buku induk / KTS |
| `POST` | `/api/v1/buku-induk` | `santri`, `santri_orang_tua`, `santri_prestasi` | Tambah santri baru (manual maupun migrasi dari PSB), auto-generate `kts_code` |
| `PUT` | `/api/v1/buku-induk/:id` | `santri`, `santri_orang_tua`, `santri_prestasi` | Perbarui biodata santri |
| `DELETE` | `/api/v1/buku-induk/:id` | `santri` (soft delete) | Hapus arsip santri (khusus Superadmin) |
| `PATCH` | `/api/v1/buku-induk/assign-kelas` | `santri` | Penempatan/pengeluaran massal santri ke `kelas_madin_id` (dipanggil Modul Absensi) |
| `PATCH` | `/api/v1/buku-induk/assign-kelompok` | `santri` | Penempatan/pengeluaran massal santri ke `kelompok_belajar_id` (dipanggil Modul Absensi) |
| `PATCH` | `/api/v1/buku-induk/assign-kamar` | `santri`, `kamar_asrama` | Penempatan/pengeluaran massal santri ke `kamar_asrama_id` (Set Data Kelompok / Master Kamar) |
| `GET/POST/PUT/DELETE` | `/api/v1/buku-induk/master/guru` | `guru` | CRUD 89 Dewan Guru & Asatidz |
| `GET/POST/PUT/DELETE` | `/api/v1/buku-induk/master/kamar` | `kamar_asrama` | CRUD Master Kamar Asrama & roster penghuni |
| `GET/POST/PUT/DELETE` | `/api/v1/buku-induk/master/tahun-ajaran` | `tahun_ajaran` | CRUD Master Tahun Ajaran + aksi `PATCH /:id/activate` |
| `GET/POST/PUT/DELETE` | `/api/v1/buku-induk/master/users` | `users` | CRUD Akun Admin Buku Induk & PSB |
| `GET/POST` | `/api/v1/buku-induk/mutasi` | `santri_mutasi`, `santri` | Daftar & penerbitan surat mutasi masuk/keluar |
| `GET/POST/PUT/DELETE` | `/api/v1/buku-induk/set-status` | `santri_riwayat_status`, `santri` | Penetapan status santri aktif/lulus/keluar berbasis SK |
| `GET` | `/api/v1/buku-induk/stats` | `santri`, `guru`, `absensi_kelas_madin` | Metrik ringkasan Dashboard Buku Induk |
| `GET` | `/api/v1/buku-induk/activities` | `santri`, `santri_mutasi` | Log aktivitas pembaruan data terakhir |
