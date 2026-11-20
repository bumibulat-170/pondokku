# KONSEP MODEL & TABEL DATABASE - MODUL PENDAFTARAN SANTRI BARU (`PENDAFTARAN` / PSB)
## Sistem Informasi Terpadu Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik)

> **Catatan Penting untuk Tim Backend:**
> Dokumen ini adalah **spesifikasi konsep model dan perancangan tabel database (blueprint dokumentasi)** hasil analisis menyeluruh atas seluruh kode frontend Modul Pendaftaran (`src/views/modules/pendaftaran/`, `src/services/pendaftaranService.js`, `src/stores/landingPageCmsStore.js`, dan `src/mocks/pendaftaran.json`). Modul Pendaftaran berperan sebagai **pintu gerbang publik dan seleksi masuk** yang menghasilkan data calon santri terverifikasi untuk dimigrasikan secara atomik ke tabel `santri` pada **Modul Buku Induk**.

---

## 1. Identitas Modul & Pemetaan Frontend

| Komponen | Detail di Frontend |
| :--- | :--- |
| **Kode Modul** | `PENDAFTARAN` (`mod-02`) |
| **Rute Publik (Tanpa Login)** | `/pendaftaran` (`LandingPageView.vue`), `/pendaftaran/daftar` atau `/daftar` (`FormPendaftaranPublicView.vue`), `/pendaftaran/portal-santri` atau `/portal-santri` (`PortalSantriView.vue`) |
| **Rute Admin Panitia** | `/modules/pendaftaran/dashboard`, `/akun`, `/verifikasi`, `/pengaturan/:tab?` (`status`, `tahun-ajaran`, `gelombang`, `kegiatan`, `informasi`), `/cms` |
| **Service & Store Layer** | `src/services/pendaftaranService.js`, `src/stores/landingPageCmsStore.js` |
| **Mock Data Sumber** | `src/mocks/pendaftaran.json` (21 calon santri), state bawaan di `PengaturanSpmbView.vue`, `AkunPendaftarView.vue`, `PortalSantriView.vue`, dan `landingPageCmsStore.js` |
| **Kunci `localStorage` Saat Ini** | `psb_landing_cms_data_v1` (CMS Landing Page), `sync_psb_buku_induk` / `sync_spmb_buku_induk` (jembatan sinkronisasi ke Buku Induk) |
| **Integrasi User Admin** | Menu sidebar `User Admin` pada Modul Pendaftaran langsung terhubung ke `/modules/buku-induk/master/user` (tabel `users` Buku Induk) |

---

## 2. Diagram Relasi Antar-Tabel (ERD)

```mermaid
erDiagram
    tahun_ajaran ||--o{ psb_tahun_ajaran : "acuan_periode (Modul Buku Induk)"
    psb_tahun_ajaran ||--o{ psb_gelombang : "memiliki_gelombang"
    psb_tahun_ajaran ||--o{ psb_kegiatan : "memiliki_agenda"
    psb_tahun_ajaran ||--o| psb_pengaturan : "periode_aktif"
    psb_gelombang ||--o{ psb_pendaftar : "mendaftar_di_gelombang"
    psb_pengaturan ||--o{ psb_status_logs : "riwayat_perubahan"

    psb_pendaftar ||--o| psb_akun_pendaftar : "memiliki_akun_portal"
    psb_pendaftar ||--o{ psb_pendaftar_prestasi : "melampirkan_prestasi"
    psb_pendaftar ||--o{ psb_pendaftar_dokumen : "mengunggah_berkas"
    users ||--o{ psb_pendaftar : "memverifikasi (Modul Buku Induk)"
    psb_pendaftar ||--o| santri : "migrasi_resmi_ke (Modul Buku Induk)"

    psb_cms_pengaturan ||--o{ psb_cms_items : "konten_dinamis_landing"
    psb_cms_pengaturan ||--o{ psb_cms_testimoni : "testimoni_publik"
```

---

## 3. Daftar Konsep Model & Tabel Database Modul Pendaftaran

Secara menyeluruh, Modul Pendaftaran membutuhkan **12 tabel inti** yang mencakup Master Pengaturan PSB, Operasional Pendaftaran & Portal Calon Santri, serta CMS Landing Page:

1. `psb_tahun_ajaran` - Master Tahun Ajaran Pendaftaran PSB
2. `psb_gelombang` - Master Gelombang, Kuota, Jadwal & Biaya Pendaftaran
3. `psb_pengaturan` - Konfigurasi Status Buka/Tutup PSB Publik
4. `psb_status_logs` - Log Riwayat Perubahan Status PSB
5. `psb_kegiatan` - Master Agenda & Jadwal Seleksi Masuk
6. `psb_dokumen_template` - Master Dokumen Template & Panduan Unduhan
7. `psb_pendaftar` - Tabel Inti Formulir Biodata Calon Santri (Sinkron 1-to-1 ke `santri`)
8. `psb_akun_pendaftar` - Akun Login Portal Calon Santri (`/portal-santri`)
9. `psb_pendaftar_prestasi` - Daftar Prestasi Calon Santri
10. `psb_pendaftar_dokumen` - Berkas Upload Persyaratan Calon Santri (KK, Akta, SKL, Foto, Bukti Bayar)
11. `psb_cms_pengaturan` - Konfigurasi Utama Landing Page CMS (Identitas, Hero, Banner, Visi Misi, Kontak, Tampilan)
12. `psb_cms_items` & `psb_cms_testimoni` - Konten List Dinamis Landing Page (Keunggulan, Program, Fasilitas, Aktivitas, Prestasi Lembaga, Jadwal Publik, FAQ, dan Testimoni Alumni)

---

### Tabel 1: `psb_tahun_ajaran` (Master Tahun Ajaran PSB)
*Sumber Frontend:* `src/views/modules/pendaftaran/PengaturanSpmbView.vue` (Tab `tahun-ajaran`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `ta-2728`, `ta-2627` |
| `tahun_ajaran_id` | `UUID` / `VARCHAR(36)` | `FK -> tahun_ajaran.id, NULL` | Relasi ke Master Tahun Ajaran Buku Induk |
| `nama` | `VARCHAR(20)` | `UNIQUE, NOT NULL` | Contoh: `2027/2028`, `2026/2027` |
| `is_active` | `BOOLEAN` | `NOT NULL, DEFAULT FALSE, INDEX` | Penanda tahun ajaran PSB aktif (hanya 1 yang `true`) |
| `status` | `VARCHAR(60)` | `NOT NULL` | `Aktif Berjalan`, `Draft / Akan Datang`, `Selesai / Diarsipkan`, `Arsip` |
| `keterangan` | `TEXT` | `NULL` | Deskripsi periode penerimaan (`total_pendaftar` dihitung dinamis via `COUNT(psb_pendaftar.id)`) |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 2: `psb_gelombang` (Master Gelombang Pendaftaran)
*Sumber Frontend:* `src/views/modules/pendaftaran/PengaturanSpmbView.vue` (Tab `gelombang`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `gel-inden`, `gel-1`, `gel-2` |
| `psb_tahun_ajaran_id` | `UUID` / `VARCHAR(36)` | `FK -> psb_tahun_ajaran.id, NOT NULL, INDEX` | Periode tahun ajaran induk |
| `nama` | `VARCHAR(120)` | `NOT NULL` | Contoh: `Inden 2027-2028`, `Gelombang 1 Reguler` |
| `tanggal_mulai` | `DATE` | `NOT NULL` | Mapping JSON: `mulai` |
| `tanggal_selesai` | `DATE` | `NOT NULL` | Mapping JSON: `selesai` |
| `kuota` | `INT UNSIGNED` | `NOT NULL, DEFAULT 100` | Kuota maksimal pendaftar pada gelombang |
| `biaya_pendaftaran` | `BIGINT UNSIGNED` | `NOT NULL, DEFAULT 0` | Mapping JSON: `biaya` (Rupiah, misal `250000`) |
| `status` | `ENUM('BUKA','AKAN DIBUKA','TUTUP')` | `NOT NULL, INDEX` | Status penerimaan gelombang (`terisi` dihitung dinamis dari jumlah pendaftar) |
| `deskripsi` | `TEXT` | `NULL` | Penjelasan jalur & fasilitas gelombang |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 3: `psb_pengaturan` (Kontrol Status Buka/Tutup Pendaftaran)
*Sumber Frontend:* `src/views/modules/pendaftaran/PengaturanSpmbView.vue` (Tab `status`, state `spmbStatus`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `TINYINT` / `UUID` | `PK` | Singleton row (1 konfigurasi aktif sistem) |
| `is_open` | `BOOLEAN` | `NOT NULL, DEFAULT TRUE` | Mapping JSON: `isOpen` (sakelar buka/tutup form `/pendaftaran/daftar`) |
| `psb_tahun_ajaran_id` | `UUID` / `VARCHAR(36)` | `FK -> psb_tahun_ajaran.id, NULL` | Relasi tahun ajaran aktif (`tahun_ajaran_aktif`) |
| `gelombang_aktif_id` | `UUID` / `VARCHAR(36)` | `FK -> psb_gelombang.id, NULL` | Relasi gelombang aktif (`gelombang_aktif`) |
| `tgl_mulai` | `DATE` | `NULL` | Tanggal mulai portal dibuka |
| `tgl_selesai` | `DATE` | `NULL` | Batas akhir pendaftaran online |
| `pesan_pengumuman` | `TEXT` | `NULL` | Pesan status yang tampil di portal publik |
| `updated_by` | `UUID` / `VARCHAR(36)` | `FK -> users.id, NULL` | Admin terakhir yang mengubah |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 4: `psb_status_logs` (Riwayat Catatan Status PSB)
*Sumber Frontend:* `src/views/modules/pendaftaran/PengaturanSpmbView.vue` (`statusLogList`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `log-1`, `log-2` |
| `pengaturan_id` | `TINYINT` / `UUID` | `FK -> psb_pengaturan.id, NULL` | Referensi konfigurasi |
| `tanggal` | `DATE` | `NOT NULL` | Tanggal pencatatan perubahan |
| `jenis` | `VARCHAR(120)` | `NOT NULL` | Contoh: `Pembukaan Pendaftaran`, `Penetapan Kuota & Biaya` |
| `status` | `ENUM('DIBUKA','DITUTUP','UPDATE','ARSIP')` | `NOT NULL` | Kategori log status |
| `keterangan` | `TEXT` | `NOT NULL` | Detail catatan perubahan |
| `created_by` | `UUID` / `VARCHAR(36)` | `FK -> users.id, NULL` | Admin pembuat log |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |

---

### Tabel 5: `psb_kegiatan` (Agenda & Jadwal Seleksi Masuk)
*Sumber Frontend:* `src/views/modules/pendaftaran/PengaturanSpmbView.vue` (Tab `kegiatan`, state `kegiatanList`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `keg-1` s/d `keg-6` |
| `psb_tahun_ajaran_id` | `UUID` / `VARCHAR(36)` | `FK -> psb_tahun_ajaran.id, NOT NULL` | Periode PSB terkait |
| `nama` | `VARCHAR(180)` | `NOT NULL` | Contoh: `Tes Potensi Akademik (CBT Online)`, `Ujian Baca Kitab & Tahfidz` |
| `rentang_tanggal` | `VARCHAR(100)` | `NOT NULL` | Mapping JSON: `tgl` (dapat dipecah menjadi `tgl_mulai` & `tgl_selesai` opsional) |
| `lokasi` | `VARCHAR(150)` | `NOT NULL` | Contoh: `Portal Online PSB`, `Aula Utama Pondok` |
| `status` | `ENUM('SEDANG BERJALAN','TERJADWAL','SELESAI')` | `NOT NULL` | Status pelaksanaan agenda |
| `deskripsi` | `TEXT` | `NULL` | Uraian kegiatan seleksi |
| `urutan` | `SMALLINT UNSIGNED` | `DEFAULT 1` | Urutan tampilan timeline |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |

---

### Tabel 6: `psb_dokumen_template` (Informasi & Template Dokumen Unduhan)
*Sumber Frontend:* `src/views/modules/pendaftaran/PengaturanSpmbView.vue` (Tab `informasi`, state `templateList`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `tpl-1` s/d `tpl-4` |
| `judul` | `VARCHAR(200)` | `NOT NULL` | Judul template surat/panduan |
| `format_file` | `VARCHAR(30)` | `NOT NULL` | Mapping JSON: `format` (`PDF`, `DOCX`, `PDF / DOCX`) |
| `ukuran_file` | `VARCHAR(30)` | `NULL` | Mapping JSON: `size` (misal `145 KB`) |
| `file_url` | `VARCHAR(500)` | `NOT NULL` | Path storage berkas yang diunggah panitia untuk diunduh calon santri |
| `deskripsi` | `TEXT` | `NULL` | Penjelasan penggunaan dokumen |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembuatan |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 7: `psb_pendaftar` (Tabel Inti Calon Santri Baru)
*Sumber Frontend:* `src/mocks/pendaftaran.json`, `FormPendaftaranPublicView.vue` (formulir 4 langkah), `PortalSantriView.vue` (lengkapi data 5 subtab), `VerifikasiPendaftarView.vue`, dan `pendaftaranService.js`.

> **Prinsip Keselarasan 1-to-1:** Struktur biodata `psb_pendaftar` sengaja diselaraskan **1-to-1** dengan tabel `santri` + `santri_orang_tua` di Modul Buku Induk agar saat panitia klik **Setujui & Migrasikan ke Buku Induk**, tidak ada satupun kolom yang hilang atau harus diketik ulang.

| Kelompok | Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- | :--- |
| **Registrasi** | `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `reg-2026-000` |
| | `no_registrasi` | `VARCHAR(30)` | `UNIQUE, NOT NULL, INDEX` | Format auto-generate: `REG{YYYY}{NNN}` (dipakai di Cek Status Publik) |
| | `gelombang_id` | `UUID` / `VARCHAR(36)` | `FK -> psb_gelombang.id, NULL, INDEX` | Relasi gelombang pendaftaran (JSON: `gelombang`) |
| | `jenis_pendaftaran` | `VARCHAR(50)` | `DEFAULT 'Siswa Baru'` | `Siswa Baru` / `Pindahan` |
| | `tanggal_daftar` | `DATE` | `NOT NULL` | Tanggal kirim formulir pendaftaran |
| **Identitas Santri** | `nik` | `VARCHAR(20)` | `UNIQUE, NOT NULL, INDEX` | NIK 16 digit (juga dipakai Cek Status Publik & username portal) |
| | `nisn` | `VARCHAR(20)` | `INDEX, NULL` | NISN 10 digit |
| | `nomor_kk` | `VARCHAR(20)` | `NOT NULL` | Nomor KK 16 digit |
| | `nama_lengkap` | `VARCHAR(150)` | `NOT NULL, INDEX` | Nama lengkap calon santri |
| | `jenis_kelamin` | `ENUM('L','P')` | `NOT NULL` | `L` / `P` |
| | `tempat_lahir` | `VARCHAR(100)` | `NOT NULL` | Kota/kabupaten lahir |
| | `tanggal_lahir` | `DATE` | `NOT NULL` | Tanggal lahir ISO |
| | `anak_ke` | `TINYINT UNSIGNED` | `DEFAULT 1` | Urutan anak |
| | `jumlah_saudara` | `TINYINT UNSIGNED` | `DEFAULT 1` | Jumlah saudara |
| | `kewarganegaraan` | `VARCHAR(50)` | `DEFAULT 'Indonesia (WNI)'` | Kewarganegaraan |
| | `negara` | `VARCHAR(60)` | `DEFAULT 'Indonesia'` | Negara |
| | `tempat_tinggal` | `VARCHAR(80)` | `NULL` | Status tempat tinggal |
| | `transportasi` | `VARCHAR(80)` | `NULL` | Moda transportasi |
| | `no_whatsapp` | `VARCHAR(25)` | `NULL` | No. WA calon santri |
| | `riwayat_sakit` | `TEXT` | `NULL` | Riwayat penyakit/alergi |
| | `foto_santri` | `VARCHAR(500)` | `NULL` | Path file pas foto 3x4 |
| **Domisili** | `alamat`, `rt`, `rw`, `dusun`, `desa`, `kecamatan`, `kabupaten`, `provinsi`, `kode_pos` | `TEXT` / `VARCHAR` | `alamat, desa, kecamatan, kabupaten, provinsi NOT NULL` | Persis sama dengan kolom domisili pada tabel `santri` |
| **Akademik & Pilihan** | `sekolah_asal_kategori` | `VARCHAR(60)` | `NULL` | Kategori asal sekolah |
| | `sekolah_asal` | `VARCHAR(150)` | `NOT NULL` | Nama sekolah/madrasah asal |
| | `tahun_lulus` | `VARCHAR(10)` | `NOT NULL` | Tahun lulus |
| | `sekolah_tujuan` | `VARCHAR(150)` | `NOT NULL` | Unit formal YPPQ (`MTs Assa'adah I/II`, `SMP`, `MA`, `SMA`, `SMK`, `Takhasus`) |
| | `status_mondok` | `VARCHAR(100)` | `NOT NULL` | Mukim / Non-Mukim |
| | `program_pesantren` | `VARCHAR(150)` | `NULL` | Pilihan program unggulan (`Madin Reguler`, `Tahfidz 30 Juz`, `Takhasus Kitab`) |
| | `hafalan_quran` | `ENUM('Ya','Tidak')` | `DEFAULT 'Tidak'` | Kepemilikan hafalan Qur'an |
| | `jumlah_juz` | `TINYINT UNSIGNED` | `DEFAULT 0` | Jumlah juz hafalan |
| | `pernyataan_setuju` | `BOOLEAN` | `NOT NULL, DEFAULT FALSE` | Persetujuan tata tertib di Langkah 4 form publik |
| **Orang Tua & Wali** | `nama_ayah`, `nik_ayah`, `tempat_lahir_ayah`, `tanggal_lahir_ayah`, `telepon_ayah`, `status_ayah`, `pekerjaan_ayah`, `pendidikan_ayah`, `penghasilan_ayah` | `VARCHAR` / `DATE` | `nama_ayah NOT NULL` | Sama persis dengan `santri_orang_tua` |
| | `nama_ibu`, `nik_ibu`, `tempat_lahir_ibu`, `tanggal_lahir_ibu`, `telepon_ibu`, `status_ibu`, `pekerjaan_ibu`, `pendidikan_ibu`, `penghasilan_ibu` | `VARCHAR` / `DATE` | `nama_ibu NOT NULL` | Sama persis dengan `santri_orang_tua` |
| | `status_wali`, `nama_wali`, `nik_wali`, `pekerjaan_wali`, `telepon_wali`, `email_wali` | `VARCHAR` | `telepon_wali NOT NULL` | Nomor WA resmi notifikasi PSB |
| **Verifikasi & Migrasi** | `status_verifikasi` | `ENUM('MENUNGGU','TERVERIFIKASI','DITOLAK')` | `NOT NULL, DEFAULT 'MENUNGGU', INDEX` | Status seleksi panitia (di Portal Calon Santri ditampilkan sebagai `DITERIMA` saat `TERVERIFIKASI`) |
| | `bukti_formulir_url` | `VARCHAR(500)` | `NULL` | URL berkas/Google Drive formulir |
| | `catatan_verifikator` | `TEXT` | `NULL` | Catatan panitia (`verifierNotes` di `VerifikasiPendaftarView.vue`) |
| | `is_physical_checked` | `BOOLEAN` | `DEFAULT FALSE` | Ceklis validasi berkas fisik |
| | `verified_by` | `UUID` / `VARCHAR(36)` | `FK -> users.id, NULL` | Panitia verifikator |
| | `verified_at` | `TIMESTAMP` | `NULL` | Waktu verifikasi |
| | `migrated_santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, UNIQUE, NULL` | **Kunci Anti-Duplikat Migrasi:** Terisi otomatis setelah migrasi ke Buku Induk berhasil |
| | `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

---

### Tabel 8: `psb_akun_pendaftar` (Akun Login Portal Calon Santri)
*Sumber Frontend:* `src/views/modules/pendaftaran/AkunPendaftarView.vue` & `PortalSantriView.vue`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `acc-001` s/d `acc-006` |
| `pendaftar_id` | `UUID` / `VARCHAR(36)` | `FK -> psb_pendaftar.id, UNIQUE, NOT NULL` | Relasi 1:1 ke formulir calon santri |
| `username` | `VARCHAR(30)` | `UNIQUE, NOT NULL` | Menggunakan NIK 16 digit (atau NISN) |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hash kata sandi (mendukung fitur Reset Password acak `PSB#XXXXXX` & Ubah Password di Portal Santri) |
| `nisn` | `VARCHAR(20)` | `NULL` | NISN referensi cepat |
| `email` | `VARCHAR(150)` | `NULL` | Email akun |
| `no_wa` | `VARCHAR(25)` | `NOT NULL` | Nomor WA untuk aksi "Kirim User & Password via WhatsApp" |
| `status` | `ENUM('AKTIF','BELUM AKTIVASI','TERKUNCI')` | `NOT NULL, DEFAULT 'AKTIF', INDEX` | Status aktivasi / kunci akses portal santri |
| `last_login_at` | `TIMESTAMP` | `NULL` | Waktu login terakhir |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Tanggal pembuatan akun |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 9: `psb_pendaftar_prestasi` (Prestasi Calon Santri)
*Sumber Frontend:* Array `prestasi[]` di `src/mocks/pendaftaran.json` & `PortalSantriView.vue` (Subtab `prestasi`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` / `UUID` | `PK` | Primary Key |
| `pendaftar_id` | `UUID` / `VARCHAR(36)` | `FK -> psb_pendaftar.id, NOT NULL, INDEX` | Relasi 1:N (`ON DELETE CASCADE`) |
| `jenis` | `VARCHAR(60)` | `NOT NULL` | `Sains`, `Tahfidz`, `Seni`, `Lain-lain`, dll. |
| `tingkat` | `VARCHAR(60)` | `NOT NULL` | `Kabupaten`, `Provinsi`, `Nasional`, dll. |
| `nama` | `VARCHAR(255)` | `NOT NULL` | Nama perlombaan/prestasi |
| `tahun` | `VARCHAR(10)` | `NOT NULL` | Tahun prestasi |
| `penyelenggara` | `VARCHAR(150)` | `NULL` | Instansi penyelenggara |

---

### Tabel 10: `psb_pendaftar_dokumen` (Berkas Persyaratan Calon Santri)
*Sumber Frontend:* Array `documents[]` di `PortalSantriView.vue` (Subtab `berkas`) dan `getApplicantDocuments()` di `VerifikasiPendaftarView.vue`.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Primary Key |
| `pendaftar_id` | `UUID` / `VARCHAR(36)` | `FK -> psb_pendaftar.id, NOT NULL, INDEX` | Relasi 1:N (`ON DELETE CASCADE`) |
| `kode_dokumen` | `ENUM('doc-kk','doc-akta','doc-skl','doc-foto','doc-pembayaran')` | `NOT NULL` | 5 jenis dokumen wajib PSB (UNIQUE bersama `pendaftar_id`) |
| `nama_dokumen` | `VARCHAR(150)` | `NOT NULL` | Contoh: `Kartu Keluarga (KK)`, `Akta Kelahiran Calon Santri` |
| `kategori` | `VARCHAR(100)` | `NULL` | `Dokumen Kependudukan`, `Dokumen Akademik Asal`, `Foto Formal Berwarna`, `Arsip Pendaftaran` |
| `file_name` | `VARCHAR(255)` | `NULL` | Nama file asli |
| `file_url` | `VARCHAR(500)` | `NULL` | URL penyimpanan cloud/disk (validasi backend: max 2 MB; ekstensi `pdf, jpg, jpeg, png, webp`) |
| `file_format` | `VARCHAR(50)` | `NULL` | Contoh: `PDF`, `JPG` |
| `file_size_kb` | `INT UNSIGNED` | `NULL` | Ukuran berkas dalam KB |
| `status` | `ENUM('BELUM_UNGGAH','TERUNGGAH','TERSEDIA','VALID','REVISI')` | `NOT NULL, DEFAULT 'BELUM_UNGGAH'` | Status unggah & validasi berkas |
| `catatan_berkas` | `TEXT` | `NULL` | Catatan panitia bila berkas perlu diunggah ulang |
| `uploaded_at` | `TIMESTAMP` | `NULL` | Waktu unggah terakhir |

---

### Tabel 11 & 12: CMS Landing Page (`psb_cms_pengaturan`, `psb_cms_items`, `psb_cms_testimoni`)
*Sumber Frontend:* `src/stores/landingPageCmsStore.js` (seluruh 14 blok konten) dan `src/views/modules/pendaftaran/CmsLandingPageView.vue`.

#### A. `psb_cms_pengaturan` (Singleton Konfigurasi Web PSB)
| Kolom | Tipe Data Rekomendasi | Constraint | Isi Struktur JSON |
| :--- | :--- | :--- | :--- |
| `id` | `TINYINT` | `PK` | Singleton row `1` |
| `identitas` | `JSONB` / `JSON` | `NOT NULL` | `nama_lembaga`, `subtitle`, `badge_akreditasi`, `salam_arab`, `hero_title_prefix`, `hero_title_highlight`, `hero_badge_gelombang`, `hero_desc`, `cta_primary_text`, `cta_secondary_text`, `logo_url`, `hero_image_url`, `marquee_announcement` |
| `pengumuman` | `JSONB` / `JSON` | `NOT NULL` | `aktif`, `badge_text`, `teks`, `style`, `animasi` |
| `stats_override` | `JSONB` / `JSON` | `NOT NULL` | `kapasitas_kuota`, `jalur_pendaftaran`, `unit_pendidikan`, `tahun_pengabdian`, `alumni_tersebar`, `dewan_asatidz`, `tahun_ajaran`, `periode_gelombang`, `status_periode`, `batas_pendaftaran`, `layanan_informasi` |
| `visi_misi` | `JSONB` / `JSON` | `NOT NULL` | `visi` (text) dan `misi[]` (`nomor`, `judul`, `desc`) |
| `kontak` | `JSONB` / `JSON` | `NOT NULL` | `telepon_whatsapp`, `telepon_kantor`, `email`, `alamat_lengkap`, `link_gmaps`, `jam_layanan`, `cta_banner_title`, `cta_banner_desc` |
| `tampilan` | `JSONB` / `JSON` | `NOT NULL` | `font_family`, `theme_accent`, dan 14 flag boolean `show_*` untuk visibilitas setiap seksi Landing Page |
| `updated_by` | `UUID` / `VARCHAR(36)` | `FK -> users.id, NULL` | Admin CMS |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp simpan |

#### B. `psb_cms_items` (Daftar Item Dinamis per Seksi)
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `kg-1`, `prog-1`, `fas-1`, `akt-1`, `pres-1`, `jdw-1`, `faq-1` |
| `section_type` | `ENUM('KEUNGGULAN','PROGRAM','FASILITAS','AKTIVITAS','PRESTASI','JADWAL','FAQ')` | `NOT NULL, INDEX` | Pengelompokan 7 seksi daftar pada Landing Page |
| `judul` | `VARCHAR(255)` | `NOT NULL` | Mapping ke `judul` / `nama` / `juara` / `kegiatan` / `q` |
| `subjudul_atau_kategori` | `VARCHAR(255)` | `NULL` | Mapping ke `kategori` / `periode` / `tahun` |
| `deskripsi` | `TEXT` | `NULL` | Mapping ke `desc` / `a` (jawaban FAQ) |
| `meta_json` | `JSONB` / `JSON` | `NULL` | Menyimpan properti spesifik seksi: `icon`, `color`, `points[]`, `status`, `badgeVariant` |
| `image_url` | `VARCHAR(500)` | `NULL` | Foto unggahan untuk seksi `FASILITAS` dan `AKTIVITAS` |
| `urutan` | `SMALLINT UNSIGNED` | `DEFAULT 1` | Urutan tampilan |
| `is_active` | `BOOLEAN` | `DEFAULT TRUE` | Status tampil |

#### C. `psb_cms_testimoni` (Testimoni Alumni & Publik)
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `testi-1` |
| `nama` | `VARCHAR(150)` | `NOT NULL` | Nama alumni / wali santri |
| `angkatan` | `VARCHAR(150)` | `NULL` | Angkatan & profesi alumni |
| `teks` | `TEXT` | `NOT NULL` | Isi testimoni |
| `rating` | `TINYINT UNSIGNED` | `NOT NULL, DEFAULT 5` | Skala 1 - 5 |
| `sumber` | `ENUM('ADMIN_CMS','PUBLIK')` | `NOT NULL, DEFAULT 'ADMIN_CMS'` | Menandai testimoni kiriman publik (`addPublicTestimoni`) agar bisa dimoderasi |
| `is_published` | `BOOLEAN` | `NOT NULL, DEFAULT TRUE` | Status tampil di Landing Page |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Tanggal kirim |

---

## 4. Alur Transaksi Migrasi Kritis: Pendaftaran -> Buku Induk

Saat Panitia PSB menekan tombol **Setujui & Migrasikan ke Buku Induk** di `VerifikasiPendaftarView.vue` (`handleApproveAndMigrate`), backend **WAJIB** menjalankan **Database Transaction (Atomik)**:
1. Kunci baris `psb_pendaftar` (`SELECT ... FOR UPDATE`), pastikan `migrated_santri_id IS NULL` agar tidak terjadi santri ganda.
2. Ubah `psb_pendaftar.status_verifikasi = 'TERVERIFIKASI'`, simpan `catatan_verifikator`, `is_physical_checked`, `verified_by`, dan `verified_at`.
3. Generate `nomor_induk` santri baru dan `kts_code = 'KTS-PPQ-' + nomor_induk`.
4. Insert baris baru ke `santri` (dengan `pendaftaran_id = psb_pendaftar.id`, `status = 'AKTIF'`, `kategori_santri = 'REGULER'` default) + insert `santri_orang_tua` + salin semua baris `psb_pendaftar_prestasi` ke `santri_prestasi`.
5. Update `psb_pendaftar.migrated_santri_id = santri.id`.
6. Commit transaksi. (Dengan ini mekanisme `localStorage` `sync_psb_buku_induk` di frontend akan digantikan penuh oleh relasi database server-side).

---

## 5. Kontrak Endpoint API yang Diharapkan Frontend (`pendaftaranService.js` & CMS)

| Method | Endpoint | Akses | Fungsi di Frontend |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/public/psb/cms` | Publik | Memuat seluruh konten Landing Page (`/pendaftaran`) |
| `POST` | `/api/v1/public/psb/testimoni` | Publik | Kirim testimoni alumni dari Landing Page |
| `GET` | `/api/v1/public/psb/cek-status?q=...` | Publik | Cek status berdasarkan NIK atau No. Registrasi |
| `POST` | `/api/v1/public/psb/daftar` | Publik | Kirim formulir 4 langkah (`/pendaftaran/daftar`) + auto-buat `psb_akun_pendaftar` |
| `POST` | `/api/v1/portal-santri/login` | Publik | Login calon santri dengan username (NIK) & password |
| `GET/PUT` | `/api/v1/portal-santri/profile` | Calon Santri | Lihat & lengkapi 5 subtab biodata, prestasi, dan upload 5 berkas |
| `GET` | `/api/v1/pendaftaran` | Panitia | Daftar pendaftar (`search`, `status`, `gelombang_id`) |
| `GET` | `/api/v1/pendaftaran/stats` | Panitia | Ringkasan dashboard PSB |
| `POST` | `/api/v1/pendaftaran/:id/approve-migrate` | Panitia | Verifikasi & migrasi atomik ke `santri` Buku Induk |
| `PATCH` | `/api/v1/pendaftaran/:id/status` | Panitia | Ubah status (`TERVERIFIKASI` / `DITOLAK` / `MENUNGGU`) |
| `PUT/DELETE` | `/api/v1/pendaftaran/:id` | Panitia | Edit / hapus data calon santri |
| `GET/POST/PUT/DELETE` | `/api/v1/pendaftaran/akun` | Panitia | Kelola akun pendaftar, toggle kunci/aktif, reset password |
| `GET/PUT` | `/api/v1/pendaftaran/pengaturan/*` | Panitia | CRUD Status PSB, Tahun Ajaran, Gelombang, Kegiatan, Dokumen Template |
| `PUT` | `/api/v1/pendaftaran/cms` | Panitia | Simpan perubahan konten Landing Page CMS |
