# KONSEP MODEL & TABEL DATABASE - MODUL ABSENSI & KEDISIPLINAN (`ABSENSI`)
## Sistem Informasi Terpadu Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik)

> **Catatan Penting untuk Tim Backend:**
> Dokumen ini adalah **spesifikasi konsep model dan perancangan tabel database (blueprint dokumentasi)** hasil analisis menyeluruh terhadap seluruh kode frontend Modul Absensi (`src/views/modules/absensi/`, `src/services/absensiService.js`, `src/mocks/absensi.json`). Modul Absensi mencakup **6 Master Presensi**, **3 Alur Presensi Harian** (Madin, Sholat QR KTS, Ngaji Kitab), **Perizinan Santri (SIP)**, **Rekapitulasi Mingguan/Bulanan/Semester**, **Pengaturan Presensi**, dan **User Presensi Mandiri** yang terhubung erat dua arah dengan **Modul Buku Induk** (`santri` dan `guru`).

---

## 1. Identitas Modul & Pemetaan Frontend

| Komponen | Detail di Frontend |
| :--- | :--- |
| **Kode Modul** | `ABSENSI` (`mod-03`) |
| **Prefix Rute Frontend** | `/modules/absensi/*` (Dashboard, `/madin`, `/sholat`, `/ngaji`, `/master/mapel`, `/master/kelas-madin`, `/master/kelompok-belajar`, `/master/jadwal-pelajaran`, `/master/jadwal-ngaji`, `/master/jadwal-sholat`, `/perizinan`, `/rekapitulasi`, `/pengaturan`, `/users`) |
| **Service Layer** | `src/services/absensiService.js` (mengimpor langsung `bukuIndukService`) |
| **Mock Data Sumber** | `src/mocks/absensi.json` (15 Mapel, 39 Kelas Madin, 9 Kelompok Belajar, 15 Jadwal Pelajaran, 9 Jadwal Ngaji, 3 Jadwal Sholat, log scan, perizinan, pengaturan) + `DEFAULT_USERS_ABSENSI` (9 akun / 6 peran) |
| **12 Kunci `localStorage` Saat Ini** | `absensi_master_mapel_v2`, `absensi_master_kelas_v2`, `absensi_master_kelompok_v3`, `absensi_jadwal_pelajaran_v3`, `absensi_jadwal_ngaji_v2`, `absensi_jadwal_sholat_v2`, `absensi_sheet_madin_v2`, `absensi_scan_sholat_v2`, `absensi_sheet_ngaji_v2`, `absensi_perizinan_v2`, `absensi_pengaturan_v2`, `absensi_users_v2` |

---

## 2. Diagram Relasi Antar-Tabel (ERD)

```mermaid
erDiagram
    guru ||--o{ absensi_users : "akun_petugas_guru (Modul Buku Induk)"
    guru ||--o{ absensi_kelas_madin : "wali_kelas (Modul Buku Induk)"
    guru ||--o{ absensi_kelompok_belajar : "pengampu_halaqah (Modul Buku Induk)"
    guru ||--o{ absensi_mapel_guru : "mengampu_mapel"
    guru ||--o{ absensi_jadwal_pelajaran : "guru_pa_dan_guru_pi"
    guru ||--o{ absensi_jadwal_ngaji : "pengampu_ngaji"

    absensi_mapel_madin ||--o{ absensi_mapel_guru : "diampu_oleh"
    absensi_mapel_madin ||--o{ absensi_jadwal_pelajaran : "mapel_utama_dan_mapel_2"
    absensi_jadwal_pelajaran ||--o{ absensi_jadwal_pelajaran_slot : "susunan_kbm"
    absensi_kelas_madin ||--o{ absensi_jadwal_pelajaran_slot : "slot_kelas"
    absensi_kelas_madin ||--o{ santri : "alokasi_rombel (Modul Buku Induk)"
    absensi_kelompok_belajar ||--o{ santri : "alokasi_ngaji (Modul Buku Induk)"
    absensi_kelompok_belajar ||--o{ absensi_jadwal_ngaji : "jadwal_sesi"

    absensi_kelas_madin ||--o{ absensi_madin_sesi : "lembar_absen_madin"
    absensi_madin_sesi ||--o{ absensi_madin_detail : "baris_kehadiran"
    santri ||--o{ absensi_madin_detail : "kehadiran_madin"

    absensi_jadwal_sholat ||--o{ absensi_sholat_log : "waktu_sholat"
    santri ||--o{ absensi_sholat_log : "scan_qr_kts"

    absensi_kelompok_belajar ||--o{ absensi_ngaji_sesi : "lembar_absen_ngaji"
    absensi_ngaji_sesi ||--o{ absensi_ngaji_detail : "baris_kehadiran_ngaji"
    santri ||--o{ absensi_ngaji_detail : "kehadiran_ngaji"

    santri ||--o{ absensi_perizinan : "surat_izin_pondok"
```

---

## 3. Daftar Konsep Model & Tabel Database Modul Absensi

Secara menyeluruh, Modul Absensi membutuhkan **15 tabel** (8 tabel Master & Pivot, 5 tabel Transaksi Presensi, 1 tabel Perizinan, 1 tabel Pengaturan, serta 1 tabel User Presensi):

### A. Master Absensi (6 Modul Master + 2 Pivot)
1. `absensi_mapel_madin` & `absensi_mapel_guru` - Master 15 Mata Pelajaran Kitab Diniyah (A s/d O)
2. `absensi_kelas_madin` - Master 39 Kelas Madin Sifir Awal s/d Sadis & Mahasiswa (PA/PI)
3. `absensi_kelompok_belajar` - Master 9 Kelompok Belajar / Halaqah Ngaji (Subuh & Sore)
4. `absensi_jadwal_pelajaran` & `absensi_jadwal_pelajaran_slot` - Master Jadwal Pelajaran Madin (Dual Mapel + Susunan KBM)
5. `absensi_jadwal_ngaji` - Master Jadwal Ngaji Kitab (Subuh & Sore)
6. `absensi_jadwal_sholat` & `absensi_jadwal_sholat_pemantau` - Master Jadwal Waktu Sholat (Subuh, Maghrib, Isya')

### B. Transaksi Presensi, Perizinan, Pengaturan & User
7. `absensi_madin_sesi` & `absensi_madin_detail` - Lembar Presensi Madin Harian (Header + Baris per Santri)
8. `absensi_sholat_log` - Log Presensi Sholat Berjamaah via Scan QR Code KTS & Input Manual
9. `absensi_ngaji_sesi` & `absensi_ngaji_detail` - Lembar Presensi Ngaji Subuh & Sore (Header + Baris per Santri)
10. `absensi_perizinan` - Surat Izin Keluar Pondok / Kesehatan (SIP)
11. `absensi_pengaturan` - Konfigurasi Toleransi Waktu, Sanksi Alpha & Notifikasi Wali
12. `absensi_users` - Manajemen User Presensi Mandiri (6 Peran Operasional)

---

### Tabel 1: `absensi_mapel_madin` & Pivot `absensi_mapel_guru`
*Sumber Frontend:* `MasterMapelMadinView.vue`, `src/mocks/absensi.json` (`masterMapel`, 15 kitab kode `A` s/d `O`).

#### `absensi_mapel_madin`
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `mp-01` s/d `mp-15` |
| `kode` | `VARCHAR(10)` | `UNIQUE, NOT NULL` | Kode huruf abjad Madin: `A` (Tahaji) s/d `O` (Tarikh) |
| `nama` | `VARCHAR(120)` | `NOT NULL, INDEX` | Contoh: `Tahaji`, `Tajwid`, `Nahwu`, `Fiqih`, `Fasholatan` |
| `kitab_rujukan` | `VARCHAR(200)` | `NOT NULL` | Contoh: `Qowaidul Imla' & Yanbu'a Dasar`, `Jurumiyah`, `Fathul Qorib` |
| `jenjang` | `VARCHAR(100)` | `NOT NULL` | Contoh: `Sifir Awal`, `Sifir Tsani - Tsalis`, `Sifir Robi' - Sadis` |
| `total_jam` | `SMALLINT UNSIGNED` | `NOT NULL, DEFAULT 2` | Total alokasi jam per pekan seluruh rombel |
| `keterangan` | `TEXT` | `NULL` | Deskripsi ruang lingkup materi kitab |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

#### `absensi_mapel_guru` (Pivot untuk Array `guru_pengampu[]`)
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK` | Primary Key |
| `mapel_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_mapel_madin.id, NOT NULL` | Mata pelajaran terkait (`ON DELETE CASCADE`) |
| `guru_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NOT NULL` | Referensi langsung ke Master Guru Buku Induk |
| *(Constraint)* | `UNIQUE(mapel_id, guru_id)` | `UNIQUE` | Mencegah duplikasi guru pada mapel yang sama |

---

### Tabel 2: `absensi_kelas_madin` (Master 39 Kelas Madin PA/PI)
*Sumber Frontend:* `MasterKelasMadinView.vue`, `src/mocks/absensi.json` (`masterKelasMadin`, 39 kelas Sifir Awal s/d Sadis & Mahasiswa).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `km-01` s/d `km-39` |
| `nama` | `VARCHAR(100)` | `UNIQUE, NOT NULL` | Contoh: `Sifir Awal A PA`, `Sifir Awal F PI`, `Sifir Sadis A PA` |
| `tingkat` | `VARCHAR(60)` | `NOT NULL, INDEX` | `Sifir Awal`, `Sifir Tsani`, `Sifir Tsalis`, `Sifir Robi'`, `Sifir Khomis`, `Sifir Sadis`, `Mahasiswa` |
| `gender` | `ENUM('PA','PI')` | `NOT NULL, INDEX` | Pemisahan rombel Putra (`PA`) dan Putri (`PI`) untuk prioritas gender pengampu |
| `wali_kelas_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Relasi ke Master Guru Buku Induk (JSON: `wali_kelas`) |
| `ampu_mapel` | `BOOLEAN` | `NOT NULL, DEFAULT TRUE` | Penanda apakah wali kelas juga merangkap pengampu mapel |
| `no_wa` | `VARCHAR(25)` | `NULL` | Kontak WA wali kelas |
| `kuota` | `SMALLINT UNSIGNED` | `NOT NULL, DEFAULT 32` | Kapasitas maksimal santri per kelas |
| `jumlah_excel` | `SMALLINT UNSIGNED` | `DEFAULT 0` | Baseline jumlah rombel dari arsip excel (jumlah aktif riil `terisi_buku_induk` dihitung dari `COUNT(santri.id) WHERE kelas_madin_id = id AND status = 'AKTIF'`) |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

---

### Tabel 3: `absensi_kelompok_belajar` (Master Kelompok Ngaji / Halaqah)
*Sumber Frontend:* `MasterKelompokBelajarView.vue`, `src/mocks/absensi.json` (`masterKelompokBelajar`, 9 kelompok Subuh & Sore).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `kb-01` s/d `kb-09` |
| `nama` | `VARCHAR(150)` | `UNIQUE, NOT NULL` | Contoh: `Ngaji Subuh Tafsir & Hadits Putra`, `Ngaji Sore Tahsin & Pegon Putri` |
| `kategori` | `VARCHAR(60)` | `NOT NULL` | `Ngaji Subuh` atau `Ngaji Sore` |
| `waktu_ngaji` | `ENUM('SUBUH','SORE')` | `NOT NULL, INDEX` | Kunci filter sesi di `AbsenNgajiView.vue` |
| `materi` | `VARCHAR(200)` | `NOT NULL` | Kitab/materi utama, contoh: `Tafsir Al-Jalalain & Riyadlus Sholihin` |
| `pengampu_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Relasi ke Master Guru Buku Induk (JSON: `pengampu`) |
| `lokasi` | `VARCHAR(150)` | `NOT NULL` | Contoh: `Serambi Utama Masjid Jami' Qomaruddin` |
| `kuota` | `SMALLINT UNSIGNED` | `NOT NULL, DEFAULT 40` | Kapasitas maksimal halaqah |
| `jumlah_default` | `SMALLINT UNSIGNED` | `DEFAULT 0` | Baseline peserta (`terisi` dihitung dinamis dari `COUNT(santri.id) WHERE kelompok_belajar_id = id`) |
| `mapel_aktif` | `JSONB` / `JSON` | `NULL` | Array nama mapel aktif, contoh: `["Tafsir","Akhlaq"]` (dapat dinormalisasi ke pivot bila diperlukan) |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

---

### Tabel 4: `absensi_jadwal_pelajaran` & `absensi_jadwal_pelajaran_slot` (Jadwal KBM Madin Dual Mapel)
*Sumber Frontend:* `MasterJadwalPelajaranView.vue`, `AbsenMadinView.vue`, `src/mocks/absensi.json` (`jadwalPelajaran`).

#### `absensi_jadwal_pelajaran` (Header Jadwal per Mapel & Guru PA/PI)
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `jp-01` s/d `jp-15` |
| `mapel_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_mapel_madin.id, NOT NULL` | Mata pelajaran utama (`kode_mapel`, `mapel`) |
| `mapel_2_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_mapel_madin.id, NULL` | **Fitur Dual Mapel:** Mata pelajaran kedua opsional bila 1 guru mengampu 2 mapel sekaligus (`mapel_2`) |
| `kelompok_jenjang` | `VARCHAR(100)` | `NOT NULL` | Contoh: `Sifir Awal (PA & PI)` |
| `guru_pa_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Guru pengampu rombel Putra (`guru_pa`) |
| `guru_pi_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Guru pengampu rombel Putri (`guru_pi`) |
| `status` | `ENUM('AKTIF','NONAKTIF')` | `NOT NULL, DEFAULT 'AKTIF'` | Status aktif jadwal |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

#### `absensi_jadwal_pelajaran_slot` (Detail Array `susunan_kbm[]`)
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` / `UUID` | `PK` | Primary Key |
| `jadwal_pelajaran_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_jadwal_pelajaran.id, NOT NULL` | Header jadwal (`ON DELETE CASCADE`) |
| `hari` | `ENUM('Malam Sabtu','Malam Ahad','Malam Senin','Malam Selasa','Malam Rabu','Malam Kamis')` | `NOT NULL, INDEX` | Hari KBM Madin (Jumat malam libur) |
| `jam_ke` | `ENUM('I','II')` | `NOT NULL` | `I` (`19:30 - 20:15`) atau `II` (`20:15 - 21:00`) |
| `waktu` | `VARCHAR(30)` | `NOT NULL` | Rentang jam tampilan, misal `19:30 - 20:15` |
| `kelas_madin_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_kelas_madin.id, NOT NULL, INDEX` | Kelas Madin yang diajar pada slot tersebut (`kelas_madin`) |
| *(Constraint)* | `UNIQUE(hari, jam_ke, kelas_madin_id)` | `UNIQUE` | Mencegah bentrok jadwal 2 mapel di kelas dan jam yang sama |

---

### Tabel 5: `absensi_jadwal_ngaji` (Master Jadwal Ngaji Subuh & Sore)
*Sumber Frontend:* `MasterJadwalNgajiView.vue`, `src/mocks/absensi.json` (`jadwalNgaji`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `jn-01` s/d `jn-09` |
| `kelompok_belajar_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_kelompok_belajar.id, NOT NULL` | Kelompok peserta (`kelompok_belajar`) |
| `waktu_sesi` | `ENUM('SUBUH','SORE')` | `NOT NULL, INDEX` | Sesi Subuh atau Sore |
| `hari_aktif` | `VARCHAR(60)` | `NOT NULL` | Contoh: `Sabtu - Kamis` |
| `jam_mulai` | `TIME` | `NOT NULL` | Contoh: `05:00`, `16:00` |
| `jam_selesai` | `TIME` | `NOT NULL` | Contoh: `06:00`, `17:00` |
| `kitab_materi` | `VARCHAR(200)` | `NOT NULL` | Materi kitab kajian |
| `pengampu_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Relasi ke Master Guru Buku Induk (`pengampu`) |
| `lokasi` | `VARCHAR(150)` | `NOT NULL` | Lokasi majelis ngaji |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

---

### Tabel 6: `absensi_jadwal_sholat` & `absensi_jadwal_sholat_pemantau`
*Sumber Frontend:* `MasterJadwalSholatView.vue`, `AbsenSholatView.vue`, `src/mocks/absensi.json` (`jadwalSholat`, 3 sesi wajib).

#### `absensi_jadwal_sholat`
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `js-01`, `js-02`, `js-03` |
| `kode` | `ENUM('SUBUH','MAGHRIB','ISYA')` | `UNIQUE, NOT NULL` | 3 waktu sholat wajib yang dipindai di PP. Qomaruddin |
| `nama` | `VARCHAR(100)` | `NOT NULL` | Contoh: `Sholat Subuh Berjamaah`, `Sholat Maghrib Berjamaah` |
| `jam_buka_scan` | `TIME` | `NOT NULL` | Jam mulai pos scan dibuka (`04:05`, `17:20`, `18:35`) |
| `batas_tepat_waktu` | `TIME` | `NOT NULL` | **Aturan Bisnis:** Scan setelah jam ini hingga `jam_tutup_scan` otomatis berstatus `MASBUQ` |
| `jam_tutup_scan` | `TIME` | `NOT NULL` | Batas akhir scan pos QR |
| `lokasi_pos` | `VARCHAR(200)` | `NOT NULL` | Lokasi pos kamera QR Putra & Putri |
| `metode` | `VARCHAR(80)` | `DEFAULT 'Scan QR Code KTS'` | Metode pencatatan |

#### `absensi_jadwal_sholat_pemantau` (Pivot Array `pengurus_pemantau[]`)
| Kolom | Tipe Data Rekomendasi | Constraint | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK` | Primary Key |
| `jadwal_sholat_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_jadwal_sholat.id, NOT NULL` | Waktu sholat terkait |
| `guru_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Pengurus/asatidz pemantau |
| `nama_pemantau` | `VARCHAR(150)` | `NOT NULL` | Nama tampilan pengurus piket |

---

### Tabel 7: `absensi_madin_sesi` & `absensi_madin_detail` (Transaksi Absen Madin)
*Sumber Frontend:* `AbsenMadinView.vue`, `absensiService.js` (`getAbsenMadinSheet`, `saveAbsenMadinSheet`, key `${tanggal}__${jam_ke}__${kelas_madin}`).

#### `absensi_madin_sesi` (Header Lembar Absen)
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Primary Key |
| `tanggal` | `DATE` | `NOT NULL, INDEX` | Tanggal KBM Madin |
| `hari` | `VARCHAR(30)` | `NOT NULL` | Contoh: `Malam Sabtu` |
| `jam_ke` | `ENUM('I','II')` | `NOT NULL` | Jam pelajaran I atau II |
| `kelas_madin_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_kelas_madin.id, NOT NULL` | Kelas yang diabsen |
| `mapel_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_mapel_madin.id, NOT NULL` | Mapel utama yang diajarkan |
| `mapel_2_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_mapel_madin.id, NULL` | Mapel kedua opsional (`selectedMapel2`) |
| `guru_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Guru pengampu sesi (`guru_pengampu`) |
| `materi_pokok` | `TEXT` | `NULL` | Catatan bab/halaman kitab yang diajarkan |
| `diinput_oleh` | `UUID` / `VARCHAR(36)` | `FK -> absensi_users.id, NULL` | Akun user yang menyimpan lembar absen |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp (`updated_at` tampil sebagai badge terakhir disimpan) |
| *(Constraint)* | `UNIQUE(tanggal, jam_ke, kelas_madin_id)` | `UNIQUE` | Menjamin 1 kelas pada 1 tanggal & jam hanya punya 1 lembar presensi (upsert) |

#### `absensi_madin_detail` (Baris Status per Santri)
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK` | Primary Key |
| `sesi_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_madin_sesi.id, NOT NULL` | Header sesi (`ON DELETE CASCADE`) |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Relasi ke Buku Induk |
| `status` | `ENUM('HADIR','SAKIT','IZIN','ALPHA')` | `NOT NULL, DEFAULT 'HADIR', INDEX` | Status kehadiran |
| `perizinan_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_perizinan.id, NULL` | Terisi otomatis bila status terkunci oleh Surat Izin Santri (SIP) aktif |
| `catatan` | `VARCHAR(255)` | `NULL` | Keterangan tambahan guru |
| *(Constraint)* | `UNIQUE(sesi_id, santri_id)` | `UNIQUE` | 1 santri 1 baris per sesi |

---

### Tabel 8: `absensi_sholat_log` (Transaksi Absen Sholat QR KTS & Manual)
*Sumber Frontend:* `AbsenSholatView.vue`, `absensiService.js` (`getAbsenSholatSession`, `scanQrKtsSholat`, `updateStatusSholatManual`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `scan-01` |
| `tanggal` | `DATE` | `NOT NULL, INDEX` | Tanggal pelaksanaan sholat |
| `waktu_sholat` | `ENUM('SUBUH','MAGHRIB','ISYA')` | `NOT NULL, INDEX` | Referensi ke `absensi_jadwal_sholat.kode` |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Santri mukim (terhubung via lookup `santri.kts_code` atau `santri.nomor_induk`) |
| `kts_code` | `VARCHAR(50)` | `NOT NULL` | Kode QR yang dipindai (`KTS-PPQ-<NIS>`) |
| `jam_scan` | `TIME` | `NULL` | Waktu pemindaian aktual (`NULL` jika Alpha/Izin/Sakit) |
| `pengurus_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_users.id, NULL` | Petugas pos pemindai (`pengurus`) |
| `pos_perangkat` | `VARCHAR(120)` | `NULL` | Contoh: `Laptop Pos 1 - Serambi Masjid Putra`, `Kamera Pos Utama`, `Input Manual Pengurus` |
| `status` | `ENUM('HADIR','MASBUQ','IZIN','SAKIT','ALPHA')` | `NOT NULL, INDEX` | Status kehadiran sholat (bila belum ada record di hari tsb, UI menampilkan `BELUM_SCAN` atau auto-`IZIN` jika ada SIP aktif) |
| `perizinan_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_perizinan.id, NULL` | Referensi SIP aktif bila izin |
| `catatan` | `VARCHAR(255)` | `NULL` | Keterangan scan / input manual |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |
| *(Constraint)* | `UNIQUE(tanggal, waktu_sholat, santri_id)` | `UNIQUE` | Scan ulang QR pada sesi yang sama melakukan update waktu scan (`alreadyScanned = true`), bukan membuat baris duplikat |

---

### Tabel 9: `absensi_ngaji_sesi` & `absensi_ngaji_detail` (Transaksi Absen Ngaji Kitab)
*Sumber Frontend:* `AbsenNgajiView.vue`, `absensiService.js` (`getAbsenNgajiSheet`, `saveAbsenNgajiSheet`).

#### `absensi_ngaji_sesi`
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Primary Key |
| `tanggal` | `DATE` | `NOT NULL, INDEX` | Tanggal sesi ngaji |
| `waktu_sesi` | `ENUM('SUBUH','SORE')` | `NOT NULL` | Sesi Ngaji Subuh atau Ngaji Sore |
| `kelompok_belajar_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_kelompok_belajar.id, NOT NULL` | Kelompok halaqah |
| `pengampu_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Ustadz/Ustadzah pengampu (`pengampu`) |
| `materi_harian` | `TEXT` | `NULL` | Bab kitab / ayat yang dikaji hari ini |
| `diinput_oleh` | `UUID` / `VARCHAR(36)` | `FK -> absensi_users.id, NULL` | Petugas pencatat |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |
| *(Constraint)* | `UNIQUE(tanggal, waktu_sesi, kelompok_belajar_id)` | `UNIQUE` | 1 lembar per tanggal + sesi + kelompok |

#### `absensi_ngaji_detail`
| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK` | Primary Key |
| `sesi_id` | `UUID` / `VARCHAR(36)` | `FK -> absensi_ngaji_sesi.id, NOT NULL` | Header sesi (`ON DELETE CASCADE`) |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Peserta santri Buku Induk |
| `status` | `ENUM('HADIR','SAKIT','IZIN','ALPHA')` | `NOT NULL, DEFAULT 'HADIR'` | Status kehadiran |
| `capaian` | `VARCHAR(200)` | `NULL` | Catatan capaian bacaan/hafalan/kitab santri pada sesi tersebut |
| `catatan` | `VARCHAR(255)` | `NULL` | Catatan ustadz pengampu |
| *(Constraint)* | `UNIQUE(sesi_id, santri_id)` | `UNIQUE` | 1 santri 1 baris per sesi |

---

### Tabel 10: `absensi_perizinan` (Surat Izin Santri / SIP)
*Sumber Frontend:* `PerizinanSantriView.vue`, `absensiService.js` (`getPerizinanSantri`, `createPerizinan`, `updateStatusPerizinan`, `updatePerizinan`, `deletePerizinan`).

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `iz-001` |
| `nomor_surat` | `VARCHAR(60)` | `UNIQUE, NOT NULL` | Format baku: `SIP/PPQ/{YYYY}/{NNN}` |
| `santri_id` | `UUID` / `VARCHAR(36)` | `FK -> santri.id, NOT NULL, INDEX` | Santri pemohon izin |
| `jenis_izin` | `VARCHAR(80)` | `NOT NULL` | Contoh: `Izin Pulang Keluarga`, `Izin Sakit / Rawat Jalan`, `Tugas Delegasi Lomba` |
| `tanggal_mulai` | `DATE` | `NOT NULL, INDEX` | Tanggal mulai izin |
| `tanggal_kembali` | `DATE` | `NOT NULL, INDEX` | Tanggal wajib kembali ke pondok |
| `alasan` | `TEXT` | `NOT NULL` | Alasan pengajuan izin |
| `penjemput` | `VARCHAR(120)` | `NULL` | Nama/hubungan penjemput (`Ayah Kandung`, `Ibu`, `Wali`) |
| `no_hp_wali` | `VARCHAR(25)` | `NULL` | Kontak konfirmasi wali |
| `status` | `ENUM('MENUNGGU','DISETUJUI','DITOLAK','KEMBALI')` | `NOT NULL, DEFAULT 'MENUNGGU', INDEX` | **Aturan Bisnis Auto-Lock:** Selama `status = 'DISETUJUI'` dan `tanggal` presensi berada dalam rentang `[tanggal_mulai, tanggal_kembali]`, endpoint `getAbsenMadinSheet`, `getAbsenSholatSession`, dan `getAbsenNgajiSheet` otomatis mengunci status awal santri menjadi `IZIN` (atau `SAKIT` jika `jenis_izin` kategori kesehatan). |
| `keterangan` | `TEXT` | `NULL` | Catatan pengesahan Pengurus Keamanan |
| `disetujui_oleh` | `UUID` / `VARCHAR(36)` | `FK -> absensi_users.id, NULL` | Pengurus yang menyetujui |
| `created_at`, `updated_at` | `TIMESTAMP` | `NOT NULL` | Audit timestamp |

---

### Tabel 11: `absensi_pengaturan` (Konfigurasi Sistem Presensi)
*Sumber Frontend:* `PengaturanAbsensiView.vue`, `src/mocks/absensi.json` (`pengaturanPresensi`).

| Kolom | Tipe Data Rekomendasi | Constraint | Keterangan & Nilai Default |
| :--- | :--- | :--- | :--- |
| `id` | `TINYINT` | `PK` | Singleton row `1` |
| `toleransi_terlambat_menit` | `SMALLINT UNSIGNED` | `NOT NULL, DEFAULT 15` | Toleransi keterlambatan dalam menit |
| `waktu_buka_presensi_menit` | `SMALLINT UNSIGNED` | `NOT NULL, DEFAULT 25` | Menit pembukaan presensi sebelum jam sesi |
| `sanksi_alpha_berturut` | `VARCHAR(255)` | `NULL` | Contoh: `Panggilan Wali Santri & Takzir Lalaran Nadzom` |
| `notifikasi_wali_santri` | `BOOLEAN` | `NOT NULL, DEFAULT TRUE` | Sakelar aktifkan notifikasi WA wali untuk alpha/izin |
| `metode_presensi` | `ENUM('QR_KTS_DAN_MANUAL','QR_KTS_ONLY','MANUAL_ONLY')` | `NOT NULL, DEFAULT 'QR_KTS_DAN_MANUAL'` | Mode operasional presensi |
| `updated_at` | `TIMESTAMP` | `NOT NULL` | Timestamp pembaruan |

---

### Tabel 12: `absensi_users` (User Presensi Mandiri - 6 Peran)
*Sumber Frontend:* `MasterUserAbsensiView.vue`, `absensiService.js` (`DEFAULT_USERS_ABSENSI`, `getUsersAbsensi`, `saveUserAbsensi`, `deleteUserAbsensi`, `resetUserPassword`).
*Catatan Integrasi:* Pada implementasi produksi, tabel ini dapat berdiri sebagai profil peran presensi yang terhubung 1:1 ke tabel `users` pusat (`user_id FK -> users.id`) sehingga 1 akun dapat login melalui `/login` maupun beralih sesi sesuai hak akses modul.

| Kolom | Tipe Data Rekomendasi | Constraint / Index | Keterangan & Mapping JSON Frontend |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` / `VARCHAR(36)` | `PK` | Contoh mock: `usr-abs-01` s/d `usr-abs-09` |
| `user_id` | `UUID` / `VARCHAR(36)` | `FK -> users.id, UNIQUE, NULL` | Tautan ke tabel `users` pusat (rekomendasi SSO) |
| `guru_id` | `UUID` / `VARCHAR(36)` | `FK -> guru.id, NULL` | Auto-fill dari Dewan Guru Buku Induk saat pendaftaran akun baru |
| `username` | `VARCHAR(60)` | `UNIQUE, NOT NULL` | Contoh: `admin_it`, `pengurus_madin`, `guru_fadlu`, `kepala_rusydi`, `pos_sholat_anwar` |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hash kata sandi |
| `nama` | `VARCHAR(150)` | `NOT NULL` | Nama lengkap petugas / guru |
| `role` | `ENUM('SUPERADMIN_IT','PENGURUS_ABSENSI','GURU_MADIN','USTADZ_NGAJI','KEPALA_MADIN','PETUGAS_SHOLAT')` | `NOT NULL, INDEX` | Menentukan tampilan adaptif pada `DashboardAbsensiView.vue` |
| `role_label` | `VARCHAR(100)` | `NOT NULL` | Label tampilan peran |
| `gender` | `ENUM('L','P')` | `NOT NULL` | Gender petugas/guru untuk filter rombel PA/PI |
| `mapel` | `VARCHAR(180)` | `NULL` | Bidang tugas / mapel yang diampu |
| `no_wa` | `VARCHAR(25)` | `NULL` | Nomor WA |
| `avatar` | `VARCHAR(255)` | `NULL` | URL avatar |
| `status` | `ENUM('AKTIF','NONAKTIF')` | `NOT NULL, DEFAULT 'AKTIF'` | Status aktif akun |
| `last_login_at` | `TIMESTAMP` | `NULL` | Waktu login terakhir |
| `password_reset_at` | `TIMESTAMP` | `NULL` | Waktu terakhir reset kata sandi |

---

## 4. Strategi Query Rekapitulasi & Kontrak Endpoint API

Pada halaman `RekapitulasiAbsensiView.vue` (Filter: **Mingguan**, **Bulanan**, **Semester/Tahunan**, dan Kategori: `SEMUA` / `MADIN` / `SHOLAT` / `NGAJI`), backend tidak perlu membuat tabel terpisah karena seluruh angka `total_pertemuan`, `hadir`, `sakit`, `izin`, `alpha`, `persentase`, dan `kategori_disiplin` (`>=95%` Sangat Baik, `>=85%` Baik, `<85%` Peringatan) dihitung lewat **SQL Aggregation View / Query** yang menggabungkan `absensi_madin_detail`, `absensi_sholat_log`, dan `absensi_ngaji_detail` per `santri_id` dalam rentang tanggal filter.

| Method | Endpoint | Tabel Terlibat | Fungsi di Frontend |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/absensi/dashboard` | `santri`, `guru`, semua tabel `absensi_*` | Dashboard adaptif (Superadmin/Pengurus, Kepala Madin, Guru Madin) |
| `GET/POST` | `/api/v1/absensi/madin/sheet` | `absensi_madin_sesi`, `absensi_madin_detail`, `absensi_perizinan` | Muat & simpan presensi Madin (termasuk `mapel_2`) |
| `GET` | `/api/v1/absensi/sholat/session` | `absensi_sholat_log`, `santri`, `absensi_perizinan` | Daftar santri mukim & status scan sesi Subuh/Maghrib/Isya' |
| `POST` | `/api/v1/absensi/sholat/scan` | `absensi_sholat_log`, `santri`, `absensi_jadwal_sholat` | Pemindaian QR KTS (`KTS-PPQ-<NIS>`) dengan deteksi `HADIR` vs `MASBUQ` |
| `PATCH` | `/api/v1/absensi/sholat/manual` | `absensi_sholat_log` | Koreksi/input status sholat manual oleh pengurus |
| `GET/POST` | `/api/v1/absensi/ngaji/sheet` | `absensi_ngaji_sesi`, `absensi_ngaji_detail` | Muat & simpan presensi Ngaji Subuh & Sore |
| `GET/POST/PUT/DELETE` | `/api/v1/absensi/master/mapel` | `absensi_mapel_madin`, `absensi_mapel_guru` | CRUD 15 Mapel Madin |
| `GET/POST/PUT/DELETE` | `/api/v1/absensi/master/kelas-madin` | `absensi_kelas_madin`, `santri` | CRUD 39 Kelas Madin & roster santri |
| `GET/POST/PUT/DELETE` | `/api/v1/absensi/master/kelompok-belajar` | `absensi_kelompok_belajar`, `santri` | CRUD 9 Kelompok Ngaji & roster peserta |
| `GET/POST/PUT/DELETE` | `/api/v1/absensi/master/jadwal-pelajaran` | `absensi_jadwal_pelajaran`, `absensi_jadwal_pelajaran_slot` | CRUD Jadwal KBM Madin Dual Mapel |
| `GET/POST/PUT/DELETE` | `/api/v1/absensi/master/jadwal-ngaji` | `absensi_jadwal_ngaji` | CRUD Jadwal Ngaji Subuh & Sore |
| `GET/POST/PUT/DELETE` | `/api/v1/absensi/master/jadwal-sholat` | `absensi_jadwal_sholat`, `absensi_jadwal_sholat_pemantau` | CRUD Jadwal Pos Scan Sholat |
| `GET/POST/PUT/PATCH/DELETE` | `/api/v1/absensi/perizinan` | `absensi_perizinan` | CRUD & persetujuan Surat Izin Santri (SIP) |
| `GET` | `/api/v1/absensi/rekapitulasi` | Agregasi 3 tabel detail + `santri` | Rekap Mingguan/Bulanan/Semester untuk UI, Excel Rumus & PDF |
| `GET/PUT` | `/api/v1/absensi/pengaturan` | `absensi_pengaturan` | Konfigurasi presensi |
| `GET/POST/PUT/DELETE` | `/api/v1/absensi/users` | `absensi_users`, `users` | CRUD User Presensi & `POST /:id/reset-password` |
