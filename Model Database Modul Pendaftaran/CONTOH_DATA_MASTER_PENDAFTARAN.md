# CONTOH DATA MASTER (SAMPLE SEED DATA) - MODUL PENDAFTARAN (PSB)
## Acuan Seeder Database & Testing API untuk Tim Backend

> **Fungsi Dokumen Ini:**
> Berisi **contoh isi data riil (Sample Master Data / Seeder)** untuk seluruh tabel master, pengaturan, calon pendaftar, berkas persyaratan, dan CMS Landing Page pada **Modul Pendaftaran (`PENDAFTARAN` / PSB)** yang diambil langsung dari kode frontend.
> *(Dataset lengkap 21 calon santri versi JSON tersedia di `src/mocks/pendaftaran.json`, dan seluruh blok CMS bawaan tersedia di `src/stores/landingPageCmsStore.js`).*

---

## 1. Contoh Data Master: `psb_tahun_ajaran`
*Sumber Frontend:* `src/views/modules/pendaftaran/PengaturanSpmbView.vue` (Tab `tahun-ajaran`).

| `id` | `nama` | `is_active` | `status` | `keterangan` |
| :--- | :--- | :---: | :--- | :--- |
| `ta-2728` | `2027/2028` | `true` | Aktif Berjalan | Tahun ajaran reguler untuk penerimaan santri baru saat ini. |
| `ta-2627` | `2026/2027` | `false` | Selesai / Diarsipkan | Arsip periode pendaftaran tahun ajaran 2026/2027. |
| `ta-2526` | `2025/2026` | `false` | Arsip | Data historis penerimaan santri baru tahun ajaran 2025/2026. |

---

## 2. Contoh Data Master: `psb_gelombang`
*Sumber Frontend:* `src/views/modules/pendaftaran/PengaturanSpmbView.vue` (Tab `gelombang`).

| `id` | `psb_tahun_ajaran_id` | `nama` | `tanggal_mulai` | `tanggal_selesai` | `kuota` | `biaya_pendaftaran` | `status` |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `gel-inden` | `ta-2728` | Inden 2027-2028 | `2026-11-01` | `2027-01-31` | 100 | `250000` | `BUKA` |
| `gel-1` | `ta-2728` | Gelombang 1 Reguler | `2027-02-01` | `2027-04-30` | 150 | `300000` | `AKAN DIBUKA` |
| `gel-2` | `ta-2728` | Gelombang 2 Tambahan | `2027-05-01` | `2027-06-30` | 50 | `350000` | `TUTUP` |

```json
[
  {
    "id": "gel-inden",
    "psb_tahun_ajaran_id": "ta-2728",
    "nama": "Inden 2027-2028",
    "tanggal_mulai": "2026-11-01",
    "tanggal_selesai": "2027-01-31",
    "kuota": 100,
    "biaya_pendaftaran": 250000,
    "status": "BUKA",
    "deskripsi": "Jalur inden prioritas khusus santri mukim dengan potongan infak pendaftaran."
  }
]
```

---

## 3. Contoh Data Master: `psb_pengaturan` & `psb_status_logs`
*Sumber Frontend:* `PengaturanSpmbView.vue` (Tab `status`).

```json
{
  "psb_pengaturan": {
    "id": 1,
    "is_open": true,
    "psb_tahun_ajaran_id": "ta-2728",
    "gelombang_aktif_id": "gel-inden",
    "tgl_mulai": "2026-11-01",
    "tgl_selesai": "2027-01-31",
    "pesan_pengumuman": "Pendaftaran Santri Baru Tahun Ajaran 2027/2028 Jalur Inden telah dibuka resmi."
  },
  "psb_status_logs": [
    {
      "id": "log-1",
      "tanggal": "2026-11-01",
      "jenis": "Pembukaan Pendaftaran",
      "status": "DIBUKA",
      "keterangan": "Pembukaan resmi pendaftaran santri baru Jalur Inden 2027/2028."
    },
    {
      "id": "log-2",
      "tanggal": "2026-10-15",
      "jenis": "Penetapan Kuota & Biaya",
      "status": "UPDATE",
      "keterangan": "Penetapan kuota 240 santri dan jadwal tes seleksi masuk."
    }
  ]
}
```

---

## 4. Contoh Data Master: `psb_kegiatan` (Agenda Seleksi) & `psb_dokumen_template`
*Sumber Frontend:* `PengaturanSpmbView.vue` (Tab `kegiatan` & `informasi`).

### A. `psb_kegiatan`
| `id` | `nama` | `rentang_tanggal` | `lokasi` | `status` |
| :--- | :--- | :--- | :--- | :---: |
| `keg-1` | Pendaftaran Online & Verifikasi Berkas | `01 Nov 2026 - 31 Jan 2027` | Portal Online PSB | `SEDANG BERJALAN` |
| `keg-2` | Tes Potensi Akademik (CBT Online) | `07 Feb 2027` | Lab Komputer MTs Assa'adah II | `TERJADWAL` |
| `keg-3` | Ujian Baca Kitab & Tahfidz Al-Qur'an | `08 Feb 2027` | Aula Utama Pondok | `TERJADWAL` |
| `keg-4` | Wawancara Calon Santri & Orang Tua | `08 Feb 2027` | Ruang Tamu & Asrama | `TERJADWAL` |
| `keg-5` | Pengumuman Kelulusan Akhir | `15 Feb 2027` | Website Resmi PSB | `TERJADWAL` |
| `keg-6` | Daftar Ulang & Pengambilan Seragam | `16 Feb - 28 Feb 2027` | Sekretariat Panitia | `TERJADWAL` |

### B. `psb_dokumen_template`
| `id` | `judul` | `format_file` | `ukuran_file` | `deskripsi` |
| :--- | :--- | :---: | :---: | :--- |
| `tpl-1` | Surat Pernyataan Kesanggupan Mondok & Patuh Tata Tertib | `PDF / DOCX` | `145 KB` | Wajib ditandatangani di atas meterai Rp10.000 oleh calon santri dan wali. |
| `tpl-2` | Formulir Surat Keterangan Sehat dari Faskes / Dokter | `PDF` | `98 KB` | Format standar pemeriksaan kesehatan fisik dari faskes terdekat. |
| `tpl-3` | Buku Panduan Pendaftaran & Alur Seleksi Masuk Santri Baru | `PDF` | `2.4 MB` | Petunjuk teknis mulai pembuatan akun hingga jadwal daftar ulang. |
| `tpl-4` | Format Pakta Integritas Wali Santri | `PDF / DOCX` | `112 KB` | Pakta integritas wali santri dalam mendukung kedisiplinan pondok. |

---

## 5. Contoh Data: `psb_akun_pendaftar` (Akun Portal Calon Santri)
*Sumber Frontend:* `src/views/modules/pendaftaran/AkunPendaftarView.vue`

| `id` | `username` (NIK) | `nama_lengkap` | `nisn` | `no_wa` | `status` |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `acc-001` | `3525106606130002` | AQILAH PUTRI ASY SYIFAH | `3130003981` | `083830250483` | `AKTIF` |
| `acc-002` | `3525094405140001` | NUR ANDINI AZZAHRAH | `0146657897` | `081234567891` | `AKTIF` |
| `acc-005` | `3525062208130001` | ACHMAD DANI SAPUTRA | `0139987211` | `081345678901` | `BELUM AKTIVASI` |
| `acc-006` | `3525114909130004` | NAILA ZULFA AZKADINA | `0137781203` | `087812340987` | `TERKUNCI` |

---

## 6. Contoh Data: `psb_pendaftar` & 5 Berkas `psb_pendaftar_dokumen`
*Sumber Frontend:* `src/mocks/pendaftaran.json` & `PortalSantriView.vue`.

```json
{
  "psb_pendaftar": {
    "id": "reg-2026-000",
    "no_registrasi": "REG2026001",
    "gelombang_id": "gel-inden",
    "nik": "3525104404150001",
    "nisn": "0159627796",
    "nomor_kk": "3525101007140002",
    "nama_lengkap": "AFANIN HURIYAH HUWAIDA",
    "jenis_kelamin": "P",
    "tempat_lahir": "Gresik",
    "tanggal_lahir": "2015-04-24",
    "alamat": "Perum GSR blok D2/16 RT 02 RW 24",
    "desa": "Suci",
    "kecamatan": "Manyar",
    "kabupaten": "Gresik",
    "provinsi": "Jawa Timur",
    "sekolah_asal": "UPT SDN 47 GRESIK",
    "tahun_lulus": "2026",
    "sekolah_tujuan": "MTs Assa'adah II",
    "status_mondok": "Mondok (Santri Mukim)",
    "program_pesantren": "Madrasah Diniyah (Madin) Reguler + Sekolah Formal",
    "nama_ayah": "MASHURI",
    "nama_ibu": "NUR QOMARIAH",
    "telepon_wali": "081217629545",
    "status_verifikasi": "TERVERIFIKASI",
    "tanggal_daftar": "2026-01-24",
    "migrated_santri_id": "bi-1000"
  },
  "psb_pendaftar_dokumen": [
    { "kode_dokumen": "doc-kk", "nama_dokumen": "Kartu Keluarga (KK)", "file_name": "KK_3525101007140002.pdf", "file_format": "PDF", "file_size_kb": 840, "status": "TERUNGGAH" },
    { "kode_dokumen": "doc-akta", "nama_dokumen": "Akta Kelahiran Calon Santri", "file_name": "AKTA_Afanin_Huriyah_Huwaida.pdf", "file_format": "PDF", "file_size_kb": 1120, "status": "TERUNGGAH" },
    { "kode_dokumen": "doc-skl", "nama_dokumen": "Ijazah / Surat Keterangan Lulus (SKL)", "file_name": "SKL_UPT_SDN_47_GRESIK.pdf", "file_format": "PDF", "file_size_kb": 650, "status": "TERUNGGAH" },
    { "kode_dokumen": "doc-foto", "nama_dokumen": "Pas Foto 3x4 Calon Santri", "file_name": "FOTO_3525104404150001.jpg", "file_format": "JPG", "file_size_kb": 420, "status": "TERUNGGAH" },
    { "kode_dokumen": "doc-pembayaran", "nama_dokumen": "Bukti Pembayaran & Formulir Online", "file_name": "Formulir_Resmi_PSB_2026.pdf", "file_format": "PDF", "file_size_kb": 512, "status": "TERUNGGAH" }
  ]
}
```

---

## 7. Contoh Data Master CMS: `psb_cms_pengaturan`, `psb_cms_items`, `psb_cms_testimoni`
*Sumber Frontend:* `src/stores/landingPageCmsStore.js`.

```json
{
  "psb_cms_items_sample": [
    {
      "id": "prog-1",
      "section_type": "PROGRAM",
      "judul": "Madrasah Diniyah (Madin) Wustho & 'Ulya",
      "deskripsi": "Kurikulum salaf berjenjang mempelajari Nahwu, Sharaf, Fiqih Syafi'i, Tafsir Jalalain, Hadits, dan Tasawuf.",
      "meta_json": { "icon": "BookOpen", "color": "emerald" },
      "urutan": 1
    },
    {
      "id": "fas-1",
      "section_type": "FASILITAS",
      "judul": "Masjid Jami' Qomaruddin",
      "deskripsi": "Pusat ibadah shalat berjamaah 5 waktu, pengajian kitab akbar, wirid & manaqib",
      "meta_json": { "icon": "Building", "color": "emerald" },
      "urutan": 1
    },
    {
      "id": "faq-1",
      "section_type": "FAQ",
      "judul": "Bagaimana cara mendaftar santri baru di Pondok Pesantren Qomaruddin?",
      "deskripsi": "Pendaftaran dapat dilakukan mandiri melalui website atau langsung ke Sekretariat PSB di Sampurnan, Bungah, Gresik (07.30 - 15.00 WIB).",
      "urutan": 1
    }
  ],
  "psb_cms_testimoni_sample": [
    {
      "id": "testi-1",
      "nama": "H. Ahmad Muzakki, Lc., M.Hum.",
      "angkatan": "Alumni 2012, Dosen & Peneliti",
      "teks": "Belajar di PP. Qomaruddin membentuk ketajaman memahami teks kitab kuning sekaligus akhlaq tawadhu.",
      "rating": 5,
      "sumber": "ADMIN_CMS",
      "is_published": true
    }
  ]
}
```
