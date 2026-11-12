# PROYEK: BUKU INDUK PONDOK PESANTREN QOMARUDDIN
# KONTEKS HANDOVER SISTEM & HALAMAN PUBLIK PENDAFTARAN (PSB)

Dokumen ini ditujukan untuk asisten AI yang akan melanjutkan pengembangan proyek ini. Harap baca dan patuhi seluruh pedoman arsitektur dan komponen di bawah ini agar kode tetap rapi, konsisten, dan tidak amburadul.

---

### 1. TECH STACK & ARSITEKTUR UTAMA
- **Framework**: Vue 3 (Single File Component dengan `<script setup>`, Composition API)
- **Build Tool**: Vite + PWA (`vite-plugin-pwa`)
- **Styling**: Tailwind CSS + DaisyUI 4.x
- **State Management**: Pinia
- **Icons**: Lucide Vue Next (`lucide-vue-next`)
- **Backend/Database**: Supabase client & local storage fallback
- **Router**: Vue Router (HTML5 History Mode)
- **Standar Build**: Wajib lolos `npm run build` tanpa error (exit code 0).

---

### 2. ATURAN WAJIB: GUNAKAN DESIGN SYSTEM & BASE COMPONENTS KITA
> **PERINGATAN KERAS UNTUK AI**:
> Dilarang membuat komponen liar, tag mentah dengan styling acak, atau memasang UI library eksternal baru (seperti Vuetify, Bootstrap, Element Plus, dll). Seluruh UI harus mengacu dan menembak Base Components serta token tema yang sudah ada di proyek ini agar sistem tidak amburadul.

#### A. Katalog Base Components Resmi (`src/components/base/`)
Selalu impor dan gunakan komponen dasar yang sudah disediakan:
1. `BaseButton` (`src/components/base/BaseButton.vue`):
   - Gunakan untuk seluruh aksi tombol interaktif.
   - Mendukung prop `variant` (`primary`, `secondary`, `neutral`, `ghost`, `outline`, `error`, dll), `size` (`xs`, `sm`, `md`, `lg`), `loading`, `block`, dan `icon`.
   - Jangan menulis tag `<button>` polos dengan puluhan utility class Tailwind yang tidak konsisten.
2. `BaseBadge` (`src/components/base/BaseBadge.vue`):
   - Gunakan untuk label status, lencana kategori, info resmi, atau tag singkat.
   - Mendukung prop `variant` (`primary`, `secondary`, `accent`, `neutral`, `ghost`, dll) dan `size`.
3. `BaseCard` (`src/components/base/BaseCard.vue`):
   - Gunakan sebagai wadah/kontainer blok informasi dengan gaya corporate.
   - Sudah terkonfigurasi dengan border, padding proporsional, dan surface background yang solid.
4. `BaseModal` (`src/components/base/BaseModal.vue`):
   - Gunakan untuk semua dialog pop-up, form modal (seperti tambah testimoni, pratinjau detail, konfirmasi).
   - Dilarang membuat modal custom mentah yang mengacaukan z-index atau overflow body.
5. `BaseInput` & `BaseSelect` (`src/components/base/BaseInput.vue`, `BaseSelect.vue`):
   - Gunakan untuk semua input teks, nomor, password, email, dan dropdown pada form pendaftaran maupun CMS.
   - Sudah terintegrasi dengan label, hint, validasi error, dan slot ikon yang rapi.
6. `BaseTable` (`src/components/base/BaseTable.vue`):
   - Gunakan untuk tabel rekap data santri, pendaftar, dan log admin dengan pagination dan filter standar.
7. `BaseBreadcrumb` (`src/components/base/BaseBreadcrumb.vue`):
   - Gunakan untuk navigasi hierarki modul admin.

#### B. Standar Token Tema (DaisyUI + Tailwind CSS)
Sistem tema diatur di `tailwind.config.js` dengan palet resmi:
- **Warna Identitas**:
  - `primary`: `#0d9488` (Teal khas Pesantren)
  - `secondary`: `#0284c7` (Sky Blue)
  - `accent`: `#f59e0b` (Amber Gold)
  - `neutral`: `#1e293b` (Slate Dark)
- **Token Surface & Kontras**:
  - `bg-base-100`: Latar kartu / kontainer putih bersih.
  - `bg-base-200`: Latar seksi / kontras abu-abu lembut (`#e2e8f0`).
  - `border-base-300`: Garis tepi tegas (`#b0bac7`) untuk tampilan corporate terstruktur.
  - `text-base-content`: Warna teks utama (`#0f172a`).
- **Larangan Styling**:
  - Dilarang menulis warna hardcoded acak seperti `bg-[#1a2b3c]` atau inline `style="..."` jika sudah ada token tema di atas.
  - Jangan hilangkan border pada kartu di mode light; pembatas kotak harus tegas dan terstruktur (corporate style).

---

### 3. MODUL UTAMA YANG SEDANG AKTIF DIKERJAKAN
1. **Landing Page Publik PSB**:
   - Lokasi: `src/views/modules/pendaftaran/LandingPageView.vue` (rute: `/pendaftaran`)
   - Fungsi: Halaman utama bagi calon santri dan wali santri. Berisi hero section, visi misi, keunggulan, program pendidikan, fasilitas, keseharian, prestasi, testimoni, alur PSB, FAQ, kontak, dan footer.
2. **CMS Pengaturan Landing Page**:
   - Lokasi: `src/views/modules/pendaftaran/CmsLandingPageView.vue` (rute: `/cms-landing-page`)
   - Store: `src/stores/landingPageCmsStore.js`
   - Fungsi: Pengaturan konten teks pengumuman, program, identitas, dan visibilitas bagian landing page oleh admin.
3. **Formulir Pendaftaran Santri Baru**:
   - Lokasi: `src/views/modules/pendaftaran/FormPendaftaranPublicView.vue` (rute: `/pendaftaran/daftar`)
   - Fungsi: Pengisian data santri secara publik oleh calon wali santri.

---

### 4. PEDOMAN DESAIN & ATURAN ANTI-SLOP
- **Gaya Corporate / Kontras Jelas**:
  - Pada light mode, kotak/kartu tidak boleh hambar atau menyatu tanpa batas dengan latar belakang.
  - Berikan border tegas (`border border-base-300` atau `border-slate-200`), latar kartu solid (`bg-base-100`), dan bayangan tipis (`shadow-xs` / `shadow-sm`).
- **Aturan Anti-AI Slop**:
  - Dilarang memakai tanda em dash (`—`), gunakan tanda hubung biasa (`-`), kurung, atau titik dua.
  - Hindari penggunaan emoji dekoratif di judul atau subjudul resmi.
  - Gunakan bahasa Indonesia yang formal, santun, lugas, dan sesuai adab pesantren salaf-modern.
- **Responsif Penuh (Full Responsive)**:
  - Layar HP (320px - 640px): Tombol navigasi masuk ke dalam mobile drawer, brand name fleksibel dan tidak merusak letak tombol hamburger, konten tidak boleh terpotong tiba-tiba tanpa tata letak yang sesuai.
  - Layar Laptop (1280px - 1366px): Perhatikan navbar horizontal agar menu tidak overflow atau menabrak tombol aksi kanan.

---

### 5. FITUR & PERBAIKAN TERAKHIR YANG SUDAH DITERAPKAN
1. **Top Announcement Bar (Bilah Pengumuman Atas)**:
   - Menggunakan sistem Marquee Ticker tak terhingga (*infinite marquee*) di `LandingPageView.vue`.
   - Berjalan kontinu di HP sehingga pengumuman panjang tidak terpotong elipsis (`truncate`).
   - Fitur interaktif: jeda otomatis saat disentuh/di-hover (`pause on hover/active`), gradient mask halus di sisi kiri/kanan, lencana `[INFO RESMI]` di kiri, tombol tutup `[X]` di kanan, dan mendukung `prefers-reduced-motion`.
2. **Responsivitas Header / Navbar**:
   - Di mobile (`< 640px`), tombol "Portal" diringkas ke dalam drawer menu agar tombol hamburger selalu tampil utuh di sisi kanan.
   - Di laptop (1280px - 1366px), padding dan ukuran teks tombol aksi disesuaikan agar tidak meluber keluar layar.
3. **Animasi Scroll & Interaksi**:
   - Scroll progress bar 3px di tepi atas layar.
   - Animasi scroll reveal (`.reveal-on-scroll`) dan efek staggered entrance pada grid kartu.
   - Penghitung angka statistik hanya berputar saat elemen `#stats-counter-section` masuk ke viewport (menggunakan `IntersectionObserver`).
4. **Penyesuaian Konten**:
   - Bagian "Berdiri Sejak" dan "Kalender Agenda" telah dihapus dari landing page sesuai permintaan.
   - Bagian Testimoni disiapkan agar dapat diisi langsung oleh alumni atau publik melalui modal interaktif.

---

### 6. ATURAN PENULISAN KODE
- Pertahankan struktur `<script setup>` secara konsisten.
- Jangan mengubah reaktivitas Pinia secara sembarangan.
- Selalu pastikan tampilan tidak patah di ukuran layar ponsel sebelum menyelesaikan tugas.
- Verifikasi dengan menjalankan perintah build `npm run build` sebelum melakukan commit.
