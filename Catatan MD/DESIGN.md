# Design Direction: Buku Induk & PSB Pondok Pesantren Qomaruddin

> Panduan Sistem Desain Resmi untuk antislop dan pengembangan antarmuka (UI/UX) web aplikasi.

---

## 1. Brand Identity & Filosofi
- **Nama Lembaga:** Pondok Pesantren Qomaruddin Sampurnan, Bungah, Gresik (Berdiri sejak 1775 M).
- **Karakter Visual:** Islami, Berwibawa, Modern, Bersih, Rapi, dan Berakar pada Tradisi Pesantren Ahlussunnah wal Jama'ah.
- **Tone & Voice:** Santun, profesional, jelas, informatif, dan menenteramkan bagi santri, wali santri, dan pengurus pondok.

---

## 2. Tipografi (Typography)
- **Primary Font:** `Plus Jakarta Sans` (weights: 400, 500, 600, 700, 800)
  - Digunakan di seluruh elemen UI: teks isi, judul, tombol, input formulir, tabel, dan navigasi.
  - Fallback: `Inter`, `system-ui`, `sans-serif`.
  - **Larangan:** Jangan pernah mengubah atau mencampur font utama secara acak ke font display lain yang tidak konsisten.
- **Arabic / Qur'anic Font:** `Amiri`
  - Khusus untuk teks berbahasa Arab, ayat Al-Qur'an, hadits, atau doa/kutipan kitab kuning.

---

## 3. Skema Warna (Color Palette)
- **Primary (Hijau Pesantren / Emerald Teal):**
  - Light: `#0d9488` (`teal-600`) — Kontras teks putih `#ffffff`.
  - Dark: `#14b8a6` (`teal-500`) — Kontras teks putih `#ffffff`.
- **Secondary (Sky Blue):**
  - Light: `#0284c7` (`sky-600`)
  - Dark: `#38bdf8` (`sky-400`)
- **Accent (Warm Amber Gold):**
  - Light: `#f59e0b` (`amber-500`)
  - Dark: `#fbbf24` (`amber-400`)
- **Neutrals Light Mode:**
  - Base Background: `#f8fafc` (`slate-50`)
  - Card / Panel: `#ffffff`
  - Border: `#e2e8f0` (`slate-200`)
  - Text: `#1e293b` (`slate-800`), Subtext: `#64748b` (`slate-500`)
- **Neutrals Dark Mode:**
  - Base Background: `#020617` (`slate-950`)
  - Card / Panel: `#0f172a` (`slate-900`)
  - Border: `#1e293b` (`slate-800`)
  - Text: `#f1f5f9` (`slate-100`), Subtext: `#94a3b8` (`slate-400`)
- **Sidebar & Navigasi Aktif:**
  - Item menu yang sedang aktif selalu memiliki latar belakang primary color dengan warna teks dan icon putih solid (`!text-white`).

---

## 4. Komponen & Layout
- **Framework:** Vue 3 Composition API (`<script setup>`) + Tailwind CSS + DaisyUI + Lucide Icons.
- **Arsitektur Dashboard:** Bento Grid yang rapi, padding konsisten (`p-4 sm:p-6`), rounded corners terukur (`rounded-xl` / `rounded-2xl`).
- **Glassmorphism Halus:** `.glass-panel` dengan backdrop-blur lembut dan border semi-transparan tipis, bukan efek buram berlebihan.
- **Formulir & Pendaftaran:** Input clean dengan label jelas, tanda asterisk merah untuk field wajib, error message eksplisit, dan tombol aksi terstruktur.
- **Anti-Slop Guardrails:**
  - HINDARI gradien ungu neon generik ("AI slop") atau efek glow kosmetik tanpa fungsi.
  - HINDARI angka metrik palsu (misal "0.00001s AI latency" atau "10,000% ROI").
  - HINDARI copywriting hiperbolik ala robot ("Revolusionerkan pengalaman digital Anda dengan kecerdasan buatan").
  - Pertahankan terminologi pesantren yang riil dan autentik: Santri, Asrama, Madrasah Diniyah, Takhassus Kitab, Alur PSB, Ujian Masuk, dsb.

