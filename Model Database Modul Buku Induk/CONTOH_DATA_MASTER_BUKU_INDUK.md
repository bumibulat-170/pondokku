# CONTOH DATA MASTER (SAMPLE SEED DATA) - MODUL BUKU INDUK SANTRI
## Acuan Seeder Database & Testing API untuk Tim Backend

> **Fungsi Dokumen Ini:**
> Dokumen ini berisi **contoh isi data riil (Sample Master Data / Seeder)** untuk seluruh tabel master dan tabel induk pada **Modul Buku Induk (`BUKU_INDUK`)** agar tim backend mengetahui persis format isi, kode, tipe nilai, serta contoh relasi data yang dipakai di Frontend Pondok Pesantren Qomaruddin.
> *(Dataset lengkap versi JSON mentah juga tersedia di repositori frontend pada folder `src/mocks/buku-induk.json`, `src/mocks/santri-madin.json`, dan `src/mocks/guru.json`).*

---

## 1. Contoh Data Master: `users` (Master User Admin)
*Sumber Frontend:* `src/views/modules/buku-induk/master/MasterUserView.vue`

| `id` | `username` | `nama` | `email` | `role` | `role_label` | `status` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `usr-01` | `admin` | Abdullah Syauqillah, S.Kom. | `admin@institusi.sch.id` | `ADMIN` | Administrator Sistem | `AKTIF` |
| `usr-02` | `akademik` | Ustadzah Fatimah, M.Pd. | `fatimah@institusi.sch.id` | `STAF_AKADEMIK` | Petugas Buku Induk | `AKTIF` |
| `usr-03` | `psb_operator` | Ahmad Fauzi, S.Sos. | `fauzi.psb@institusi.sch.id` | `PETUGAS_PSB` | Panitia Pendaftaran PSB | `AKTIF` |
| `usr-04` | `pengasuh` | K.H. Abdullah Syukri, M.A. | `pengasuh@institusi.sch.id` | `PENGASUH` | Pimpinan & Pengasuh | `AKTIF` |

```json
[
  {
    "id": "usr-01",
    "username": "admin",
    "nama": "Abdullah Syauqillah, S.Kom.",
    "email": "admin@institusi.sch.id",
    "role": "ADMIN",
    "role_label": "Administrator Sistem",
    "status": "AKTIF"
  },
  {
    "id": "usr-02",
    "username": "akademik",
    "nama": "Ustadzah Fatimah, M.Pd.",
    "email": "fatimah@institusi.sch.id",
    "role": "STAF_AKADEMIK",
    "role_label": "Petugas Buku Induk",
    "status": "AKTIF"
  }
]
```

---

## 2. Contoh Data Master: `tahun_ajaran` (Master Tahun Ajaran)
*Sumber Frontend:* `src/views/modules/buku-induk/master/MasterTahunAjaranView.vue`

| `id` | `tahun` | `semester` | `tanggal_mulai` | `tanggal_selesai` | `status` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `th-01` | `2026/2027` | `Ganjil` | `2026-07-15` | `2026-12-20` | `AKTIF` |
| `th-02` | `2025/2026` | `Genap` | `2026-01-05` | `2026-06-25` | `SELESAI` |
| `th-03` | `2025/2026` | `Ganjil` | `2025-07-16` | `2025-12-22` | `SELESAI` |
| `th-04` | `2024/2025` | `Genap` | `2025-01-06` | `2025-06-24` | `SELESAI` |

```json
[
  {
    "id": "th-01",
    "tahun": "2026/2027",
    "semester": "Ganjil",
    "tanggal_mulai": "2026-07-15",
    "tanggal_selesai": "2026-12-20",
    "status": "AKTIF"
  },
  {
    "id": "th-02",
    "tahun": "2025/2026",
    "semester": "Genap",
    "tanggal_mulai": "2026-01-05",
    "tanggal_selesai": "2026-06-25",
    "status": "SELESAI"
  }
]
```

---

## 3. Contoh Data Master: `kamar_asrama` (Master 12 Kamar Asrama PA & PI)
*Sumber Frontend:* `src/views/modules/buku-induk/master/MasterKamarAsramaView.vue`

| `id` | `nama_kamar` | `gedung` | `gender_group` | `musyrif_nama` | `kuota` |
| :--- | :--- | :--- | :---: | :--- | :---: |
| `kmr-01` | Komplek Al-Fattah / Kamar A.01 | Gedung Asrama Putra Al-Fattah Lt. 1 | `PA` | Ustadz Zainal Abidin, S.Ag. | 12 |
| `kmr-02` | Komplek Al-Fattah / Kamar A.02 | Gedung Asrama Putra Al-Fattah Lt. 1 | `PA` | Ustadz Zainal Abidin, S.Ag. | 12 |
| `kmr-03` | Komplek Al-Ghazali / Kamar B.01 | Gedung Asrama Putra Al-Ghazali Lt. 1 | `PA` | Ustadz Hasan Basri, Lc. | 12 |
| `kmr-04` | Komplek Al-Ghazali / Kamar B.02 | Gedung Asrama Putra Al-Ghazali Lt. 2 | `PA` | Ustadz Hasan Basri, Lc. | 12 |
| `kmr-05` | Komplek Ibnu Rusyd / Kamar C.01 | Gedung Asrama Putra Ibnu Rusyd Lt. 1 | `PA` | Ustadz Nur Hidayat, S.Pd. | 12 |
| `kmr-06` | Komplek Ibnu Sina / Kamar C.02 | Gedung Asrama Putra Ibnu Sina Lt. 2 | `PA` | Ustadz Nur Hidayat, S.Pd. | 12 |
| `kmr-07` | Komplek Khadijah / Kamar D.01 | Gedung Asrama Putri Khadijah Lt. 1 | `PI` | Ustadzah Fatimah, M.Pd. | 12 |
| `kmr-08` | Komplek Khadijah / Kamar D.02 | Gedung Asrama Putri Khadijah Lt. 2 | `PI` | Ustadzah Fatimah, M.Pd. | 12 |
| `kmr-09` | Komplek Aisyah / Kamar E.01 | Gedung Asrama Putri Aisyah Lt. 1 | `PI` | Ustadzah Aminah, S.Pd.I. | 12 |
| `kmr-10` | Komplek Aisyah / Kamar E.02 | Gedung Asrama Putri Aisyah Lt. 2 | `PI` | Ustadzah Aminah, S.Pd.I. | 12 |
| `kmr-11` | Komplek Fatimah / Kamar F.01 | Gedung Asrama Putri Fatimah Lt. 1 | `PI` | Ustadzah Nurul Izzah, S.Si. | 12 |
| `kmr-12` | Komplek Maryam / Kamar F.02 | Gedung Asrama Putri Maryam Lt. 2 | `PI` | Ustadzah Nurul Izzah, S.Si. | 12 |

---

## 4. Contoh Data Master: `guru` (Cuplikan 10 dari 89 Dewan Guru / Asatidz)
*Sumber Frontend:* `src/mocks/guru.json` (total 89 data siap impor).

| `id` | `kode_guru` | `nip` | `nama` | `jenis_kelamin` | `jabatan` | `mapel_utama` | `total_jam` | `status` |
| :--- | :---: | :--- | :--- | :---: | :--- | :--- | :---: | :---: |
| `gr-01` | `AL` | `PPQ-MDN-001` | K.H. Muh. Ala'uddin | `L` | Dewan Masyayikh & Pengampu Madin | Tafsir | 4 | `AKTIF` |
| `gr-02` | `AT` | `PPQ-MDN-002` | K.H. Ali Musthofa | `L` | Dewan Masyayikh & Pengampu Madin | Fiqih | 2 | `AKTIF` |
| `gr-03` | `AA` | `PPQ-MDN-003` | K.H. Asnafi Arif | `L` | Dewan Masyayikh & Pengampu Madin | Ushul Fiqih, Fiqih | 4 | `AKTIF` |
| `gr-04` | `AN` | `PPQ-MDN-004` | K.H. Abdul Qodir | `L` | Dewan Masyayikh & Pengampu Madin | Tauhid | 4 | `AKTIF` |
| `gr-05` | `AW` | `PPQ-MDN-005` | Ust. Abd. Wajid | `L` | Guru Pengampu Madin | Akhlaq, Nahwu | 6 | `AKTIF` |
| `gr-06` | `IM` | `PPQ-MDN-006` | Ust. Imam Bashori | `L` | Guru Pengampu Madin | BMK, Tauhid, Nahwu | 10 | `AKTIF` |
| `gr-07` | `IS` | `PPQ-MDN-007` | Ust. Ahmad Isa | `L` | Guru Pengampu & Badal Madin | Shorof, Tahaji, Pego | 10 | `AKTIF` |
| `gr-08` | `RH` | `PPQ-MDN-008` | Ust. Abd. Rahman | `L` | Guru Pengampu & Badal Madin | Shorof | 10 | `AKTIF` |
| `gr-09` | `NI` | `PPQ-MDN-009` | Ust. H. Ainun Ni'am | `L` | Wali Kelas Sifir Tsani F & Khomis D | Nahwu, Shorof | 10 | `AKTIF` |
| `gr-10` | `MH` | `PPQ-MDN-010` | Ust. H. Masykuri Hasan | `L` | Guru Pengampu Madin | Tajwid | 6 | `AKTIF` |

---

## 5. Contoh Data Pokok: `santri`, `santri_orang_tua`, dan `santri_prestasi`
*Sumber Frontend:* `src/mocks/buku-induk.json` (26 santri detail) & `src/mocks/santri-madin.json` (52 santri Madin).

### A. Ringkasan Contoh Baris `santri` (Mencakup Kategori `VIP`, `REGULER`, `BIASA`)
| `id` | `nomor_induk` | `kts_code` | `nama_lengkap` | `L/P` | `kategori_santri` | `kelas_madin` | `kamar_pondok` | `status` |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- | :---: |
| `bi-1000` | `2026000` | `KTS-PPQ-2026000` | AFANIN HURIYAH HUWAIDA | `P` | `VIP` | Sifir Awal F PI | Komplek Khadijah / Kamar D.01 | `AKTIF` |
| `bi-1001` | `2026001` | `KTS-PPQ-2026001` | AHMAD SYAFIQ FIRJATULLAH | `L` | `REGULER` | Sifir Awal A PA | Komplek Al-Fattah / Kamar A.01 | `AKTIF` |
| `mdn-001` | `2501` | `KTS-PPQ-2501` | ABDUL HANIF AWINDRA PUTRA | `L` | `REGULER` | Sifir Awal A PA | Komplek Al-Fattah / Kamar A.01 | `AKTIF` |
| `mdn-009` | `2509` | `KTS-PPQ-2509` | MUHAMMAD SYARIFUDDIN | `L` | `BIASA` | Sifir Awal C PA | Non-Mukim (Santri Kalong) | `AKTIF` |

### B. Contoh Payload Lengkap 1 Record Santri + Orang Tua + Prestasi (JSON Seeder)
```json
{
  "santri": {
    "id": "bi-1000",
    "nomor_induk": "2026000",
    "kts_code": "KTS-PPQ-2026000",
    "no_registrasi": "REG2026001",
    "nisn": "0159627796",
    "nik": "3525104404150001",
    "nomor_kk": "3525101007140002",
    "nama_lengkap": "AFANIN HURIYAH HUWAIDA",
    "jenis_kelamin": "P",
    "tempat_lahir": "Gresik",
    "tanggal_lahir": "2015-04-24",
    "anak_ke": 2,
    "jumlah_saudara": 2,
    "kewarganegaraan": "Indonesia (WNI)",
    "negara": "Indonesia",
    "tempat_tinggal": "Bersama Orang Tua",
    "transportasi": "Mobil Pribadi",
    "no_whatsapp": "081217629545",
    "riwayat_sakit": "TIDAK ADA",
    "alamat": "Perum GSR blok D2/16 RT 02 RW 24",
    "rt": "002",
    "rw": "024",
    "dusun": "Suci",
    "desa": "Suci",
    "kecamatan": "Manyar",
    "kabupaten": "Gresik",
    "provinsi": "Jawa Timur",
    "kode_pos": "61151",
    "kategori_santri": "VIP",
    "sekolah_asal_kategori": "Lainnya",
    "sekolah_asal": "UPT SDN 47 GRESIK",
    "tahun_lulus": "2026",
    "sekolah_tujuan": "MTs Assa'adah II",
    "kelas_madin_id": "km-06",
    "kelompok_belajar_id": "kb-08",
    "kamar_asrama_id": "kmr-07",
    "status_mondok": "Mondok (Santri Mukim)",
    "tahun_masuk": "2026",
    "status": "AKTIF",
    "jenis_pendaftaran": "Siswa Baru",
    "gelombang": "Gelombang Inden 2027/2028",
    "hafalan_quran": "Ya",
    "jumlah_juz": 2
  },
  "santri_orang_tua": {
    "santri_id": "bi-1000",
    "nama_ayah": "MASHURI",
    "nik_ayah": "3517070406750003",
    "tempat_lahir_ayah": "Jombang",
    "tanggal_lahir_ayah": "1975-06-04",
    "telepon_ayah": "081217629545",
    "status_ayah": "Masih Hidup",
    "pekerjaan_ayah": "Karyawan Swasta",
    "pendidikan_ayah": "SLTA / Sederajat",
    "penghasilan_ayah": "Rp. 2.000.000 - Rp. 4.999.999",
    "nama_ibu": "NUR QOMARIAH",
    "nik_ibu": "3517077005820005",
    "tempat_lahir_ibu": "Sidoarjo",
    "tanggal_lahir_ibu": "1982-05-30",
    "telepon_ibu": "089676058662",
    "status_ibu": "Masih Hidup",
    "pekerjaan_ibu": "Ibu Rumah Tangga",
    "pendidikan_ibu": "SLTA / Sederajat",
    "penghasilan_ibu": "Tidak Berpenghasilan",
    "status_wali": "Sama dengan orang tua",
    "nama_wali": "MASHURI",
    "telepon_wali": "081217629545",
    "email_wali": "afanin.huwaida@gmail.com"
  },
  "santri_prestasi": [
    {
      "santri_id": "bi-1000",
      "jenis": "Lain-lain",
      "tingkat": "Kabupaten",
      "nama": "JUARA 1 LOMBA HAFALAN DOA KATEGORI SD KELAS ATAS",
      "tahun": "2022",
      "penyelenggara": "RAMAYANA GRESIK"
    },
    {
      "santri_id": "bi-1000",
      "jenis": "Sains",
      "tingkat": "Provinsi",
      "nama": "JUARA HARAPAN 1 OLIMPIADE SAINS KATEGORI SD",
      "tahun": "2023",
      "penyelenggara": "STAR GEMILANG EVENT ORGANIZER"
    }
  ]
}
```

---

## 6. Contoh Data Riwayat: `santri_mutasi` & `santri_riwayat_status`
*Sumber Frontend:* `src/services/bukuIndukService.js` (`localMutasi`) & `src/views/modules/buku-induk/set-data/SetDataStatusView.vue`.

### A. Contoh `santri_mutasi`
| `id` | `nomor_surat` | `santri_id` | `jenis_mutasi` | `tanggal_mutasi` | `sekolah_asal / tujuan` | `alasan` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `mut-001` | `421.3/088/PONDOK/2025` | `bi-1003` | `MUTASI_KELUAR` | `2025-01-15` | Tujuan: SMA Negeri 1 Surabaya | Mengikuti domisili kepindahan orang tua ke luar kota |
| `mut-002` | `421.3/014/PONDOK/2025` | `mdn-017` | `MUTASI_MASUK` | `2025-07-20` | Asal: Ponpes Al-Hikmah Lamongan | Melanjutkan jenjang diniyah dan sekolah formal di PP. Qomaruddin |

### B. Contoh `santri_riwayat_status`
| `id` | `santri_id` | `status_awal` | `status_sekarang` | `tanggal_sk` | `nomor_sk` |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `st-01` | `bi-1001` | `MENUNGGU` | `AKTIF` | `2026-07-15` | `SK-DIR/081/2026` |
| `st-02` | `bi-1003` | `AKTIF` | `MUTASI_KELUAR` | `2026-01-15` | `421.3/088/PONDOK/2026` |
| `st-03` | `bi-1010` | `AKTIF` | `LULUS` | `2026-06-20` | `SK-LULUS/099/2026` |
