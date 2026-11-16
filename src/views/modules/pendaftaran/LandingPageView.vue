<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'
import { useLandingPageCmsStore } from '@/stores/landingPageCmsStore'
import { pendaftaranService } from '@/services/pendaftaranService'
import {
  BaseButton,
  BaseInput,
  BaseBadge,
  BaseModal,
} from '@/components/base'
import {
  BookOpen,
  User,
  UserPlus,
  LogIn,
  Sun,
  Moon,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  FileText,
  Users,
  Award,
  Sparkles,
  ArrowRight,
  ArrowUp,
  HelpCircle,
  Info,
  Phone,
  Mail,
  School,
  Building,
  GraduationCap,
  Calendar,
  Check,
  Plus,
  Minus,
  MessageCircle,
  ExternalLink,
  Laptop,
  Trophy,
  Flame,
  Menu,
  X,
  Compass,
  Star,
  Layers,
  HeartHandshake,
  Heart,
  FileCheck,
  Activity,
  Scroll,
  MapPin,
  PenLine,
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

// Mobile Drawer State
const mobileMenuOpen = ref(false)

// Quick Status Check state
const searchStatusQuery = ref('')
const searchStatusLoading = ref(false)
const searchStatusResult = ref(null)
const searchStatusError = ref('')

const goToRegisterPage = () => {
  router.push('/pendaftaran/daftar')
}

// Accordion FAQ active index
const openFaqIndex = ref(0)
const toggleFaq = (index) => {
  openFaqIndex.value = openFaqIndex.value === index ? null : index
}

// CMS Store Integration
const cmsStore = useLandingPageCmsStore()

// Dynamic Computed References from CMS Store
const identitas = computed(() => cmsStore.content.identitas || {})
const stats = computed(() => cmsStore.content.stats || {})
const visiPesantren = computed(() => cmsStore.content.visi_misi?.visi || '')
const misiPesantren = computed(() => cmsStore.content.visi_misi?.misi || [])
const keunggulanList = computed(() => cmsStore.content.keunggulan || [])
const programList = computed(() => cmsStore.content.program || [])
const fasilitasList = computed(() => cmsStore.content.fasilitas || [])
const aktivitasList = computed(() => cmsStore.content.aktivitas || [])
const prestasiList = computed(() => cmsStore.content.prestasi || [])
const testimoniList = computed(() => cmsStore.content.testimoni || [])
const faqList = computed(() => cmsStore.content.faq || [])
const kontak = computed(() => cmsStore.content.kontak || {})
const tampilan = computed(() => cmsStore.content.tampilan || {})
const pengumuman = computed(() => cmsStore.content.pengumuman || {})

// Clean subtitle (remove any "berdiri sejak" or similar text)
const displaySubtitle = computed(() => {
  const raw = identitas.value?.subtitle || 'Sampurnan, Bungah, Gresik'
  return raw.replace(/[,•\s-]*berdiri\s+sejak.*$/i, '').trim() || 'Sampurnan, Bungah, Gresik'
})

// Announcement dismiss state for visitor session
const announcementDismissed = ref(false)

// Icon Dictionary to dynamically resolve string icon names or component objects
const iconMap = {
  Building,
  School,
  BookOpen,
  Laptop,
  Trophy,
  Award,
  Heart,
  Activity,
  Sparkles,
  Users,
  ShieldCheck,
  GraduationCap,
  MessageCircle,
  Flame,
  HeartHandshake,
}

const resolveIcon = (icon) => {
  if (typeof icon === 'object' && icon !== null) return icon
  if (typeof icon === 'string' && iconMap[icon]) return iconMap[icon]
  return School
}

// Check Status Handler
const handleCheckStatus = async () => {
  if (!searchStatusQuery.value.trim()) {
    searchStatusError.value = 'Silakan masukkan Nomor Registrasi atau NIK Anda.'
    searchStatusResult.value = null
    return
  }

  searchStatusLoading.value = true
  searchStatusError.value = ''
  searchStatusResult.value = null

  try {
    const res = await pendaftaranService.checkStatus(searchStatusQuery.value)
    searchStatusResult.value = res.data
  } catch (err) {
    searchStatusError.value = err.message || 'Data pendaftaran santri tidak ditemukan.'
  } finally {
    searchStatusLoading.value = false
  }
}

const scrollToSection = (id) => {
  mobileMenuOpen.value = false
  const el = document.getElementById(id)
  if (el) {
    const offset = 80
    const bodyRect = document.body.getBoundingClientRect().top
    const elementRect = el.getBoundingClientRect().top
    const elementPosition = elementRect - bodyRect
    const offsetPosition = elementPosition - offset

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    })
  }
}

// Scroll & Navigation Systems
const activeSection = ref('hero')
const showBackToTop = ref(false)

const sectionIds = computed(() => {
  const list = ['hero']
  if (tampilan.value?.show_visi_misi !== false) list.push('visi-misi')
  if (tampilan.value?.show_keunggulan !== false) list.push('tentang')
  if (tampilan.value?.show_program !== false) list.push('program')
  if (tampilan.value?.show_fasilitas !== false) list.push('fasilitas')
  if (tampilan.value?.show_aktivitas !== false) list.push('kegiatan')
  if (tampilan.value?.show_prestasi !== false) list.push('prestasi')
  if (tampilan.value?.show_testimoni !== false) list.push('testimoni')
  if (tampilan.value?.show_alur !== false) list.push('cara-daftar')
  if (tampilan.value?.show_cek_status !== false) list.push('cek-status')
  if (tampilan.value?.show_faq !== false) list.push('faq')
  return list
})

const updateActiveSection = () => {
  const scrollPosition = window.scrollY + 140
  const ids = sectionIds.value
  for (let i = ids.length - 1; i >= 0; i--) {
    const el = document.getElementById(ids[i])
    if (el) {
      const top = el.offsetTop
      if (scrollPosition >= top) {
        activeSection.value = ids[i]
        break
      }
    }
  }
}

// Scroll, Scrollspy & Progress Systems
const scrollProgress = ref(0)

const updateScrollProgress = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
  if (docHeight > 0) {
    scrollProgress.value = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
  }
}

let scrollTicking = false
const handleScroll = () => {
  if (!scrollTicking) {
    window.requestAnimationFrame(() => {
      updateScrollProgress()
      updateActiveSection()
      showBackToTop.value = window.scrollY > 400
      scrollTicking = false
    })
    scrollTicking = true
  }
}

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  })
}

// Hero Stats Counter Animation
const displayStats = ref({
  total_pendaftar: 0,
  kapasitas_kuota: 0,
  sisa_kuota: 0,
  jalur_pendaftaran: 0,
  unit_pendidikan: 0,
  tahun_pengabdian: 0,
  alumni_tersebar: 0,
  dewan_asatidz: 0,
})

const hasAnimatedStats = ref(false)

const animateStats = () => {
  if (hasAnimatedStats.value) return
  hasAnimatedStats.value = true

  const duration = 1800
  let startTime = null
  const targets = {
    total_pendaftar: parseInt(String(stats.value?.total_pendaftar || '190').replace(/\D/g, '')) || 190,
    kapasitas_kuota: parseInt(String(stats.value?.kapasitas_kuota || '240').replace(/\D/g, '')) || 240,
    sisa_kuota: parseInt(String(stats.value?.sisa_kuota || '50').replace(/\D/g, '')) || 50,
    jalur_pendaftaran: parseInt(String(stats.value?.jalur_pendaftaran || '3').replace(/\D/g, '')) || 3,
    unit_pendidikan: parseInt(String(stats.value?.unit_pendidikan || '8').replace(/\D/g, '')) || 8,
    tahun_pengabdian: parseInt(String(stats.value?.tahun_pengabdian || '270').replace(/\D/g, '')) || 270,
    alumni_tersebar: parseInt(String(stats.value?.alumni_tersebar || '15000').replace(/\D/g, '')) || 15000,
    dewan_asatidz: parseInt(String(stats.value?.dewan_asatidz || '120').replace(/\D/g, '')) || 120,
  }

  const step = (currentTime) => {
    if (!startTime) startTime = currentTime
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const ease = 1 - Math.pow(1 - progress, 4)

    displayStats.value.total_pendaftar = Math.floor(targets.total_pendaftar * ease)
    displayStats.value.kapasitas_kuota = Math.floor(targets.kapasitas_kuota * ease)
    displayStats.value.sisa_kuota = Math.floor(targets.sisa_kuota * ease)
    displayStats.value.jalur_pendaftaran = Math.floor(targets.jalur_pendaftaran * ease)
    displayStats.value.unit_pendidikan = Math.floor(targets.unit_pendidikan * ease)
    displayStats.value.tahun_pengabdian = Math.floor(targets.tahun_pengabdian * ease)
    displayStats.value.alumni_tersebar = Math.floor(targets.alumni_tersebar * ease)
    displayStats.value.dewan_asatidz = Math.floor(targets.dewan_asatidz * ease)

    if (progress < 1) {
      window.requestAnimationFrame(step)
    } else {
      displayStats.value = { ...targets }
    }
  }

  window.requestAnimationFrame(step)
}

// Scroll Reveal Intersection Observer
let revealObserver = null
const initScrollReveal = () => {
  if (typeof IntersectionObserver === 'undefined') {
    document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
      el.classList.add('is-revealed')
    })
    animateStats()
    return
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          if (entry.target.id === 'stats-counter-section' || entry.target.id === 'hero') {
            animateStats()
          }
          revealObserver.unobserve(entry.target)
        }
      })
    },
    {
      root: null,
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  )

  const elements = document.querySelectorAll('.reveal-on-scroll')
  elements.forEach((el) => revealObserver.observe(el))
}

// ==================== TESTIMONI PUBLIK ====================
const isTestimoniModalOpen = ref(false)
const isSubmittingTestimoni = ref(false)
const testimoniSuccessMessage = ref('')
const newTestimoniForm = ref({
  nama: '',
  angkatan: '',
  teks: '',
  rating: 5,
})
const testimoniErrors = ref({})

const openTestimoniModal = () => {
  newTestimoniForm.value = {
    nama: '',
    angkatan: '',
    teks: '',
    rating: 5,
  }
  testimoniErrors.value = {}
  isTestimoniModalOpen.value = true
}

const submitPublicTestimoni = () => {
  const errors = {}
  if (!newTestimoniForm.value.nama.trim()) {
    errors.nama = 'Nama lengkap wajib diisi'
  }
  if (!newTestimoniForm.value.angkatan.trim()) {
    errors.angkatan = 'Status atau angkatan wajib diisi (misal: Alumni 2020 / Wali Santri)'
  }
  if (!newTestimoniForm.value.teks.trim()) {
    errors.teks = 'Pengalaman atau testimoni wajib diisi'
  } else if (newTestimoniForm.value.teks.trim().length < 15) {
    errors.teks = 'Testimoni minimal 15 karakter'
  }

  if (Object.keys(errors).length > 0) {
    testimoniErrors.value = errors
    return
  }

  isSubmittingTestimoni.value = true
  try {
    cmsStore.addPublicTestimoni({
      nama: newTestimoniForm.value.nama,
      angkatan: newTestimoniForm.value.angkatan,
      teks: newTestimoniForm.value.teks,
      rating: newTestimoniForm.value.rating,
    })
    isTestimoniModalOpen.value = false
    testimoniSuccessMessage.value = 'Alhamdulillah, terima kasih! Testimoni Anda berhasil dikirim dan kini tampil pada halaman publik.'
    setTimeout(() => {
      testimoniSuccessMessage.value = ''
    }, 8000)
  } catch (err) {
    console.error('Gagal menyimpan testimoni:', err)
  } finally {
    isSubmittingTestimoni.value = false
  }
}

onMounted(() => {
  appStore.initTheme()
  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
  initScrollReveal()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  if (revealObserver) {
    revealObserver.disconnect()
    revealObserver = null
  }
})
</script>

<template>
  <div
    class="min-h-screen bg-base-200 dark:bg-[#070d12] text-base-content dark:text-slate-100 font-sans antialiased selection:bg-primary/20 selection:text-primary transition-colors duration-200 overflow-x-hidden"
    :style="{ fontFamily: tampilan?.font_family ? (tampilan.font_family + ', sans-serif') : undefined }"
  >
    <!-- TOP SCROLL PROGRESS BAR -->
    <div
      class="fixed top-0 left-0 h-[3px] bg-primary z-50 transition-[width] duration-150 ease-out pointer-events-none"
      :style="{ width: `${scrollProgress}%` }"
    />

    <!-- 0. TOP ANNOUNCEMENT BAR -->
    <div
      v-if="!announcementDismissed && (pengumuman?.aktif !== false) && (tampilan?.show_announcement !== false) && (pengumuman?.teks || identitas?.marquee_announcement)"
      class="bg-primary dark:bg-slate-950 text-primary-content dark:text-emerald-300 text-xs py-1.5 sm:py-2 px-3 sm:px-4 flex items-center justify-between gap-2.5 sm:gap-3 border-b border-primary/20 dark:border-emerald-950/60 relative overflow-hidden"
    >
      <div class="flex items-center gap-2 overflow-hidden flex-1 min-w-0 max-w-7xl mx-auto">
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider bg-white dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-300 border border-white/40 dark:border-emerald-500/40 shadow-xs flex-shrink-0 z-10 select-none">
          {{ pengumuman?.badge_text || 'INFO RESMI' }}
        </span>
        <div class="marquee-container flex-1 overflow-hidden relative cursor-default select-none min-w-0" title="Sentuh atau tahan kursor untuk menjeda">
          <div class="marquee-track inline-flex items-center whitespace-nowrap">
            <span class="text-xs font-medium pr-10 sm:pr-16">
              {{ pengumuman?.teks || identitas?.marquee_announcement }}
            </span>
            <span aria-hidden="true" class="text-xs font-medium pr-10 sm:pr-16">
              {{ pengumuman?.teks || identitas?.marquee_announcement }}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        class="btn btn-ghost btn-circle btn-xs text-primary-content/80 dark:text-emerald-400 hover:text-primary-content hover:bg-black/10 flex-shrink-0 z-10"
        aria-label="Tutup Pengumuman"
        @click="announcementDismissed = true"
      >
        <X class="w-3.5 h-3.5" />
      </button>
    </div>

    <!-- 1. NAVBAR -->
    <header class="sticky top-0 z-40 bg-base-100/95 dark:bg-[#09131a]/95 backdrop-blur-md border-b border-base-300 dark:border-slate-800/80">
      <div class="w-full max-w-7xl 2xl:max-w-(--breakpoint-2xl) mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 lg:gap-4">
        <!-- Logo & Pesantren Identity -->
        <div
          class="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 sm:flex-initial cursor-pointer select-none"
          @click="scrollToSection('hero')"
        >
          <div class="w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-white p-1 border border-base-300 shadow-xs flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img
              :src="identitas?.logo_url || '/images/Logo_Qomaruddin.png'"
              :alt="identitas?.nama_lembaga || 'Logo Pondok Pesantren Qomaruddin'"
              class="w-full h-full object-contain"
            />
          </div>

          <div class="flex flex-col min-w-0">
            <span class="font-bold text-xs sm:text-base tracking-tight text-base-content truncate">
              {{ identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin' }}
            </span>
            <span class="text-[11px] text-base-content/65 font-medium whitespace-nowrap hidden 2xl:block">
              {{ displaySubtitle }}
            </span>
          </div>
        </div>

        <!-- Desktop Navigation Links -->
        <nav class="hidden xl:flex items-center gap-0.5 2xl:gap-1 text-xs font-semibold">
          <button
            v-if="tampilan?.show_visi_misi !== false"
            type="button"
            class="px-2 py-1.5 2xl:px-3 2xl:py-2 rounded-lg transition-all duration-200 whitespace-nowrap"
            :class="activeSection === 'visi-misi' ? 'text-primary font-bold bg-base-200 shadow-xs' : 'text-base-content/75 hover:text-base-content hover:bg-base-200/50'"
            @click="scrollToSection('visi-misi')"
          >
            Visi & Misi
          </button>
          <button
            v-if="tampilan?.show_keunggulan !== false"
            type="button"
            class="px-2 py-1.5 2xl:px-3 2xl:py-2 rounded-lg transition-all duration-200 whitespace-nowrap"
            :class="activeSection === 'tentang' ? 'text-primary font-bold bg-base-200 shadow-xs' : 'text-base-content/75 hover:text-base-content hover:bg-base-200/50'"
            @click="scrollToSection('tentang')"
          >
            Keunggulan
          </button>
          <button
            v-if="tampilan?.show_program !== false"
            type="button"
            class="px-2 py-1.5 2xl:px-3 2xl:py-2 rounded-lg transition-all duration-200 whitespace-nowrap"
            :class="activeSection === 'program' ? 'text-primary font-bold bg-base-200 shadow-xs' : 'text-base-content/75 hover:text-base-content hover:bg-base-200/50'"
            @click="scrollToSection('program')"
          >
            Program
          </button>
          <button
            v-if="tampilan?.show_fasilitas !== false"
            type="button"
            class="px-2 py-1.5 2xl:px-3 2xl:py-2 rounded-lg transition-all duration-200 whitespace-nowrap"
            :class="activeSection === 'fasilitas' ? 'text-primary font-bold bg-base-200 shadow-xs' : 'text-base-content/75 hover:text-base-content hover:bg-base-200/50'"
            @click="scrollToSection('fasilitas')"
          >
            Fasilitas
          </button>
          <button
            v-if="tampilan?.show_aktivitas !== false"
            type="button"
            class="px-2 py-1.5 2xl:px-3 2xl:py-2 rounded-lg transition-all duration-200 whitespace-nowrap"
            :class="activeSection === 'kegiatan' ? 'text-primary font-bold bg-base-200 shadow-xs' : 'text-base-content/75 hover:text-base-content hover:bg-base-200/50'"
            @click="scrollToSection('kegiatan')"
          >
            Keseharian
          </button>
          <button
            v-if="tampilan?.show_prestasi !== false"
            type="button"
            class="px-2 py-1.5 2xl:px-3 2xl:py-2 rounded-lg transition-all duration-200 whitespace-nowrap"
            :class="activeSection === 'prestasi' ? 'text-primary font-bold bg-base-200 shadow-xs' : 'text-base-content/75 hover:text-base-content hover:bg-base-200/50'"
            @click="scrollToSection('prestasi')"
          >
            Prestasi
          </button>
          <button
            v-if="tampilan?.show_testimoni !== false"
            type="button"
            class="px-2 py-1.5 2xl:px-3 2xl:py-2 rounded-lg transition-all duration-200 whitespace-nowrap"
            :class="activeSection === 'testimoni' ? 'text-primary font-bold bg-base-200 shadow-xs' : 'text-base-content/75 hover:text-base-content hover:bg-base-200/50'"
            @click="scrollToSection('testimoni')"
          >
            Testimoni
          </button>
          <button
            v-if="tampilan?.show_alur !== false"
            type="button"
            class="px-2 py-1.5 2xl:px-3 2xl:py-2 rounded-lg transition-all duration-200 whitespace-nowrap"
            :class="activeSection === 'cara-daftar' ? 'text-primary font-bold bg-base-200 shadow-xs' : 'text-base-content/75 hover:text-base-content hover:bg-base-200/50'"
            @click="scrollToSection('cara-daftar')"
          >
            Alur PSB
          </button>
          <button
            v-if="tampilan?.show_faq !== false"
            type="button"
            class="px-2 py-1.5 2xl:px-3 2xl:py-2 rounded-lg transition-all duration-200 whitespace-nowrap"
            :class="activeSection === 'faq' ? 'text-primary font-bold bg-base-200 shadow-xs' : 'text-base-content/75 hover:text-base-content hover:bg-base-200/50'"
            @click="scrollToSection('faq')"
          >
            FAQ
          </button>
        </nav>

        <!-- Right Action Controls -->
        <div class="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-sm text-base-content/70 hover:text-base-content flex-shrink-0"
            aria-label="Toggle Tema"
            @click="appStore.toggleTheme"
          >
            <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning" />
            <Moon v-else class="w-4 h-4" />
          </button>

          <BaseButton
            variant="outline"
            size="sm"
            class="hidden lg:inline-flex whitespace-nowrap flex-shrink-0 border-primary/40 text-primary hover:bg-primary/10 gap-1.5 font-semibold"
            @click="router.push('/portal-santri')"
          >
            <template #icon-left>
              <User class="w-3.5 h-3.5" />
            </template>
            Portal Santri
          </BaseButton>

          <BaseButton
            variant="ghost"
            size="sm"
            class="hidden sm:inline-flex whitespace-nowrap flex-shrink-0 px-2 sm:px-3"
            @click="router.push(authStore.isAuthenticated ? '/portal' : '/login')"
          >
            <template #icon-left>
              <LogIn class="w-3.5 h-3.5" />
            </template>
            {{ authStore.isAuthenticated ? 'Portal' : 'Login' }}
          </BaseButton>

          <BaseButton
            variant="primary"
            size="sm"
            class="hidden md:inline-flex whitespace-nowrap flex-shrink-0"
            @click="goToRegisterPage"
          >
            <template #icon-left>
              <UserPlus class="w-3.5 h-3.5" />
            </template>
            Daftar Santri
          </BaseButton>

          <!-- Mobile Hamburger Toggle -->
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-sm xl:hidden text-base-content flex-shrink-0"
            aria-label="Menu"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <X v-if="mobileMenuOpen" class="w-5 h-5" />
            <Menu v-else class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown Navigation -->
      <div
        v-if="mobileMenuOpen"
        class="xl:hidden border-t border-base-300 bg-base-100 px-4 py-4 space-y-1 shadow-lg max-h-[calc(100vh-5rem)] overflow-y-auto"
      >
        <button
          v-if="tampilan?.show_visi_misi !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'visi-misi' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('visi-misi')"
        >
          Visi & Misi
        </button>
        <button
          v-if="tampilan?.show_keunggulan !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'tentang' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('tentang')"
        >
          Keunggulan Pesantren
        </button>
        <button
          v-if="tampilan?.show_program !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'program' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('program')"
        >
          Program Kepesantrenan
        </button>
        <button
          v-if="tampilan?.show_fasilitas !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'fasilitas' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('fasilitas')"
        >
          Fasilitas Pondok
        </button>
        <button
          v-if="tampilan?.show_aktivitas !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'kegiatan' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('kegiatan')"
        >
          Keseharian Santri
        </button>
        <button
          v-if="tampilan?.show_prestasi !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'prestasi' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('prestasi')"
        >
          Prestasi Santri
        </button>
        <button
          v-if="tampilan?.show_testimoni !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'testimoni' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('testimoni')"
        >
          Testimoni Alumni & Wali
        </button>
        <button
          v-if="tampilan?.show_alur !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'cara-daftar' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('cara-daftar')"
        >
          Alur Pendaftaran (PSB)
        </button>
        <button
          v-if="tampilan?.show_faq !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'faq' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('faq')"
        >
          Pertanyaan Umum (FAQ)
        </button>
        <button
          v-if="tampilan?.show_cek_status !== false"
          type="button"
          class="block w-full text-left py-2 px-3 rounded-lg font-semibold text-xs sm:text-sm"
          :class="activeSection === 'cek-status' ? 'bg-base-200 text-primary font-bold' : 'text-base-content hover:bg-base-200/60'"
          @click="scrollToSection('cek-status')"
        >
          Cek Status Pendaftaran
        </button>
        <div class="pt-3 border-t border-base-300 space-y-2">
          <BaseButton
            variant="primary"
            size="sm"
            block
            @click="goToRegisterPage"
          >
            <template #icon-left>
              <UserPlus class="w-4 h-4" />
            </template>
            Daftar Santri Baru Sekarang
          </BaseButton>

          <BaseButton
            variant="outline"
            size="sm"
            block
            class="border-primary/40 text-primary font-semibold"
            @click="router.push('/portal-santri')"
          >
            <template #icon-left>
              <User class="w-4 h-4" />
            </template>
            Buka Portal Calon Santri
          </BaseButton>

          <BaseButton
            variant="outline"
            size="sm"
            block
            @click="router.push(authStore.isAuthenticated ? '/portal' : '/login')"
          >
            <template #icon-left>
              <LogIn class="w-4 h-4" />
            </template>
            {{ authStore.isAuthenticated ? 'Masuk ke Portal Modul' : 'Login Petugas PSB' }}
          </BaseButton>
        </div>
      </div>
    </header>

    <!-- MAIN PAGE CONTENT -->
    <main class="pb-16 sm:pb-20">
      <!-- 2. HERO + OVERLAPPING STATS SECTION -->
      <div class="relative">
        <section id="hero" class="relative bg-gradient-to-br from-[#064e3b] via-[#043d2e] to-[#02281e] dark:from-[#09151c] dark:via-[#0c1f27] dark:to-[#050f14] text-white pt-10 sm:pt-16 pb-20 sm:pb-28 overflow-hidden shadow-xl reveal-on-scroll">
          <!-- Ambient Decorative Glows & Patterns -->
          <div class="absolute -top-32 -left-32 w-96 h-96 bg-emerald-500/15 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div class="absolute -bottom-32 -right-32 w-96 h-96 bg-teal-400/10 dark:bg-cyan-500/15 rounded-full blur-3xl pointer-events-none"></div>
          <div class="absolute inset-0 bg-[radial-gradient(#ffffff0d_1px,transparent_1px)] dark:bg-[radial-gradient(#38bdf814_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>

          <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <!-- Left Column: Title, Badge, Description, and CTAs -->
              <div class="lg:col-span-7 space-y-6">
                <!-- Pill Badge (Matching User Example) -->
                <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/10 text-emerald-100 border border-white/20 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-500/40 dark:shadow-[0_0_15px_rgba(16,185,129,0.2)] backdrop-blur-xs shadow-xs">
                  <Star class="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                  <span>
                    {{ identitas?.hero_badge_gelombang || ('PENDAFTARAN SEDANG DIBUKA • GELOMBANG INDEN ' + (stats.tahun_ajaran || '2027/2028')) }}
                  </span>
                </div>

                <!-- Main Headline (Crisp, High Contrast White with Emerald Accent) -->
                <h1 class="text-3xl sm:text-5xl lg:text-6xl font-black text-white dark:text-slate-100 leading-tight tracking-tight">
                  {{ identitas?.hero_title_prefix || 'Mulai Langkah Mulia Bersama' }}
                  <span class="block text-emerald-300 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-emerald-300 dark:via-teal-200 dark:to-cyan-300 mt-1">
                    {{ identitas?.hero_title_highlight || identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin' }}
                  </span>
                </h1>

                <!-- Subtitle Description -->
                <p class="text-sm sm:text-base text-emerald-100/90 dark:text-slate-300 leading-relaxed max-w-2xl font-normal">
                  {{ identitas?.hero_desc || 'Pusat keunggulan pendidikan Islam salaf & modern berkarakter Ulul Albab, kurikulum madrasah diniyah terpadu, hafalan Al-Qur\'an, serta pilihan sekolah formal unggulan di bawah naungan Yayasan Pondok Pesantren Qomaruddin.' }}
                </p>

                <!-- Action CTAs (Solid White in Day, Glowing Emerald/Teal Gradient in Dark) -->
                <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                  <button
                    type="button"
                    class="btn bg-white hover:bg-emerald-50 text-emerald-950 dark:bg-gradient-to-r dark:from-emerald-400 dark:via-teal-400 dark:to-emerald-500 dark:hover:from-emerald-300 dark:hover:to-teal-300 dark:text-slate-950 border-0 font-black px-6 py-3 rounded-xl shadow-lg dark:shadow-[0_0_25px_rgba(52,211,153,0.45)] hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm gap-2"
                    @click="goToRegisterPage"
                  >
                    <Plus class="w-4 h-4 text-emerald-900 dark:text-slate-950" />
                    <span>{{ identitas?.cta_primary_text || 'Daftar Sekarang' }}</span>
                  </button>

                  <button
                    type="button"
                    class="btn btn-outline border-white/40 hover:border-white text-white hover:bg-white/10 dark:border-slate-700 dark:hover:border-emerald-400 dark:text-slate-200 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/10 font-semibold px-5 py-3 rounded-xl backdrop-blur-xs hover:-translate-y-0.5 transition-all text-sm gap-2"
                    @click="scrollToSection('cek-status')"
                  >
                    <Search class="w-4 h-4" />
                    <span>{{ identitas?.cta_secondary_text || 'Cek Status Pendaftaran' }}</span>
                  </button>
                </div>
              </div>

              <!-- Right Column: Glass Card "Ringkasan Pendaftaran" (Matching User Example) -->
              <div id="stats-counter-section" class="lg:col-span-5 reveal-on-scroll">
                <div class="bg-white/[0.08] dark:bg-slate-900/80 backdrop-blur-md dark:backdrop-blur-xl border border-white/15 dark:border-slate-800 rounded-2xl sm:rounded-3xl p-5 sm:p-7 text-white shadow-2xl dark:shadow-[0_15px_35px_rgba(0,0,0,0.6),0_0_20px_rgba(16,185,129,0.1)] space-y-4">
                  <!-- Header Card -->
                  <div class="flex items-center justify-between pb-3.5 border-b border-white/15 dark:border-slate-800">
                    <div class="flex items-center gap-2.5">
                      <div class="w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold">
                        <Info class="w-4 h-4" />
                      </div>
                      <h3 class="font-bold text-base sm:text-lg text-white dark:text-slate-100 tracking-tight">Ringkasan Pendaftaran</h3>
                    </div>
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/25 dark:bg-emerald-950/80 text-emerald-200 dark:text-emerald-300 border border-emerald-400/30 dark:border-emerald-500/40 dark:shadow-[0_0_10px_rgba(16,185,129,0.25)]">
                      <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      Buka 24 Jam
                    </span>
                  </div>

                  <!-- Detail Rows -->
                  <div class="space-y-3 text-xs sm:text-sm">
                    <div class="flex justify-between items-center py-1 border-b border-white/10 dark:border-slate-800/80">
                      <span class="text-emerald-100/75 dark:text-slate-400">Tahun Ajaran</span>
                      <span class="font-bold font-mono text-white dark:text-slate-100">{{ stats.tahun_ajaran || '2027/2028' }}</span>
                    </div>
                    <div class="flex justify-between items-center py-1 border-b border-white/10 dark:border-slate-800/80">
                      <span class="text-emerald-100/75 dark:text-slate-400">Periode Gelombang</span>
                      <span class="font-bold text-white dark:text-emerald-300 uppercase">{{ stats.periode_gelombang || 'GELOMBANG INDEN' }}</span>
                    </div>
                    <div class="flex justify-between items-center py-1 border-b border-white/10 dark:border-slate-800/80">
                      <span class="text-emerald-100/75 dark:text-slate-400">Status Periode</span>
                      <span class="inline-flex items-center gap-1.5 font-bold text-emerald-300">
                        <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
                        {{ stats.status_periode || 'Sedang Dibuka' }}
                      </span>
                    </div>
                    <div class="flex justify-between items-center py-1 border-b border-white/10 dark:border-slate-800/80">
                      <span class="text-emerald-100/75 dark:text-slate-400">Batas Pendaftaran</span>
                      <span class="font-bold text-white dark:text-slate-100">{{ stats.batas_pendaftaran || '31 Desember 2026' }}</span>
                    </div>
                    <div class="flex justify-between items-center py-1">
                      <span class="text-emerald-100/75 dark:text-slate-400">Layanan Informasi</span>
                      <a
                        :href="'https://wa.me/' + String(stats.layanan_informasi || kontak?.telepon_whatsapp || '085606622660').replace(/\D/g, '')"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="font-mono font-bold text-emerald-300 dark:text-emerald-400 hover:text-white dark:hover:text-teal-200 transition-colors flex items-center gap-1"
                      >
                        <span>{{ stats.layanan_informasi || kontak?.telepon_whatsapp || '085606622660' }}</span>
                        <ExternalLink class="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <!-- Footer Card Note -->
                  <div class="pt-2 text-[11px] text-emerald-100/70 dark:text-slate-400 flex items-center justify-between border-t border-white/10 dark:border-slate-800">
                    <span>Kantor PSB: 07.30 - 15.00 WIB</span>
                    <span class="font-medium text-emerald-300 dark:text-emerald-400">PP. Qomaruddin</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- OVERLAPPING STATS BANNER (Matching User Screenshot Layout) -->
        <div
          v-if="tampilan?.show_hero_stats !== false && tampilan?.show_stats !== false"
          class="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 -mt-14 sm:-mt-20 reveal-on-scroll"
        >
          <div class="bg-base-100 dark:bg-slate-900/95 dark:backdrop-blur-2xl rounded-2xl shadow-xl dark:shadow-[0_15px_40px_-5px_rgba(0,0,0,0.8),0_0_25px_rgba(16,185,129,0.15)] border border-base-300/80 dark:border-slate-800/90 p-4 sm:p-6 lg:p-7 relative overflow-hidden">
            <!-- Glow Accent Line Top for Dark Mode -->
            <div class="hidden dark:block absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent"></div>

            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-base-200 dark:divide-slate-800/80 text-center items-center">
              <!-- 1. Total Pendaftar -->
              <div class="py-3 sm:py-0 px-2 sm:px-4 space-y-1">
                <div class="text-2xl sm:text-4xl font-black text-emerald-700 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-br dark:from-emerald-300 dark:to-teal-300 dark:drop-shadow-[0_0_12px_rgba(52,211,153,0.35)] font-mono tracking-tight">
                  {{ displayStats.total_pendaftar }}
                </div>
                <div class="text-xs font-semibold text-base-content/75 dark:text-slate-400 uppercase tracking-wider">Total Pendaftar</div>
              </div>

              <!-- 2. Kapasitas Kuota -->
              <div class="py-3 sm:py-0 px-2 sm:px-4 space-y-1">
                <div class="text-2xl sm:text-4xl font-black text-emerald-700 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-br dark:from-emerald-300 dark:to-teal-300 dark:drop-shadow-[0_0_12px_rgba(52,211,153,0.35)] font-mono tracking-tight">
                  {{ displayStats.kapasitas_kuota }}
                </div>
                <div class="text-xs font-semibold text-base-content/75 dark:text-slate-400 uppercase tracking-wider">Kapasitas Kuota</div>
              </div>

              <!-- 3. Sisa Kuota -->
              <div class="py-3 sm:py-0 px-2 sm:px-4 space-y-1">
                <div class="text-2xl sm:text-4xl font-black text-emerald-700 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-br dark:from-emerald-300 dark:to-teal-300 dark:drop-shadow-[0_0_12px_rgba(52,211,153,0.35)] font-mono tracking-tight">
                  {{ displayStats.sisa_kuota }}
                </div>
                <div class="text-xs font-semibold text-base-content/75 dark:text-slate-400 uppercase tracking-wider">Sisa Kuota</div>
              </div>

              <!-- 4. Jalur Pendaftaran -->
              <div class="py-3 sm:py-0 px-2 sm:px-4 space-y-1">
                <div class="text-2xl sm:text-4xl font-black text-emerald-700 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-br dark:from-emerald-300 dark:to-teal-300 dark:drop-shadow-[0_0_12px_rgba(52,211,153,0.35)] font-mono tracking-tight">
                  {{ displayStats.jalur_pendaftaran }}
                </div>
                <div class="text-xs font-semibold text-base-content/75 dark:text-slate-400 uppercase tracking-wider">Jalur Pendaftaran</div>
              </div>

              <!-- 5. Unit Pendidikan -->
              <div class="py-3 sm:py-0 px-2 sm:px-4 space-y-1 col-span-2 sm:col-span-1">
                <div class="text-2xl sm:text-4xl font-black text-emerald-700 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-br dark:from-emerald-300 dark:to-teal-300 dark:drop-shadow-[0_0_12px_rgba(52,211,153,0.35)] font-mono tracking-tight">
                  {{ displayStats.unit_pendidikan }}
                </div>
                <div class="text-xs font-semibold text-base-content/75 dark:text-slate-400 uppercase tracking-wider">Unit Pendidikan</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- MAIN BODY SECTIONS WRAPPER -->
      <div class="space-y-12 sm:space-y-16 lg:space-y-20 mt-6 sm:mt-8">
        <!-- 3. SECTION: VISI & MISI RESMI PONDOK PESANTREN QOMARUDDIN -->
        <section
          v-if="tampilan?.show_visi_misi !== false"
          id="visi-misi"
          class="pt-6 sm:pt-8 pb-12 sm:pb-16 bg-gradient-to-b from-transparent via-emerald-500/[0.04] to-transparent dark:via-slate-900/40 border-y border-base-200/60 dark:border-slate-800/80 reveal-on-scroll"
        >
        <div class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div class="max-w-3xl mb-8 space-y-1.5">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">LANDASAN KEPESANTRENAN</span>
            <h2 class="text-2xl sm:text-3xl font-bold text-base-content tracking-tight">
              Visi & Misi Pondok Pesantren
            </h2>
            <p class="text-sm text-base-content/70">
              Meneguhkan tekad pesantren dalam mencetak kader ulama, intelektual muslim, dan cendekiawan berakhlaq karimah yang siap memimpin peradaban.
            </p>
          </div>

          <!-- Large Visi Dignified Card -->
          <div class="bg-gradient-to-br from-base-100 via-emerald-50/25 to-base-100 dark:from-slate-900/90 dark:via-slate-900/95 dark:to-slate-900/90 border border-emerald-500/30 dark:border-slate-800 border-l-4 border-l-emerald-600 dark:border-l-emerald-400 rounded-2xl p-6 sm:p-8 shadow-sm dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)] mb-8">
            <span class="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block mb-2">Visi Resmi Pesantren</span>
            <blockquote class="text-lg sm:text-2xl font-semibold text-base-content leading-relaxed">
              "{{ visiPesantren }}"
            </blockquote>
            <p class="text-xs text-base-content/60 mt-3 font-medium">
              Dokumen Resmi Yayasan Pondok Pesantren Qomaruddin (YPPQ) Sampurnan, Bungah, Gresik.
            </p>
          </div>

          <!-- 6 Misi Ordered List Cards -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div
              v-for="(item, idx) in misiPesantren"
              :key="idx"
              class="bg-base-100 dark:bg-slate-900/80 hover:bg-emerald-50/20 dark:hover:bg-slate-800/80 border border-base-300/80 dark:border-slate-800 hover:border-emerald-500/30 dark:hover:border-emerald-500/40 rounded-xl p-5 space-y-2 shadow-xs hover:shadow-md dark:shadow-none dark:hover:shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-all duration-200"
            >
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded bg-emerald-600 dark:bg-emerald-500/20 text-white dark:text-emerald-400 dark:border dark:border-emerald-500/30 font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-xs">
                  {{ item.nomor }}
                </span>
                <h3 class="font-bold text-sm text-base-content">{{ item.judul }}</h3>
              </div>
              <p class="text-xs sm:text-sm text-base-content/70 leading-relaxed pl-8">
                {{ item.desc }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. SECTION: KEUNGGULAN (NILAI UTAMA) -->
      <section
        v-if="tampilan?.show_keunggulan !== false"
        id="tentang"
        class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll"
      >
        <div class="max-w-3xl mb-8 space-y-1.5">
          <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">NILAI UTAMA</span>
          <h2 class="text-2xl sm:text-3xl font-bold text-base-content tracking-tight">
            Keunggulan Pondok Pesantren Qomaruddin
          </h2>
          <p class="text-sm text-base-content/70">
            Menjaga tradisi luhur pesantren salaf sekaligus menjawab tuntutan keilmuan dan tantangan zaman modern.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-for="(card, cIdx) in keunggulanList"
            :key="cIdx"
            class="bg-base-100 dark:bg-slate-900/80 hover:bg-emerald-50/15 dark:hover:bg-slate-800/80 border border-base-300/80 dark:border-slate-800 hover:border-emerald-500/40 dark:hover:border-emerald-500/40 rounded-2xl p-6 space-y-4 shadow-xs hover:shadow-lg dark:shadow-none dark:hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300 flex flex-col justify-between group"
          >
            <div class="space-y-3">
              <div class="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 dark:border dark:border-emerald-500/30 flex items-center justify-center group-hover:bg-emerald-600 dark:group-hover:bg-emerald-500 dark:group-hover:text-slate-950 transition-colors duration-200">
                <component :is="resolveIcon(card.icon)" class="w-5 h-5" />
              </div>
              <h3 class="font-bold text-base text-base-content group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">{{ card.judul }}</h3>
              <p class="text-xs sm:text-sm text-base-content/70 leading-relaxed">
                {{ card.desc }}
              </p>
            </div>

            <ul class="text-xs text-base-content/70 space-y-2 pt-3 border-t border-base-200 dark:border-slate-800">
              <li v-for="(p, pIdx) in card.points" :key="pIdx" class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span>{{ p }}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 5. SECTION: PROGRAM PENDIDIKAN & KEPESANTRENAN -->
      <section
        v-if="tampilan?.show_program !== false"
        id="program"
        class="py-12 sm:py-16 bg-gradient-to-br from-emerald-900/[0.03] via-teal-900/[0.04] to-emerald-950/[0.02] dark:from-slate-950 dark:via-slate-900/50 dark:to-slate-950 border-y border-base-300/70 dark:border-slate-800 reveal-on-scroll"
      >
        <div class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div class="max-w-3xl mb-8 space-y-1.5">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">KURIKULUM & PENDIDIKAN</span>
            <h2 class="text-2xl sm:text-3xl font-bold text-base-content tracking-tight">
              Program Pendidikan Santri
            </h2>
            <p class="text-sm text-base-content/70">
              Kurikulum terintegrasi yang menempa intelektualitas, literatur salaf, hafalan Al-Qur'an, dan wawasan sains.
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              v-for="(item, idx) in programList"
              :key="idx"
              class="bg-base-100 dark:bg-slate-900/80 hover:bg-emerald-50/20 dark:hover:bg-slate-800/80 border border-base-300/80 dark:border-slate-800 hover:border-emerald-500/40 dark:hover:border-emerald-500/40 rounded-2xl p-5 space-y-3 shadow-xs hover:shadow-lg dark:shadow-none dark:hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300 flex flex-col justify-between group"
            >
              <div class="space-y-3">
                <div class="w-11 h-11 rounded-xl bg-emerald-500/10 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 dark:border dark:border-emerald-500/30 group-hover:bg-emerald-600 dark:group-hover:bg-emerald-500 dark:group-hover:text-slate-950 transition-all flex items-center justify-center">
                  <component :is="resolveIcon(item.icon)" class="w-5 h-5" />
                </div>
                <h3 class="font-bold text-base text-base-content group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">{{ item.nama }}</h3>
                <p class="text-xs sm:text-sm text-base-content/70 leading-relaxed">
                  {{ item.desc }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 6. SECTION: FASILITAS PESANTREN -->
      <section
        v-if="tampilan?.show_fasilitas !== false"
        id="fasilitas"
        class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll"
      >
        <div class="max-w-3xl mb-8 space-y-1.5">
          <span class="text-xs font-bold uppercase tracking-wider text-primary">SARANA PRASARANA</span>
          <h2 class="text-2xl sm:text-3xl font-bold text-base-content tracking-tight">
            Fasilitas Pondok Pesantren
          </h2>
          <p class="text-sm text-base-content/70">
            Sarana belajar, ibadah, hunian asrama santri, serta fasilitas kesehatan dan penunjang aktivitas.
          </p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <div
            v-for="(item, idx) in fasilitasList"
            :key="item.id || idx"
            class="bg-base-100 dark:bg-slate-900/80 border border-base-300 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm dark:shadow-none flex flex-col"
          >
            <div class="h-32 sm:h-40 bg-base-200 dark:bg-slate-950 relative overflow-hidden flex items-center justify-center">
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.nama"
                class="w-full h-full object-cover"
              />
              <component
                v-else
                :is="resolveIcon(item.icon)"
                class="w-8 h-8 text-base-content/40"
              />
            </div>
            <div class="p-3.5 space-y-1 flex-1">
              <p class="font-bold text-xs sm:text-sm text-base-content leading-tight">{{ item.nama }}</p>
              <p class="text-xs text-base-content/65 line-clamp-2">{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 7. SECTION: AKTIVITAS & KESEHARIAN SANTRI -->
      <section
        v-if="tampilan?.show_aktivitas !== false"
        id="kegiatan"
        class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll"
      >
        <div class="max-w-3xl mb-8 space-y-1.5">
          <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">KESEHARIAN</span>
          <h2 class="text-2xl sm:text-3xl font-bold text-base-content tracking-tight">
            Aktivitas & Tradisi Santri
          </h2>
          <p class="text-sm text-base-content/70">
            Kegiatan harian dan ekstrakurikuler untuk menumbuhkan adab, keterampilan, kemandirian, dan kepekaan sosial.
          </p>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <div
            v-for="(item, idx) in aktivitasList"
            :key="item.id || idx"
            class="bg-base-100 dark:bg-slate-900/80 border border-base-300 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm dark:shadow-none flex flex-col"
          >
            <div class="h-32 sm:h-40 bg-base-200 dark:bg-slate-950 relative overflow-hidden flex items-center justify-center">
              <img
                v-if="item.image"
                :src="item.image"
                :alt="item.nama"
                class="w-full h-full object-cover"
              />
              <component
                v-else
                :is="resolveIcon(item.icon)"
                class="w-8 h-8 text-base-content/40"
              />
            </div>
            <div class="p-3.5 space-y-1 flex-1">
              <p class="font-bold text-xs sm:text-sm text-base-content leading-tight">{{ item.nama }}</p>
              <p class="text-xs text-base-content/65 line-clamp-2">{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 8. SECTION: PRESTASI SANTRI -->
      <section
        v-if="tampilan?.show_prestasi !== false"
        id="prestasi"
        class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll"
      >
        <div class="max-w-3xl mb-8 space-y-1.5">
          <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">PRESTASI SANTRI</span>
          <h2 class="text-2xl sm:text-3xl font-bold text-base-content tracking-tight">
            Capaian & Prestasi
          </h2>
          <p class="text-sm text-base-content/70">
            Dedikasi santri dalam menjuarai berbagai ajang Musabaqah Qira'atil Kutub, tahfidz Al-Qur'an, dan olimpiade sains.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="(pItem, pIdx) in prestasiList"
            :key="pIdx"
            class="bg-base-100 dark:bg-slate-900/80 border border-base-300 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex items-start gap-4 shadow-sm dark:shadow-none hover:border-amber-500/50 dark:hover:border-amber-400/40 transition-all duration-200"
          >
            <div class="w-9 h-9 rounded-lg bg-amber-500/10 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 dark:border dark:border-amber-500/30 flex items-center justify-center flex-shrink-0">
              <Trophy class="w-4 h-4" />
            </div>
            <div class="space-y-0.5">
              <h3 class="font-bold text-sm sm:text-base text-base-content">
                {{ pItem.juara || pItem.judul }}
              </h3>
              <p class="text-xs sm:text-sm text-base-content/70 leading-relaxed">
                {{ pItem.kategori || pItem.desc }}
                <span v-if="pItem.tahun" class="font-mono text-xs opacity-75">({{ pItem.tahun }})</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- 9. SECTION: TESTIMONI ALUMNI & WALI SANTRI -->
      <section
        v-if="tampilan?.show_testimoni !== false"
        id="testimoni"
        class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll"
      >
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div class="max-w-2xl space-y-1.5">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">TESTIMONI</span>
            <h2 class="text-2xl sm:text-3xl font-bold text-base-content tracking-tight">
              Pengalaman Alumni & Wali Santri
            </h2>
            <p class="text-sm text-base-content/70">
              Kesan nyata para santri, alumni, dan wali santri tentang berkah keilmuan dan akhlaq di Pondok Pesantren Qomaruddin.
            </p>
          </div>

          <BaseButton
            variant="primary"
            size="sm"
            class="flex-shrink-0 self-start sm:self-auto"
            @click="openTestimoniModal"
          >
            <template #icon-left>
              <PenLine class="w-4 h-4" />
            </template>
            Tulis Testimoni
          </BaseButton>
        </div>

        <!-- Feedback Alert Sukses Submit -->
        <div
          v-if="testimoniSuccessMessage"
          class="mb-6 p-4 rounded-xl bg-success/15 border border-success/30 text-success flex items-center justify-between gap-3 text-xs sm:text-sm font-medium"
        >
          <div class="flex items-center gap-2">
            <CheckCircle2 class="w-5 h-5 flex-shrink-0 text-success" />
            <span>{{ testimoniSuccessMessage }}</span>
          </div>
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-xs text-success"
            @click="testimoniSuccessMessage = ''"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-for="(item, idx) in testimoniList"
            :key="item.id || idx"
            class="bg-base-100 dark:bg-slate-900/80 border border-base-300 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-3.5 shadow-sm dark:shadow-none flex flex-col justify-between"
          >
            <div class="space-y-3">
              <!-- Star Rating & Tanggal -->
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-1 text-amber-500">
                  <Star
                    v-for="s in (item.rating || 5)"
                    :key="s"
                    class="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                  />
                </div>
                <span v-if="item.tanggal" class="text-[11px] text-base-content/50 dark:text-slate-400 font-mono">
                  {{ item.tanggal }}
                </span>
              </div>

              <!-- Testimonial Quote -->
              <p class="text-xs sm:text-sm text-base-content/85 dark:text-slate-200 leading-relaxed italic">
                "{{ item.teks || item.text }}"
              </p>
            </div>

            <div class="pt-3 border-t border-base-200 dark:border-slate-800 flex items-center gap-3">
              <div class="w-9 h-9 rounded-full bg-emerald-600/15 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 font-bold text-xs flex items-center justify-center flex-shrink-0">
                {{ (item.nama || 'S').charAt(0).toUpperCase() }}
              </div>
              <div class="min-w-0">
                <p class="font-bold text-xs sm:text-sm text-base-content truncate">{{ item.nama }}</p>
                <p class="text-[11px] text-base-content/65 dark:text-slate-400 truncate">{{ item.angkatan || item.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 10. SECTION: ALUR PENDAFTARAN (PROSES PSB) -->
      <section
        v-if="tampilan?.show_alur !== false"
        id="cara-daftar"
        class="py-12 sm:py-16 bg-gradient-to-b from-emerald-950/[0.04] via-emerald-900/[0.02] to-transparent dark:from-slate-950 dark:via-slate-900/50 dark:to-transparent border-y border-base-300/70 dark:border-slate-800 reveal-on-scroll"
      >
        <div class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
          <div class="max-w-3xl space-y-1.5">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">TAHAPAN PENDAFTARAN</span>
            <h2 class="text-2xl sm:text-3xl font-bold text-base-content tracking-tight">
              Alur Penerimaan Santri Baru
            </h2>
            <p class="text-sm text-base-content/70">
              Empat tahapan terstruktur untuk memulai perjalanan mondok di Pondok Pesantren Qomaruddin.
            </p>
          </div>

          <!-- 4 Step Progressive Timeline Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="bg-base-100 dark:bg-slate-900/80 hover:bg-emerald-50/20 dark:hover:bg-slate-800/80 border border-base-300/80 dark:border-slate-800 hover:border-emerald-500/40 dark:hover:border-emerald-500/40 rounded-2xl p-6 space-y-3.5 shadow-xs hover:shadow-lg dark:shadow-none dark:hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300 flex flex-col justify-between group">
              <div class="space-y-3">
                <span class="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-400 dark:to-teal-500 text-white dark:text-slate-950 font-black text-sm flex items-center justify-center shadow-md dark:shadow-[0_0_15px_rgba(52,211,153,0.4)]">1</span>
                <h3 class="font-bold text-sm sm:text-base text-base-content group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">Pengisian Formulir</h3>
                <p class="text-xs text-base-content/70 leading-relaxed">
                  Mengisi data diri calon santri, riwayat pendidikan, pilihan unit sekolah formal, dan data orang tua/wali melalui formulir online.
                </p>
              </div>
            </div>

            <div class="bg-base-100 dark:bg-slate-900/80 hover:bg-emerald-50/20 dark:hover:bg-slate-800/80 border border-base-300/80 dark:border-slate-800 hover:border-emerald-500/40 dark:hover:border-emerald-500/40 rounded-2xl p-6 space-y-3.5 shadow-xs hover:shadow-lg dark:shadow-none dark:hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300 flex flex-col justify-between group">
              <div class="space-y-3">
                <span class="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-400 dark:to-teal-500 text-white dark:text-slate-950 font-black text-sm flex items-center justify-center shadow-md dark:shadow-[0_0_15px_rgba(52,211,153,0.4)]">2</span>
                <h3 class="font-bold text-sm sm:text-base text-base-content group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">Unggah Berkas</h3>
                <p class="text-xs text-base-content/70 leading-relaxed">
                  Menyiapkan dokumen persyaratan seperti Kartu Keluarga, Akta Kelahiran, NISN, surat kelulusan/raport, dan pas foto calon santri.
                </p>
              </div>
            </div>

            <div class="bg-base-100 dark:bg-slate-900/80 hover:bg-emerald-50/20 dark:hover:bg-slate-800/80 border border-base-300/80 dark:border-slate-800 hover:border-emerald-500/40 dark:hover:border-emerald-500/40 rounded-2xl p-6 space-y-3.5 shadow-xs hover:shadow-lg dark:shadow-none dark:hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300 flex flex-col justify-between group">
              <div class="space-y-3">
                <span class="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-400 dark:to-teal-500 text-white dark:text-slate-950 font-black text-sm flex items-center justify-center shadow-md dark:shadow-[0_0_15px_rgba(52,211,153,0.4)]">3</span>
                <h3 class="font-bold text-sm sm:text-base text-base-content group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">Tes Observasi Al-Qur'an</h3>
                <p class="text-xs text-base-content/70 leading-relaxed">
                  Mengikuti uji observasi membaca Al-Qur'an dan wawancara kesiapan mondok bersama dewan penguji asatidz.
                </p>
              </div>
            </div>

            <div class="bg-base-100 dark:bg-slate-900/80 hover:bg-emerald-50/20 dark:hover:bg-slate-800/80 border border-base-300/80 dark:border-slate-800 hover:border-emerald-500/40 dark:hover:border-emerald-500/40 rounded-2xl p-6 space-y-3.5 shadow-xs hover:shadow-lg dark:shadow-none dark:hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300 flex flex-col justify-between group">
              <div class="space-y-3">
                <span class="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-400 dark:to-teal-500 text-white dark:text-slate-950 font-black text-sm flex items-center justify-center shadow-md dark:shadow-[0_0_15px_rgba(52,211,153,0.4)]">4</span>
                <h3 class="font-bold text-sm sm:text-base text-base-content group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">Daftar Ulang & Kamar</h3>
                <p class="text-xs text-base-content/70 leading-relaxed">
                  Penyelesaian administrasi daftar ulang, penempatan kamar asrama, dan sowan masyayikh pesantren.
                </p>
              </div>
            </div>
          </div>

          <div class="flex justify-start pt-2">
            <BaseButton
              variant="primary"
              size="md"
              class="shadow-md"
              @click="goToRegisterPage"
            >
              <template #icon-left>
                <FileCheck class="w-4 h-4" />
              </template>
              Mulai Pendaftaran Santri Baru
            </BaseButton>
          </div>
        </div>
      </section>

      <!-- 10. SECTION: CEK STATUS PENDAFTARAN CEPAT -->
      <section
        v-if="tampilan?.show_cek_status !== false"
        id="cek-status"
        class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto reveal-on-scroll"
      >
        <div class="bg-gradient-to-br from-base-100 via-emerald-50/20 to-base-100 dark:from-slate-900/95 dark:via-slate-900/90 dark:to-slate-900/95 border border-emerald-500/30 dark:border-slate-800 rounded-3xl p-6 sm:p-9 shadow-lg dark:shadow-[0_15px_40px_rgba(0,0,0,0.6)] space-y-5 relative overflow-hidden">
          <div class="space-y-1">
            <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">LAYANAN MANDIRI CALON SANTRI</span>
            <h2 class="text-xl sm:text-2xl font-bold text-base-content dark:text-slate-100 tracking-tight">
              Cek Status Pendaftaran & Verifikasi
            </h2>
            <p class="text-xs sm:text-sm text-base-content/70 dark:text-slate-300">
              Masukkan Nomor Registrasi (contoh: <code class="font-mono text-emerald-700 dark:text-emerald-400 font-bold">REG2026001</code>) atau NIK calon santri.
            </p>
          </div>

          <!-- Search Form -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
            <div class="flex-1">
              <BaseInput
                v-model="searchStatusQuery"
                label="Nomor Registrasi atau NIK Santri"
                placeholder="Ketik REG2026001 atau NIK 16 digit..."
                :error="searchStatusError"
                @keyup.enter="handleCheckStatus"
              />
            </div>
            <BaseButton
              variant="primary"
              :loading="searchStatusLoading"
              class="w-full sm:w-auto shadow-sm"
              @click="handleCheckStatus"
            >
              <template #icon-left>
                <Search class="w-4 h-4" />
              </template>
              Periksa Status
            </BaseButton>
          </div>

          <!-- Search Result Box -->
          <div
            v-if="searchStatusResult"
            class="p-5 rounded-2xl bg-base-100 dark:bg-slate-950/90 border border-base-300 dark:border-slate-800 shadow-xs space-y-3.5"
          >
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div class="flex items-center gap-2">
                <CheckCircle2 class="w-5 h-5 text-success" />
                <span class="font-bold text-sm text-base-content dark:text-slate-100">Data Pendaftaran Ditemukan</span>
              </div>
              <BaseBadge
                :variant="searchStatusResult?.status_verifikasi === 'TERVERIFIKASI' ? 'success' : searchStatusResult?.status_verifikasi === 'DITOLAK' ? 'error' : 'warning'"
                size="sm"
              >
                {{ searchStatusResult?.status_verifikasi || 'MENUNGGU' }}
              </BaseBadge>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-base-200 dark:border-slate-800">
              <div>
                <span class="text-base-content/65 dark:text-slate-400">Nomor Registrasi:</span>
                <p class="font-mono font-bold text-base-content dark:text-slate-100 text-sm">{{ searchStatusResult?.no_registrasi || '-' }}</p>
              </div>
              <div>
                <span class="text-base-content/65 dark:text-slate-400">Nama Lengkap:</span>
                <p class="font-bold text-base-content dark:text-slate-100 text-sm">{{ searchStatusResult?.nama_lengkap || '-' }}</p>
              </div>
              <div>
                <span class="text-base-content/65 dark:text-slate-400">Asal Sekolah:</span>
                <p class="font-medium text-base-content dark:text-slate-200">{{ searchStatusResult?.sekolah_asal || '-' }}</p>
              </div>
              <div>
                <span class="text-base-content/65 dark:text-slate-400">Pilihan Takhasus/Lembaga:</span>
                <p class="font-semibold text-emerald-700 dark:text-emerald-400">{{ searchStatusResult?.sekolah_tujuan || 'Takhasus Pondok' }}</p>
              </div>
            </div>

            <div
              v-if="searchStatusResult?.status_verifikasi === 'TERVERIFIKASI'"
              class="p-3.5 bg-success/10 text-success border border-success/20 rounded-xl text-xs flex items-center gap-2.5 font-medium"
            >
              <CheckCircle2 class="w-5 h-5 flex-shrink-0" />
              <span>Berkas pendaftaran telah terverifikasi. Silakan menunggu informasi teknis observasi Al-Qur'an dan asrama.</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 13. SECTION: PERTANYAAN UMUM (FAQ) -->
      <section
        v-if="tampilan?.show_faq !== false"
        id="faq"
        class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto reveal-on-scroll"
      >
        <div class="max-w-3xl mb-8 space-y-1.5">
          <span class="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">INFORMASI</span>
          <h2 class="text-2xl sm:text-3xl font-bold text-base-content dark:text-slate-100 tracking-tight">
            Pertanyaan Umum (FAQ)
          </h2>
          <p class="text-sm text-base-content/70 dark:text-slate-300">
            Jawaban atas pertanyaan seputar pendaftaran santri baru di Pondok Pesantren Qomaruddin.
          </p>
        </div>

        <div class="bg-base-100 dark:bg-slate-900/80 border border-base-300 dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-sm dark:shadow-none divide-y divide-base-300 dark:divide-slate-800">
          <div
            v-for="(item, idx) in faqList"
            :key="idx"
            class="py-4 first:pt-0 last:pb-0 cursor-pointer select-none"
            @click="toggleFaq(idx)"
          >
            <div class="flex items-center justify-between gap-3">
              <span class="font-semibold text-sm sm:text-base text-base-content dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                {{ item.q }}
              </span>
              <span class="text-base-content/50 dark:text-slate-400 flex-shrink-0">
                <Minus v-if="openFaqIndex === idx" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <Plus v-else class="w-4 h-4" />
              </span>
            </div>

            <div v-if="openFaqIndex === idx" class="pt-2 text-xs sm:text-sm text-base-content/75 dark:text-slate-300 leading-relaxed">
              {{ item.a }}
            </div>
          </div>
        </div>
      </section>

      <!-- 14. SECTION: CALL TO ACTION BANNER (RICH EMERALD GRADIENT IN DAY, MIDNIGHT OBSIDIAN IN NIGHT) -->
      <section
        v-if="tampilan?.show_cta !== false"
        class="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto reveal-on-scroll"
      >
        <div class="relative bg-gradient-to-br from-[#064e3b] via-[#043d2e] to-[#02281e] dark:from-[#09151c] dark:via-[#0c1f27] dark:to-[#050f14] text-white rounded-3xl p-8 sm:p-12 text-center shadow-2xl dark:shadow-[0_0_40px_rgba(16,185,129,0.2)] dark:border dark:border-emerald-500/30 space-y-6 overflow-hidden">
          <!-- Ambient Glows -->
          <div class="absolute -top-24 -right-24 w-72 h-72 bg-emerald-400/15 dark:bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
          <div class="absolute -bottom-24 -left-24 w-72 h-72 bg-teal-400/15 dark:bg-cyan-500/15 rounded-full blur-2xl pointer-events-none"></div>
          <div class="absolute inset-0 bg-[radial-gradient(#ffffff0d_1px,transparent_1px)] dark:bg-[radial-gradient(#38bdf814_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>

          <div class="relative z-10 space-y-3 max-w-2xl mx-auto">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-emerald-200 border border-white/20 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-500/40 backdrop-blur-xs">
              <Sparkles class="w-3.5 h-3.5 text-amber-300" />
              <span>Penerimaan Santri Baru (PSB)</span>
            </span>
            <h2 class="text-2xl sm:text-4xl font-black text-white dark:text-slate-100 tracking-tight leading-tight">
              {{ kontak?.cta_banner_title || ('Bergabunglah Bersama ' + (identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin')) }}
            </h2>
            <p class="text-xs sm:text-sm text-emerald-100/90 dark:text-slate-300 leading-relaxed">
              {{ kontak?.cta_banner_desc || 'Daftarkan putra-putri Anda sekarang untuk mendapatkan pendidikan agama yang kokoh berakar pada salaf, berakhlaq karimah, dan berwawasan luas.' }}
            </p>
          </div>

          <div class="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              class="btn bg-white hover:bg-emerald-50 text-emerald-950 dark:bg-gradient-to-r dark:from-emerald-400 dark:via-teal-400 dark:to-emerald-500 dark:hover:from-emerald-300 dark:hover:to-teal-300 dark:text-slate-950 border-0 font-black px-6 py-3 rounded-xl shadow-lg dark:shadow-[0_0_25px_rgba(52,211,153,0.45)] hover:shadow-xl hover:-translate-y-0.5 transition-all text-sm gap-2"
              @click="goToRegisterPage"
            >
              <FileCheck class="w-4 h-4 text-emerald-900 dark:text-slate-950" />
              <span>{{ identitas?.cta_primary_text || 'Daftar Santri Baru Sekarang' }}</span>
            </button>

            <button
              type="button"
              class="btn btn-outline border-white/40 hover:border-white text-white hover:bg-white/10 dark:border-slate-700 dark:hover:border-emerald-400 dark:text-slate-200 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/10 font-semibold px-5 py-3 rounded-xl backdrop-blur-xs hover:-translate-y-0.5 transition-all text-sm gap-2"
              @click="router.push('/portal-santri')"
            >
              <User class="w-4 h-4" />
              <span>Portal Calon Santri</span>
            </button>

            <button
              type="button"
              class="btn btn-outline border-white/25 hover:border-white/50 text-white/80 hover:text-white hover:bg-white/5 dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-200 font-medium px-4 py-3 rounded-xl backdrop-blur-xs text-sm gap-2"
              @click="router.push('/login')"
            >
              <LogIn class="w-4 h-4" />
              <span>Login Petugas</span>
            </button>
          </div>

          <div class="relative z-10 pt-3 border-t border-white/15 dark:border-slate-800/80 max-w-md mx-auto">
            <a
              :href="'https://wa.me/' + String(stats.layanan_informasi || kontak?.telepon_whatsapp || '085606622660').replace(/\D/g, '') + '?text=Assalamu%27alaikum%20Panitia%20PSB%20' + encodeURIComponent(identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin')"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-xs text-emerald-200 dark:text-emerald-400 hover:text-white dark:hover:text-teal-200 transition-colors"
            >
              <MessageCircle class="w-4 h-4 text-emerald-300 dark:text-emerald-400" />
              <span>Konsultasi Panitia PSB WhatsApp: <strong class="font-mono text-white dark:text-slate-100">{{ stats.layanan_informasi || kontak?.telepon_whatsapp || '085606622660' }}</strong></span>
            </a>
          </div>
        </div>
      </section>

      <!-- 15. CLOSING GREETING -->
      <section class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center space-y-1.5 reveal-on-scroll">
        <h3 class="text-base sm:text-lg font-bold text-base-content dark:text-slate-100">
          Wassalamu'alaikum Warahmatullahi Wabarakatuh
        </h3>
        <p class="text-xs sm:text-sm font-semibold text-primary dark:text-emerald-400">
          Panitia Penerimaan Santri Baru (PSB) {{ identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin' }}
        </p>
        <p class="text-xs text-base-content/60 dark:text-slate-400">
          Sampurnan, Bungah, Gresik, Jawa Timur
        </p>
      </section>
    </div>
  </main>

    <!-- 16. BOTTOM FOOTER BAR -->
    <footer class="border-t border-base-300 dark:border-slate-900 bg-base-100 dark:bg-[#060b0e] py-6 px-4 sm:px-6 lg:px-8 text-xs text-base-content/65 dark:text-slate-400">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div class="flex items-center justify-center md:justify-start gap-2">
          <div class="w-6 h-6 rounded-md bg-white p-0.5 border border-base-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img :src="identitas?.logo_url || '/images/Logo_Qomaruddin.png'" alt="Logo" class="w-full h-full object-contain" />
          </div>
          <span class="font-bold text-base-content dark:text-slate-200">Pondok Pesantren Qomaruddin</span>
          <span class="hidden sm:inline text-base-content/30">•</span>
          <span class="hidden sm:inline">Penerimaan Santri Baru (PSB)</span>
        </div>

        <div class="flex flex-wrap items-center justify-center gap-3 text-base-content/75 dark:text-slate-400 font-medium text-xs">
          <button type="button" class="hover:text-primary dark:hover:text-emerald-400 transition-colors" @click="router.push('/login')">Login Petugas</button>
          <span>•</span>
          <button type="button" class="hover:text-primary dark:hover:text-emerald-400 transition-colors" @click="goToRegisterPage">Daftar Santri</button>
          <span>•</span>
          <button type="button" class="hover:text-primary dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('visi-misi')">Visi & Misi</button>
          <span>•</span>
          <button type="button" class="hover:text-primary dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('program')">Program</button>
          <span>•</span>
          <button type="button" class="hover:text-primary dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('cara-daftar')">Alur PSB</button>
          <span>•</span>
          <button type="button" class="hover:text-primary dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('faq')">Bantuan</button>
        </div>

        <p>&copy; {{ new Date().getFullYear() }} Yayasan Pondok Pesantren Qomaruddin (YPPQ).</p>
      </div>
    </footer>

    <!-- Back to Top Button with Smooth Transition -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 translate-y-4 scale-90"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-4 scale-90"
    >
      <button
        v-if="showBackToTop"
        type="button"
        class="fixed bottom-22 right-6 sm:bottom-24 sm:right-8 z-40 btn btn-circle btn-sm btn-outline border-base-300 bg-base-100 shadow-md text-base-content hover:bg-base-200"
        aria-label="Kembali ke atas"
        @click="scrollToTop"
      >
        <ArrowUp class="w-4 h-4" />
      </button>
    </Transition>

    <!-- FLOATING WHATSAPP BUTTON (PSB CONTACT FAB) -->
    <a
      :href="'https://wa.me/' + String(stats.layanan_informasi || kontak?.telepon_whatsapp || '085606622660').replace(/\D/g, '') + '?text=Assalamu%27alaikum%20Panitia%20PSB%20' + encodeURIComponent(identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin')"
      target="_blank"
      rel="noopener noreferrer"
      class="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 group flex items-center"
      title="Hubungi Panitia PSB via WhatsApp"
      aria-label="Hubungi Panitia PSB via WhatsApp"
    >
      <!-- Hover Tooltip Pill -->
      <span class="mr-3 px-3 py-1.5 rounded-xl bg-base-100 text-base-content text-xs font-bold shadow-xl border border-base-300 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none translate-x-2 group-hover:translate-x-0">
        Chat Panitia PSB
      </span>

      <!-- Pulsing Ping Effect -->
      <span class="absolute right-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-emerald-500 opacity-30 animate-ping pointer-events-none"></span>

      <!-- Main WhatsApp Icon Button -->
      <div class="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-[#25D366] to-[#128C7E] text-white shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-200">
        <MessageCircle class="w-6 h-6 sm:w-7 sm:h-7 fill-white text-white" />
      </div>
    </a>

    <!-- MODAL TULIS TESTIMONI PUBLIK -->
    <BaseModal
      v-model="isTestimoniModalOpen"
      title="Tulis Testimoni & Pengalaman"
      max-width="lg"
    >
      <form @submit.prevent="submitPublicTestimoni" class="space-y-4 py-1">
        <p class="text-xs text-base-content/70">
          Bagikan pengalaman berharga Anda selama menempuh pendidikan atau mendampingi santri di Pondok Pesantren Qomaruddin.
        </p>

        <!-- Nama Lengkap -->
        <BaseInput
          v-model="newTestimoniForm.nama"
          label="Nama Lengkap"
          placeholder="Contoh: Muhammad Ilham, S.H."
          :error="testimoniErrors.nama"
          required
        />

        <!-- Status / Angkatan -->
        <BaseInput
          v-model="newTestimoniForm.angkatan"
          label="Status / Angkatan / Profesi"
          placeholder="Contoh: Alumni MTs 2018 / Wali Santri / Mahasiswa"
          :error="testimoniErrors.angkatan"
          required
        />

        <!-- Rating Bintang -->
        <div class="space-y-1.5">
          <label class="block text-xs font-semibold text-base-content">
            Penilaian / Rating Pengalaman
          </label>
          <div class="flex items-center gap-1.5">
            <button
              v-for="star in 5"
              :key="star"
              type="button"
              class="p-1 rounded hover:scale-110 transition-transform focus:outline-hidden"
              @click="newTestimoniForm.rating = star"
            >
              <Star
                class="w-6 h-6 transition-colors"
                :class="star <= newTestimoniForm.rating ? 'fill-amber-400 text-amber-400' : 'text-base-300'"
              />
            </button>
            <span class="text-xs font-bold text-base-content/75 ml-2">
              {{ newTestimoniForm.rating }} dari 5 Bintang
            </span>
          </div>
        </div>

        <!-- Isi Testimoni -->
        <div class="space-y-1">
          <label class="block text-xs font-semibold text-base-content">
            Pengalaman & Kesan <span class="text-error">*</span>
          </label>
          <textarea
            v-model="newTestimoniForm.teks"
            rows="4"
            class="textarea textarea-bordered w-full rounded-xl text-xs sm:text-sm bg-base-100 border-base-300 focus:border-primary focus:outline-hidden"
            :class="{ 'textarea-error': testimoniErrors.teks }"
            placeholder="Tuliskan pengalaman nyata Anda tentang suasana belajar, pembiasaan akhlaq, para kyai/guru, dan lingkungan pesantren..."
          ></textarea>
          <p v-if="testimoniErrors.teks" class="text-xs text-error mt-0.5">
            {{ testimoniErrors.teks }}
          </p>
        </div>
      </form>

      <template #footer>
        <div class="flex items-center justify-end gap-2 w-full">
          <BaseButton
            variant="ghost"
            size="sm"
            @click="isTestimoniModalOpen = false"
          >
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :loading="isSubmittingTestimoni"
            @click="submitPublicTestimoni"
          >
            Kirim Testimoni
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
html {
  scroll-behavior: smooth;
}

.reveal-on-scroll {
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: opacity, transform;
}

.reveal-on-scroll.is-revealed {
  opacity: 1;
  transform: translateY(0);
}

/* Staggered card entrance for grids inside revealed sections */
.reveal-on-scroll.is-revealed .grid > div {
  animation: cardFadeInUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) both;
}

.reveal-on-scroll.is-revealed .grid > div:nth-child(1) { animation-delay: 0.05s; }
.reveal-on-scroll.is-revealed .grid > div:nth-child(2) { animation-delay: 0.12s; }
.reveal-on-scroll.is-revealed .grid > div:nth-child(3) { animation-delay: 0.19s; }
.reveal-on-scroll.is-revealed .grid > div:nth-child(4) { animation-delay: 0.26s; }
.reveal-on-scroll.is-revealed .grid > div:nth-child(5) { animation-delay: 0.33s; }
.reveal-on-scroll.is-revealed .grid > div:nth-child(6) { animation-delay: 0.40s; }
.reveal-on-scroll.is-revealed .grid > div:nth-child(7) { animation-delay: 0.47s; }
.reveal-on-scroll.is-revealed .grid > div:nth-child(8) { animation-delay: 0.54s; }

@keyframes cardFadeInUp {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Marquee Running Text Announcement */
.marquee-container {
  overflow: hidden;
  white-space: nowrap;
  position: relative;
  width: 100%;
  mask-image: linear-gradient(to right, transparent 0, black 8px, black calc(100% - 8px), transparent 100%);
  -webkit-mask-image: linear-gradient(to right, transparent 0, black 8px, black calc(100% - 8px), transparent 100%);
}

.marquee-track {
  display: inline-flex;
  white-space: nowrap;
  animation: marqueeScroll 26s linear infinite;
  will-change: transform;
}

.marquee-container:hover .marquee-track,
.marquee-container:active .marquee-track {
  animation-play-state: paused;
}

@keyframes marqueeScroll {
  0% {
    transform: translateX(0%);
  }
  100% {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .reveal-on-scroll,
  .reveal-on-scroll.is-revealed .grid > div {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
    animation: none !important;
  }
  .marquee-track {
    animation: none !important;
  }
}
</style>
