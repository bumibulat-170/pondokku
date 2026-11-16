# DOKUMEN HANDOVER AI (AI_HANDOVER.md)
# SISTEM INFORMASI BUKU INDUK & PENERIMAAN SANTRI BARU (PSB)
# PONDOK PESANTREN QOMARUDDIN (BUNGAH, GRESIK)

> **PENTING UNTUK ASISTEN AI BERIKUTNYA**:  
> Harap baca dokumen ini secara menyeluruh sebelum membuat perubahan apa pun pada kode sumber. Dokumen ini adalah panduan operasional lengkap mengenai status proyek, aturan arsitektur, konvensi antarmuka (Design System), riwayat instruksi user, dan protokol kerja multi-repository yang wajib dipatuhi.

---

## 1. IKHTISAR SISTEM & IDENTITAS LEMBAGA

- **Nama Institusi**: Pondok Pesantren Qomaruddin (Sampurnan, Bungah, Gresik, Jawa Timur).
- **Domain Aplikasi**: Sistem Informasi Terpadu berbasis Web (SPA + PWA) yang mengintegrasikan:
  1. **Buku Induk Santri**: Modul administrasi santri, mutasi, data asrama, kelompok belajar, dewan guru, tahun ajaran, dan status santri.
  2. **Penerimaan Santri Baru (PSB)**:
     - **Landing Page Publik PSB** (`/pendaftaran`): Media informasi publik interaktif, profil pesantren, keunggulan, fasilitas, prestasi, alur pendaftaran, dan FAQ.
     - **Portal Calon Santri** (`/portal-santri`): Antarmuka pendaftar/wali santri untuk melengkapi formulir bertahap, mengunggah dokumen/berkas, memantau hasil verifikasi, dan mencetak bukti tanda terima.
     - **Verifikasi & Seleksi PSB** (`/modules/pendaftaran/verifikasi`): Modul staf panitia untuk memvalidasi berkas, mengubah status pendaftar, dan memigrasikan data calon santri langsung menjadi Data Pokok Buku Induk.
     - **CMS Landing Page** (`/modules/pendaftaran/cms`): Panel admin untuk menyesuaikan konten publik, kuota, periode gelombang, dan pengumuman.

---

## 2. ATURAN KERJA & WORKSPACE SYNCHRONIZATION (WAJIB DIPATUHI)

Proyek ini dikembangkan menggunakan git worktree terisolasi. Setiap perubahan kode **WAJIB** disinkronkan ke direktori kerja utama developer riil:

- **Worktree Pengembangan (Tempat Agent Bekerja)**:  
  `C:\Users\Nobita\.gemini\antigravity\worktrees\Buku Induk Pondok\update_documentation_structure`  
  (Branch aktif: `update_documentation_structure`)
- **Direktori Proyek Nyata Developer (Real Dev Directory)**:  
  `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok`  
  (Branch aktif: `master` dan `main`)

### Protokol Wajib Setiap Selesai Mengedit File:
1. **Verifikasi Build**:
   ```bash
   npm run build
   ```
   Pastikan exit code 0 tanpa error kompilasi Vite/Vue.
2. **Salin File ke Real Dev Project**:
   Gunakan PowerShell `Copy-Item -Path "..." -Destination "D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok\..." -Force` untuk setiap file yang diedit/dibuat baru.
3. **Git Commit & Push**:
   - Di Real Dev Directory:
     ```powershell
     git -C "D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok" add <files>
     git -C "D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok" commit -m "..."
     git -C "D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok" push origin master
     git -C "D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok" push origin master:main
     ```
   - Di Worktree:
     ```powershell
     git add <files>
     git commit -m "..."
     git push origin update_documentation_structure
     ```

---

## 3. TECH STACK UTAMA

| Bagian | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Framework** | Vue 3 (Composition API) | Menggunakan `<script setup>` secara murni |
| **Build Tool** | Vite 6.x + PWA | Menggunakan `vite-plugin-pwa` |
| **CSS Framework** | Tailwind CSS 3.x | Utilitas tata letak responsif |
| **UI Components** | DaisyUI 4.x | Komponen base (themes: light, dark, emerald, dll) |
| **State Management**| Pinia | `appStore`, `authStore`, `landingPageCmsStore`, dll |
| **Routing** | Vue Router 4.x | History mode, dynamic auth & role guards |
| **Icons** | Lucide Vue Next | `lucide-vue-next` (impor eksplisit per komponen) |
| **Typography** | Plus Jakarta Sans / Inter | Font korporat modern & berwibawa |

---

## 4. STANDAR UI & DESIGN SYSTEM (ANTI-SLOP GUIDELINES)

> **ATURAN KERAS DESIGN SYSTEM**:
> Jangan membuat tag mentah `<button>` dengan inline class bertumpuk secara liar. Gunakan **Base Components** yang telah disediakan di `src/components/base/`.

### A. Katalog Base Components (`src/components/base/`)
1. **`BaseButton`** (`BaseButton.vue`):
   - Variant: `primary`, `secondary`, `accent`, `neutral`, `ghost`, `outline`, `error`, `success`.
   - Size: `xs`, `sm`, `md`, `lg`.
   - Mendukung prop `loading`, `block`, `disabled`, dan slot ikon `#icon-left`, `#icon-right`.
2. **`BaseBadge`** (`BaseBadge.vue`):
   - Untuk status pendaftar, tag kategori, lencana info, atau indikator verifikasi.
3. **`BaseCard`** (`BaseCard.vue`):
   - Wadah kontainer konten. Selalu memiliki border tegas (`border-base-300`), surface solid, dan padding proporsional.
4. **`BaseInput` & `BaseSelect`** (`BaseInput.vue`, `BaseSelect.vue`):
   - Untuk seluruh field formulir pendaftaran dan filter tabel. Lengkap dengan label, hint, status error, dan slot ikon.
5. **`BaseModal`** (`BaseModal.vue`):
   - Untuk semua pop-up konfirmasi, ganti password, modal tambah data, atau dialog aksi.
6. **`BaseTable`** (`BaseTable.vue`):
   - Komponen tabel terpadu dengan pagination, skeleton loading, custom slots, dan horizontal scrolling otomatis.

### B. Palet Token Warna
- `primary`: `#0d9488` (Teal khas Pesantren Qomaruddin)
- `secondary`: `#0284c7` (Sky Blue)
- `accent`: `#f59e0b` (Amber Gold)
- `neutral`: `#1e293b` (Slate Dark)
- `base-100`: Permukaan kartu (putih bersih di light mode, slate gelap di dark mode).
- `base-200`: Latar belakang aplikasi (`#f8fafc` / `#f1f5f9`).
- `base-300`: Garis batas / border tegas (`#cbd5e1` / `#94a3b8`) untuk nuansa korporat terstruktur.

### C. Prinsip Anti-AI Slop
- **Dilarang menggunakan tanda em dash (`—`)**. Gunakan tanda hubung biasa (`-`), kurung, atau titik dua.
- **Dilarang memakai borderless flat cards** di light mode. Kartu wajib memiliki batas visual (`border border-base-300`).
- **Jarak & Breathing Room**: Teks tidak boleh berdempetan (*mepet*) dengan dinding kartu. Berikan padding minimal `px-4 py-3.5` atau `p-5 sm:p-6`.
- **Mode Malam (Dark Mode) yang Berkarakter**:
  - Mode malam **tidak boleh** hanya sekadar mengubah background putih menjadi hijau tua lumut yang kusam.
  - Gunakan palet **Midnight Deep Obsidian** (`from-[#09151c] via-[#0c1f27] to-[#050f14]`) dengan aksen teks gradient (`from-emerald-300 via-teal-200 to-cyan-300`) dan tombol CTA neon glowing (`from-emerald-400 to-teal-500`).

---

## 5. FITUR-FITUR UTAMA & ARSITEKTUR YANG SUDAH SELESAI

### 1. Landing Page Publik PSB (`src/views/modules/pendaftaran/LandingPageView.vue`)
- **Rute**: `/pendaftaran`
- **Hero & Overlapping Stats Banner**:
  - Hero light mode bertema hijau zamrud pesantren, dark mode bertema obsidian midnight.
  - Kartu "Ringkasan Pendaftaran" frosted glass dengan jam operasional, tahun ajaran, dan link WhatsApp resmi.
  - Kartu banner statistik (Total Pendaftar, Kapasitas Kuota, Sisa Kuota, Jalur Pendaftaran, Unit Pendidikan) menempel langsung di bibir bawah hero menggunakan `-mt-14 sm:-mt-20` tanpa rongga kosong yang menganga.
  - Animasi penghitung angka (counter) interaktif saat di-scroll.
- **Bagian Konten Lengkap**:
  - Visi & Misi Pondok Pesantren Qomaruddin.
  - Keunggulan Kepesantrenan (Salaf-Modern, Ulul Albab, Sanad Keilmuan, Bahasa Asing).
  - Program Pendidikan & Madrasah Diniyah.
  - Fasilitas & Keseharian Santri (jadwal kegiatan 24 jam).
  - Prestasi Santri & Trophy Showcase.
  - Testimoni Alumni & Wali Santri (termasuk form modal tambah testimoni baru langsung dari publik).
  - Alur Penerimaan Santri Baru (PSB) 5 langkah mudah.
  - Fitur Cek Status Pendaftaran instan menggunakan Nomor Registrasi atau NIK.
  - FAQ Akordeon & Banner CTA Pendaftaran.

### 2. Portal Calon Santri (`src/views/modules/pendaftaran/PortalSantriView.vue`)
- **Rute**: `/portal-santri`
- **Desain Seragam dengan Modul Admin**:
  - Header terpadu: Badge "Calon Santri", Date pill, Dark mode toggle, Demo account switcher, dan Avatar profile dropdown.
  - Menu Profil: Sudah dibersihkan dari label sekolah ganda dan link redundant; kini dilengkapi tombol **"Ganti Password"** dan **"Keluar ke Beranda"**.
  - Bagian profil samping bawah kiri yang redundan telah dihilangkan agar layout lapang dan fokus.
- **Formulir Pengisian Data Santri (Terintegrasi ke Format Buku Induk)**:
  - Disertai **Petunjuk Pengisian** yang jelas di bagian atas formulir.
  - Pembagian seksi formulir:
    1. **Data Diri Santri**: Nama lengkap, Tempat Tanggal Lahir, NISN, NIK, No KK, Alamat Lengkap, RT/RW, Dusun, Kelurahan, Kecamatan, Kode Pos, Kewarganegaraan, Tempat Tinggal, Moda Transportasi, Sekolah Asal, Anak Ke-, Jumlah Saudara, Nomor WhatsApp.
    2. **Data Registrasi**: Jenis Pendaftaran (Siswa Baru / Pindahan), Hafalan Al-Qur'an (Pilihan Ya/Tidak beserta jumlah juz).
    3. **Data Prestasi**: Tabel input dinamis (Jenis, Tingkat, Nama Kejuaraan, Tahun, Penyelenggara) yang opsional dapat dikosongkan.
    4. **Upload Dokumen / Berkas Persyaratan**: Petunjuk upload berkas persyaratan valid (format PDF, JPG, JPEG, PNG, max 2MB) untuk KK, Akta Kelahiran, Ijazah/SKL, dan Pas Foto.
  - Formulir ini dirancang agar strukturnya sinkron langsung dengan data tabel santri pada modul Buku Induk.
  - Dilengkapi fitur **Cetak Formulir** dan **Cetak Tanda Terima Formulir**.

### 3. Modul Verifikasi Pendaftar & Seleksi Berkas (`src/views/modules/pendaftaran/VerifikasiPendaftarView.vue`)
- **Rute**: `/modules/pendaftaran/verifikasi`
- **Fitur**:
  - Rekap metrik (Total Masuk, Menunggu Verifikasi, Telah Dimigrasi ke Buku Induk).
  - Pencarian multi-kriteria dan filter status (`MENUNGGU`, `TERVERIFIKASI`, `DITOLAK`).
  - Mode Dossier Lembar Verifikasi Santri (tampilan berkas lengkap ala map dossier Buku Induk).
  - Aksi dropdown: Detail, Print Formulir, Print Tanda Terima, Edit, Edit Status, dan Hapus.
  - Tombol migrasi otomatis data calon santri yang lolos verifikasi langsung ke database Buku Induk.

### 4. Responsivitas Header & Dropdown Popover (`src/components/layout/AppHeader.vue`)
- **Penanganan Mobile Dropdown**:
  - Dropdown Notifikasi pada layar HP menggunakan kelas `.notification-dropdown-box` yang diproteksi dengan CSS media query `@media (max-width: 639px)` (`position: fixed !important`, `left: 0.75rem`, `right: 0.75rem`, `max-width: 24rem`, `margin: 0 auto`, `inset-inline-end: auto !important`). Hal ini menjamin dropdown mengambang simetris dan presisi di tengah layar ponsel tanpa terpotong di tepi kiri (*zero overflow/cut-off*) dan mengatasi spesifisitas CSS bawaan DaisyUI `inset-inline-end: 0px`.
  - Dropdown Profil dilindungi dengan `max-w-[calc(100vw-2rem)]` agar pas di seluruh varian resolusi smartphone (iPhone SE, Galaxy, Redmi, dll).

### 5. Modul Absensi & Kedisiplinan Santri (`src/views/modules/absensi/`)
- **Rute Utama**: `/modules/absensi/...`
- **Dashboard Presensi (`DashboardAbsensiView.vue`)**:
  - 3 Kartu statistik performa kehadiran: Absen Madin (98%), Absen Sholat (96%), dan Absen Ngaji (97%).
  - Jadwal sesi wajib harian dengan status langsung dan shortcut pencatatan cepat.
- **3 Jenis Presensi Harian Utama**:
  1. **Absen Madin (`AbsenMadinView.vue`)**: Presensi Madrasah Diniyah terintegrasi dengan filter kelas madin.
  2. **Absen Sholat (`AbsenSholatView.vue`)**: Presensi sholat fardhu berjamaah 5 waktu di masjid & apel malam santri mukim.
  3. **Absen Ngaji (`AbsenNgajiView.vue`)**: Presensi pengajian kitab kuning & tahfidz terintegrasi dengan kelompok belajar / halaqah.
  - Dilengkapi *Top Tab Switcher 1-Klik* untuk berpindah antar absensi secara instan.
- **Perizinan Santri & Keluar Masuk (`PerizinanSantriView.vue`)**:
  - Formulir izin santri terhubung dengan data Buku Induk.
  - Cetak Surat Izin Keluar Pondok (SIP) dengan kop resmi PP. Qomaruddin.
  - Fitur konfirmasi kembali santri ke pondok.
- **Rekapitulasi Kehadiran (`RekapitulasiAbsensiView.vue`)**:
  - Akumulasi total pertemuan, H, S, I, A, persentase %, dan filter kategori (Madin, Sholat, Ngaji).
  - Ekspor laporan presensi ke CSV / Excel.
- **Pengaturan Presensi (`PengaturanAbsensiView.vue`)**:
  - Konfigurasi jadwal kegiatan wajib, toleransi keterlambatan, dan integrasi WhatsApp wali santri.

---

## 6. DAFTAR RUTE & FILE KOMPONEN (ROUTE DIRECTORY)

| Rute URL | Komponen View | Keterangan |
| :--- | :--- | :--- |
| `/` | `LandingPageView.vue` (redirect) | Pengalihan awal |
| `/pendaftaran` | `LandingPageView.vue` | Landing Page Publik PSB |
| `/pendaftaran/daftar` | `FormPendaftaranPublicView.vue` | Form Pendaftaran Publik Luar |
| `/portal-santri` | `PortalSantriView.vue` | Portal Calon Santri & Cetak Bukti |
| `/portal` | `PortalView.vue` | Portal Pemilihan Modul Utama |
| `/login` | `LoginView.vue` | Login Petugas / Santri |
| `/design-system` | `DesignSystemView.vue` | Showcase Base Components & Token |
| `/modules/buku-induk/dashboard` | `DashboardView.vue` | Dashboard Buku Induk |
| `/modules/buku-induk/santri` | `DataPokokListView.vue` | Data Pokok Santri (VIP, Reguler, Biasa) |
| `/modules/buku-induk/santri/:id` | `DetailSantriView.vue` | Lembar Rincian Santri Buku Induk |
| `/modules/buku-induk/santri/tambah`| `FormSantriView.vue` | Tambah Santri Baru Buku Induk |
| `/modules/buku-induk/mutasi` | `MutasiView.vue` | Kelola Mutasi Masuk/Keluar |
| `/modules/buku-induk/master/user` | `MasterUserView.vue` | Master User Admin |
| `/modules/buku-induk/master/guru` | `MasterGuruView.vue` | Master Data Guru/Ustadz |
| `/modules/buku-induk/master/kamar`| `MasterKamarAsramaView.vue` | Master Kamar Asrama Santri |
| `/modules/buku-induk/master/kelas-madin`| `MasterKelasMadinView.vue` | Master Kelas Madin & Alokasi Santri |
| `/modules/buku-induk/master/kelompok`| `MasterKelompokBelajarView.vue` | Master Kelompok Belajar / Halaqah Kitab |
| `/modules/buku-induk/master/tahun-ajaran`| `MasterTahunAjaranView.vue` | Master Tahun Akademik |
| `/modules/buku-induk/set-data/status`| `SetDataStatusView.vue` | Set Status Santri Aktif/Nonaktif |
| `/modules/buku-induk/set-data/kelompok`| `SetDataKelompokView.vue` | Set Kelompok Kamar Santri |
| `/modules/pendaftaran/dashboard`| `DashboardPendaftaranView.vue` | Dashboard PSB Admin |
| `/modules/pendaftaran/verifikasi`| `VerifikasiPendaftarView.vue` | Verifikasi & Seleksi Berkas |
| `/modules/pendaftaran/akun` | `AkunPendaftarView.vue` | Akun Calon Santri |
| `/modules/pendaftaran/pengaturan`| `PengaturanSpmbView.vue` | Pengaturan Gelombang & Status |
| `/modules/pendaftaran/cms` | `CmsLandingPageView.vue` | CMS Pengaturan Landing Page |
| `/modules/absensi/dashboard` | `DashboardAbsensiView.vue` | Dashboard Presensi & Kedisiplinan |
| `/modules/absensi/madin` | `AbsenMadinView.vue` | Absen Madrasah Diniyah (Kelas Madin) |
| `/modules/absensi/sholat` | `AbsenSholatView.vue` | Absen Sholat Berjamaah (Kamar Asrama) |
| `/modules/absensi/ngaji` | `AbsenNgajiView.vue` | Absen Pengajian Kitab & Tahfidz |
| `/modules/absensi/perizinan` | `PerizinanSantriView.vue` | Kelola Surat Izin Keluar Pondok (SIP) |
| `/modules/absensi/rekapitulasi` | `RekapitulasiAbsensiView.vue` | Rekapitulasi Presensi & Disiplin Santri |
| `/modules/absensi/pengaturan` | `PengaturanAbsensiView.vue` | Pengaturan Jam Sesi & Toleransi |

---

## 7. CATATAN KUNCI DARI USER YANG TIDAK BOLEH DILUPAKAN

1. **Gunakan Istilah PSB (Penerimaan Santri Baru), Bukan SPMB**:
   - Seluruh teks publik dan administrasi menggunakan istilah **PSB** / **Penerimaan Santri Baru**.
2. **Kategori Santri (VIP, REGULER, BIASA) untuk Modul Pembayaran**:
   - Di data santri telah ditambahkan penandaan kategori santri. Hal ini disiapkan secara khusus untuk menentukan tarif tagihan SPP/syahriah, uang asrama, katering, dan fasilitas pada modul pembayaran berikutnya.
3. **3 Jenis Absensi Terpadu (Absen Madin, Absen Sholat, Absen Ngaji)**:
   - Presensi pondok pesantren dibagi ke dalam 3 jenis kegiatan: Madin (berbasis kelas), Sholat (berbasis kamar/asrama), dan Ngaji (berbasis kelompok halaqah).
4. **Pemisahan Menu Master Kelas Madin & Kelompok Belajar**:
   - Menu alokasi santri dibuat terpisah dari form santri agar admin tidak lelah memasukkan satu per satu. Alokasi santri di master otomatis merefleksikan perubahan di tabel santri dan formulir.
5. **Karakter Visual yang Bervariasi, Jangan Monoton Putih Polos**:
   - User menginginkan variasi visual yang hidup: ada kontras antara hero section, kartu banner, kartu visi-misi, dan seksi program. Jangan membuat halaman menjadi dinding putih polos tanpa pembatas.
6. **Backend Dikelola Terpisah oleh Tim User**:
   - Tugas AI berfokus pada kesempurnaan frontend: struktur reaktif, penanganan error form, validasi visual, responsiveness mobile/tablet/desktop, dan integrasi store/service. Backend API sesungguhnya akan disambungkan oleh tim developer user.
   - Kolom dan data isian di formulir pendaftaran harus seirama (*seamless*) dengan tabel data santri di Buku Induk agar saat proses migrasi di backend nanti, data langsung cocok (*1-to-1 mapping*).
4. **Backend Dikelola Terpisah oleh Tim User**:
   - Tugas AI berfokus pada kesempurnaan frontend: struktur reaktif, penanganan error form, validasi visual, responsiveness mobile/tablet/desktop, dan integrasi store/service. Backend API sesungguhnya akan disambungkan oleh tim developer user.
5. **Kerapian & Spacing Rhythm**:
   - Hindari teks atau elemen yang menempel mepet pada batas border kartu. Selalu jaga margin dan padding yang seimbang.

---

## 8. CHECKLIST SEBELUM MENUTUP PERCAKAPAN / SESI

- [ ] Jalankan `npm run build` dan pastikan sukses (exit code 0).
- [ ] Sinkronkan file yang diubah ke `D:\Projek\PROJEK REAL\Projek pondok\Buku Induk Pondok`.
- [ ] Lakukan commit dan push ke git repository (kedua repositori: real dev dan worktree).
- [ ] Laporkan ringkasan pengerjaan kepada user dengan bahasa yang ramah, sopan, dan terstruktur.
