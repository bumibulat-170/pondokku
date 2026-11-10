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
  MessageCircle,
  Flame,
  GraduationCap,
  ShieldCheck,
  HeartHandshake,
  Scroll,
  MapPin,
  Bell,
  Sliders,
  Layers,
} from 'lucide-vue-next'

const router = useRouter()
const cmsStore = useLandingPageCmsStore()

// Local editable copy of CMS state
const form = reactive(JSON.parse(JSON.stringify(cmsStore.content)))

// Ensure new sub-objects exist safely
if (!form.identitas) form.identitas = {}
if (!form.pengumuman) form.pengumuman = {}
if (!form.tampilan) form.tampilan = {}

// Active Tab navigation
const activeTab = ref('hero')
const isSaving = ref(false)
const saveSuccess = ref(false)
const saveMessage = ref('')

const tabs = [
  { id: 'hero', label: 'Identitas & Logo', icon: Building },
  { id: 'pengumuman', label: 'Bar Pengumuman', icon: Bell },
  { id: 'stats', label: 'Statistik Kilat', icon: Trophy },
  { id: 'visi_misi', label: 'Visi & Misi', icon: Sparkles },
  { id: 'program', label: 'Program & Keunggulan', icon: BookOpen },
  { id: 'fasilitas', label: 'Fasilitas (+Foto)', icon: School },
  { id: 'aktivitas', label: 'Aktivitas (+Foto)', icon: Activity },
  { id: 'prestasi_testimoni', label: 'Prestasi & Testimoni', icon: Award },
  { id: 'jadwal', label: 'Jadwal Gelombang', icon: Calendar },
  { id: 'faq_kontak', label: 'Kontak & FAQ', icon: HelpCircle },
  { id: 'tampilan', label: 'Warna, Font & Tampilan', icon: Palette },
]

// Common Lucide Icon Options for pickers
const iconOptions = [
  { label: 'Masjid / Gedung (Building)', value: 'Building' },
  { label: 'Madrasah / Pesantren (School)', value: 'School' },
  { label: 'Kitab Kuning / Buku (BookOpen)', value: 'BookOpen' },
  { label: 'Komputer / TI (Laptop)', value: 'Laptop' },
  { label: 'Piala / Prestasi (Trophy)', value: 'Trophy' },
  { label: 'Medali / Juara (Award)', value: 'Award' },
  { label: 'Poskestren / Peduli (Heart)', value: 'Heart' },
  { label: 'Aktivitas / Olahraga (Activity)', value: 'Activity' },
  { label: 'Shalawat / Berkah (Sparkles)', value: 'Sparkles' },
  { label: 'Dzurriyah / Santri (Users)', value: 'Users' },
  { label: 'Karakter / Keamanan (ShieldCheck)', value: 'ShieldCheck' },
  { label: 'Akademik / Sarjana (GraduationCap)', value: 'GraduationCap' },
  { label: 'Musyawarah / Diskusi (MessageCircle)', value: 'MessageCircle' },
  { label: 'Seni Hadrah / Semangat (Flame)', value: 'Flame' },
  { label: 'Gotong Royong (HeartHandshake)', value: 'HeartHandshake' },
  { label: 'Piagam / Ijazah (Scroll)', value: 'Scroll' },
  { label: 'Kalender / Jadwal (Calendar)', value: 'Calendar' },
  { label: 'Lokasi Pesantren (MapPin)', value: 'MapPin' },
]

// Color options for icons and cards
const colorOptions = [
  { label: 'Hijau Zamrud (Emerald)', value: 'emerald', bgClass: 'bg-emerald-500' },
  { label: 'Emas Berkah (Amber)', value: 'amber', bgClass: 'bg-amber-500' },
  { label: 'Biru Samudra (Sky)', value: 'sky', bgClass: 'bg-sky-500' },
  { label: 'Teal Nusantara (Teal)', value: 'teal', bgClass: 'bg-teal-500' },
  { label: 'Ungu Mulia (Indigo)', value: 'indigo', bgClass: 'bg-indigo-500' },
  { label: 'Merah Maroon (Rose)', value: 'rose', bgClass: 'bg-rose-500' },
]

// Font Family Options
const fontOptions = [
  { label: 'Plus Jakarta Sans (Standar Sistem, Modern & Bersih)', value: 'Plus Jakarta Sans' },
  { label: 'Inter (Sleek Tech & Profesional)', value: 'Inter' },
  { label: 'Poppins (Geometris & Ramah)', value: 'Poppins' },
  { label: 'Outfit (Trendy & Display)', value: 'Outfit' },
  { label: 'DM Sans (Kontemporer Elegan)', value: 'DM Sans' },
  { label: 'Amiri (Klasik Arab & Pesantren Berwibawa)', value: 'Amiri' },
]

// Announcement Styles
const announcementStyles = [
  { label: 'Hijau Zamrud Islami (Emerald)', value: 'emerald' },
  { label: 'Emas Berkah (Amber Elegan)', value: 'amber' },
  { label: 'Biru Samudra (Navy Sky)', value: 'sky' },
  { label: 'Slate Gelap (Minimalis Modern)', value: 'dark' },
]

// Image upload handlers

// Upload for Logo
const handleLogoUpload = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    const compressed = await compressImage(file, 400, 400, 0.9)
    form.identitas.logo_url = compressed
  } catch (err) {
    alert(err.message || 'Gagal memproses unggahan gambar logo.')
  }
}

const removeLogo = () => {
  form.identitas.logo_url = ''
}

// Upload for Hero Image
const handleHeroImageUpload = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    const compressed = await compressImage(file, 1200, 800, 0.8)
    form.identitas.hero_image_url = compressed
  } catch (err) {
    alert(err.message || 'Gagal memproses unggahan foto utama hero.')
  }
}

const removeHeroImage = () => {
  form.identitas.hero_image_url = ''
}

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
    color: 'emerald',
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
    color: 'amber',
    image: '',
  })
}

const removeActivity = (index) => {
  if (confirm('Apakah Anda yakin ingin menghapus aktivitas ini?')) {
    form.aktivitas.splice(index, 1)
  }
}

// Add / Remove Program
const addProgram = () => {
  form.program.push({
    id: `prog-${Date.now()}`,
    nama: 'Program Baru',
    desc: 'Deskripsi kurikulum dan sasaran program',
    icon: 'BookOpen',
    color: 'emerald',
  })
}

const removeProgram = (index) => {
  if (confirm('Apakah Anda yakin ingin menghapus program ini?')) {
    form.program.splice(index, 1)
  }
}

// Add / Remove Keunggulan
const addKeunggulan = () => {
  form.keunggulan.push({
    id: `kg-${Date.now()}`,
    judul: 'Keunggulan Baru',
    desc: 'Deskripsi keunggulan pondok pesantren',
    icon: 'Building',
    color: 'emerald',
    points: ['Poin keunggulan 1', 'Poin keunggulan 2'],
  })
}

const removeKeunggulan = (index) => {
  if (confirm('Apakah Anda yakin ingin menghapus keunggulan ini?')) {
    form.keunggulan.splice(index, 1)
  }
}

// Add / Remove FAQ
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

// Add / Remove Testimoni
const addTestimoni = () => {
  form.testimoni.push({
    id: `testi-${Date.now()}`,
    nama: 'Nama Lengkap Wali / Alumni',
    angkatan: 'Alumni 2020, Mahasiswa',
    teks: 'Tuliskan kesan dan testimoni positif selama menimba ilmu di pesantren...',
    rating: 5,
  })
}

const removeTestimoni = (index) => {
  form.testimoni.splice(index, 1)
}

// Add / Remove Jadwal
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

// Add / Remove Misi
const addMisi = () => {
  const nextNum = String(form.visi_misi.misi.length + 1).padStart(2, '0')
  form.visi_misi.misi.push({
    nomor: nextNum,
    judul: 'Misi Baru',
    desc: 'Penjelasan misi pesantren...',
  })
}

const removeMisi = (index) => {
  form.visi_misi.misi.splice(index, 1)
}

// Save and reset actions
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
      'Apakah Anda yakin ingin mengembalikan seluruh konten Landing Page ke teks asli default Pondok Pesantren Qomaruddin? Perubahan kustom yang belum disimpan akan hilang.'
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
  <div class="space-y-6 pb-8">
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
          Kelola logo, foto utama hero, teks, fasilitas (upload foto galeri), aktivitas, warna ikon, dan font langsung dari panel admin tanpa ubah kode sumber.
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
        role="alert"
        class="alert alert-success shadow-xs flex items-center justify-between"
      >
        <div class="flex items-center gap-3">
          <CheckCircle2 class="w-5 h-5 flex-shrink-0" />
          <span class="text-sm font-medium">{{ saveMessage }}</span>
        </div>
        <button
          type="button"
          class="btn btn-ghost btn-xs underline"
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
            ? 'bg-primary text-primary-content shadow-xs'
            : 'bg-base-100 text-base-content/70 hover:bg-base-200 hover:text-base-content border border-base-300'
        "
        @click="activeTab = t.id"
      >
        <component :is="t.icon" class="w-4 h-4" />
        <span>{{ t.label }}</span>
      </button>
    </div>

    <!-- ==================== TAB 1: IDENTITAS, LOGO & HERO ==================== -->
    <div v-show="activeTab === 'hero'" class="space-y-6">
      <!-- Card Upload Logo Resmi Pesantren -->
      <BaseCard title="Logo Resmi Lembaga / Pesantren">
        <div class="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <!-- Logo Preview Box -->
          <div class="w-24 h-24 rounded-2xl border-2 border-dashed border-base-300 bg-base-200/50 flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
            <img
              v-if="form.identitas.logo_url"
              :src="form.identitas.logo_url"
              alt="Logo Preview"
              class="w-full h-full object-contain p-2"
            />
            <div v-else class="text-center p-2 text-base-content/40">
              <School class="w-8 h-8 mx-auto mb-1 text-primary" />
              <span class="text-[10px] font-bold block">Ikon Bawaan</span>
            </div>
          </div>

          <!-- Logo Upload Controls -->
          <div class="space-y-3 flex-1">
            <div class="flex items-center gap-2 flex-wrap">
              <label class="btn btn-sm btn-primary rounded-xl gap-2 cursor-pointer shadow-xs">
                <Upload class="w-4 h-4" />
                <span>Pilih Logo dari Galeri / Kamera</span>
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="handleLogoUpload"
                />
              </label>

              <button
                v-if="form.identitas.logo_url"
                type="button"
                class="btn btn-sm btn-ghost text-error hover:bg-error/10 rounded-xl gap-1"
                @click="removeLogo"
              >
                <Trash2 class="w-4 h-4" />
                <span>Hapus Logo (Gunakan Ikon)</span>
              </button>
            </div>
            <p class="text-xs text-base-content/60">
              Format didukung: PNG transparan, JPG, WebP. Otomatis dikompresi agar ringan dan tidak membebani memori.
            </p>

            <!-- Fallback Icon Picker & Color if no custom logo uploaded -->
            <div v-if="!form.identitas.logo_url" class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <BaseSelect
                v-model="form.identitas.logo_icon"
                label="Pilihan Ikon Logo Bawaan"
                :options="iconOptions"
              />
              <BaseSelect
                v-model="form.identitas.logo_color"
                label="Warna Latar Ikon Logo"
                :options="colorOptions"
              />
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Card Upload Foto Hero / Kampus Pesantren -->
      <BaseCard title="Foto Utama Kampus Pesantren (Hero Showcase)">
        <div class="space-y-4">
          <div class="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <!-- Hero Photo Preview -->
            <div class="w-full sm:w-60 h-36 rounded-2xl border-2 border-dashed border-base-300 bg-base-200/50 flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
              <img
                v-if="form.identitas.hero_image_url"
                :src="form.identitas.hero_image_url"
                alt="Hero Photo Preview"
                class="w-full h-full object-cover"
              />
              <div v-else class="text-center p-3 text-base-content/40">
                <ImageIcon class="w-8 h-8 mx-auto mb-1 text-base-content/30" />
                <span class="text-xs font-semibold block">Kartu Statistik Bawaan</span>
              </div>
            </div>

            <!-- Hero Photo Controls -->
            <div class="space-y-3 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <label class="btn btn-sm btn-primary rounded-xl gap-2 cursor-pointer shadow-xs">
                  <Upload class="w-4 h-4" />
                  <span>Upload Foto Gedung / Santri</span>
                  <input
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="handleHeroImageUpload"
                  />
                </label>

                <button
                  v-if="form.identitas.hero_image_url"
                  type="button"
                  class="btn btn-sm btn-ghost text-error hover:bg-error/10 rounded-xl gap-1"
                  @click="removeHeroImage"
                >
                  <Trash2 class="w-4 h-4" />
                  <span>Gunakan Kartu Statistik Standar</span>
                </button>
              </div>
              <p class="text-xs text-base-content/60">
                Jika diunggah, foto kampus/gerbang pondok akan tampil gagah di sebelah kanan judul utama dengan efek gradasi dan badge identitas.
              </p>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Identitas Lembaga & Teks Hero -->
      <BaseCard title="Teks Identitas Lembaga & Hero Banner">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            v-model="form.identitas.nama_lembaga"
            label="Nama Resmi Lembaga / Pesantren"
            placeholder="Pondok Pesantren Qomaruddin"
          />
          <BaseInput
            v-model="form.identitas.subtitle"
            label="Subtitle / Alamat Singkat & Sejarah"
            placeholder="Sampurnan, Bungah, Gresik, Berdiri Sejak 1775 M"
          />
          <BaseInput
            v-model="form.identitas.tahun_berdiri"
            label="Tahun Berdiri"
            placeholder="1775 M"
          />
          <BaseInput
            v-model="form.identitas.badge_akreditasi"
            label="Badge Status / Akreditasi"
            placeholder="Terakreditasi A (Unggul)"
          />
          <div class="md:col-span-2">
            <BaseInput
              v-model="form.identitas.salam_arab"
              label="Teks Salam Pembuka (Arab & Terjemah)"
              placeholder="بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ, Assalamu'alaikum Warahmatullahi Wabarakatuh"
            />
          </div>
          <BaseInput
            v-model="form.identitas.hero_title_prefix"
            label="Awalan Judul Hero"
            placeholder="Sistem Penerimaan"
          />
          <BaseInput
            v-model="form.identitas.hero_title_highlight"
            label="Judul Sorotan Aksen"
            placeholder="Santri Baru (PSB)"
          />
          <BaseInput
            v-model="form.identitas.hero_badge_gelombang"
            label="Lencana Gelombang di Atas Judul"
            placeholder="TELAH DIBUKA PENDAFTARAN TAHUN AJARAN 2027/2028"
          />
          <BaseInput
            v-model="form.identitas.cta_primary_text"
            label="Teks Tombol Utama (CTA)"
            placeholder="Daftar Santri Baru"
          />
          <div class="md:col-span-2">
            <label class="label text-xs font-semibold text-base-content/70">Deskripsi Pengantar Hero</label>
            <textarea
              v-model="form.identitas.hero_desc"
              rows="3"
              class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
              placeholder="Tuliskan gambaran umum pesantren..."
            />
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 2: BAR PENGUMUMAN ==================== -->
    <div v-show="activeTab === 'pengumuman'" class="space-y-6">
      <BaseCard title="Pengaturan Bar Pengumuman (Top Banner)">
        <div class="space-y-5">
          <div class="flex items-center justify-between p-4 bg-base-200/50 rounded-2xl border border-base-300">
            <div>
              <p class="font-bold text-sm text-base-content">Tampilkan Bar Pengumuman di Atas Navbar</p>
              <p class="text-xs text-base-content/65">Jika aktif, bar pengumuman elegan akan muncul di posisi teratas landing page.</p>
            </div>
            <input
              v-model="form.pengumuman.aktif"
              type="checkbox"
              class="toggle toggle-primary"
            />
          </div>

          <div v-if="form.pengumuman.aktif" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseSelect
              v-model="form.pengumuman.style"
              label="Tema & Warna Bar Pengumuman"
              :options="announcementStyles"
            />
            <BaseInput
              v-model="form.pengumuman.badge_text"
              label="Teks Lencana (Badge)"
              placeholder="INFO RESMI"
            />
            <div class="md:col-span-2">
              <label class="label text-xs font-semibold text-base-content/70">Isi Pengumuman / Pesan Berjalan</label>
              <textarea
                v-model="form.pengumuman.teks"
                rows="3"
                class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
                placeholder="Tuliskan pengumuman resmi pendaftaran santri baru..."
              />
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 3: STATISTIK ==================== -->
    <div v-show="activeTab === 'stats'" class="space-y-6">
      <BaseCard title="Angka Metrik & Statistik Utama">
        <p class="text-xs text-base-content/65 mb-4">
          Statistik ini ditampilkan di kartu sorotan Hero dengan animasi penghitung angka otomatis.
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <BaseInput
            v-model="form.stats.tahun_pengabdian"
            label="Tahun Pengabdian"
            placeholder="270+"
          />
          <BaseInput
            v-model="form.stats.alumni_tersebar"
            label="Alumni & Santri Tersebar"
            placeholder="15.000+"
          />
          <BaseInput
            v-model="form.stats.dewan_asatidz"
            label="Jumlah Dewan Asatidz / Kiai"
            placeholder="120+"
          />
          <BaseInput
            v-model="form.stats.unit_pendidikan"
            label="Jumlah Unit Pendidikan Terpadu"
            placeholder="8 Lembaga"
          />
          <BaseInput
            v-model="form.stats.tahun_ajaran"
            label="Tahun Ajaran Aktif PSB"
            placeholder="2027/2028"
          />
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 4: VISI & MISI ==================== -->
    <div v-show="activeTab === 'visi_misi'" class="space-y-6">
      <BaseCard title="Visi Pesantren">
        <label class="label text-xs font-semibold text-base-content/70">Rumusan Visi Pondok Pesantren Qomaruddin</label>
        <textarea
          v-model="form.visi_misi.visi"
          rows="3"
          class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
        />
      </BaseCard>

      <BaseCard title="Daftar Butir Misi Pesantren">
        <div class="space-y-4">
          <div
            v-for="(misi, idx) in form.visi_misi.misi"
            :key="idx"
            class="p-4 bg-base-200/50 rounded-2xl border border-base-300 relative space-y-3"
          >
            <div class="flex items-center justify-between">
              <BaseBadge variant="primary" size="sm">Misi {{ misi.nomor || (idx + 1) }}</BaseBadge>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeMisi(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
            <BaseInput
              v-model="misi.judul"
              label="Judul Pokok Misi"
            />
            <div>
              <label class="label text-xs font-semibold text-base-content/70">Uraian Misi</label>
              <textarea
                v-model="misi.desc"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
              />
            </div>
          </div>

          <BaseButton variant="outline" size="sm" @click="addMisi">
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Butir Misi
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 5: PROGRAM & KEUNGGULAN ==================== -->
    <div v-show="activeTab === 'program'" class="space-y-6">
      <!-- Program Unggulan -->
      <BaseCard title="Program Pendidikan Unggulan">
        <div class="space-y-4">
          <div
            v-for="(prog, idx) in form.program"
            :key="prog.id"
            class="p-4 bg-base-200/50 rounded-2xl border border-base-300 space-y-3"
          >
            <div class="flex items-center justify-between">
              <span class="font-bold text-sm text-base-content">Program #{{ idx + 1 }}</span>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeProgram(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <BaseInput
                v-model="prog.nama"
                label="Nama Program"
                class="sm:col-span-1"
              />
              <BaseSelect
                v-model="prog.icon"
                label="Ikon Lucide"
                :options="iconOptions"
              />
              <BaseSelect
                v-model="prog.color"
                label="Warna Aksen Ikon"
                :options="colorOptions"
              />
            </div>
            <div>
              <label class="label text-xs font-semibold text-base-content/70">Deskripsi Program</label>
              <textarea
                v-model="prog.desc"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
              />
            </div>
          </div>

          <BaseButton variant="outline" size="sm" @click="addProgram">
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Program Baru
          </BaseButton>
        </div>
      </BaseCard>

      <!-- Keunggulan Pesantren -->
      <BaseCard title="Keunggulan & Karakter Pesantren">
        <div class="space-y-4">
          <div
            v-for="(kg, idx) in form.keunggulan"
            :key="kg.id"
            class="p-4 bg-base-200/50 rounded-2xl border border-base-300 space-y-3"
          >
            <div class="flex items-center justify-between">
              <span class="font-bold text-sm text-base-content">Keunggulan #{{ idx + 1 }}</span>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeKeunggulan(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <BaseInput
                v-model="kg.judul"
                label="Judul Keunggulan"
                class="sm:col-span-1"
              />
              <BaseSelect
                v-model="kg.icon"
                label="Pilihan Ikon"
                :options="iconOptions"
              />
              <BaseSelect
                v-model="kg.color"
                label="Warna Ikon"
                :options="colorOptions"
              />
            </div>
            <div>
              <label class="label text-xs font-semibold text-base-content/70">Deskripsi Ringkas</label>
              <textarea
                v-model="kg.desc"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
              />
            </div>
          </div>

          <BaseButton variant="outline" size="sm" @click="addKeunggulan">
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Keunggulan Baru
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 6: FASILITAS (+UPLOAD FOTO GALERI) ==================== -->
    <div v-show="activeTab === 'fasilitas'" class="space-y-6">
      <BaseCard title="Fasilitas Pondok Pesantren (Bisa Upload Foto dari Galeri)">
        <p class="text-xs text-base-content/65 mb-4">
          Anda dapat memilih foto asli fasilitas dari galeri laptop atau kamera smartphone. Gambar otomatis dikompresi agar ringan dan tampil estetik. Jika foto tidak diunggah, sistem otomatis menampilkan ikon vektor yang Anda pilih.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="(fas, idx) in form.fasilitas"
            :key="fas.id"
            class="p-4 bg-base-200/50 rounded-2xl border border-base-300 space-y-4 flex flex-col justify-between"
          >
            <!-- Header Card Fasilitas -->
            <div class="flex items-center justify-between border-b border-base-300 pb-2">
              <div class="flex items-center gap-2">
                <BaseBadge variant="primary" size="sm">#{{ idx + 1 }}</BaseBadge>
                <span class="font-bold text-sm text-base-content">{{ fas.nama || 'Fasilitas' }}</span>
              </div>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeFacility(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>

            <!-- Preview Foto / Ikon -->
            <div class="relative w-full h-40 bg-base-300/40 rounded-xl overflow-hidden flex items-center justify-center border border-base-300">
              <img
                v-if="fas.image"
                :src="fas.image"
                :alt="fas.nama"
                class="w-full h-full object-cover"
              />
              <div v-else class="text-center p-4 text-base-content/40">
                <School class="w-10 h-10 mx-auto mb-1 text-primary" />
                <span class="text-xs font-semibold block">Belum ada foto galeri</span>
                <span class="text-[10px] block text-base-content/50">Menampilkan ikon fallback</span>
              </div>

              <!-- Overlay Badge Foto Aktif -->
              <BaseBadge
                v-if="fas.image"
                variant="success"
                size="sm"
                class="absolute top-2 right-2 shadow-md"
              >
                Foto Galeri Terpasang
              </BaseBadge>
            </div>

            <!-- Upload Photo Control -->
            <div class="flex items-center gap-2 flex-wrap">
              <label class="btn btn-xs sm:btn-sm btn-primary rounded-xl gap-1.5 cursor-pointer shadow-xs">
                <Upload class="w-3.5 h-3.5" />
                <span>{{ fas.image ? 'Ganti Foto' : 'Pilih Foto Galeri' }}</span>
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="(e) => handleFacilityImageUpload(e, idx)"
                />
              </label>

              <button
                v-if="fas.image"
                type="button"
                class="btn btn-xs sm:btn-sm btn-ghost text-error hover:bg-error/10 rounded-xl gap-1"
                @click="removeFacilityImage(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus Foto</span>
              </button>
            </div>

            <!-- Form Inputs -->
            <div class="space-y-3">
              <BaseInput
                v-model="fas.nama"
                label="Nama Fasilitas"
                placeholder="Masjid Jami' Qomaruddin"
              />
              <div class="grid grid-cols-2 gap-2">
                <BaseSelect
                  v-model="fas.icon"
                  label="Ikon Alternatif"
                  :options="iconOptions"
                />
                <BaseSelect
                  v-model="fas.color"
                  label="Warna Ikon"
                  :options="colorOptions"
                />
              </div>
              <div>
                <label class="label text-xs font-semibold text-base-content/70">Deskripsi Fasilitas</label>
                <textarea
                  v-model="fas.desc"
                  rows="2"
                  class="textarea textarea-bordered w-full rounded-xl text-xs bg-base-100"
                  placeholder="Deskripsi singkat fasilitas..."
                />
              </div>
            </div>
          </div>
        </div>

        <div class="pt-4">
          <BaseButton variant="outline" size="sm" @click="addFacility">
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Fasilitas Baru
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 7: AKTIVITAS (+UPLOAD FOTO GALERI) ==================== -->
    <div v-show="activeTab === 'aktivitas'" class="space-y-6">
      <BaseCard title="Aktivitas & Tradisi Keseharian Santri (Bisa Upload Foto dari Galeri)">
        <p class="text-xs text-base-content/65 mb-4">
          Unggah dokumentasi nyata pengajian kitab, ziarah, seni hadrah, atau kegiatan santri lainnya dari memori perangkat.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="(akt, idx) in form.aktivitas"
            :key="akt.id"
            class="p-4 bg-base-200/50 rounded-2xl border border-base-300 space-y-4 flex flex-col justify-between"
          >
            <!-- Header Card Aktivitas -->
            <div class="flex items-center justify-between border-b border-base-300 pb-2">
              <div class="flex items-center gap-2">
                <BaseBadge variant="primary" size="sm">#{{ idx + 1 }}</BaseBadge>
                <span class="font-bold text-sm text-base-content">{{ akt.nama || 'Aktivitas' }}</span>
              </div>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeActivity(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>

            <!-- Preview Foto / Ikon -->
            <div class="relative w-full h-40 bg-base-300/40 rounded-xl overflow-hidden flex items-center justify-center border border-base-300">
              <img
                v-if="akt.image"
                :src="akt.image"
                :alt="akt.nama"
                class="w-full h-full object-cover"
              />
              <div v-else class="text-center p-4 text-base-content/40">
                <Activity class="w-10 h-10 mx-auto mb-1 text-primary" />
                <span class="text-xs font-semibold block">Belum ada foto kegiatan</span>
                <span class="text-[10px] block text-base-content/50">Menampilkan ikon fallback</span>
              </div>

              <!-- Overlay Badge Foto Aktif -->
              <BaseBadge
                v-if="akt.image"
                variant="success"
                size="sm"
                class="absolute top-2 right-2 shadow-md"
              >
                Foto Kegiatan Terpasang
              </BaseBadge>
            </div>

            <!-- Upload Photo Control -->
            <div class="flex items-center gap-2 flex-wrap">
              <label class="btn btn-xs sm:btn-sm btn-primary rounded-xl gap-1.5 cursor-pointer shadow-xs">
                <Upload class="w-3.5 h-3.5" />
                <span>{{ akt.image ? 'Ganti Foto' : 'Pilih Foto Galeri' }}</span>
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="(e) => handleActivityImageUpload(e, idx)"
                />
              </label>

              <button
                v-if="akt.image"
                type="button"
                class="btn btn-xs sm:btn-sm btn-ghost text-error hover:bg-error/10 rounded-xl gap-1"
                @click="removeActivityImage(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus Foto</span>
              </button>
            </div>

            <!-- Form Inputs -->
            <div class="space-y-3">
              <BaseInput
                v-model="akt.nama"
                label="Nama Aktivitas / Tradisi"
                placeholder="Kajian Kitab Salaf Rutin"
              />
              <div class="grid grid-cols-2 gap-2">
                <BaseSelect
                  v-model="akt.icon"
                  label="Ikon Alternatif"
                  :options="iconOptions"
                />
                <BaseSelect
                  v-model="akt.color"
                  label="Warna Ikon"
                  :options="colorOptions"
                />
              </div>
              <div>
                <label class="label text-xs font-semibold text-base-content/70">Deskripsi Aktivitas</label>
                <textarea
                  v-model="akt.desc"
                  rows="2"
                  class="textarea textarea-bordered w-full rounded-xl text-xs bg-base-100"
                  placeholder="Deskripsi kegiatan santri..."
                />
              </div>
            </div>
          </div>
        </div>

        <div class="pt-4">
          <BaseButton variant="outline" size="sm" @click="addActivity">
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Aktivitas Baru
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 8: PRESTASI & TESTIMONI ==================== -->
    <div v-show="activeTab === 'prestasi_testimoni'" class="space-y-6">
      <BaseCard title="Prestasi Santri & Ma'had">
        <div class="space-y-4">
          <div
            v-for="(pres, idx) in form.prestasi"
            :key="pres.id"
            class="p-4 bg-base-200/50 rounded-2xl border border-base-300 space-y-3"
          >
            <div class="flex items-center justify-between">
              <span class="font-bold text-sm text-base-content">Prestasi #{{ idx + 1 }}</span>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="form.prestasi.splice(idx, 1)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <BaseInput
                v-model="pres.juara"
                label="Gelar / Juara"
                placeholder="Juara 1 MQK Nasional"
                class="sm:col-span-1"
              />
              <BaseInput
                v-model="pres.kategori"
                label="Bidang / Lomba"
                placeholder="Fathul Qorib Kemenag RI"
                class="sm:col-span-1"
              />
              <BaseInput
                v-model="pres.tahun"
                label="Tahun"
                placeholder="2025"
                class="sm:col-span-1"
              />
            </div>
          </div>

          <BaseButton
            variant="outline"
            size="sm"
            @click="form.prestasi.push({ id: `pres-${Date.now()}`, juara: 'Juara Baru', kategori: 'Bidang Lomba', tahun: '2026' })"
          >
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Prestasi
          </BaseButton>
        </div>
      </BaseCard>

      <BaseCard title="Testimoni Alumni & Wali Santri">
        <div class="space-y-4">
          <div
            v-for="(testi, idx) in form.testimoni"
            :key="testi.id"
            class="p-4 bg-base-200/50 rounded-2xl border border-base-300 space-y-3"
          >
            <div class="flex items-center justify-between">
              <span class="font-bold text-sm text-base-content">Testimoni #{{ idx + 1 }}</span>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeTestimoni(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <BaseInput
                v-model="testi.nama"
                label="Nama Tokoh / Wali / Alumni"
              />
              <BaseInput
                v-model="testi.angkatan"
                label="Peran / Angkatan / Profesi"
              />
            </div>
            <div>
              <label class="label text-xs font-semibold text-base-content/70">Kutipan Testimoni</label>
              <textarea
                v-model="testi.teks"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
              />
            </div>
          </div>

          <BaseButton variant="outline" size="sm" @click="addTestimoni">
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Testimoni Baru
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 9: JADWAL PSB ==================== -->
    <div v-show="activeTab === 'jadwal'" class="space-y-6">
      <BaseCard title="Jadwal & Tahapan Gelombang PSB">
        <div class="space-y-4">
          <div
            v-for="(jdw, idx) in form.jadwal"
            :key="jdw.id"
            class="p-4 bg-base-200/50 rounded-2xl border border-base-300 space-y-3"
          >
            <div class="flex items-center justify-between">
              <span class="font-bold text-sm text-base-content">Gelombang / Tahap #{{ idx + 1 }}</span>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeJadwal(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <BaseInput
                v-model="jdw.kegiatan"
                label="Nama Tahapan / Gelombang"
                class="sm:col-span-2"
              />
              <BaseInput
                v-model="jdw.periode"
                label="Rentang Tanggal"
              />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <BaseInput
                v-model="jdw.status"
                label="Status Teks Badge"
                placeholder="Sedang Dibuka / Akan Datang"
              />
              <BaseSelect
                v-model="jdw.badgeVariant"
                label="Warna Status"
                :options="[
                  { label: 'Hijau (Success)', value: 'success' },
                  { label: 'Kuning (Warning)', value: 'warning' },
                  { label: 'Abu-abu (Neutral)', value: 'neutral' },
                  { label: 'Biru (Primary)', value: 'primary' },
                ]"
              />
            </div>
          </div>

          <BaseButton variant="outline" size="sm" @click="addJadwal">
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Gelombang Baru
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 10: KONTAK & FAQ ==================== -->
    <div v-show="activeTab === 'faq_kontak'" class="space-y-6">
      <BaseCard title="Kontak Sekretariat Panitia PSB">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput
            v-model="form.kontak.telepon_whatsapp"
            label="Nomor WhatsApp Panitia"
            placeholder="081234567890"
          />
          <BaseInput
            v-model="form.kontak.telepon_kantor"
            label="Telepon Kantor Sekretariat"
            placeholder="(031) 3949xxx"
          />
          <BaseInput
            v-model="form.kontak.email"
            label="Email Resmi PSB"
            placeholder="psb@qomaruddin.ponpes.id"
          />
          <BaseInput
            v-model="form.kontak.jam_layanan"
            label="Jam Layanan Kantor"
            placeholder="Setiap Hari (07.30 - 15.00 WIB)"
          />
          <div class="sm:col-span-2">
            <BaseInput
              v-model="form.kontak.alamat_lengkap"
              label="Alamat Lengkap Pesantren"
              placeholder="Jl. Raya Sampurnan No. 01, Bungah, Gresik"
            />
          </div>
          <div class="sm:col-span-2">
            <BaseInput
              v-model="form.kontak.link_gmaps"
              label="Tautan Google Maps Lokasi Pondok"
              placeholder="https://maps.google.com/..."
            />
          </div>
        </div>
      </BaseCard>

      <BaseCard title="Daftar Pertanyaan Umum (FAQ)">
        <div class="space-y-4">
          <div
            v-for="(fq, idx) in form.faq"
            :key="fq.id"
            class="p-4 bg-base-200/50 rounded-2xl border border-base-300 space-y-3"
          >
            <div class="flex items-center justify-between">
              <span class="font-bold text-sm text-base-content">Pertanyaan #{{ idx + 1 }}</span>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                @click="removeFaq(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
            <BaseInput
              v-model="fq.q"
              label="Pertanyaan"
            />
            <div>
              <label class="label text-xs font-semibold text-base-content/70">Jawaban</label>
              <textarea
                v-model="fq.a"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
              />
            </div>
          </div>

          <BaseButton variant="outline" size="sm" @click="addFaq">
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Pertanyaan FAQ
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 11: TEMA, WARNA & TIPOGRAFI ==================== -->
    <div v-show="activeTab === 'tampilan'" class="space-y-6">
      <BaseCard title="Tema Warna Aksen Global (Website Landing Page)">
        <p class="text-xs text-base-content/65 mb-4">
          Pilih palet warna aksen utama yang selaras dengan nilai-nilai pesantren. Warna ini akan diterapkan otomatis pada tombol utama, lencana, nomor statistik, dan highlight navigasi.
        </p>

        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div
            v-for="color in colorOptions"
            :key="color.value"
            class="p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-3 select-none"
            :class="
              form.tampilan.theme_accent === color.value
                ? 'border-primary bg-primary/10 shadow-xs'
                : 'border-base-300 bg-base-100 hover:border-base-content/30'
            "
            @click="form.tampilan.theme_accent = color.value"
          >
            <span class="w-6 h-6 rounded-full flex-shrink-0 shadow-xs" :class="color.bgClass" />
            <div class="flex-1 min-w-0">
              <span class="font-bold text-xs sm:text-sm text-base-content block truncate">{{ color.label.split('(')[0] }}</span>
              <span class="text-[10px] text-base-content/60 block">{{ color.value }}</span>
            </div>
            <CheckCircle2
              v-if="form.tampilan.theme_accent === color.value"
              class="w-5 h-5 text-primary flex-shrink-0"
            />
          </div>
        </div>
      </BaseCard>

      <BaseCard title="Tipografi & Jenis Font Landing Page">
        <div class="space-y-4">
          <BaseSelect
            v-model="form.tampilan.font_family"
            label="Pilih Jenis Font Utama"
            :options="fontOptions"
          />

          <!-- Live Font Preview -->
          <div
            class="p-5 bg-base-200/50 rounded-2xl border border-base-300 space-y-2"
            :style="{ fontFamily: form.tampilan.font_family + ', sans-serif' }"
          >
            <span class="text-xs font-bold text-primary uppercase tracking-widest block">Pratinjau Langsung Font: {{ form.tampilan.font_family }}</span>
            <h2 class="text-xl sm:text-2xl font-extrabold text-base-content">
              Pondok Pesantren Qomaruddin: Melestarikan Tradisi Keilmuan Ulul Albab
            </h2>
            <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed">
              Mendidik generasi santri yang berwawasan kebangsaan, berakhlaqul karimah, mandiri dan menguasai kitab salaf serta teknologi modern.
            </p>
          </div>
        </div>
      </BaseCard>

      <BaseCard title="Saklar Visibilitas Komponen Landing Page">
        <div class="space-y-3">
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Tampilkan Bagian Statistik Kilat</p>
              <p class="text-[11px] text-base-content/60">Tahun pengabdian, alumni, asatidz, dan lembaga</p>
            </div>
            <input
              v-model="form.tampilan.show_stats"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Tampilkan Bagian Fasilitas Pesantren</p>
              <p class="text-[11px] text-base-content/60">Kartu masjid, asrama, lab komputer, poskestren</p>
            </div>
            <input
              v-model="form.tampilan.show_fasilitas"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Tampilkan Bagian Aktivitas Santri</p>
              <p class="text-[11px] text-base-content/60">Kajian salaf, ziarah maqbarah, hadrah banjari</p>
            </div>
            <input
              v-model="form.tampilan.show_aktivitas"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Tampilkan Bagian Prestasi & Testimoni</p>
              <p class="text-[11px] text-base-content/60">Trofi juara santri dan ulasan wali santri/alumni</p>
            </div>
            <input
              v-model="form.tampilan.show_prestasi"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Bottom Actions Card (Paten / Statis di Bagian Bawah Halaman) -->
    <div class="card bg-base-100 border border-base-300 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="flex items-center gap-3">
        <BaseBadge variant="success" size="sm" class="gap-1.5 font-medium">
          <span class="w-1.5 h-1.5 rounded-full bg-success"></span>
          Siap Disimpan
        </BaseBadge>
        <span class="text-xs text-base-content/70">
          Seluruh konfigurasi perubahan CMS siap disimpan ke sistem
        </span>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <BaseButton
          variant="outline"
          size="sm"
          title="Buka Website Landing Page Publik di Tab Baru"
          @click="openPublicLandingPage"
        >
          <template #icon-left>
            <ExternalLink class="w-4 h-4" />
          </template>
          Buka Web Publik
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
          Simpan Semua Perubahan
        </BaseButton>
      </div>
    </div>
  </div>
</template>
