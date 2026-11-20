# CONTOH DATA MASTER (SAMPLE SEED DATA) - MODUL ABSENSI & KEDISIPLINAN
## Acuan Seeder Database & Testing API untuk Tim Backend

> **Fungsi Dokumen Ini:**
> Berisi **contoh isi data riil (Sample Master Data / Seeder)** untuk seluruh **6 Master Absensi**, **User Presensi (6 peran)**, **Perizinan (SIP)**, **Pengaturan Presensi**, dan contoh **Transaksi Presensi (Madin, Sholat QR, Ngaji)** yang dipakai pada Frontend Pondok Pesantren Qomaruddin.
> *(Dataset lengkap seluruh 39 kelas & 15 jadwal versi JSON mentah tersedia pada `src/mocks/absensi.json`).*

---

## 1. Master 1: `absensi_mapel_madin` (Lengkap 15 Kitab Diniyah Kode A s/d O)
*Sumber Frontend:* `src/mocks/absensi.json` (`masterMapel`).

| `id` | `kode` | `nama` | `kitab_rujukan` | `jenjang` | `total_jam` |
| :--- | :---: | :--- | :--- | :--- | :---: |
| `mp-01` | `A` | Tahaji | Qowaidul Imla' & Yanbu'a Dasar | Sifir Awal | 26 |
| `mp-02` | `B` | Ibadah | Fasholatan & Risalatul Mahidl | Sifir Awal | 22 |
| `mp-03` | `C` | Pego | Pedoman Arab Pegon & Makna Gandul | Sifir Awal | 24 |
| `mp-04` | `D` | Shorof | Al-Amtsilah At-Tashrifiyah & Kaylani | Sifir Awal - Tsalis | 48 |
| `mp-05` | `E` | Nahwu | Al-Jurumiyah, Al-Imrithi & Alfiyah Ibnu Malik | Sifir Awal - Sadis | 86 |
| `mp-06` | `F` | Tajwid | Tuhfatul Athfal & Hidayatul Mustafid | Sifir Awal - Tsalis | 44 |
| `mp-07` | `G` | Akhlaq | Washoya, Akhlaqul Lil Banin/Banat & Ta'limul Muta'allim | Sifir Tsani - Khomis | 46 |
| `mp-08` | `H` | Fiqih | Mabadi' Fiqhiyah, Safinatun Najah & Fathul Qorib | Sifir Tsani - Mahasiswa | 58 |
| `mp-09` | `I` | Tauhid | Aqidatul Awam, Jawahirul Kalamiyah & Kifayatul Awam | Sifir Tsani - Khomis | 52 |
| `mp-10` | `J` | Tafsir | Tafsir Al-Jalalain | Sifir Sadis & Mahasiswa | 6 |
| `mp-11` | `K` | Ushul Fiqih | Al-Waraqat & Mabadi' Awwaliyah | Sifir Sadis & Mahasiswa | 6 |
| `mp-12` | `L` | BMK | Bimbingan Membaca Kitab Fathul Qorib | Sifir Robi' - Mahasiswa | 26 |
| `mp-13` | `M` | Balaghoh | Jauharul Maknun (Ma'ani, Bayan, Badi') | Sifir Sadis | 6 |
| `mp-14` | `N` | Mantiq | As-Sullam Al-Munawraq | Sifir Sadis | 4 |
| `mp-15` | `O` | Tarikh | Khulashoh Nurul Yaqin | Mahasiswa | 2 |

---

## 2. Master 2: `absensi_kelas_madin` (Cuplikan 10 dari 39 Kelas Sifir PA/PI)
*Sumber Frontend:* `src/mocks/absensi.json` (`masterKelasMadin`, total 39 kelas Sifir Awal s/d Sadis & Mahasiswa).

| `id` | `nama` | `tingkat` | `gender` | `wali_kelas` (FK `guru`) | `ampu_mapel` | `no_wa` | `kuota` |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- | :---: |
| `km-01` | Sifir Awal A PA | Sifir Awal | `PA` | Ust. Anwaril Yunus | `true` | `0856-4531-2755` | 32 |
| `km-02` | Sifir Awal B PA | Sifir Awal | `PA` | Ust. M. Wahyu Amrulloh | `true` | `0856-4804-4862` | 32 |
| `km-03` | Sifir Awal C PA | Sifir Awal | `PA` | Ust. Mustaqim | `true` | `0856-4544-9471` | 32 |
| `km-04` | Sifir Awal D PA | Sifir Awal | `PA` | Ust. Sufyan Hadi | `true` | `0856-4526-8699` | 32 |
| `km-05` | Sifir Awal E PA | Sifir Awal | `PA` | Ust. Rifqi | `true` | `0857-3315-0953` | 32 |
| `km-06` | Sifir Awal F PI | Sifir Awal | `PI` | Ustd. Lilik Zuliyatin | `true` | `0857-0877-4556` | 32 |
| `km-07` | Sifir Awal G PI | Sifir Awal | `PI` | Ust. Ahmad Wasil | `true` | `0853-1460-3330` | 32 |
| `km-08` | Sifir Awal H PI | Sifir Awal | `PI` | Ustd. Siti Maf'udah | `true` | `0857-0449-0564` | 30 |
| `km-09` | Sifir Awal I PI | Sifir Awal | `PI` | Ust. Ahmad Bazi | `true` | `0858-7602-8856` | 30 |
| `km-10` | Sifir Awal J PI | Sifir Awal | `PI` | Ust. Rifqi | `true` | `0857-3315-0953` | 30 |

---

## 3. Master 3: `absensi_kelompok_belajar` (Lengkap 9 Kelompok Ngaji Subuh & Sore)
*Sumber Frontend:* `src/mocks/absensi.json` (`masterKelompokBelajar`).

| `id` | `nama` | `kategori` | `waktu_ngaji` | `pengampu` | `lokasi` | `kuota` | `mapel_aktif` |
| :--- | :--- | :--- | :---: | :--- | :--- | :---: | :--- |
| `kb-01` | Ngaji Subuh Tafsir & Hadits Putra | Ngaji Subuh | `SUBUH` | K.H. Muh. Ala'uddin | Serambi Utama Masjid Jami' | 40 | `["Tafsir","Akhlaq"]` |
| `kb-02` | Ngaji Subuh Fathul Qorib Putra | Kitab Kuning | `SUBUH` | Ust. H. Ainun Ni'am | Aula Asrama Putra Al-Fattah | 35 | `["Fiqih","BMK","Nahwu"]` |
| `kb-03` | Ngaji Subuh Tahfidz Al-Qur'an Putra | Tahfidz Al-Qur'an | `SUBUH` | Ust. Fadlu Ainul Izzi | Ruang Tahfidz Al-Ghazali | 25 | `["Tajwid","Tahaji"]` |
| `kb-04` | Ngaji Subuh Riyadlus Sholihin Putri | Ngaji Subuh | `SUBUH` | Bu Nyai Hj. Halimatus Sa'diyah | Musholla Asrama Putri Khadijah | 45 | `["Akhlaq","Tauhid"]` |
| `kb-05` | Ngaji Subuh Tahfidz & Tajwid Putri | Tahfidz Al-Qur'an | `SUBUH` | Ustd. Nurul Mufidah | Gedung Tahfidz Putri Lt. 1 | 30 | `["Tajwid","Tahaji"]` |
| `kb-06` | Ngaji Sore Tahsin & Pegon Putra | Ngaji Sore | `SORE` | Ust. Sufyan Hadi | Gedung Madin Putra R. 101 | 35 | `["Pego","Tahaji","Ibadah"]` |
| `kb-07` | Ngaji Sore Safinatun Najah Putra | Kitab Kuning | `SORE` | Ust. M. Wahyu Amrulloh | Serambi Selatan Masjid Jami' | 35 | `["Fiqih","Shorof"]` |
| `kb-08` | Ngaji Sore Tahsin & Pegon Putri | Ngaji Sore | `SORE` | Ustd. Lilik Zuliyatin | Aula Asrama Putri Khadijah | 35 | `["Pego","Tajwid"]` |
| `kb-09` | Ngaji Sore Akhlaqul Banat Putri | Madrasah Diniyah | `SORE` | Ustd. Ilmiyah | Musholla Komplek Aisyah Putri | 35 | `["Akhlaq","Ibadah","Fiqih"]` |

---

## 4. Master 4: `absensi_jadwal_pelajaran` & `absensi_jadwal_pelajaran_slot`
*Sumber Frontend:* `src/mocks/absensi.json` (`jadwalPelajaran`, contoh Dual Mapel + `susunan_kbm`).

```json
[
  {
    "id": "jp-01",
    "kode_mapel": "A",
    "mapel": "Tahaji",
    "mapel_2": "",
    "kelompok_jenjang": "Sifir Awal (PA & PI)",
    "guru_pa": "Ust. Ahmad Syaikhu",
    "guru_pi": "Ustd. Siti Maf'udah",
    "status": "AKTIF",
    "susunan_kbm": [
      { "hari": "Malam Ahad", "jam_ke": "I", "waktu": "19:30 - 20:15", "kelas_madin": "Sifir Awal A PA" },
      { "hari": "Malam Rabu", "jam_ke": "I", "waktu": "19:30 - 20:15", "kelas_madin": "Sifir Awal F PI" }
    ]
  },
  {
    "id": "jp-04",
    "kode_mapel": "D",
    "mapel": "Shorof",
    "mapel_2": "Nahwu",
    "kelompok_jenjang": "Sifir Awal - Tsalis",
    "guru_pa": "Ust. M. Wahyu Amrulloh",
    "guru_pi": "Ustd. Siti Maf'udah",
    "status": "AKTIF",
    "susunan_kbm": [
      { "hari": "Malam Sabtu", "jam_ke": "I", "waktu": "19:30 - 20:15", "kelas_madin": "Sifir Awal C PA" },
      { "hari": "Malam Sabtu", "jam_ke": "II", "waktu": "20:15 - 21:00", "kelas_madin": "Sifir Awal F PI" },
      { "hari": "Malam Ahad", "jam_ke": "II", "waktu": "20:15 - 21:00", "kelas_madin": "Sifir Tsani A PA" }
    ]
  }
]
```

---

## 5. Master 5 & 6: `absensi_jadwal_ngaji` & `absensi_jadwal_sholat`
*Sumber Frontend:* `src/mocks/absensi.json` (`jadwalNgaji` & `jadwalSholat`).

### A. Contoh `absensi_jadwal_ngaji` (Subuh & Sore)
| `id` | `waktu_sesi` | `hari_aktif` | `jam_mulai` | `jam_selesai` | `kelompok_belajar` | `pengampu` |
| :--- | :---: | :--- | :---: | :---: | :--- | :--- |
| `jn-01` | `SUBUH` | Sabtu - Kamis | `05:00` | `06:00` | Ngaji Subuh Tafsir & Hadits Putra | K.H. Muh. Ala'uddin |
| `jn-02` | `SUBUH` | Sabtu - Kamis | `05:00` | `06:00` | Ngaji Subuh Fathul Qorib Putra | Ust. H. Ainun Ni'am |
| `jn-06` | `SORE` | Sabtu - Kamis | `16:00` | `17:00` | Ngaji Sore Tahsin & Pegon Putra | Ust. Sufyan Hadi |

### B. Lengkap 3 Sesi `absensi_jadwal_sholat`
| `id` | `kode` | `nama` | `jam_buka_scan` | `batas_tepat_waktu` | `jam_tutup_scan` | `pengurus_pemantau` |
| :--- | :---: | :--- | :---: | :---: | :---: | :--- |
| `js-01` | `SUBUH` | Sholat Subuh Berjamaah | `04:05` | `04:30` | `05:00` | Ust. Zainul Arifin, Ust. Islahuddin, Ustd. Ilmiyah |
| `js-02` | `MAGHRIB` | Sholat Maghrib Berjamaah | `17:25` | `17:48` | `18:15` | Ust. Nando Qomaruddin, Ust. Rifqi, Ustd. Siti Maf'udah |
| `js-03` | `ISYA` | Sholat Isya' Berjamaah | `18:40` | `19:02` | `19:25` | Ust. Sulton Junaidi, Ust. M. Wahyu Amrulloh, Ustd. Lilik Zuliyatin |

---

## 6. Contoh Data Master: `absensi_users` (9 Akun / 6 Peran Operasional)
*Sumber Frontend:* `src/services/absensiService.js` (`DEFAULT_USERS_ABSENSI`).

| `id` | `username` | `nama` | `role` | `gender` | `mapel` / Tugas | `status` |
| :--- | :--- | :--- | :--- | :---: | :--- | :---: |
| `usr-abs-01` | `admin_it` | Abdullah Syauqillah, S.Kom. | `SUPERADMIN_IT` | `L` | Arsitektur Sistem & Database | `AKTIF` |
| `usr-abs-02` | `pengurus_madin` | Ust. M. Wahyu Amrulloh | `PENGURUS_ABSENSI` | `L` | Penjadwalan KBM & Alokasi Santri | `AKTIF` |
| `usr-abs-03` | `guru_fadlu` | Ust. Fadlu Ainul Izzi | `GURU_MADIN` | `L` | Tajwid & Fasholatan | `AKTIF` |
| `usr-abs-05` | `guru_lilik` | Ustd. Lilik Zuliyatin | `GURU_MADIN` | `P` | Akhlaq & Pegon | `AKTIF` |
| `usr-abs-07` | `ustadz_alauddin` | K.H. Muh. Ala'uddin | `USTADZ_NGAJI` | `L` | Tafsir Jalalain & Hadits Bukhari | `AKTIF` |
| `usr-abs-08` | `kepala_rusydi` | K.H. Moh. Rusydi | `KEPALA_MADIN` | `L` | Fathul Qorib & Supervisi KBM | `AKTIF` |
| `usr-abs-09` | `pos_sholat_anwar` | Ust. Anwaril Yunus | `PETUGAS_SHOLAT` | `L` | Pengawas Sholat Subuh, Maghrib, Isya | `AKTIF` |

---

## 7. Contoh Data: `absensi_perizinan`, `absensi_sholat_log`, & `absensi_pengaturan`

```json
{
  "absensi_pengaturan": {
    "id": 1,
    "toleransi_terlambat_menit": 15,
    "waktu_buka_presensi_menit": 25,
    "sanksi_alpha_berturut": "Panggilan Wali Santri & Takzir Lalaran Nadzom",
    "notifikasi_wali_santri": true,
    "metode_presensi": "QR_KTS_DAN_MANUAL"
  },
  "absensi_perizinan_sample": [
    {
      "id": "iz-001",
      "nomor_surat": "SIP/PPQ/2026/088",
      "santri_id": "mdn-020",
      "jenis_izin": "Izin Pulang Keluarga",
      "tanggal_mulai": "2026-11-16",
      "tanggal_kembali": "2026-11-19",
      "alasan": "Pernikahan kakak kandung di Lamongan",
      "penjemput": "Ayah Kandung",
      "no_hp_wali": "081234567890",
      "status": "DISETUJUI"
    }
  ],
  "absensi_sholat_log_sample": [
    {
      "id": "scan-01",
      "tanggal": "2026-11-20",
      "waktu_sholat": "SUBUH",
      "santri_id": "mdn-017",
      "kts_code": "KTS-PPQ-1532",
      "jam_scan": "04:21:14",
      "pos_perangkat": "Laptop Pos 1 - Serambi Masjid Putra",
      "status": "HADIR",
      "catatan": "Scan KTS tepat waktu"
    }
  ]
}
```
