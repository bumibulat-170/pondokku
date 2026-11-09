<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLandingPageCmsStore } from '@/stores/landingPageCmsStore'
import { compressImage } from '@/utils/imageHelper'
import {
  BaseCard,
  BaseButton,
  BaseInput,
  BaseSelect,
  BaseBadge,
} from '@/components/base'
import {
  PenSquare,
  Save,
  RotateCcw,
  ExternalLink,
  Upload,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  Building,
  School,
  Sparkles,
  Award,
  Users,
  Calendar,
  HelpCircle,
  Phone,
  Palette,
  Image as ImageIcon,
  Check,
  Eye,
  Type,
  FileText,
  Star,
  Activity,
  Heart,
  BookOpen,
  Laptop,
  Trophy,
} from 'lucide-vue-next'

const router = useRouter()
const cmsStore = useLandingPageCmsStore()

// Local editable copy of CMS state
const form = reactive(JSON.parse(JSON.stringify(cmsStore.content)))

// Active Tab navigation
const activeTab = ref('hero')
const isSaving = ref(false)
const saveSuccess = ref(false)
const saveMessage = ref('')

const tabs = [
  { id: 'hero', label: 'Identitas & Hero', icon: Building },
  { id: 'stats', label: 'Statistik', icon: Trophy },
  { id: 'visi_misi', label: 'Visi & Misi', icon: Sparkles },
  { id: 'program', label: 'Program & Keunggulan', icon: BookOpen },
  { id: 'fasilitas', label: 'Fasilitas (Upload Foto)', icon: School },
  { id: 'aktivitas', label: 'Aktivitas (Upload Foto)', icon: Activity },
  { id: 'prestasi_testimoni', label: 'Prestasi & Testimoni', icon: Award },
  { id: 'jadwal', label: 'Jadwal PSB', icon: Calendar },
  { id: 'faq_kontak', label: 'FAQ & Kontak', icon: HelpCircle },
  { id: 'tampilan', label: 'Tipografi & Font', icon: Palette },
]

// Common Lucide Icon Options for pickers
const iconOptions = [
  { label: 'Gedung / Masjid (Building)', value: 'Building' },
  { label: 'Madrasah / Asrama (School)', value: 'School' },
  { label: 'Kitab / Literasi (BookOpen)', value: 'BookOpen' },
  { label: 'Komputer / Lab (Laptop)', value: 'Laptop' },
  { label: 'Piala / Prestasi (Trophy)', value: 'Trophy' },
  { label: 'Medali / Juara (Award)', value: 'Award' },
  { label: 'Kesehatan (Heart)', value: 'Heart' },
  { label: 'Aktivitas / Olahraga (Activity)', value: 'Activity' },
  { label: 'Berkah / Shalawat (Sparkles)', value: 'Sparkles' },
  { label: 'Umat / Dzurriyah (Users)', value: 'Users' },
  { label: 'Keamanan / Karakter (ShieldCheck)', value: 'ShieldCheck' },
  { label: 'Akademik (GraduationCap)', value: 'GraduationCap' },
]

// Font Family Options
const fontOptions = [
  { label: 'Plus Jakarta Sans (Modern Clean — Rekomendasi)', value: 'Plus Jakarta Sans' },
  { label: 'Inter (Sleek Tech)', value: 'Inter' },
  { label: 'Poppins (Geometric & Friendly)', value: 'Poppins' },
  { label: 'Outfit (Trendy Display)', value: 'Outfit' },
]

// ----------------- IMAGE UPLOAD HANDLERS -----------------

// Upload for Fasilitas
const handleFacilityImageUpload = async (event, index) => {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    const compressed = await compressImage(file, 1000, 750, 0.8)
    form.fasilitas[index].image = compressed
  } catch (err) {
    alert(err.message || 'Gagal memproses unggahan gambar fasilitas.')
  }
}

const removeFacilityImage = (index) => {
  form.fasilitas[index].image = ''
}

// Add / Remove Fasilitas
const addFacility = () => {
  form.fasilitas.push({
    id: `fas-${Date.now()}`,
    nama: 'Fasilitas Baru',
    desc: 'Deskripsi fasilitas pondok pesantren',
    icon: 'School',
    image: '',
  })
}

const removeFacility = (index) => {
  if (confirm('Apakah Anda yakin ingin menghapus fasilitas ini?')) {
    form.fasilitas.splice(index, 1)
  }
}

// Upload for Aktivitas
const handleActivityImageUpload = async (event, index) => {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    const compressed = await compressImage(file, 1000, 750, 0.8)
    form.aktivitas[index].image = compressed
  } catch (err) {
    alert(err.message || 'Gagal memproses unggahan gambar aktivitas.')
  }
}

const removeActivityImage = (index) => {
  form.aktivitas[index].image = ''
}

// Add / Remove Aktivitas
const addActivity = () => {
  form.aktivitas.push({
    id: `akt-${Date.now()}`,
    nama: 'Aktivitas Santri Baru',
    desc: 'Deskripsi kegiatan ekstrakurikuler santri',
    icon: 'Activity',
    image: '',
  })
}

const removeActivity = (index) => {
  if (confirm('Apakah Anda yakin ingin menghapus aktivitas ini?')) {
    form.aktivitas.splice(index, 1)
  }
}

// ----------------- FAQ HANDLERS -----------------
const addFaq = () => {
  form.faq.push({
    id: `faq-${Date.now()}`,
    q: 'Pertanyaan baru seputar pendaftaran santri?',
    a: 'Jawaban dan penjelasan rinci untuk calon santri atau wali santri.',
  })
}

const removeFaq = (index) => {
  form.faq.splice(index, 1)
}

// ----------------- TESTIMONI HANDLERS -----------------
const addTestimoni = () => {
  form.testimoni.push({
    id: `testi-${Date.now()}`,
    nama: 'Nama Lengkap Wali / Alumni',
    role: 'Wali Santri Baru',
    text: 'Tuliskan kesan dan testimoni positif selama menimba ilmu di pesantren...',
    bintang: 5,
  })
}

const removeTestimoni = (index) => {
  form.testimoni.splice(index, 1)
}

// ----------------- JADWAL HANDLERS -----------------
const addJadwal = () => {
  form.jadwal.push({
    id: `jdw-${Date.now()}`,
    kegiatan: 'Agenda Tahapan Baru PSB',
    periode: '01 – 15 Juli 2027',
    status: 'Akan Datang',
    badgeVariant: 'warning',
  })
}

const removeJadwal = (index) => {
  form.jadwal.splice(index, 1)
}

// ----------------- SAVE & RESET ACTIONS -----------------
const handleSaveAll = () => {
  isSaving.value = true
  saveSuccess.value = false

  try {
    cmsStore.saveSettings(form)
    saveSuccess.value = true
    saveMessage.value = 'Pengaturan Landing Page berhasil disimpan! Perubahan langsung aktif di website publik.'
    setTimeout(() => {
      saveSuccess.value = false
    }, 4000)
  } catch (err) {
    alert('Gagal menyimpan konten CMS: ' + err.message)
  } finally {
    isSaving.value = false
  }
}

const handleResetDefault = () => {
  if (
    confirm(
      'Apakah Anda yakin ingin mengembalikan seluruh konten Landing Page ke teks asli default Pondok Pesantren Qomaruddin? Perubahan yang belum disimpan akan hilang.'
    )
  ) {
    cmsStore.resetToDefault()
    Object.assign(form, JSON.parse(JSON.stringify(cmsStore.content)))
    saveSuccess.value = true
    saveMessage.value = 'Seluruh konten berhasil di-reset kembali ke teks asli PP. Qomaruddin.'
    setTimeout(() => {
      saveSuccess.value = false
    }, 4000)
  }
}

const openPublicLandingPage = () => {
  window.open('/pendaftaran', '_blank')
}
</script>

<template>
  <div class="space-y-6 pb-16">
    <!-- Header Section with Actions -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="breadcrumbs text-xs text-base-content/60">
          <ul>
            <li><router-link to="/modules/pendaftaran/dashboard">Dashboard PSB</router-link></li>
            <li class="font-semibold text-primary">Pengaturan Web (CMS)</li>
          </ul>
        </div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-0.5">
          <PenSquare class="w-6 h-6 text-primary" />
          Pengaturan Konten Web Landing Page (CMS)
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Kelola seluruh teks, fasilitas (upload foto galeri), aktivitas, statistik, jadwal, dan kontak langsung dari panel admin.
        </p>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center gap-2 sm:gap-3 flex-wrap">
        <BaseButton
          variant="outline"
          size="sm"
          title="Buka Website Landing Page Publik di Tab Baru"
          @click="openPublicLandingPage"
        >
          <template #icon-left>
            <ExternalLink class="w-4 h-4" />
          </template>
          Lihat Web Publik
        </BaseButton>

        <BaseButton
          variant="ghost"
          size="sm"
          class="text-error hover:bg-error/10"
          title="Kembalikan seluruh teks ke default pabrik PP. Qomaruddin"
          @click="handleResetDefault"
        >
          <template #icon-left>
            <RotateCcw class="w-4 h-4" />
          </template>
          Reset Default
        </BaseButton>

        <BaseButton
          variant="primary"
          size="sm"
          :loading="isSaving"
          @click="handleSaveAll"
        >
          <template #icon-left>
            <Save class="w-4 h-4" />
          </template>
          Simpan Perubahan
        </BaseButton>
      </div>
    </div>

    <!-- Success Feedback Alert -->
    <transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="saveSuccess"
        class="p-4 bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-2xl flex items-center gap-3 text-sm font-medium shadow-sm"
      >
        <CheckCircle2 class="w-5 h-5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span class="flex-1">{{ saveMessage }}</span>
        <button
          type="button"
          class="text-xs font-bold underline cursor-pointer"
          @click="openPublicLandingPage"
        >
          Lihat Hasil &rarr;
        </button>
      </div>
    </transition>

    <!-- Navigation Tabs Pill Bar -->
    <div class="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-base-300">
      <button
        v-for="t in tabs"
        :key="t.id"
        type="button"
        class="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap"
        :class="
          activeTab === t.id
            ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20'
            : 'bg-base-100 text-base-content/70 hover:bg-base-200 hover:text-base-content border border-base-300/60'
        "
        @click="activeTab = t.id"
      >
        <component :is="t.icon" class="w-4 h-4" />
        <span>{{ t.label }}</span>
      </button>
    </div>

    <!-- ==================== TAB 1: IDENTITAS & HERO ==================== -->
    <div v-show="activeTab === 'hero'" class="space-y-6">
      <BaseCard title="Identitas Lembaga & Branding">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            v-model="form.identitas.nama_lembaga"
            label="Nama Resmi Lembaga / Pesantren"
            placeholder="Pondok Pesantren Qomaruddin"
          />
          <BaseInput
            v-model="form.identitas.subtitle"
            label="Subtitle / Alamat Singkat & Sejarah"
            placeholder="Sampurnan, Bungah, Gresik — Berdiri Sejak 1775 M"
          />
          <BaseInput
            v-model="form.identitas.tahun_berdiri"
            label="Tahun Berdiri"
            placeholder="1775 M"
          />
          <BaseInput
            v-model="form.identitas.badge_akreditasi"
            label="Badge Status / Akreditasi"
            placeholder="Terakreditasi A — Unggul"
          />
          <div class="md:col-span-2">
            <BaseInput
              v-model="form.identitas.salam_arab"
              label="Teks Salam Pembuka (Arab & Terjemah)"
              placeholder="بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ — Assalamu'alaikum Warahmatullahi Wabarakatuh"
            />
          </div>
        </div>
      </BaseCard>

      <BaseCard title="Hero Banner Utama (Bagian Atas Landing Page)">
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput
              v-model="form.identitas.hero_title_prefix"
              label="Awalan Judul Hero"
              placeholder="Sistem Penerimaan"
            />
            <BaseInput
              v-model="form.identitas.hero_title_highlight"
              label="Judul Sorotan Hijau"
              placeholder="Santri Baru (PSB)"
            />
          </div>

          <BaseInput
            v-model="form.identitas.hero_badge_gelombang"
            label="Teks Label Gelombang / Status Pendaftaran"
            placeholder="TELAH DIBUKA PENDAFTARAN TAHUN AJARAN 2027/2028"
          />

          <div>
            <label class="block text-xs font-semibold text-base-content/80 mb-1.5">
              Deskripsi Singkat Sambutan Hero
            </label>
            <textarea
              v-model="form.identitas.hero_desc"
              rows="3"
              class="textarea textarea-bordered w-full rounded-xl text-sm focus:outline-primary bg-base-100"
              placeholder="Deskripsi sambutan pesantren..."
            ></textarea>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput
              v-model="form.identitas.cta_primary_text"
              label="Teks Tombol Aksi Utama"
              placeholder="Daftar Santri Baru"
            />
            <BaseInput
              v-model="form.identitas.cta_secondary_text"
              label="Teks Tombol Kedua"
              placeholder="Cek Status Pendaftaran"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-base-content/80 mb-1.5">
              Teks Pengumuman Berjalan (Marquee Banner)
            </label>
            <input
              v-model="form.identitas.marquee_announcement"
              type="text"
              class="input input-bordered w-full rounded-xl text-sm focus:outline-primary bg-base-100"
              placeholder="Teks pengumuman penting yang berjalan di atas layar..."
            />
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 2: STATISTIK ==================== -->
    <div v-show="activeTab === 'stats'" class="space-y-6">
      <BaseCard
        title="4 Kartu Angka Statistik Metrik (Hero Counter)"
        subtitle="Angka ini akan dianimasikan naik secara otomatis saat halaman dibuka"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <BaseInput
            v-model="form.stats.tahun_pengabdian"
            label="Tahun Pengabdian (Teks/Angka)"
            placeholder="270+"
          />
          <BaseInput
            v-model="form.stats.alumni_tersebar"
            label="Jumlah Alumni Tersebar"
            placeholder="15.000+"
          />
          <BaseInput
            v-model="form.stats.dewan_asatidz"
            label="Dewan Guru & Masyayikh"
            placeholder="120+"
          />
          <BaseInput
            v-model="form.stats.unit_pendidikan"
            label="Unit Lembaga Pendidikan"
            placeholder="8 Lembaga"
          />
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 3: VISI & MISI ==================== -->
    <div v-show="activeTab === 'visi_misi'" class="space-y-6">
      <BaseCard title="Visi Resmi Pesantren">
        <div>
          <label class="block text-xs font-semibold text-base-content/80 mb-1.5">
            Pernyataan Visi Utama
          </label>
          <textarea
            v-model="form.visi_misi.visi"
            rows="3"
            class="textarea textarea-bordered w-full rounded-xl text-sm focus:outline-primary bg-base-100 font-medium"
            placeholder="Visi pesantren..."
          ></textarea>
        </div>
      </BaseCard>

      <BaseCard title="Daftar 6 Butir Misi Pesantren">
        <div class="space-y-4">
          <div
            v-for="(m, idx) in form.visi_misi.misi"
            :key="idx"
            class="p-4 rounded-2xl bg-base-200/50 border border-base-300 space-y-3"
          >
            <div class="flex items-center justify-between gap-3">
              <span class="badge badge-primary font-bold font-mono">Misi {{ m.nomor }}</span>
              <BaseInput
                v-model="m.judul"
                class="flex-1"
                placeholder="Judul Misi"
              />
            </div>
            <div>
              <textarea
                v-model="m.desc"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs focus:outline-primary bg-base-100"
                placeholder="Penjelasan misi..."
              ></textarea>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 4: PROGRAM PENDIDIKAN ==================== -->
    <div v-show="activeTab === 'program'" class="space-y-6">
      <BaseCard
        title="Program Pendidikan Unggulan Pesantren"
        subtitle="Program unggulan yang ditampilkan pada kartu-kartu berbingkai di landing page"
      >
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="(p, idx) in form.program"
            :key="p.id"
            class="p-4 rounded-2xl bg-base-200/50 border border-base-300 space-y-3"
          >
            <div class="flex items-center gap-2">
              <span class="badge badge-neutral font-bold font-mono">0{{ idx + 1 }}</span>
              <BaseInput
                v-model="p.nama"
                class="flex-1"
                label="Nama Program"
                placeholder="Nama Program"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-base-content/80 mb-1">
                Deskripsi Program
              </label>
              <textarea
                v-model="p.desc"
                rows="3"
                class="textarea textarea-bordered w-full rounded-xl text-xs focus:outline-primary bg-base-100"
                placeholder="Deskripsi program..."
              ></textarea>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 5: FASILITAS (UPLOAD FOTO DARI GALERI) ==================== -->
    <div v-show="activeTab === 'fasilitas'" class="space-y-6">
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 class="text-base sm:text-lg font-bold text-base-content">
            Fasilitas Pesantren (Dapat Upload Foto dari Galeri)
          </h2>
          <p class="text-xs text-base-content/65">
            Unggah foto gedung, asrama, masjid, atau lab dari galeri Anda. Foto akan otomatis menjadi latar belakang kartu fasilitas.
          </p>
        </div>
        <BaseButton variant="primary" size="sm" @click="addFacility">
          <template #icon-left>
            <Plus class="w-4 h-4" />
          </template>
          Tambah Fasilitas
        </BaseButton>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div
          v-for="(f, idx) in form.fasilitas"
          :key="f.id || idx"
          class="card bg-base-100 border border-base-300 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
        >
          <!-- Photo Preview Container -->
          <div class="relative h-44 bg-base-200 border-b border-base-300 flex items-center justify-center overflow-hidden group">
            <!-- If Image is Uploaded -->
            <img
              v-if="f.image"
              :src="f.image"
              :alt="f.nama"
              class="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
            />
            <!-- If No Image (Default Icon Placeholder) -->
            <div v-else class="flex flex-col items-center justify-center text-base-content/50 p-4 text-center">
              <ImageIcon class="w-10 h-10 mb-1 opacity-40 text-emerald-600" />
              <span class="text-xs font-semibold">Belum ada foto galeri</span>
              <span class="text-[10px] text-base-content/60">Klik tombol di bawah untuk unggah foto</span>
            </div>

            <!-- Remove Photo Pill Button if image exists -->
            <button
              v-if="f.image"
              type="button"
              class="absolute top-2 right-2 btn btn-xs btn-circle btn-error text-white shadow-md"
              title="Hapus foto ini"
              @click="removeFacilityImage(idx)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Card Inputs -->
          <div class="p-4 space-y-3 flex-1">
            <BaseInput
              v-model="f.nama"
              label="Nama Fasilitas"
              placeholder="Contoh: Masjid Jami' Qomaruddin"
            />
            <div>
              <label class="block text-xs font-semibold text-base-content/80 mb-1">
                Keterangan Singkat
              </label>
              <textarea
                v-model="f.desc"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs focus:outline-primary bg-base-100"
                placeholder="Keterangan fasilitas..."
              ></textarea>
            </div>

            <!-- Upload from Gallery Trigger -->
            <div>
              <label class="block text-xs font-semibold text-base-content/80 mb-1">
                Foto Galeri (JPG / PNG)
              </label>
              <label
                class="cursor-pointer border-2 border-dashed border-base-300 hover:border-emerald-500 rounded-xl p-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-base-content/70 hover:text-emerald-600 transition-colors bg-base-200/50"
              >
                <Upload class="w-4 h-4" />
                <span>{{ f.image ? 'Ganti Foto dari Galeri' : 'Pilih Foto dari Galeri' }}</span>
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="handleFacilityImageUpload($event, idx)"
                />
              </label>
            </div>
          </div>

          <!-- Bottom Footer Delete Button -->
          <div class="p-3 bg-base-200/40 border-t border-base-300 flex items-center justify-between">
            <span class="text-[11px] font-mono text-base-content/60">Fasilitas #{{ idx + 1 }}</span>
            <button
              type="button"
              class="btn btn-ghost btn-xs text-error gap-1 hover:bg-error/10"
              @click="removeFacility(idx)"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 6: AKTIVITAS (UPLOAD FOTO DARI GALERI) ==================== -->
    <div v-show="activeTab === 'aktivitas'" class="space-y-6">
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 class="text-base sm:text-lg font-bold text-base-content">
            Aktivitas & Tradisi Santri (Dapat Upload Foto dari Galeri)
          </h2>
          <p class="text-xs text-base-content/65">
            Unggah foto dokumentasi pengajian, ziarah, seni hadrah, atau olahraga santri langsung dari galeri HP / laptop.
          </p>
        </div>
        <BaseButton variant="primary" size="sm" @click="addActivity">
          <template #icon-left>
            <Plus class="w-4 h-4" />
          </template>
          Tambah Aktivitas
        </BaseButton>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div
          v-for="(a, idx) in form.aktivitas"
          :key="a.id || idx"
          class="card bg-base-100 border border-base-300 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
        >
          <!-- Photo Preview Container -->
          <div class="relative h-44 bg-base-200 border-b border-base-300 flex items-center justify-center overflow-hidden group">
            <!-- If Image is Uploaded -->
            <img
              v-if="a.image"
              :src="a.image"
              :alt="a.nama"
              class="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
            />
            <!-- If No Image -->
            <div v-else class="flex flex-col items-center justify-center text-base-content/50 p-4 text-center">
              <ImageIcon class="w-10 h-10 mb-1 opacity-40 text-emerald-600" />
              <span class="text-xs font-semibold">Belum ada foto galeri</span>
              <span class="text-[10px] text-base-content/60">Klik tombol di bawah untuk unggah foto</span>
            </div>

            <!-- Remove Photo Pill Button if image exists -->
            <button
              v-if="a.image"
              type="button"
              class="absolute top-2 right-2 btn btn-xs btn-circle btn-error text-white shadow-md"
              title="Hapus foto ini"
              @click="removeActivityImage(idx)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Card Inputs -->
          <div class="p-4 space-y-3 flex-1">
            <BaseInput
              v-model="a.nama"
              label="Nama Aktivitas / Kegiatan"
              placeholder="Contoh: Kajian Kitab Salaf Rutin"
            />
            <div>
              <label class="block text-xs font-semibold text-base-content/80 mb-1">
                Keterangan Singkat Kegiatan
              </label>
              <textarea
                v-model="a.desc"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs focus:outline-primary bg-base-100"
                placeholder="Keterangan aktivitas santri..."
              ></textarea>
            </div>

            <!-- Upload from Gallery Trigger -->
            <div>
              <label class="block text-xs font-semibold text-base-content/80 mb-1">
                Foto Dokumentasi Galeri
              </label>
              <label
                class="cursor-pointer border-2 border-dashed border-base-300 hover:border-emerald-500 rounded-xl p-2.5 flex items-center justify-center gap-2 text-xs font-semibold text-base-content/70 hover:text-emerald-600 transition-colors bg-base-200/50"
              >
                <Upload class="w-4 h-4" />
                <span>{{ a.image ? 'Ganti Foto dari Galeri' : 'Pilih Foto dari Galeri' }}</span>
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="handleActivityImageUpload($event, idx)"
                />
              </label>
            </div>
          </div>

          <!-- Bottom Footer Delete Button -->
          <div class="p-3 bg-base-200/40 border-t border-base-300 flex items-center justify-between">
            <span class="text-[11px] font-mono text-base-content/60">Kegiatan #{{ idx + 1 }}</span>
            <button
              type="button"
              class="btn btn-ghost btn-xs text-error gap-1 hover:bg-error/10"
              @click="removeActivity(idx)"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 7: PRESTASI & TESTIMONI ==================== -->
    <div v-show="activeTab === 'prestasi_testimoni'" class="space-y-6">
      <!-- Prestasi -->
      <BaseCard title="Prestasi Santri & Lembaga">
        <div class="space-y-4">
          <div
            v-for="(pres, idx) in form.prestasi"
            :key="pres.id || idx"
            class="p-4 rounded-2xl bg-base-200/50 border border-base-300 space-y-3"
          >
            <BaseInput
              v-model="pres.judul"
              label="Judul Prestasi / Kejuaraan"
              placeholder="Contoh: Juara 1 MQK Tingkat Jawa Timur"
            />
            <div>
              <label class="block text-xs font-semibold text-base-content/80 mb-1">
                Keterangan Singkat Prestasi
              </label>
              <textarea
                v-model="pres.desc"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs focus:outline-primary bg-base-100"
                placeholder="Keterangan prestasi santri..."
              ></textarea>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Testimoni -->
      <BaseCard
        title="Ulasan & Testimoni Alumni / Wali Santri"
        subtitle="Tampilkan pengalaman nyata orang tua dan alumni pondok"
      >
        <div class="flex justify-end mb-4">
          <BaseButton variant="primary" size="xs" @click="addTestimoni">
            <template #icon-left>
              <Plus class="w-3.5 h-3.5" />
            </template>
            Tambah Testimoni
          </BaseButton>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            v-for="(t, idx) in form.testimoni"
            :key="t.id || idx"
            class="p-4 rounded-2xl bg-base-200/50 border border-base-300 space-y-3 flex flex-col justify-between"
          >
            <div class="space-y-3">
              <BaseInput
                v-model="t.nama"
                label="Nama Lengkap"
                placeholder="Nama tokoh / wali"
              />
              <BaseInput
                v-model="t.role"
                label="Status / Profesi / Kota"
                placeholder="Contoh: Wali Santri (Surabaya)"
              />
              <div>
                <label class="block text-xs font-semibold text-base-content/80 mb-1">
                  Isi Testimoni
                </label>
                <textarea
                  v-model="t.text"
                  rows="3"
                  class="textarea textarea-bordered w-full rounded-xl text-xs focus:outline-primary bg-base-100"
                  placeholder="Kesan dan pesan..."
                ></textarea>
              </div>
            </div>

            <div class="pt-2 border-t border-base-300 flex items-center justify-between">
              <div class="flex items-center gap-1 text-amber-500">
                <Star class="w-4 h-4 fill-amber-500" />
                <span class="text-xs font-bold text-base-content">5.0</span>
              </div>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeTestimoni(idx)"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 8: JADWAL PSB ==================== -->
    <div v-show="activeTab === 'jadwal'" class="space-y-6">
      <BaseCard
        title="Jadwal Penting & Timeline PSB"
        subtitle="Tabel tahapan pendaftaran santri baru yang tampil pada landing page"
      >
        <div class="flex justify-end mb-4">
          <BaseButton variant="primary" size="xs" @click="addJadwal">
            <template #icon-left>
              <Plus class="w-3.5 h-3.5" />
            </template>
            Tambah Tahap Jadwal
          </BaseButton>
        </div>

        <div class="space-y-3">
          <div
            v-for="(j, idx) in form.jadwal"
            :key="j.id || idx"
            class="p-4 rounded-2xl bg-base-200/50 border border-base-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div class="flex-1 space-y-2">
              <BaseInput
                v-model="j.kegiatan"
                label="Nama Tahapan / Agenda"
                placeholder="Contoh: Pendaftaran Online Gelombang I"
              />
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <BaseInput
                  v-model="j.periode"
                  label="Rentang Waktu / Tanggal"
                  placeholder="01 Des 2026 – 28 Feb 2027"
                />
                <BaseInput
                  v-model="j.status"
                  label="Label Status"
                  placeholder="Sedang Berlangsung / Akan Datang"
                />
              </div>
            </div>

            <div class="sm:self-end">
              <button
                type="button"
                class="btn btn-ghost btn-sm text-error gap-1 hover:bg-error/10"
                @click="removeJadwal(idx)"
              >
                <Trash2 class="w-4 h-4" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 9: FAQ & KONTAK ==================== -->
    <div v-show="activeTab === 'faq_kontak'" class="space-y-6">
      <!-- FAQ -->
      <BaseCard
        title="Pertanyaan Umum (FAQ) Interaktif"
        subtitle="Tanya jawab yang sering ditanyakan orang tua / calon santri"
      >
        <div class="flex justify-end mb-4">
          <BaseButton variant="primary" size="xs" @click="addFaq">
            <template #icon-left>
              <Plus class="w-3.5 h-3.5" />
            </template>
            Tambah FAQ Baru
          </BaseButton>
        </div>

        <div class="space-y-4">
          <div
            v-for="(item, idx) in form.faq"
            :key="item.id || idx"
            class="p-4 rounded-2xl bg-base-200/50 border border-base-300 space-y-3"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="badge badge-primary font-bold">FAQ #{{ idx + 1 }}</span>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeFaq(idx)"
              >
                Hapus Pertanyaan Ini
              </button>
            </div>

            <BaseInput
              v-model="item.q"
              label="Pertanyaan"
              placeholder="Contoh: Bagaimana cara mendaftar santri baru?"
            />

            <div>
              <label class="block text-xs font-semibold text-base-content/80 mb-1">
                Jawaban Lengkap
              </label>
              <textarea
                v-model="item.a"
                rows="3"
                class="textarea textarea-bordered w-full rounded-xl text-xs focus:outline-primary bg-base-100"
                placeholder="Tuliskan jawaban..."
              ></textarea>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Informasi Kontak & Footer -->
      <BaseCard title="Kontak Resmi Panitia PSB & Footer">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            v-model="form.kontak.telepon_whatsapp"
            label="Nomor WhatsApp Resmi Panitia PSB"
            placeholder="081234567890"
          />
          <BaseInput
            v-model="form.kontak.email"
            label="Email Resmi Panitia"
            placeholder="psb@qomaruddin.ponpes.id"
          />
          <BaseInput
            v-model="form.kontak.telepon_kantor"
            label="Telepon Kantor Sekretariat"
            placeholder="(031) 3949xxx"
          />
          <BaseInput
            v-model="form.kontak.jam_layanan"
            label="Jam Layanan Kantor PSB"
            placeholder="Setiap Hari (07.30 - 15.00 WIB)"
          />
          <div class="md:col-span-2">
            <BaseInput
              v-model="form.kontak.alamat_lengkap"
              label="Alamat Lengkap Pesantren"
              placeholder="Jl. Raya Sampurnan No. 01, Bungah, Gresik"
            />
          </div>
          <div class="md:col-span-2">
            <BaseInput
              v-model="form.kontak.link_gmaps"
              label="Tautan Google Maps Lokasi Pesantren"
              placeholder="https://maps.google.com/..."
            />
          </div>
          <div class="md:col-span-2">
            <BaseInput
              v-model="form.kontak.cta_banner_title"
              label="Judul Kotak Ajakan Bergabung (CTA Box)"
              placeholder="Siap Menjadi Bagian dari Generasi Ulul Albab...?"
            />
          </div>
          <div class="md:col-span-2">
            <label class="block text-xs font-semibold text-base-content/80 mb-1">
              Deskripsi Kotak Ajakan Bergabung (CTA Box)
            </label>
            <textarea
              v-model="form.kontak.cta_banner_desc"
              rows="2"
              class="textarea textarea-bordered w-full rounded-xl text-xs focus:outline-primary bg-base-100"
            ></textarea>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 10: TAMPILAN & TIPOGRAFI ==================== -->
    <div v-show="activeTab === 'tampilan'" class="space-y-6">
      <BaseCard
        title="Pengaturan Tipografi & Font Landing Page"
        subtitle="Ubah jenis font keluarga utama website pendaftaran secara dinamis"
      >
        <div class="max-w-md space-y-4">
          <BaseSelect
            v-model="form.tampilan.font_family"
            label="Pilihan Font Keluarga Utama"
            :options="fontOptions"
          />

          <div class="p-4 rounded-2xl bg-base-200/60 border border-base-300 space-y-2">
            <span class="text-xs font-semibold text-base-content/70">Pratinjau Font Terpilih:</span>
            <p
              class="text-lg font-bold text-base-content"
              :style="{ fontFamily: form.tampilan.font_family + ', sans-serif' }"
            >
              Pondok Pesantren Qomaruddin — Sampurnan Bungah Gresik
            </p>
            <p
              class="text-xs text-base-content/80 leading-relaxed"
              :style="{ fontFamily: form.tampilan.font_family + ', sans-serif' }"
            >
              The quick brown fox jumps over the lazy dog. 1234567890. Menuntut ilmu syar'i dan membina akhlaqul karimah generasi Ulul Albab.
            </p>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Bottom Sticky Save Bar -->
    <div class="sticky bottom-4 z-20 bg-base-100/90 backdrop-blur-md border border-base-300 rounded-2xl p-4 shadow-xl flex items-center justify-between gap-4">
      <div class="flex items-center gap-2">
        <span class="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
        <span class="text-xs sm:text-sm font-semibold text-base-content">
          Mode CMS Aktif: Simpan perubahan untuk memperbarui tampilan web secara instan.
        </span>
      </div>

      <div class="flex items-center gap-2">
        <BaseButton
          variant="primary"
          size="sm"
          :loading="isSaving"
          @click="handleSaveAll"
        >
          <template #icon-left>
            <Save class="w-4 h-4" />
          </template>
          Simpan Semua
        </BaseButton>
      </div>
    </div>
  </div>
</template>
