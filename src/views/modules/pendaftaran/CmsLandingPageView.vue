<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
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
  EyeOff,
  Target,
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

const route = useRoute()
const router = useRouter()
const cmsStore = useLandingPageCmsStore()

// Local editable copy of CMS state
const form = reactive(JSON.parse(JSON.stringify(cmsStore.content)))

// Ensure new sub-objects exist safely
if (!form.identitas) form.identitas = {}
if (!form.pengumuman) form.pengumuman = {}
if (!form.tampilan) form.tampilan = {}
if (!form.visi_misi) form.visi_misi = { visi: '', misi: [] }
if (!Array.isArray(form.visi_misi.misi)) form.visi_misi.misi = []

const tampilanDefaults = {
  show_announcement: true,
  show_hero_stats: true,
  show_stats: true,
  show_visi_misi: true,
  show_keunggulan: true,
  show_program: true,
  show_fasilitas: true,
  show_aktivitas: true,
  show_prestasi: true,
  show_testimoni: true,
  show_alur: true,
  show_cek_status: true,
  show_faq: true,
  show_cta: true,
}
for (const [key, val] of Object.entries(tampilanDefaults)) {
  if (form.tampilan[key] === undefined) {
    form.tampilan[key] = val
  }
}

// Active Tab navigation
const activeTab = ref('hero')
const isSaving = ref(false)
const saveSuccess = ref(false)
const saveMessage = ref('')

const tabs = [
  { id: 'hero', label: 'Judul Web, Identitas & Logo', icon: Building, desc: 'Kelola nama lembaga, logo resmi, dan teks sambutan utama.' },
  { id: 'pengumuman', label: 'Jadwal Penting & Pengumuman', icon: Bell, desc: 'Pita pengumuman berjalan dan jadwal penting pendaftaran.' },
  { id: 'visi_misi', label: 'Visi & Misi', icon: Target, desc: 'Rumusan visi resmi dan butir misi kepesantrenan.' },
  { id: 'program', label: 'Program Pendidikan & Keunggulan', icon: BookOpen, desc: 'Kurikulum madin, takhasus kitab, tahfidz, dan keunggulan santri.' },
  { id: 'stats', label: 'Statistik Kilat', icon: Trophy, desc: 'Angka capaian, jumlah santri, alumni, dan akreditasi.' },
  { id: 'fasilitas', label: 'Fasilitas Sekolah (+Foto)', icon: School, desc: 'Sarana, gedung asrama, lab komputer, dan ruang belajar.' },
  { id: 'aktivitas', label: 'Kegiatan Siswa (+Foto)', icon: Activity, desc: 'Kegiatan harian, ekstra kurikuler, dan rutinitas santri.' },
  { id: 'prestasi_testimoni', label: 'Prestasi & Testimoni', icon: Award, desc: 'Daftar kejuaraan, piagam penghargaan, dan ulasan wali santri.' },
  { id: 'faq_kontak', label: 'FAQ & Kontak Informasi', icon: HelpCircle, desc: 'Tanya jawab seputar pendaftaran, alamat, dan narahubung.' },
  { id: 'tampilan', label: 'Warna, Font & Tampilan', icon: Palette, desc: 'Pengaturan tema warna, tipografi, dan gaya visual web.' },
]

// Current active tab information
const currentTabInfo = computed(() => {
  return tabs.find((t) => t.id === activeTab.value) || tabs[0]
})

// Sync query parameter with active tab
const syncTabFromQuery = () => {
  const queryTab = route.query.tab
  if (queryTab && tabs.some((t) => t.id === queryTab)) {
    activeTab.value = queryTab
  } else {
    activeTab.value = 'hero'
  }
}

onMounted(() => {
  syncTabFromQuery()
})

watch(
  () => route.query.tab,
  () => {
    syncTabFromQuery()
  }
)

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
    <!-- Header Section (Dynamic section title directly reflecting sidebar menu) -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <router-link to="/modules/pendaftaran/dashboard" class="text-xs text-base-content/50 hover:underline">
            Dashboard PSB
          </router-link>
          <span class="text-xs text-base-content/30">•</span>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 shadow-2xs">
            <component :is="currentTabInfo.icon" class="w-3.5 h-3.5" />
            {{ currentTabInfo.label }}
          </span>
        </div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>{{ currentTabInfo.label }}</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          {{ currentTabInfo.desc }}
        </p>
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

    <!-- ==================== TAB 1: IDENTITAS, LOGO & HERO ==================== -->
    <div v-show="activeTab === 'hero'" class="space-y-6">
      <!-- Toggle Card Penayangan Banner Statistik Hero -->
      <div
        class="p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        :class="form.tampilan.show_hero_stats !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
      >
        <div class="flex items-start sm:items-center gap-3.5">
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            :class="form.tampilan.show_hero_stats !== false ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
          >
            <Eye v-if="form.tampilan.show_hero_stats !== false" class="w-5 h-5" />
            <EyeOff v-else class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="font-bold text-sm sm:text-base text-base-content">Kartu Ringkasan Statistik Hero</h3>
              <BaseBadge
                :variant="form.tampilan.show_hero_stats !== false ? 'success' : 'ghost'"
                size="sm"
                class="font-bold tracking-wide"
              >
                {{ form.tampilan.show_hero_stats !== false ? 'Aktif di Web' : 'Nonaktif (Disembunyikan)' }}
              </BaseBadge>
            </div>
            <p class="text-xs text-base-content/65 mt-0.5">
              {{ form.tampilan.show_hero_stats !== false ? 'Kartu angka pendaftar & kuota PSB ditampilkan mengambang di bawah banner hero utama.' : 'Kartu angka statistik di bawah hero disembunyikan dari penayangan web publik.' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 self-end sm:self-auto flex-shrink-0">
          <span class="text-xs font-semibold text-base-content/70">
            {{ form.tampilan.show_hero_stats !== false ? 'Tampilkan' : 'Sembunyikan' }}
          </span>
          <input
            v-model="form.tampilan.show_hero_stats"
            type="checkbox"
            class="toggle toggle-primary toggle-md"
          />
        </div>
      </div>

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
            label="Subtitle / Alamat Singkat"
            placeholder="Sampurnan, Bungah, Gresik"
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
      <!-- Toggle Card Penayangan Pita Pengumuman -->
      <div
        class="p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        :class="(form.tampilan.show_announcement !== false && form.pengumuman.aktif !== false) ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
      >
        <div class="flex items-start sm:items-center gap-3.5">
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            :class="(form.tampilan.show_announcement !== false && form.pengumuman.aktif !== false) ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
          >
            <Eye v-if="(form.tampilan.show_announcement !== false && form.pengumuman.aktif !== false)" class="w-5 h-5" />
            <EyeOff v-else class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="font-bold text-sm sm:text-base text-base-content">Status Penayangan Pita Pengumuman</h3>
              <BaseBadge
                :variant="(form.tampilan.show_announcement !== false && form.pengumuman.aktif !== false) ? 'success' : 'ghost'"
                size="sm"
                class="font-bold tracking-wide"
              >
                {{ (form.tampilan.show_announcement !== false && form.pengumuman.aktif !== false) ? 'Aktif di Web' : 'Nonaktif (Disembunyikan)' }}
              </BaseBadge>
            </div>
            <p class="text-xs text-base-content/65 mt-0.5">
              {{ (form.tampilan.show_announcement !== false && form.pengumuman.aktif !== false) ? 'Pita teks pengumuman penting berjalan ditampilkan di bagian paling atas website publik.' : 'Pita teks pengumuman disembunyikan sepenuhnya dari website publik.' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 self-end sm:self-auto flex-shrink-0">
          <span class="text-xs font-semibold text-base-content/70">
            {{ (form.tampilan.show_announcement !== false && form.pengumuman.aktif !== false) ? 'Tampilkan' : 'Sembunyikan' }}
          </span>
          <input
            :checked="form.tampilan.show_announcement !== false && form.pengumuman.aktif !== false"
            type="checkbox"
            class="toggle toggle-primary toggle-md"
            @change="e => { form.tampilan.show_announcement = e.target.checked; form.pengumuman.aktif = e.target.checked; }"
          />
        </div>
      </div>

      <BaseCard title="Pengaturan Konten Bar Pengumuman">
        <div class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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

    <!-- ==================== TAB 3: VISI & MISI ==================== -->
    <div v-show="activeTab === 'visi_misi'" class="space-y-6">
      <!-- Toggle Card Penayangan Visi & Misi -->
      <div
        class="p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        :class="form.tampilan.show_visi_misi !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
      >
        <div class="flex items-start sm:items-center gap-3.5">
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            :class="form.tampilan.show_visi_misi !== false ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
          >
            <Eye v-if="form.tampilan.show_visi_misi !== false" class="w-5 h-5" />
            <EyeOff v-else class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="font-bold text-sm sm:text-base text-base-content">Status Penayangan Bagian Visi & Misi</h3>
              <BaseBadge
                :variant="form.tampilan.show_visi_misi !== false ? 'success' : 'ghost'"
                size="sm"
                class="font-bold tracking-wide"
              >
                {{ form.tampilan.show_visi_misi !== false ? 'Aktif di Web' : 'Nonaktif (Disembunyikan)' }}
              </BaseBadge>
            </div>
            <p class="text-xs text-base-content/65 mt-0.5">
              {{ form.tampilan.show_visi_misi !== false ? 'Bagian Visi & Misi beserta tombol menu navigasinya ditampilkan di website publik.' : 'Bagian Visi & Misi dan tombol menu navigasinya disembunyikan sepenuhnya dari web publik.' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 self-end sm:self-auto flex-shrink-0">
          <span class="text-xs font-semibold text-base-content/70">
            {{ form.tampilan.show_visi_misi !== false ? 'Tampilkan' : 'Sembunyikan' }}
          </span>
          <input
            v-model="form.tampilan.show_visi_misi"
            type="checkbox"
            class="toggle toggle-primary toggle-md"
          />
        </div>
      </div>

      <BaseCard title="Rumusan Visi Pesantren">
        <label class="label text-xs font-semibold text-base-content/70">Rumusan Visi Pondok Pesantren Qomaruddin</label>
        <textarea
          v-model="form.visi_misi.visi"
          rows="3"
          class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
          placeholder="Tuliskan rumusan visi pesantren..."
        />
      </BaseCard>

      <BaseCard title="Daftar Butir Misi Pesantren (Dinamis)">
        <p class="text-xs text-base-content/65 mb-4">
          Kelola butir-butir misi pesantren secara fleksibel. Anda dapat menambah, mengubah, atau menghapus butir misi kapan saja.
        </p>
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
                class="btn btn-ghost btn-xs text-error hover:bg-error/10"
                @click="removeMisi(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
            <BaseInput
              v-model="misi.judul"
              label="Judul Pokok Misi"
              placeholder="Contoh: Kemantapan Aqidah & Keluhuran Akhlaq"
            />
            <div>
              <label class="label text-xs font-semibold text-base-content/70">Uraian Butir Misi</label>
              <textarea
                v-model="misi.desc"
                rows="2"
                class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100"
                placeholder="Penjelasan rincian misi pesantren..."
              />
            </div>
          </div>

          <BaseButton variant="outline" size="sm" @click="addMisi">
            <template #icon-left><Plus class="w-4 h-4" /></template>
            Tambah Butir Misi Baru
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 4: STATISTIK ==================== -->
    <div v-show="activeTab === 'stats'" class="space-y-6">
      <!-- Toggle Card Penayangan Statistik -->
      <div
        class="p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        :class="form.tampilan.show_stats !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
      >
        <div class="flex items-start sm:items-center gap-3.5">
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            :class="form.tampilan.show_stats !== false ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
          >
            <Eye v-if="form.tampilan.show_stats !== false" class="w-5 h-5" />
            <EyeOff v-else class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="font-bold text-sm sm:text-base text-base-content">Status Penayangan Ringkasan Statistik</h3>
              <BaseBadge
                :variant="form.tampilan.show_stats !== false ? 'success' : 'ghost'"
                size="sm"
                class="font-bold tracking-wide"
              >
                {{ form.tampilan.show_stats !== false ? 'Aktif di Web' : 'Nonaktif (Disembunyikan)' }}
              </BaseBadge>
            </div>
            <p class="text-xs text-base-content/65 mt-0.5">
              {{ form.tampilan.show_stats !== false ? 'Angka metrik pendaftar, kuota, alumni, dan asatidz aktif ditampilkan di web publik.' : 'Data angka statistik PSB disembunyikan dari penayangan web publik.' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 self-end sm:self-auto flex-shrink-0">
          <span class="text-xs font-semibold text-base-content/70">
            {{ form.tampilan.show_stats !== false ? 'Tampilkan' : 'Sembunyikan' }}
          </span>
          <input
            v-model="form.tampilan.show_stats"
            type="checkbox"
            class="toggle toggle-primary toggle-md"
          />
        </div>
      </div>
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
          <BaseInput
            v-model="form.stats.total_pendaftar"
            label="Total Pendaftar"
            placeholder="190"
          />
          <BaseInput
            v-model="form.stats.kapasitas_kuota"
            label="Kapasitas Kuota"
            placeholder="240"
          />
          <BaseInput
            v-model="form.stats.sisa_kuota"
            label="Sisa Kuota"
            placeholder="50"
          />
          <BaseInput
            v-model="form.stats.jalur_pendaftaran"
            label="Jumlah Jalur Pendaftaran"
            placeholder="3"
          />
          <BaseInput
            v-model="form.stats.periode_gelombang"
            label="Periode Gelombang Aktif"
            placeholder="GELOMBANG INDEN"
          />
          <BaseInput
            v-model="form.stats.status_periode"
            label="Status Periode"
            placeholder="Sedang Dibuka"
          />
          <BaseInput
            v-model="form.stats.batas_pendaftaran"
            label="Batas Pendaftaran"
            placeholder="31 Desember 2026"
          />
          <BaseInput
            v-model="form.stats.layanan_informasi"
            label="Nomor Layanan Informasi (WhatsApp)"
            placeholder="085606622660"
          />
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 4: PROGRAM PENDIDIKAN ==================== -->
    <div v-show="activeTab === 'program'" class="space-y-6">
      <!-- Status Penayangan Multi-Toggle Card -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- 1. Toggle Program Pendidikan -->
        <div
          class="p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3"
          :class="form.tampilan.show_program !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <div
              class="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              :class="form.tampilan.show_program !== false ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
            >
              <Eye v-if="form.tampilan.show_program !== false" class="w-4 h-4" />
              <EyeOff v-else class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <h4 class="font-bold text-xs sm:text-sm text-base-content truncate">Program Pendidikan</h4>
                <BaseBadge
                  :variant="form.tampilan.show_program !== false ? 'success' : 'ghost'"
                  size="xs"
                  class="font-bold tracking-wide"
                >
                  {{ form.tampilan.show_program !== false ? 'Aktif' : 'Off' }}
                </BaseBadge>
              </div>
              <p class="text-[10px] text-base-content/65 truncate">Kurikulum madin & tahfidz</p>
            </div>
          </div>
          <input
            v-model="form.tampilan.show_program"
            type="checkbox"
            class="toggle toggle-primary toggle-sm"
          />
        </div>

        <!-- 2. Toggle Keunggulan -->
        <div
          class="p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3"
          :class="form.tampilan.show_keunggulan !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <div
              class="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              :class="form.tampilan.show_keunggulan !== false ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
            >
              <Eye v-if="form.tampilan.show_keunggulan !== false" class="w-4 h-4" />
              <EyeOff v-else class="w-4 h-4" />
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <h4 class="font-bold text-xs sm:text-sm text-base-content truncate">Keunggulan</h4>
                <BaseBadge
                  :variant="form.tampilan.show_keunggulan !== false ? 'success' : 'ghost'"
                  size="xs"
                  class="font-bold tracking-wide"
                >
                  {{ form.tampilan.show_keunggulan !== false ? 'Aktif' : 'Off' }}
                </BaseBadge>
              </div>
              <p class="text-[10px] text-base-content/65 truncate">Nilai utama & sanad muttashil</p>
            </div>
          </div>
          <input
            v-model="form.tampilan.show_keunggulan"
            type="checkbox"
            class="toggle toggle-primary toggle-sm"
          />
        </div>
      </div>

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
      <!-- Toggle Card Penayangan Fasilitas -->
      <div
        class="p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        :class="form.tampilan.show_fasilitas !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
      >
        <div class="flex items-start sm:items-center gap-3.5">
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            :class="form.tampilan.show_fasilitas !== false ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
          >
            <Eye v-if="form.tampilan.show_fasilitas !== false" class="w-5 h-5" />
            <EyeOff v-else class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="font-bold text-sm sm:text-base text-base-content">Status Penayangan Fasilitas Sekolah</h3>
              <BaseBadge
                :variant="form.tampilan.show_fasilitas !== false ? 'success' : 'ghost'"
                size="sm"
                class="font-bold tracking-wide"
              >
                {{ form.tampilan.show_fasilitas !== false ? 'Aktif di Web' : 'Nonaktif (Disembunyikan)' }}
              </BaseBadge>
            </div>
            <p class="text-xs text-base-content/65 mt-0.5">
              {{ form.tampilan.show_fasilitas !== false ? 'Galeri fasilitas (masjid, asrama, lab komputer, dll) aktif ditampilkan di web publik.' : 'Bagian sarana fasilitas dan menu navigasinya disembunyikan dari web publik.' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 self-end sm:self-auto flex-shrink-0">
          <span class="text-xs font-semibold text-base-content/70">
            {{ form.tampilan.show_fasilitas !== false ? 'Tampilkan' : 'Sembunyikan' }}
          </span>
          <input
            v-model="form.tampilan.show_fasilitas"
            type="checkbox"
            class="toggle toggle-primary toggle-md"
          />
        </div>
      </div>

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
      <!-- Toggle Card Penayangan Aktivitas Santri -->
      <div
        class="p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        :class="form.tampilan.show_aktivitas !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
      >
        <div class="flex items-start sm:items-center gap-3.5">
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            :class="form.tampilan.show_aktivitas !== false ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
          >
            <Eye v-if="form.tampilan.show_aktivitas !== false" class="w-5 h-5" />
            <EyeOff v-else class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h3 class="font-bold text-sm sm:text-base text-base-content">Status Penayangan Kegiatan Siswa</h3>
              <BaseBadge
                :variant="form.tampilan.show_aktivitas !== false ? 'success' : 'ghost'"
                size="sm"
                class="font-bold tracking-wide"
              >
                {{ form.tampilan.show_aktivitas !== false ? 'Aktif di Web' : 'Nonaktif (Disembunyikan)' }}
              </BaseBadge>
            </div>
            <p class="text-xs text-base-content/65 mt-0.5">
              {{ form.tampilan.show_aktivitas !== false ? 'Aktivitas santri (kajian salaf, shalawat, olahraga) aktif ditampilkan di web publik.' : 'Bagian kegiatan santri dan menu navigasinya disembunyikan dari web publik.' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3 self-end sm:self-auto flex-shrink-0">
          <span class="text-xs font-semibold text-base-content/70">
            {{ form.tampilan.show_aktivitas !== false ? 'Tampilkan' : 'Sembunyikan' }}
          </span>
          <input
            v-model="form.tampilan.show_aktivitas"
            type="checkbox"
            class="toggle toggle-primary toggle-md"
          />
        </div>
      </div>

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
      <!-- Dual Toggle Card Prestasi & Testimoni -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          class="p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-4"
          :class="form.tampilan.show_prestasi !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              :class="form.tampilan.show_prestasi !== false ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
            >
              <Eye v-if="form.tampilan.show_prestasi !== false" class="w-4 h-4" />
              <EyeOff v-else class="w-4 h-4" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h4 class="font-bold text-xs sm:text-sm text-base-content">Prestasi Santri</h4>
                <BaseBadge
                  :variant="form.tampilan.show_prestasi !== false ? 'success' : 'ghost'"
                  size="xs"
                  class="font-bold tracking-wide"
                >
                  {{ form.tampilan.show_prestasi !== false ? 'Aktif' : 'Nonaktif' }}
                </BaseBadge>
              </div>
              <p class="text-[11px] text-base-content/65">Capaian juara MQK, MHQ, olimpiade</p>
            </div>
          </div>
          <input
            v-model="form.tampilan.show_prestasi"
            type="checkbox"
            class="toggle toggle-primary toggle-sm"
          />
        </div>

        <div
          class="p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-4"
          :class="form.tampilan.show_testimoni !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              :class="form.tampilan.show_testimoni !== false ? 'bg-emerald-600 text-white shadow-xs' : 'bg-base-300 text-base-content/50'"
            >
              <Eye v-if="form.tampilan.show_testimoni !== false" class="w-4 h-4" />
              <EyeOff v-else class="w-4 h-4" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h4 class="font-bold text-xs sm:text-sm text-base-content">Testimoni Alumni & Wali</h4>
                <BaseBadge
                  :variant="form.tampilan.show_testimoni !== false ? 'success' : 'ghost'"
                  size="xs"
                  class="font-bold tracking-wide"
                >
                  {{ form.tampilan.show_testimoni !== false ? 'Aktif' : 'Nonaktif' }}
                </BaseBadge>
              </div>
              <p class="text-[11px] text-base-content/65">Ulasan pengalaman santri & alumni</p>
            </div>
          </div>
          <input
            v-model="form.tampilan.show_testimoni"
            type="checkbox"
            class="toggle toggle-primary toggle-sm"
          />
        </div>
      </div>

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

    <!-- ==================== TAB 9: KONTAK & FAQ ==================== -->
    <div v-show="activeTab === 'faq_kontak'" class="space-y-6">
      <!-- Multi Toggle Grid FAQ, Alur, Cek Status & CTA -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          class="p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3"
          :class="form.tampilan.show_faq !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-xs text-base-content truncate">Tanya Jawab FAQ</h4>
              <BaseBadge
                :variant="form.tampilan.show_faq !== false ? 'success' : 'ghost'"
                size="xs"
                class="font-bold tracking-wide"
              >
                {{ form.tampilan.show_faq !== false ? 'Aktif' : 'Off' }}
              </BaseBadge>
            </div>
            <p class="text-[10px] text-base-content/60 truncate">Accordion tanya jawab PSB</p>
          </div>
          <input v-model="form.tampilan.show_faq" type="checkbox" class="toggle toggle-primary toggle-sm" />
        </div>

        <div
          class="p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3"
          :class="form.tampilan.show_alur !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-xs text-base-content truncate">Alur Pendaftaran</h4>
              <BaseBadge
                :variant="form.tampilan.show_alur !== false ? 'success' : 'ghost'"
                size="xs"
                class="font-bold tracking-wide"
              >
                {{ form.tampilan.show_alur !== false ? 'Aktif' : 'Off' }}
              </BaseBadge>
            </div>
            <p class="text-[10px] text-base-content/60 truncate">4 langkah proses PSB</p>
          </div>
          <input v-model="form.tampilan.show_alur" type="checkbox" class="toggle toggle-primary toggle-sm" />
        </div>

        <div
          class="p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3"
          :class="form.tampilan.show_cek_status !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-xs text-base-content truncate">Cek Status Mandiri</h4>
              <BaseBadge
                :variant="form.tampilan.show_cek_status !== false ? 'success' : 'ghost'"
                size="xs"
                class="font-bold tracking-wide"
              >
                {{ form.tampilan.show_cek_status !== false ? 'Aktif' : 'Off' }}
              </BaseBadge>
            </div>
            <p class="text-[10px] text-base-content/60 truncate">Form cek NIK/No. Reg</p>
          </div>
          <input v-model="form.tampilan.show_cek_status" type="checkbox" class="toggle toggle-primary toggle-sm" />
        </div>

        <div
          class="p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3"
          :class="form.tampilan.show_cta !== false ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-base-200/60 border-base-300 opacity-80'"
        >
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-xs text-base-content truncate">Banner Ajakan (CTA)</h4>
              <BaseBadge
                :variant="form.tampilan.show_cta !== false ? 'success' : 'ghost'"
                size="xs"
                class="font-bold tracking-wide"
              >
                {{ form.tampilan.show_cta !== false ? 'Aktif' : 'Off' }}
              </BaseBadge>
            </div>
            <p class="text-[10px] text-base-content/60 truncate">Banner ajakan daftar bawah</p>
          </div>
          <input v-model="form.tampilan.show_cta" type="checkbox" class="toggle toggle-primary toggle-sm" />
        </div>
      </div>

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

      <BaseCard title="Pusat Kontrol Visibilitas Komponen Website Publik">
        <p class="text-xs text-base-content/65 mb-4">
          Atur penayangan seluruh bagian website publik secara fleksibel. Ketika saklar dinonaktifkan, bagian tersebut beserta navigasinya akan disembunyikan otomatis dari pengunjung website publik.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <!-- 1. Pita Pengumuman -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Pita Pengumuman Berjalan</p>
              <p class="text-[11px] text-base-content/60">Pita pengumuman penting di posisi paling atas</p>
            </div>
            <input
              v-model="form.tampilan.show_announcement"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
              @change="e => { form.pengumuman.aktif = e.target.checked }"
            />
          </div>

          <!-- 2. Hero Stats Overlapping Card -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Kartu Statistik Mengambang Hero</p>
              <p class="text-[11px] text-base-content/60">Ringkasan kuota & pendaftar di bawah banner hero</p>
            </div>
            <input
              v-model="form.tampilan.show_hero_stats"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 3. Visi & Misi -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Visi & Misi</p>
              <p class="text-[11px] text-base-content/60">Rumusan visi dan 6 butir misi kepesantrenan</p>
            </div>
            <input
              v-model="form.tampilan.show_visi_misi"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 4. Keunggulan -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Keunggulan Nilai Utama</p>
              <p class="text-[11px] text-base-content/60">Sanad muttashil, asatidz bersanad, karakter santri</p>
            </div>
            <input
              v-model="form.tampilan.show_keunggulan"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 5. Program Pendidikan -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Program Pendidikan</p>
              <p class="text-[11px] text-base-content/60">Madin wustho, tahfidz Qur'an, formal YPPQ</p>
            </div>
            <input
              v-model="form.tampilan.show_program"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 6. Statistik Kilat -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Statistik Capaian PSB</p>
              <p class="text-[11px] text-base-content/60">Tahun pengabdian, alumni, asatidz, dan lembaga</p>
            </div>
            <input
              v-model="form.tampilan.show_stats"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 7. Fasilitas -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Fasilitas Pesantren</p>
              <p class="text-[11px] text-base-content/60">Kartu masjid, asrama, lab komputer, poskestren</p>
            </div>
            <input
              v-model="form.tampilan.show_fasilitas"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 8. Aktivitas Santri -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Aktivitas Santri</p>
              <p class="text-[11px] text-base-content/60">Kajian salaf, ziarah maqbarah, hadrah banjari</p>
            </div>
            <input
              v-model="form.tampilan.show_aktivitas"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 9. Prestasi -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Capaian Prestasi</p>
              <p class="text-[11px] text-base-content/60">Daftar juara MQK, MHQ, olimpiade sains</p>
            </div>
            <input
              v-model="form.tampilan.show_prestasi"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 10. Testimoni -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Testimoni Alumni & Wali</p>
              <p class="text-[11px] text-base-content/60">Kesan dan ulasan nyata orang tua santri</p>
            </div>
            <input
              v-model="form.tampilan.show_testimoni"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 11. Alur Pendaftaran -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Alur PSB (Tahapan)</p>
              <p class="text-[11px] text-base-content/60">4 langkah proses pendaftaran santri baru</p>
            </div>
            <input
              v-model="form.tampilan.show_alur"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 12. Cek Status Mandiri -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Cek Status Mandiri</p>
              <p class="text-[11px] text-base-content/60">Formulir pelacakan status registrasi santri</p>
            </div>
            <input
              v-model="form.tampilan.show_cek_status"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 13. FAQ -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Bagian Tanya Jawab (FAQ)</p>
              <p class="text-[11px] text-base-content/60">Daftar pertanyaan umum seputar mondok</p>
            </div>
            <input
              v-model="form.tampilan.show_faq"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>

          <!-- 14. CTA Banner -->
          <div class="flex items-center justify-between p-3.5 bg-base-200/50 rounded-xl border border-base-300">
            <div>
              <p class="font-bold text-xs sm:text-sm text-base-content">Banner Ajakan Mendaftar (CTA)</p>
              <p class="text-[11px] text-base-content/60">Banner seruan aksi pendaftaran bagian bawah</p>
            </div>
            <input
              v-model="form.tampilan.show_cta"
              type="checkbox"
              class="toggle toggle-primary toggle-sm"
            />
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Bottom Actions -->
    <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-base-300">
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

      <div class="flex items-center justify-end gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          title="Buka Website Landing Page Publik di Tab Baru"
          @click="openPublicLandingPage"
        >
          <template #icon-left>
            <ExternalLink class="w-4 h-4" />
          </template>
          Lihat Web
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
  </div>
</template>
