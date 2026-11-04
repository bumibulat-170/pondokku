# Dokumentasi Design System (`desain.md`)

Dokumen ini menjadi acuan tunggal (*Single Source of Truth*) untuk tampilan visual, penggunaan token **Tailwind CSS + daisyUI**, serta katalog komponen dasar yang wajib digunakan di seluruh proyek.

---

## 1. Prinsip Desain & Tema (Light / Dark Mode)
Sistem menggunakan *theming engine* bawaan **daisyUI**:
- **Light Theme:** `light` / `corporate` (warna bersih dan kontras tinggi untuk penggunaan kerja harian).
- **Dark Theme:** `dark` / `night` (nyaman di mata pada kondisi minim cahaya).
- **Aturan Kelas Warna Semantik (Wajib digunakan agar otomatis beradaptasi saat ganti tema):**
  - Background Halaman Utama: `bg-base-200`
  - Background Kartu / Sidebar / Header: `bg-base-100`
  - Garis Batas / Border: `border-base-300`
  - Teks Utama: `text-base-content`
  - Teks Sekunder / Deskripsi: `text-base-content/70`
  - Warna Aksi Utama: `primary` (`btn-primary`, `text-primary`, `bg-primary`)
  - Warna Status: `info` (biru), `success` (hijau), `warning` (kuning/oranye), `error` (merah)

---

## 2. Tipografi & Spacing
- **Font Utama:** `'Inter'`, `'Plus Jakarta Sans'`, atau *system-ui sans-serif*.
- **Hierarki Teks:**
  - Judul Halaman (H1): `text-2xl font-bold text-base-content`
  - Judul Seksi / Kartu (H2): `text-lg font-semibold text-base-content`
  - Sub-judul (H3): `text-base font-medium text-base-content`
  - Teks Isi (Body): `text-sm text-base-content/80`
- **Sudut & Bayangan:**
  - Kartu & Modal: `rounded-2xl shadow-sm border border-base-300`
  - Komponen Interaktif (Button/Input): `rounded-lg`

---

## 3. Katalog Komponen Dasar (`src/components/base/`)

Sesuai aturan pada `agent.md`, seluruh halaman **WAJIB** menggunakan komponen di bawah ini:

### 3.1. `<BaseButton>` (`src/components/base/BaseButton.vue`)
- **Props:**
  - `variant`: `'primary' | 'secondary' | 'accent' | 'neutral' | 'ghost' | 'outline' | 'error' | 'success'` (default: `'primary'`)
  - `size`: `'xs' | 'sm' | 'md' | 'lg'` (default: `'md'`)
  - `loading`: `Boolean` (menampilkan spinner loading dan menonaktifkan tombol)
  - `disabled`: `Boolean`
  - `block`: `Boolean` (`w-full`)
  - `type`: `'button' | 'submit' | 'reset'` (default: `'button'`)
- **Slots:** `default`, `icon-left`, `icon-right`

### 3.2. `<BaseInput>` (`src/components/base/BaseInput.vue`)
- **Props:**
  - `modelValue`: `String | Number`
  - `label`: `String`
  - `type`: `'text' | 'email' | 'password' | 'number' | 'date' | 'search'` (default: `'text'`)
  - `placeholder`: `String`
  - `error`: `String` (menampilkan border merah `input-error` dan pesan validasi di bawah input)
  - `hint`: `String`
  - `disabled`: `Boolean`
  - `required`: `Boolean`

### 3.3. `<BaseSelect>` (`src/components/base/BaseSelect.vue`)
- **Props:**
  - `modelValue`: `String | Number`
  - `label`: `String`
  - `options`: `Array<{ label: String, value: String | Number }>`
  - `placeholder`: `String` (default: `'Pilih salah satu...'`)
  - `error`: `String`
  - `disabled`: `Boolean`
  - `required`: `Boolean`

### 3.4. `<BaseCard>` (`src/components/base/BaseCard.vue`)
- **Props:**
  - `title`: `String`
  - `subtitle`: `String`
  - `hoverable`: `Boolean` (memberikan efek *hover lift & border primary*, digunakan untuk kartu Portal Modul)
  - `noPadding`: `Boolean`
- **Slots:** `default`, `header-action`, `footer`

### 3.5. `<BaseTable>` (`src/components/base/BaseTable.vue`)
- **Props:**
  - `columns`: `Array<{ key: String, label: String, class?: String }>`
  - `items`: `Array<Object>`
  - `loading`: `Boolean` (menampilkan *skeleton loader* baris tabel)
  - `emptyText`: `String` (default: `'Tidak ada data ditemukan'`)
- **Slots:**
  - Dinamis untuk setiap kolom: `#cell-{key}="{ item, index }"`
  - `#actions="{ item }"`

### 3.6. `<BaseBadge>` (`src/components/base/BaseBadge.vue`)
- **Props:**
  - `variant`: `'neutral' | 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'warning' | 'error'` (default: `'neutral'`)
  - `size`: `'xs' | 'sm' | 'md' | 'lg'` (default: `'sm'`)
  - `outline`: `Boolean`

### 3.7. `<BaseModal>` (`src/components/base/BaseModal.vue`)
- **Props:**
  - `modelValue`: `Boolean` (kontrol buka/tutup modal)
  - `title`: `String`
  - `maxWidth`: `'sm' | 'md' | 'lg' | '2xl' | '4xl'` (default: `'lg'`)
- **Events:** `update:modelValue`, `close`
- **Slots:** `default` (isi modal), `footer` (tombol aksi di bagian bawah)

### 3.8. `<BaseBreadcrumb>` (`src/components/base/BaseBreadcrumb.vue`)
- **Props:**
  - `items`: `Array<{ label: String, to?: String, icon?: String }>` (jika `items` tidak dikirim, otomatis membaca `route.matched` dari Vue Router).

---

## 4. Spesifikasi Halaman Prototype Design System (`/design-system`)
Halaman `/design-system` wajib menampilkan demonstrasi langsung dari seluruh komponen di atas:
1. **Header Design System:** Dilengkapi tombol penguji *Light Mode* dan *Dark Mode* serta tombol kembali ke Portal.
2. **Section Palet Warna & Tipografi:** Menampilkan kotak warna semantik daisyUI (`primary`, `secondary`, `accent`, `base-100..300`, `info`, `success`, `warning`, `error`).
3. **Section Interactive Components:** Menampilkan variasi `<BaseButton>`, `<BaseInput>` (normal & error state), `<BaseSelect>`, `<BaseBadge>`, `<BaseCard>`, `<BaseTable>` dengan contoh data, dan tombol pemicu `<BaseModal>`.