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
  BaseSelect,
  BaseBadge,
} from '@/components/base'
import {
  BookOpen,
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
  CheckCheck,
  PenSquare,
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

// Mobile Drawer / Navigation State
const mobileMenuOpen = ref(false)

// Quick Status Check state
const searchStatusQuery = ref('')
const searchStatusLoading = ref(false)
const searchStatusResult = ref(null)
const searchStatusError = ref('')

// Navigasi ke Halaman Pendaftaran Santri Baru Mandiri (Tanpa Popup Modal)
const goToRegisterPage = () => {
  router.push('/pendaftaran/daftar')
}
const handleOpenRegisterModal = goToRegisterPage

// Accordion FAQ active index
const openFaqIndex = ref(0) // Default first item open

const toggleFaq = (index) => {
  openFaqIndex.value = openFaqIndex.value === index ? null : index
}

// CMS Store Integration - All text, metrics, programs, facilities, and activities are fully configurable in Admin CMS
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
const jadwalList = computed(() => cmsStore.content.jadwal || [])
const kontak = computed(() => cmsStore.content.kontak || {})
const tampilan = computed(() => cmsStore.content.tampilan || {})
const pengumuman = computed(() => cmsStore.content.pengumuman || {})

// Announcement dismiss state for visitor session
const announcementDismissed = ref(false)

// Accent Palette mapping
const accentPalette = {
  emerald: {
    primaryBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20',
    primaryBorder: 'border-emerald-600',
    activeNav: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold',
    textAccent: 'text-emerald-600 dark:text-emerald-400',
    badgeAccent: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    logoBg: 'bg-emerald-600 group-hover:bg-emerald-700',
    progress: 'from-emerald-500 via-teal-400 to-emerald-600',
    pingDot: 'bg-emerald-500',
  },
  amber: {
    primaryBtn: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20',
    primaryBorder: 'border-amber-600',
    activeNav: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 font-bold',
    textAccent: 'text-amber-600 dark:text-amber-400',
    badgeAccent: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    logoBg: 'bg-amber-600 group-hover:bg-amber-700',
    progress: 'from-amber-500 via-yellow-400 to-amber-600',
    pingDot: 'bg-amber-500',
  },
  sky: {
    primaryBtn: 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-600/20',
    primaryBorder: 'border-sky-600',
    activeNav: 'bg-sky-500/15 text-sky-700 dark:text-sky-400 font-bold',
    textAccent: 'text-sky-600 dark:text-sky-400',
    badgeAccent: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    logoBg: 'bg-sky-600 group-hover:bg-sky-700',
    progress: 'from-sky-500 via-cyan-400 to-sky-600',
    pingDot: 'bg-sky-500',
  },
  teal: {
    primaryBtn: 'bg-teal-600 hover:bg-teal-700 text-white shadow-teal-600/20',
    primaryBorder: 'border-teal-600',
    activeNav: 'bg-teal-500/15 text-teal-700 dark:text-teal-400 font-bold',
    textAccent: 'text-teal-600 dark:text-teal-400',
    badgeAccent: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30',
    logoBg: 'bg-teal-600 group-hover:bg-teal-700',
    progress: 'from-teal-500 via-emerald-400 to-teal-600',
    pingDot: 'bg-teal-500',
  },
  indigo: {
    primaryBtn: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20',
    primaryBorder: 'border-indigo-600',
    activeNav: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 font-bold',
    textAccent: 'text-indigo-600 dark:text-indigo-400',
    badgeAccent: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    logoBg: 'bg-indigo-600 group-hover:bg-indigo-700',
    progress: 'from-indigo-500 via-purple-400 to-indigo-600',
    pingDot: 'bg-indigo-500',
  },
  rose: {
    primaryBtn: 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20',
    primaryBorder: 'border-rose-600',
    activeNav: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 font-bold',
    textAccent: 'text-rose-600 dark:text-rose-400',
    badgeAccent: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    logoBg: 'bg-rose-600 group-hover:bg-rose-700',
    progress: 'from-rose-500 via-pink-400 to-rose-600',
    pingDot: 'bg-rose-500',
  },
}

const accentClasses = computed(() => {
  const key = tampilan.value?.theme_accent || 'emerald'
  return accentPalette[key] || accentPalette.emerald
})

// Color box for icons
const colorBoxMap = {
  emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25',
  amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25',
  sky: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/25',
  teal: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border border-teal-500/25',
  indigo: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/25',
  rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25',
}

const resolveColorBox = (colorKey) => {
  return colorBoxMap[colorKey] || colorBoxMap[tampilan.value?.theme_accent || 'emerald'] || colorBoxMap.emerald
}

const logoBgMap = {
  emerald: 'bg-emerald-600 group-hover:bg-emerald-700',
  amber: 'bg-amber-600 group-hover:bg-amber-700',
  sky: 'bg-sky-600 group-hover:bg-sky-700',
  teal: 'bg-teal-600 group-hover:bg-teal-700',
  indigo: 'bg-indigo-600 group-hover:bg-indigo-700',
  rose: 'bg-rose-600 group-hover:bg-rose-700',
}

const resolveLogoBg = (color) => {
  return logoBgMap[color] || logoBgMap[tampilan.value?.theme_accent || 'emerald'] || logoBgMap.emerald
}

const announcementStyleMap = {
  emerald: {
    bar: 'bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-emerald-100 border-b border-emerald-500/25',
    badge: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30',
    dot: 'bg-emerald-400',
  },
  amber: {
    bar: 'bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 text-amber-100 border-b border-amber-500/25',
    badge: 'bg-amber-500/20 text-amber-200 border border-amber-400/30',
    dot: 'bg-amber-400',
  },
  sky: {
    bar: 'bg-gradient-to-r from-sky-950 via-slate-900 to-sky-950 text-sky-100 border-b border-sky-500/25',
    badge: 'bg-sky-500/20 text-sky-200 border border-sky-400/30',
    dot: 'bg-sky-400',
  },
  dark: {
    bar: 'bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 text-neutral-200 border-b border-neutral-700/60',
    badge: 'bg-neutral-800 text-neutral-200 border border-neutral-600',
    dot: 'bg-neutral-300',
  },
}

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

// Methods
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

// Scroll, Scrollspy & Animation Systems
const scrollProgress = ref(0)
const activeSection = ref('hero')
const showBackToTop = ref(false)

const sectionIds = [
  'hero',
  'visi-misi',
  'tentang',
  'program',
  'fasilitas',
  'kegiatan',
  'prestasi',
  'testimoni',
  'cara-daftar',
  'jadwal',
  'cek-status',
  'faq',
]

const updateScrollProgress = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
  if (docHeight > 0) {
    scrollProgress.value = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
  }
}

const updateActiveSection = () => {
  const scrollPosition = window.scrollY + 140
  for (let i = sectionIds.length - 1; i >= 0; i--) {
    const el = document.getElementById(sectionIds[i])
    if (el) {
      const top = el.offsetTop
      if (scrollPosition >= top) {
        activeSection.value = sectionIds[i]
        break
      }
    }
  }
}

let scrollTicking = false
const handleScroll = () => {
  if (!scrollTicking) {
    window.requestAnimationFrame(() => {
      updateScrollProgress()
      updateActiveSection()
      showBackToTop.value = window.scrollY > 350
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
  tahun_pengabdian: 0,
  alumni_tersebar: 0,
  dewan_asatidz: 0,
  unit_pendidikan: 0,
})

const hasAnimatedStats = ref(false)

const animateStats = () => {
  if (hasAnimatedStats.value) return
  hasAnimatedStats.value = true

  const duration = 1600
  const startTime = performance.now()
  const targets = {
    tahun_pengabdian: parseInt(String(stats.value?.tahun_pengabdian || '270').replace(/\D/g, '')) || 270,
    alumni_tersebar: parseInt(String(stats.value?.alumni_tersebar || '15000').replace(/\D/g, '')) || 15000,
    dewan_asatidz: parseInt(String(stats.value?.dewan_asatidz || '120').replace(/\D/g, '')) || 120,
    unit_pendidikan: parseInt(String(stats.value?.unit_pendidikan || '8').replace(/\D/g, '')) || 8,
  }

  const step = (currentTime) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const ease = 1 - Math.pow(1 - progress, 3)

    displayStats.value.tahun_pengabdian = Math.floor(targets.tahun_pengabdian * ease)
    displayStats.value.alumni_tersebar = Math.floor(targets.alumni_tersebar * ease)
    displayStats.value.dewan_asatidz = Math.floor(targets.dewan_asatidz * ease)
    displayStats.value.unit_pendidikan = Math.floor(targets.unit_pendidikan * ease)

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
  if (typeof IntersectionObserver === 'undefined') return

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          if (entry.target.id === 'hero') {
            animateStats()
          }
          revealObserver.unobserve(entry.target)
        }
      })
    },
    {
      root: null,
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px',
    }
  )

  const elements = document.querySelectorAll('.reveal-on-scroll')
  elements.forEach((el) => revealObserver.observe(el))
}

onMounted(() => {
  appStore.initTheme()
  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
  initScrollReveal()
  // Trigger stat counter on mount with subtle delay
  setTimeout(() => {
    animateStats()
  }, 200)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  if (revealObserver) {
    revealObserver.disconnect()
  }
})
</script>

<template>
  <div
    class="min-h-screen bg-base-200/50 text-base-content font-sans antialiased transition-colors duration-200"
    :style="{ fontFamily: tampilan?.font_family ? (tampilan.font_family + ', sans-serif') : undefined }"
  >
    <!-- Sleek Top Announcement Bar from CMS -->
    <div
      v-if="!announcementDismissed && (pengumuman?.aktif !== false) && (tampilan?.show_announcement !== false) && (pengumuman?.teks || identitas?.marquee_announcement)"
      class="text-xs py-1.5 px-4 shadow-sm z-50 flex items-center justify-between gap-3 relative transition-all"
      :class="(announcementStyleMap[pengumuman?.style || 'emerald'] || announcementStyleMap.emerald).bar"
    >
      <div class="flex items-center gap-2.5 overflow-hidden flex-1">
        <!-- Pulse Live Dot & Sleek Badge -->
        <div class="flex items-center gap-1.5 flex-shrink-0">
          <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" :class="(announcementStyleMap[pengumuman?.style || 'emerald'] || announcementStyleMap.emerald).dot"></span>
            <span class="relative inline-flex rounded-full h-2 w-2" :class="(announcementStyleMap[pengumuman?.style || 'emerald'] || announcementStyleMap.emerald).dot"></span>
          </span>
          <span
            class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest border"
            :class="(announcementStyleMap[pengumuman?.style || 'emerald'] || announcementStyleMap.emerald).badge"
          >
            {{ pengumuman?.badge_text || 'INFO RESMI' }}
          </span>
        </div>

        <!-- Announcement Content -->
        <div class="text-[11px] sm:text-xs font-medium overflow-hidden text-ellipsis whitespace-nowrap flex-1">
          {{ pengumuman?.teks || identitas?.marquee_announcement }}
        </div>
      </div>

      <!-- Dismiss Button -->
      <button
        type="button"
        class="btn btn-ghost btn-circle btn-xs text-white/70 hover:text-white hover:bg-white/10 flex-shrink-0"
        aria-label="Tutup Pengumuman"
        @click="announcementDismissed = true"
      >
        <X class="w-3.5 h-3.5" />
      </button>
    </div>

    <!-- 0. TOP SCROLL PROGRESS BAR -->
    <div
      class="fixed top-0 left-0 h-[3px] bg-gradient-to-r z-50 transition-[width] duration-150 ease-out pointer-events-none"
      :class="accentClasses.progress"
      :style="{ width: `${scrollProgress}%` }"
    />

    <!-- 1. STICKY NAVBAR -->
    <header class="sticky top-0 z-40 bg-base-100/90 backdrop-blur-md border-b border-base-300 transition-colors">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 lg:gap-5">
        <!-- Logo & Branding Pondok Pesantren Qomaruddin (No Truncation) -->
        <div
          class="flex items-center gap-2.5 sm:gap-3 flex-shrink-0 cursor-pointer select-none group"
          @click="scrollToSection('hero')"
        >
          <!-- Custom Uploaded Logo Image from Device / Camera -->
          <img
            v-if="identitas?.logo_url"
            :src="identitas.logo_url"
            :alt="identitas?.nama_lembaga || 'Logo'"
            class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl object-contain shadow-md transition-transform group-hover:scale-105 bg-base-100 p-0.5 border border-base-300"
          />
          <!-- Fallback Icon with Selected Color -->
          <div
            v-else
            class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl text-white flex items-center justify-center shadow-md font-bold flex-shrink-0 transition-transform group-hover:scale-105"
            :class="resolveLogoBg(identitas?.logo_color || tampilan?.theme_accent)"
          >
            <component :is="resolveIcon(identitas?.logo_icon || 'School')" class="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          <div class="flex flex-col flex-shrink-0">
            <span
              class="font-bold text-sm sm:text-base lg:text-lg 2xl:text-xl tracking-tight leading-tight whitespace-nowrap"
              :class="accentClasses.textAccent"
            >
              {{ identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin' }}
            </span>
            <span class="text-[10px] sm:text-xs font-medium tracking-wide text-base-content/65 whitespace-nowrap hidden sm:block">
              {{ identitas?.subtitle || 'Sampurnan, Bungah, Gresik — Berdiri Sejak 1775 M' }}
            </span>
          </div>
        </div>

        <!-- Desktop Navigation Links with Active Scrollspy Pills -->
        <nav class="hidden xl:flex items-center gap-1 2xl:gap-1.5 text-xs font-semibold">
          <button
            type="button"
            class="px-2.5 2xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-200"
            :class="activeSection === 'tentang'
              ? accentClasses.activeNav
              : 'text-base-content/75 hover:bg-base-200/70'"
            @click="scrollToSection('tentang')"
          >
            Tentang
          </button>
          <button
            type="button"
            class="px-2.5 2xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-200"
            :class="activeSection === 'visi-misi'
              ? accentClasses.activeNav
              : 'text-base-content/75 hover:bg-base-200/70'"
            @click="scrollToSection('visi-misi')"
          >
            Visi & Misi
          </button>
          <button
            type="button"
            class="px-2.5 2xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-200"
            :class="activeSection === 'program'
              ? accentClasses.activeNav
              : 'text-base-content/75 hover:bg-base-200/70'"
            @click="scrollToSection('program')"
          >
            Program
          </button>
          <button
            type="button"
            class="px-2.5 2xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-200"
            :class="activeSection === 'fasilitas'
              ? accentClasses.activeNav
              : 'text-base-content/75 hover:bg-base-200/70'"
            @click="scrollToSection('fasilitas')"
          >
            Fasilitas
          </button>
          <button
            type="button"
            class="px-2.5 2xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-200"
            :class="activeSection === 'prestasi'
              ? accentClasses.activeNav
              : 'text-base-content/75 hover:bg-base-200/70'"
            @click="scrollToSection('prestasi')"
          >
            Prestasi
          </button>
          <button
            type="button"
            class="px-2.5 2xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-200"
            :class="activeSection === 'cara-daftar'
              ? accentClasses.activeNav
              : 'text-base-content/75 hover:bg-base-200/70'"
            @click="scrollToSection('cara-daftar')"
          >
            Alur PSB
          </button>
          <button
            type="button"
            class="px-2.5 2xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-200"
            :class="activeSection === 'jadwal'
              ? accentClasses.activeNav
              : 'text-base-content/75 hover:bg-base-200/70'"
            @click="scrollToSection('jadwal')"
          >
            Jadwal
          </button>
          <button
            type="button"
            class="px-2.5 2xl:px-3 py-1.5 rounded-full whitespace-nowrap transition-all duration-200"
            :class="activeSection === 'faq'
              ? accentClasses.activeNav
              : 'text-base-content/75 hover:bg-base-200/70'"
            @click="scrollToSection('faq')"
          >
            FAQ
          </button>
        </nav>

        <!-- Right Action Buttons (CMS is strictly inside admin panel, not exposed outside) -->
        <div class="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          <!-- Theme Switcher -->
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-xs sm:btn-sm text-base-content/75 hover:bg-base-200"
            aria-label="Toggle Theme"
            @click="appStore.toggleTheme"
          >
            <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning" />
            <Moon v-else class="w-4 h-4 text-base-content/80" />
          </button>

          <!-- Login / Portal Button -->
          <button
            type="button"
            class="btn btn-xs sm:btn-sm btn-outline rounded-full px-2.5 sm:px-4 text-[11px] sm:text-xs font-semibold border-base-300 text-base-content hover:bg-base-200 whitespace-nowrap"
            @click="router.push(authStore.isAuthenticated ? '/portal' : '/login')"
          >
            <LogIn class="w-3.5 h-3.5 mr-1" />
            <span>{{ authStore.isAuthenticated ? 'Portal' : 'Login' }}</span>
          </button>

          <!-- Daftar Button (Dynamic Accent Color) -->
          <button
            type="button"
            class="btn btn-xs sm:btn-sm text-white rounded-full px-3.5 sm:px-5 text-[11px] sm:text-xs font-semibold shadow-sm border-none hidden sm:inline-flex whitespace-nowrap transform hover:scale-[1.02] active:scale-95 transition-all"
            :class="accentClasses.primaryBtn"
            @click="goToRegisterPage"
          >
            <UserPlus class="w-3.5 h-3.5 mr-1" />
            <span>Daftar Santri</span>
          </button>

          <!-- Mobile Hamburger Toggle -->
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-xs sm:btn-sm xl:hidden text-base-content"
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
        class="xl:hidden border-t border-base-300 bg-base-100 px-4 py-4 space-y-2 shadow-lg transition-all"
      >
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'tentang' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('tentang')"
        >
          Tentang Pesantren
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'visi-misi' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('visi-misi')"
        >
          Visi & Misi Resmi
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'program' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('program')"
        >
          Program Kepesantrenan
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'fasilitas' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('fasilitas')"
        >
          Fasilitas Pondok
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'kegiatan' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('kegiatan')"
        >
          Keseharian Santri
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'prestasi' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('prestasi')"
        >
          Prestasi Santri
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'testimoni' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('testimoni')"
        >
          Testimoni Alumni
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'cara-daftar' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('cara-daftar')"
        >
          Alur Pendaftaran (PSB)
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'jadwal' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('jadwal')"
        >
          Jadwal Kalender
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'faq' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-base-content hover:text-emerald-600 hover:bg-base-200/60'"
          @click="scrollToSection('faq')"
        >
          Pertanyaan Umum (FAQ)
        </button>
        <button
          type="button"
          class="block w-full text-left py-2 px-3 rounded-xl font-semibold text-xs sm:text-sm transition-colors"
          :class="activeSection === 'cek-status' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-emerald-600 dark:text-emerald-400 hover:bg-base-200/60'"
          @click="scrollToSection('cek-status')"
        >
          Cek Status Pendaftaran
        </button>
        <div class="pt-2 border-t border-base-300">
          <button
            type="button"
            class="btn btn-sm w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold border-none"
            @click="goToRegisterPage"
          >
            Daftar Santri Baru Sekarang
          </button>
        </div>
      </div>
    </header>

    <!-- MAIN PAGE CONTENT -->
    <main class="space-y-16 sm:space-y-28 pb-20">
      <!-- 2. HERO SECTION -->
      <section id="hero" class="pt-6 sm:pt-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <!-- Left Column (Texts & CTA) -->
          <div class="lg:col-span-7 space-y-4 sm:space-y-6">
            <!-- Pulsing Active Badge -->
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full border" :class="accentClasses.badgeAccent">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" :class="accentClasses.pingDot"></span>
                <span class="relative inline-flex rounded-full h-2 w-2" :class="accentClasses.pingDot"></span>
              </span>
              <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                {{ identitas?.hero_badge_gelombang || ('TAHUN AJARAN ' + stats.tahun_ajaran + ' • PENERIMAAN SANTRI BARU (PSB)') }}
              </span>
            </div>

            <!-- Arabic Greeting -->
            <div class="italic text-xs sm:text-base font-semibold leading-relaxed" :class="accentClasses.textAccent">
              {{ identitas?.salam_arab || "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ — Assalamu'alaikum Warahmatullahi Wabarakatuh" }}
            </div>

            <!-- Big Main Headline -->
            <h1 class="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-base-content leading-tight tracking-tight">
              {{ identitas?.hero_title_prefix || 'Penerimaan' }}
              <span class="block font-black" :class="accentClasses.textAccent">
                {{ identitas?.hero_title_highlight || identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin' }}
              </span>
            </h1>

            <!-- Subtitle -->
            <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed max-w-2xl">
              {{ identitas?.hero_desc || 'Membentuk Generasi Ulul Albab yang berwawasan pesantren, berakhlaqul karimah, dan peduli terhadap pemberdayaan masyarakat. Melanjutkan mata rantai dakwah Kiai Qomaruddin di pesisir utara Jawa Timur sejak tahun 1775 M.' }}
            </p>

            <!-- CTA Buttons (Full width on mobile Android) -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                class="btn text-white border-none rounded-xl px-6 py-3 font-semibold shadow-md flex items-center justify-center gap-2 text-xs sm:text-sm transform hover:scale-[1.02] active:scale-95 transition-all"
                :class="accentClasses.primaryBtn"
                @click="goToRegisterPage"
              >
                <FileCheck class="w-4 h-4" />
                <span>{{ identitas?.cta_primary_text || 'Daftar Santri Baru' }}</span>
              </button>

              <button
                type="button"
                class="btn btn-outline border-base-300 text-base-content rounded-xl px-6 py-3 font-semibold hover:bg-base-200 flex items-center justify-center gap-2 text-xs sm:text-sm transition-all"
                @click="scrollToSection('cara-daftar')"
              >
                <Compass class="w-4 h-4" :class="accentClasses.textAccent" />
                <span>{{ identitas?.cta_secondary_text || 'Alur & Informasi Pendaftaran' }}</span>
              </button>
            </div>
          </div>

          <!-- Right Column: Hero Highlight (Custom Pesantren Photo or 2x2 Stats Card) -->
          <div class="lg:col-span-5">
            <!-- If custom Hero Photo uploaded by Admin in CMS -->
            <div
              v-if="identitas?.hero_image_url"
              class="relative group rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-base-300"
            >
              <img
                :src="identitas.hero_image_url"
                :alt="identitas?.nama_lembaga || 'Foto Pesantren'"
                class="w-full h-80 sm:h-96 object-cover object-center transform transition-transform duration-700 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-5 sm:p-6 text-white">
                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold bg-white/20 backdrop-blur-md border border-white/30 text-white w-max mb-2">
                  <span class="w-2 h-2 rounded-full" :class="accentClasses.pingDot"></span>
                  <span>{{ identitas?.badge_akreditasi || 'Pondok Pesantren Qomaruddin' }}</span>
                </div>
                <h3 class="text-base sm:text-xl font-extrabold leading-tight text-white">{{ identitas?.nama_lembaga }}</h3>
                <p class="text-xs text-white/85 line-clamp-2 mt-1">{{ identitas?.subtitle }}</p>

                <!-- Floating Mini Stats Strip -->
                <div class="grid grid-cols-2 gap-2 pt-3 mt-3 border-t border-white/20 text-center">
                  <div class="bg-white/10 backdrop-blur-sm rounded-xl py-1.5 px-2">
                    <span class="text-base sm:text-lg font-black block text-white">{{ displayStats.tahun_pengabdian }}+</span>
                    <span class="text-[10px] text-white/75 block">Tahun Berdiri</span>
                  </div>
                  <div class="bg-white/10 backdrop-blur-sm rounded-xl py-1.5 px-2">
                    <span class="text-base sm:text-lg font-black block text-white">{{ Number(displayStats.alumni_tersebar).toLocaleString('id-ID') }}+</span>
                    <span class="text-[10px] text-white/75 block">Alumni & Santri</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Standard 2x2 Stats Card if no Hero Photo uploaded -->
            <div
              v-else
              class="bg-base-100 border border-base-300 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-sm space-y-5"
            >
              <!-- 2x2 Grid of Highlights -->
              <div class="grid grid-cols-2 gap-4 sm:gap-6">
                <!-- Stat 1: Tahun Pengabdian -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mx-auto transition-transform hover:scale-110" :class="resolveColorBox('emerald')">
                    <Calendar class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1.5 tabular-nums">
                    {{ displayStats.tahun_pengabdian }}+
                  </p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Tahun Pengabdian (1775 M)</p>
                </div>

                <!-- Stat 2: Alumni Tersebar -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mx-auto transition-transform hover:scale-110" :class="resolveColorBox('amber')">
                    <GraduationCap class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1.5 tabular-nums">
                    {{ Number(displayStats.alumni_tersebar).toLocaleString('id-ID') }}+
                  </p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Alumni & Santri Tersebar</p>
                </div>

                <!-- Stat 3: Dewan Asatidz -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mx-auto transition-transform hover:scale-110" :class="resolveColorBox('sky')">
                    <Users class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1.5 tabular-nums">
                    {{ displayStats.dewan_asatidz }}+
                  </p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Masyayikh & Dewan Guru</p>
                </div>

                <!-- Stat 4: Unit Lembaga Pendidikan -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mx-auto transition-transform hover:scale-110" :class="resolveColorBox('teal')">
                    <Layers class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1.5 tabular-nums">
                    {{ displayStats.unit_pendidikan }} Lembaga
                  </p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Lembaga Terpadu YPPQ</p>
                </div>
              </div>

              <!-- Identity Pill -->
              <div class="pt-2 text-center border-t border-base-300/60">
                <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold" :class="accentClasses.badgeAccent">
                  <span class="w-2 h-2 rounded-full" :class="accentClasses.pingDot"></span>
                  <span>Pusat Kaderisasi Ulama & Santri Ulul Albab — Bungah, Gresik</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. SECTION: VISI & MISI RESMI PONDOK PESANTREN QOMARUDDIN -->
      <section id="visi-misi" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll">
        <div class="text-center max-w-3xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              LANDASAN KEPESANTRENAN
            </span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Visi & Misi <span class="text-emerald-600 dark:text-emerald-400">Pondok Pesantren Qomaruddin</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Meneguhkan tekad pesantren dalam mencetak kader ulama, intelektual muslim, dan cendekiawan berakhlaq karimah yang siap memimpin peradaban.
          </p>
        </div>

        <!-- Large Visi Highlight Card -->
        <div class="bg-base-100 border border-base-300 rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-xs mb-8 sm:mb-10 relative overflow-hidden group hover:shadow-md transition-all">
          <div class="absolute -right-10 -bottom-10 opacity-5 pointer-events-none group-hover:scale-105 transition-transform duration-500">
            <School class="w-64 h-64 text-emerald-600" />
          </div>
          <div class="max-w-4xl mx-auto text-center space-y-3 relative z-10">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles class="w-3.5 h-3.5" />
              <span>Visi Resmi Pesantren</span>
            </div>
            <h3 class="text-lg sm:text-2xl lg:text-3xl font-bold text-base-content italic leading-relaxed">
              "{{ visiPesantren }}"
            </h3>
            <p class="text-xs sm:text-sm text-base-content/65 font-medium">
              — Dokumen Resmi Yayasan Pondok Pesantren Qomaruddin (YPPQ) Sampurnan, Bungah, Gresik
            </p>
          </div>
        </div>

        <!-- 6 Misi Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <div
            v-for="(item, idx) in misiPesantren"
            :key="idx"
            class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-3 hover:border-emerald-500/50 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-extrabold text-sm flex items-center justify-center">
                  {{ item.nomor }}
                </span>
                <CheckCircle2 class="w-4 h-4 text-emerald-600/60 dark:text-emerald-400/60" />
              </div>
              <h4 class="font-bold text-sm sm:text-base text-base-content">
                {{ item.judul }}
              </h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                {{ item.desc }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. SECTION: KEUNGGULAN KAMI (KENAPA MEMILIH KAMI) -->
      <section id="tentang" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">KENAPA KAMI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Keunggulan <span class="text-emerald-600 dark:text-emerald-400">Pondok Pesantren Qomaruddin</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Menjaga tradisi luhur pesantren salaf sekaligus menjawab tuntutan keilmuan dan tantangan zaman modern.
          </p>
        </div>

        <!-- 6 Feature Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <div
            v-for="(card, cIdx) in keunggulanList"
            :key="cIdx"
            class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-3.5 hover:border-emerald-500/50 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div class="space-y-3">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center" :class="resolveColorBox(card.color)">
                <component :is="resolveIcon(card.icon)" class="w-5 h-5" />
              </div>
              <h3 class="font-bold text-base text-base-content">{{ card.judul }}</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                {{ card.desc }}
              </p>
            </div>

            <ul class="text-xs text-base-content/75 space-y-1.5 pt-3 border-t border-base-300/50">
              <li v-for="(p, pIdx) in card.points" :key="pIdx" class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 flex-shrink-0" :class="accentClasses.textAccent" />
                <span>{{ p }}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 5. SECTION: PROGRAM PENDIDIKAN & KEPESANTRENAN -->
      <section id="program" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">PROGRAM KEPESANTRENAN</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Program <span class="text-emerald-600 dark:text-emerald-400">Pendidikan Santri</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Kurikulum terintegrasi yang menempa intelektualitas, kefasihan literatur Islam, hafalan Al-Qur'an, dan wawasan sains.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div
            v-for="(item, idx) in programList"
            :key="idx"
            class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 text-center space-y-3.5 hover:border-emerald-500/50 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div class="space-y-3">
              <div class="w-11 h-11 rounded-2xl flex items-center justify-center mx-auto" :class="resolveColorBox(item.color)">
                <component :is="resolveIcon(item.icon)" class="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 class="font-bold text-base sm:text-lg text-base-content">{{ item.nama }}</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                {{ item.desc }}
              </p>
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
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">SARANA PRASARANA</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Fasilitas <span class="text-emerald-600 dark:text-emerald-400">Pondok Pesantren</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Sarana belajar, ibadah, hunian asrama, serta fasilitas kesehatan dan koperasi yang representatif.
          </p>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <div
            v-for="(item, idx) in fasilitasList"
            :key="item.id || idx"
            class="relative overflow-hidden bg-base-100 border border-base-300 rounded-xl sm:rounded-2xl h-36 sm:h-48 flex flex-col justify-between p-3.5 sm:p-6 group hover:shadow-md transition-all"
          >
            <!-- Background Image from Gallery or Center Icon with Custom Color -->
            <img
              v-if="item.image"
              :src="item.image"
              :alt="item.nama"
              class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
            />
            <div v-else class="flex-1 flex items-center justify-center">
              <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-xs group-hover:scale-110 transition-all duration-300" :class="resolveColorBox(item.color)">
                <component
                  :is="resolveIcon(item.icon)"
                  class="w-7 h-7 sm:w-9 sm:h-9"
                />
              </div>
            </div>

            <!-- Bottom Gradient Dark Label Bar -->
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2.5 sm:p-4 text-white z-10">
              <p class="font-bold text-xs sm:text-sm tracking-wide leading-tight">{{ item.nama }}</p>
              <p class="text-[10px] sm:text-[11px] text-gray-200 line-clamp-1 opacity-90 hidden sm:block">{{ item.desc }}</p>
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
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">KESEHARIAN SANTRI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Aktivitas & <span class="text-emerald-600 dark:text-emerald-400">Tradisi Santri</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Berbagai kegiatan harian dan ekstrakurikuler untuk menumbuhkan adab, keterampilan, kemandirian, dan kepekaan sosial.
          </p>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <div
            v-for="(item, idx) in aktivitasList"
            :key="item.id || idx"
            class="relative overflow-hidden bg-base-100 border border-base-300 rounded-xl sm:rounded-2xl h-36 sm:h-48 flex flex-col justify-between p-3.5 sm:p-6 group hover:shadow-md hover:border-emerald-500/50 transition-all duration-300"
          >
            <!-- Background Image from Gallery or Center Icon with Custom Color -->
            <img
              v-if="item.image"
              :src="item.image"
              :alt="item.nama"
              class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
            />
            <div v-else class="flex-1 flex items-center justify-center">
              <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shadow-xs group-hover:scale-110 transition-all duration-300" :class="resolveColorBox(item.color)">
                <component
                  :is="resolveIcon(item.icon)"
                  class="w-7 h-7 sm:w-9 sm:h-9"
                />
              </div>
            </div>

            <!-- Bottom Gradient Dark Label Bar -->
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2.5 sm:p-4 text-white z-10">
              <p class="font-bold text-xs sm:text-sm tracking-wide leading-tight">{{ item.nama }}</p>
              <p class="text-[10px] sm:text-[11px] text-gray-200 line-clamp-1 opacity-90 hidden sm:block">{{ item.desc }}</p>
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
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">PRESTASI SANTRI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Prestasi <span :class="accentClasses.textAccent">Pondok Pesantren Qomaruddin</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Dedikasi santri dalam menjuarai berbagai ajang Musabaqah Qira'atil Kutub, tahfidz Al-Qur'an, dan olimpiade sains.
          </p>
        </div>

        <div class="max-w-2xl mx-auto space-y-3 sm:space-y-4">
          <div
            v-for="(pItem, pIdx) in prestasiList"
            :key="pIdx"
            class="bg-base-100 border border-base-300 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4 hover:border-emerald-500/50 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
          >
            <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0" :class="resolveColorBox('amber')">
              <Trophy class="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 class="font-bold text-sm sm:text-base text-base-content">
                {{ pItem.juara || pItem.judul }}
              </h4>
              <p class="text-xs sm:text-sm text-base-content/75 mt-1 leading-relaxed">
                {{ pItem.kategori || pItem.desc }} <span v-if="pItem.tahun" class="font-semibold text-xs opacity-75">({{ pItem.tahun }})</span>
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
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">TESTIMONI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Apa Kata <span :class="accentClasses.textAccent">Mereka</span>?
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Pengalaman nyata para wali santri dan alumni tentang barakah pendidikan di Pondok Pesantren Qomaruddin.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div
            v-for="(item, idx) in testimoniList"
            :key="idx"
            class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-4 hover:border-emerald-500/50 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
          >
            <div class="space-y-2.5">
              <!-- 5 Stars -->
              <div class="flex items-center gap-1 text-amber-500">
                <Star v-for="s in (item.bintang || item.rating || 5)" :key="s" class="w-3.5 h-3.5 fill-amber-400" />
              </div>
              <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed italic">
                "{{ item.text }}"
              </p>
            </div>

            <div class="pt-3.5 border-t border-base-300/60 flex items-center gap-3">
              <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                {{ item.nama.charAt(0) }}
              </div>
              <div>
                <p class="font-bold text-xs sm:text-sm text-base-content">{{ item.nama }}</p>
                <p class="text-[10px] sm:text-[11px] text-base-content/60">{{ item.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 10. SECTION: ALUR PENDAFTARAN (PROSES PSB) -->
      <section id="cara-daftar" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">ALUR PENDAFTARAN</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Cara <span class="text-emerald-600 dark:text-emerald-400">Mendaftar Santri Baru</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Hanya perlu 4 tahapan mudah untuk memulai perjalanan mondok dan menuntut ilmu di Pondok Pesantren Qomaruddin.
          </p>
        </div>

        <!-- 4 Steps (2x2 Grid) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
          <!-- Step 1 -->
          <div class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs hover:shadow-md hover:border-emerald-500/50 transition-all duration-300">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              1
            </div>
            <div class="space-y-1">
              <h4 class="font-bold text-sm sm:text-base text-base-content">Pengisian Formulir</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Isi data diri calon santri, sekolah asal, pilihan lembaga formal YPPQ, dan data orang tua/wali melalui formulir online.
              </p>
            </div>
          </div>

          <!-- Step 2 -->
          <div class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs hover:shadow-md hover:border-emerald-500/50 transition-all duration-300">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              2
            </div>
            <div class="space-y-1">
              <h4 class="font-bold text-sm sm:text-base text-base-content">Unggah Berkas Persyaratan</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Siapkan dokumen penting seperti Kartu Keluarga, Akta Kelahiran, NISN, surat tanda kelulusan/raport, dan pas foto 3x4.
              </p>
            </div>
          </div>

          <!-- Step 3 -->
          <div class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs hover:shadow-md hover:border-emerald-500/50 transition-all duration-300">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              3
            </div>
            <div class="space-y-1">
              <h4 class="font-bold text-sm sm:text-base text-base-content">Tes Observasi Al-Qur'an & Wawancara</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Mengikuti uji observasi membaca Al-Qur'an dan wawancara kesiapan mondok bersama dewan penguji/asatidz.
              </p>
            </div>
          </div>

          <!-- Step 4 -->
          <div class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs hover:shadow-md hover:border-emerald-500/50 transition-all duration-300">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              4
            </div>
            <div class="space-y-1">
              <h4 class="font-bold text-sm sm:text-base text-base-content">Daftar Ulang & Penempatan Kamar</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Pantau pengumuman kelulusan, selesaikan administrasi daftar ulang, sowan masyayikh, dan penempatan kamar asrama santri.
              </p>
            </div>
          </div>
        </div>

        <!-- Center CTA Button -->
        <div class="text-center mt-6 sm:mt-8">
          <button
            type="button"
            class="btn bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-7 py-2.5 text-xs font-semibold shadow-md inline-flex items-center gap-2 border-none transform hover:scale-[1.02] active:scale-95 transition-all"
            @click="goToRegisterPage"
          >
            <FileCheck class="w-4 h-4" />
            <span>Mulai Pendaftaran Santri Baru</span>
          </button>
        </div>
      </section>

      <!-- 11. SECTION: TANGGAL PENTING (JADWAL AGENDA) -->
      <section id="jadwal" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-on-scroll">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">JADWAL KALENDER</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Tanggal <span class="text-emerald-600 dark:text-emerald-400">Penting PSB</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Catat jadwal penting agenda Penerimaan Santri Baru Pondok Pesantren Qomaruddin berikut ini.
          </p>
        </div>

        <!-- Responsive Layout: Desktop Table & Mobile Stacked Cards -->
        <div class="max-w-4xl mx-auto">
          <!-- 1. Mobile Android Card View (Shown on mobile screens < 640px) -->
          <div class="block sm:hidden space-y-3">
            <div
              v-for="(item, idx) in jadwalList"
              :key="idx"
              class="bg-base-100 border border-base-300 rounded-xl p-4 space-y-2 shadow-xs"
            >
              <div class="flex items-center justify-between gap-2">
                <span
                  :class="[
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold',
                    item.badgeVariant === 'success'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                      : item.badgeVariant === 'warning'
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/25'
                      : 'bg-base-200 text-base-content/70 border border-base-300',
                  ]"
                >
                  {{ item.status }}
                </span>
                <span class="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  {{ item.tanggal }}
                </span>
              </div>
              <p class="font-bold text-xs text-base-content leading-snug">
                {{ item.kegiatan }}
              </p>
            </div>
          </div>

          <!-- 2. Desktop Table View (Shown on >= 640px) -->
          <div class="hidden sm:block overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-xs">
            <table class="w-full text-left text-xs sm:text-sm">
              <thead class="bg-base-200/80 text-base-content/70 font-semibold uppercase tracking-wider text-[11px] border-b border-base-300">
                <tr>
                  <th class="py-3.5 px-5">Agenda Kegiatan</th>
                  <th class="py-3.5 px-5">Tanggal Pelaksanaan</th>
                  <th class="py-3.5 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-base-300/60">
                <tr v-for="(item, idx) in jadwalList" :key="idx" class="hover:bg-base-200/50 transition-colors">
                  <td class="py-4 px-5 font-medium text-base-content">
                    {{ item.kegiatan }}
                  </td>
                  <td class="py-4 px-5 text-base-content/75 whitespace-nowrap">
                    {{ item.tanggal }}
                  </td>
                  <td class="py-4 px-5 text-right whitespace-nowrap">
                    <span
                      :class="[
                        'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold',
                        item.badgeVariant === 'success'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                          : item.badgeVariant === 'warning'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/25'
                          : 'bg-base-200 text-base-content/70 border border-base-300',
                      ]"
                    >
                      {{ item.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- 12. SECTION: CEK STATUS PENDAFTARAN CEPAT -->
      <section id="cek-status" class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto reveal-on-scroll">
        <div class="bg-base-100 border border-base-300 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xs space-y-5">
          <div class="flex items-center gap-3.5">
            <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Search class="w-5 h-5" />
            </div>
            <div>
              <h2 class="font-bold text-base sm:text-xl text-base-content">
                Cek Status Kelulusan & Verifikasi PSB
              </h2>
              <p class="text-[11px] sm:text-xs text-base-content/70 mt-0.5">
                Masukkan Nomor Registrasi (contoh: <code class="font-mono font-bold text-emerald-600 dark:text-emerald-400">REG2026001</code>) atau NIK calon santri
              </p>
            </div>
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
              class="w-full sm:w-auto"
              @click="handleCheckStatus"
            >
              <template #icon-left>
                <Search class="w-4 h-4" />
              </template>
              Periksa Status
            </BaseButton>
          </div>

          <!-- Search Result Alert Box -->
          <transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 -translate-y-2"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-2"
          >
            <div
              v-if="searchStatusResult"
              class="p-4 sm:p-5 rounded-2xl bg-base-200 border border-base-300 space-y-3"
            >
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div class="flex items-center gap-2">
                  <CheckCircle2 class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span class="font-bold text-xs sm:text-sm text-base-content">Data Pendaftaran Santri Ditemukan</span>
                </div>
                <BaseBadge
                  :variant="searchStatusResult?.status_verifikasi === 'TERVERIFIKASI' ? 'success' : searchStatusResult?.status_verifikasi === 'DITOLAK' ? 'error' : 'warning'"
                  size="md"
                >
                  {{ searchStatusResult?.status_verifikasi || 'MENUNGGU' }}
                </BaseBadge>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-base-300/60">
                <div>
                  <span class="text-base-content/65">Nomor Registrasi:</span>
                  <p class="font-mono font-bold text-base-content">{{ searchStatusResult?.no_registrasi || '-' }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Nama Calon Santri:</span>
                  <p class="font-bold text-base-content">{{ searchStatusResult?.nama_lengkap || '-' }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Asal Sekolah:</span>
                  <p class="font-medium text-base-content">{{ searchStatusResult?.sekolah_asal || '-' }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Pilihan Unit Sekolah / Takhasus:</span>
                  <p class="font-semibold text-emerald-600 dark:text-emerald-400">{{ searchStatusResult?.sekolah_tujuan || 'Takhasus Pondok' }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Tanggal Pendaftaran:</span>
                  <p class="font-medium text-base-content">{{ searchStatusResult?.tanggal_daftar || '-' }}</p>
                </div>
              </div>

              <div
                v-if="searchStatusResult?.status_verifikasi === 'TERVERIFIKASI'"
                class="p-3 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 rounded-xl text-xs flex items-center gap-2 font-medium"
              >
                <CheckCircle2 class="w-4 h-4 flex-shrink-0" />
                <span>Alhamdulillah! Berkas pendaftaran telah terverifikasi. Silakan menunggu informasi teknis tes observasi Al-Qur'an dan penempatan asrama santri.</span>
              </div>
            </div>
          </transition>
        </div>
      </section>

      <!-- 13. SECTION: PERTANYAAN UMUM (FAQ) -->
      <section id="faq" class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto reveal-on-scroll">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">FAQ</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="text-xl sm:text-3xl lg:text-4xl font-extrabold text-base-content tracking-tight">
            Pertanyaan <span class="text-emerald-600 dark:text-emerald-400">Umum</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Temukan jawaban atas pertanyaan seputar pendaftaran santri baru di Pondok Pesantren Qomaruddin.
          </p>
        </div>

        <div class="divide-y divide-base-300 border-y border-base-300">
          <div
            v-for="(item, idx) in faqList"
            :key="idx"
            class="py-3.5 sm:py-4 cursor-pointer select-none"
            @click="toggleFaq(idx)"
          >
            <div class="flex items-center justify-between gap-3">
              <span class="font-bold text-xs sm:text-base text-base-content hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                {{ item.q }}
              </span>
              <span class="text-base-content/50 flex-shrink-0">
                <Minus v-if="openFaqIndex === idx" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <Plus v-else class="w-4 h-4" />
              </span>
            </div>

            <!-- Answer Transition -->
            <transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0 -translate-y-1"
              enter-to-class="opacity-100 translate-y-0"
            >
              <div v-if="openFaqIndex === idx" class="pt-2.5 pb-1 text-xs sm:text-sm text-base-content/75 leading-relaxed">
                {{ item.a }}
              </div>
            </transition>
          </div>
        </div>
      </section>

      <!-- 14. SECTION: CALL TO ACTION BANNER -->
      <section class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto reveal-on-scroll">
        <div class="bg-base-100 border border-base-300 rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-center shadow-xs space-y-5">
          <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <FileCheck class="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          <div class="space-y-2 max-w-xl mx-auto">
            <h2 class="text-lg sm:text-2xl lg:text-3xl font-extrabold text-base-content leading-snug tracking-tight">
              {{ kontak?.cta_banner_title || ('Siap Bergabung dengan Keluarga Besar ' + (identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin') + '?') }}
            </h2>
            <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              {{ kontak?.cta_banner_desc || 'Daftarkan putra-putri Anda sekarang dan jadilah bagian dari generasi Ulul Albab yang berakhlaq karimah, mandiri, dan berilmu luas. Kuota santri terbatas!' }}
            </p>
          </div>

          <!-- Buttons (Stack nicely on mobile Android) -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
            <button
              type="button"
              class="btn text-white rounded-xl px-6 py-2.5 text-xs sm:text-sm font-semibold shadow-md inline-flex items-center justify-center gap-2 border-none transform hover:scale-[1.02] active:scale-95 transition-all"
              :class="accentClasses.primaryBtn"
              @click="goToRegisterPage"
            >
              <FileCheck class="w-4 h-4" />
              <span>{{ identitas?.cta_primary_text || 'Daftar Santri Baru' }}</span>
            </button>

            <button
              type="button"
              class="btn btn-outline border-base-300 text-base-content rounded-xl px-6 py-2.5 text-xs sm:text-sm font-semibold hover:bg-base-200 inline-flex items-center justify-center gap-2 transition-all"
              @click="router.push('/login')"
            >
              <LogIn class="w-4 h-4" />
              <span>Sudah Mendaftar? Login Portal</span>
            </button>
          </div>

          <!-- WhatsApp Link -->
          <div class="pt-2">
            <a
              :href="'https://wa.me/' + String(kontak?.telepon_whatsapp || '081234567890').replace(/\D/g, '') + '?text=Halo%20Panitia%20PSB%20' + encodeURIComponent(identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin') + ',%20saya%20ingin%20berkonsultasi%20tentang%20pendaftaran%20santri%20baru'"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-xs text-base-content/75 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              <MessageCircle class="w-4 h-4 text-emerald-600" />
              <span>Hubungi Panitia PSB via WhatsApp ({{ kontak?.telepon_whatsapp || '0812-3456-7890' }})</span>
            </a>
          </div>
        </div>
      </section>

      <!-- 15. FOOTER: CLOSING GREETING -->
      <section class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-4 text-center space-y-2 reveal-on-scroll">
        <h3 class="text-lg sm:text-2xl font-extrabold text-base-content tracking-tight">
          Wassalamu'alaikum Warahmatullahi Wabarakatuh
        </h3>
        <p class="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400">
          — Panitia Penerimaan Santri Baru (PSB) {{ identitas?.nama_lembaga || 'Pondok Pesantren Qomaruddin' }}
        </p>
        <p class="text-[11px] sm:text-xs text-base-content/65 italic pt-1">
          "{{ visiPesantren || 'Pusat Pembentukan Generasi Ulul Albab, Berakhlaqul Karimah' }}" &bull; {{ identitas?.subtitle || 'Sampurnan, Bungah, Gresik' }}
        </p>
      </section>
    </main>

    <!-- 16. BOTTOM FOOTER BAR -->
    <footer class="border-t border-base-300 bg-base-100 py-6 px-4 sm:px-6 lg:px-8 text-xs text-base-content/65">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <!-- Left Logo -->
        <div class="flex items-center justify-center md:justify-start gap-2.5">
          <School class="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span class="font-bold text-base-content">Pondok Pesantren Qomaruddin</span>
          <span class="hidden sm:inline text-base-content/30">|</span>
          <span class="hidden sm:inline">Penerimaan Santri Baru (PSB) Online</span>
        </div>

        <!-- Middle Quick Links -->
        <div class="flex flex-wrap items-center justify-center gap-3 text-base-content/75 font-medium text-[11px] sm:text-xs">
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="router.push('/login')">Login Petugas</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="goToRegisterPage">Daftar Santri</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="scrollToSection('visi-misi')">Visi & Misi</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="scrollToSection('program')">Program</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="scrollToSection('cara-daftar')">Alur Pendaftaran</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="scrollToSection('faq')">Bantuan</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="router.push('/portal')">Portal Modul</button>
        </div>

        <!-- Right Copyright -->
        <p>&copy; {{ new Date().getFullYear() }} Yayasan Pondok Pesantren Qomaruddin (YPPQ). All rights reserved.</p>
      </div>
    </footer>

    <!-- Floating Back to Top Button -->
    <transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 translate-y-6 scale-90"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-6 scale-90"
    >
      <button
        v-if="showBackToTop"
        type="button"
        class="fixed bottom-6 right-6 z-40 p-3 sm:p-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 active:scale-95 flex items-center justify-center group focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2"
        aria-label="Kembali ke atas"
        @click="scrollToTop"
      >
        <ArrowUp class="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
      </button>
    </transition>
  </div>
</template>

<style scoped>
/* Scroll Reveal Fade-in-up Animation */
.reveal-on-scroll {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: opacity, transform;
}

.reveal-on-scroll.is-revealed {
  opacity: 1;
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  .reveal-on-scroll {
    opacity: 1 !important;
    transform: none !important;
    transition: none !important;
  }
}
</style>
