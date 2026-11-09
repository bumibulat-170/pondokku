<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'
import { pendaftaranService } from '@/services/pendaftaranService'
import {
  BaseButton,
  BaseInput,
  BaseSelect,
  BaseModal,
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

// Registration Modal state
const isRegisterModalOpen = ref(false)
const registerSubmitting = ref(false)
const registrationSuccess = ref(null)

const registerForm = ref({
  nama_lengkap: '',
  nik: '',
  jenis_kelamin: 'L',
  tempat_lahir: '',
  tanggal_lahir: '',
  sekolah_asal: '',
  nama_wali: '',
  telepon_wali: '',
})

const genderOptions = [
  { label: 'Laki-laki (Putra)', value: 'L' },
  { label: 'Perempuan (Putri)', value: 'P' },
]

// Accordion FAQ active index
const openFaqIndex = ref(0) // Default first item open

const toggleFaq = (index) => {
  openFaqIndex.value = openFaqIndex.value === index ? null : index
}

// Key Stats Data
const stats = ref({
  tahun_pengabdian: '44+',
  alumni_tersebar: '2800+',
  tenaga_pendidik: '50+',
  penghargaan: '50+',
  tahun_ajaran: '2027/2028',
})

// FAQ Items
const faqList = [
  {
    q: 'Bagaimana cara mendaftar secara online?',
    a: 'Pendaftaran dilakukan secara mandiri melalui website ini dengan menekan tombol "Daftar Sekarang", lalu lengkapi biodata calon santri serta orang tua/wali. Setelah berhasil, Anda akan menerima Nomor Registrasi untuk memantau status seleksi berkas.',
  },
  {
    q: 'Apa saja dokumen yang diperlukan?',
    a: 'Dokumen utama yang diperlukan meliputi: Kartu Keluarga (KK), Akta Kelahiran, NISN resmi dari sekolah asal, Surat Keterangan Lulus/Raport semester terakhir, serta Pas Foto terbaru format 3x4.',
  },
  {
    q: 'Apakah ada biaya pendaftaran?',
    a: 'Biaya pendaftaran dan infaq formulir ditentukan berdasarkan gelombang pendaftaran (Inden / Reguler). Informasi rincian rekening pembayaran resmi madrasah akan tertera langsung setelah Anda mengisi formulir registrasi awal.',
  },
  {
    q: 'Bagaimana jika saya kesulitan mendaftar online?',
    a: 'Jangan khawatir, tim panitia SPMB siap membantu Anda secara langsung melalui layanan WhatsApp panitia, atau Anda dapat hadir langsung ke Sekretariat Pendaftaran di kantor madrasah pada jam kerja (07.30 - 14.00 WIB).',
  },
  {
    q: 'Kapan pengumuman hasil seleksi?',
    a: 'Hasil seleksi berkas dan tes wawancara/baca Al-Qur\'an diumumkan secara transparan melalui portal pendaftaran pada menu "Cek Status" serta dikirimkan notifikasi resmi via WhatsApp panitia sesuai jadwal kalender pendaftaran.',
  },
]

// Fasilitas List
const fasilitasList = [
  { nama: 'Perpustakaan Digital', icon: BookOpen, desc: 'Koleksi kitab klasik & ribuan buku referensi modern' },
  { nama: 'Laboratorium IPA', icon: Sparkles, desc: 'Peralatan praktikum fisika, biologi & kimia lengkap' },
  { nama: 'Lab Komputer & TI', icon: Laptop, desc: 'Fasilitas CBT, pemrograman, dan multimedia interaktif' },
  { nama: 'Musholla & Masjid Jami\'', icon: Building, desc: 'Sentra shalat berjamaah, halaqah tahfidz & kajian kitab' },
  { nama: 'Lapangan Olahraga', icon: Trophy, desc: 'Sarana futsal, basket, voli, dan seni bela diri' },
  { nama: 'Kantin Sehat & Higienis', icon: Heart, desc: 'Penyedia konsumsi halal, bergizi, dan diawasi berkala' },
]

// Aktivitas Siswa List
const aktivitasList = [
  { nama: 'Pramuka & Kepramukaan', icon: Flame, desc: 'Latihan kepemimpinan, kemandirian & kecakapan alam' },
  { nama: 'Seni & Kreativitas', icon: Sparkles, desc: 'Kaligrafi Islam, hadrah Al-Banjari & seni sastra' },
  { nama: 'Bakti Sosial & Peduli', icon: HeartHandshake, desc: 'Penanaman kepekaan sosial & santunan yatim/dhuafa' },
  { nama: 'Kompetisi & Olimpiade', icon: Trophy, desc: 'Bimbingan intensif KSM, OSN & Musabaqah Tilawah' },
  { nama: 'Olahraga & Kesehatan', icon: Activity, desc: 'Pencak silat pagar nusa, futsal & senam santri' },
  { nama: 'Jurnalistik & Mading', icon: FileText, desc: 'Eksplorasi literasi, majalah dinding & buletin madrasah' },
]

// Jadwal Penting
const jadwalList = [
  {
    kegiatan: 'TELAH DIBUKA PENDAFTARAN INDEN TAHUN AJARAN 2027/2028',
    tanggal: '01 Des – 31 Des 2026',
    status: 'Sedang Berlangsung',
    badgeVariant: 'success',
  },
  {
    kegiatan: 'TES OBSERVASI BACA AL-QUR\'AN & WAWANCARA',
    tanggal: '05 Jan – 10 Jan 2027',
    status: 'Akan Datang',
    badgeVariant: 'warning',
  },
  {
    kegiatan: 'PENGUMUMAN HASIL KELULUSAN SELEKSI',
    tanggal: '15 Januari 2027',
    status: 'Akan Datang',
    badgeVariant: 'neutral',
  },
  {
    kegiatan: 'DAFTAR ULANG & PENEMPATAN ASRAMA',
    tanggal: '20 Jan – 25 Jan 2027',
    status: 'Akan Datang',
    badgeVariant: 'neutral',
  },
]

// Testimoni List
const testimoniList = [
  {
    nama: 'Ibu Hj. Siti Nur Laili',
    role: 'Wali Santri (Gresik)',
    text: 'Alhamdulillah, perkembangan akhlak dan kedisiplinan putra kami sangat pesat. Hafalan Al-Qur\'an dan kemampuan nahwu sharafnya terbukti dibimbing dengan sangat telaten oleh dewan asatidz.',
    bintang: 5,
  },
  {
    nama: 'Bpk. Ahmad Fauzi, S.Pd.',
    role: 'Wali Santri (Surabaya)',
    text: 'Sistem pembelajarannya seimbang antara kurikulum umum madrasah dan pendalaman kepesantrenan. Fasilitasnya representatif dan komunikasi pihak madrasah sangat terbuka.',
    bintang: 5,
  },
  {
    nama: 'Fajar Hidayatullah',
    role: 'Alumni 2022 (Mahasiswa Kedokteran)',
    text: 'Pondasi adab, kemandirian di asrama, serta bimbingan olimpiade sains di MTs. Assa\'adah II menjadi bekal paling berharga bagi saya untuk berprestasi di jenjang perguruan tinggi.',
    bintang: 5,
  },
]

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
    searchStatusError.value = err.message || 'Data pendaftaran tidak ditemukan.'
  } finally {
    searchStatusLoading.value = false
  }
}

const handleOpenRegisterModal = () => {
  registrationSuccess.value = null
  isRegisterModalOpen.value = true
}

const handleSubmitRegistration = async () => {
  if (
    !registerForm.value.nama_lengkap ||
    !registerForm.value.nik ||
    !registerForm.value.nama_wali ||
    !registerForm.value.telepon_wali
  ) {
    alert('Mohon lengkapi data wajib bertanda bintang (*).')
    return
  }

  registerSubmitting.value = true
  try {
    const res = await pendaftaranService.submitRegistration(registerForm.value)
    registrationSuccess.value = res.data
    // Reset form
    registerForm.value = {
      nama_lengkap: '',
      nik: '',
      jenis_kelamin: 'L',
      tempat_lahir: '',
      tanggal_lahir: '',
      sekolah_asal: '',
      nama_wali: '',
      telepon_wali: '',
    }
  } catch (err) {
    alert(err.message || 'Gagal mengirim pendaftaran')
  } finally {
    registerSubmitting.value = false
  }
}

const scrollToSection = (id) => {
  mobileMenuOpen.value = false
  const el = document.getElementById(id)
  if (el) {
    const offset = 70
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

onMounted(() => {
  appStore.initTheme()
})
</script>

<template>
  <div class="min-h-screen bg-[#faf8f5] dark:bg-base-200 text-base-content font-sans antialiased selection:bg-emerald-600 selection:text-white transition-colors duration-200">
    <!-- 1. STICKY NAVBAR -->
    <header class="sticky top-0 z-40 bg-[#faf8f5]/95 dark:bg-base-100/95 backdrop-blur-md border-b border-stone-200 dark:border-base-300 transition-colors">
      <div class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <!-- Logo & Branding -->
        <div class="flex items-center gap-2.5 sm:gap-3.5 cursor-pointer min-w-0" @click="scrollToSection('hero')">
          <div class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md font-bold flex-shrink-0">
            <School class="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div class="flex flex-col min-w-0">
            <span class="font-serif font-bold text-sm sm:text-xl tracking-tight leading-tight text-emerald-800 dark:text-emerald-400 truncate">
              MTs. Assa'adah II
            </span>
            <span class="text-[10px] sm:text-xs font-medium tracking-wide text-base-content/65 truncate">
              Pondok Pesantren Qomaruddin
            </span>
          </div>
        </div>

        <!-- Desktop Navigation Links -->
        <nav class="hidden lg:flex items-center gap-6 xl:gap-7 text-xs font-semibold text-base-content/80">
          <button type="button" class="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('tentang')">
            Tentang
          </button>
          <button type="button" class="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('program')">
            Program
          </button>
          <button type="button" class="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('fasilitas')">
            Fasilitas
          </button>
          <button type="button" class="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('prestasi')">
            Prestasi
          </button>
          <button type="button" class="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('testimoni')">
            Testimoni
          </button>
          <button type="button" class="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('jadwal')">
            Jadwal
          </button>
          <button type="button" class="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('faq')">
            FAQ
          </button>
          <button
            type="button"
            class="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1.5 hover:underline"
            @click="handleOpenRegisterModal"
          >
            <Sparkles class="w-3.5 h-3.5" />
            <span>Daftar Sekarang</span>
          </button>
        </nav>

        <!-- Right Action Buttons -->
        <div class="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          <!-- Theme Switcher -->
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-xs sm:btn-sm text-base-content/75"
            aria-label="Toggle Theme"
            @click="appStore.toggleTheme"
          >
            <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning" />
            <Moon v-else class="w-4 h-4 text-base-content/80" />
          </button>

          <!-- Login / Portal Button -->
          <button
            type="button"
            class="btn btn-xs sm:btn-sm btn-outline rounded-full px-2.5 sm:px-4 text-[11px] sm:text-xs font-semibold border-stone-300 dark:border-base-300 text-base-content hover:bg-stone-100 dark:hover:bg-base-200"
            @click="router.push(authStore.isAuthenticated ? '/portal' : '/login')"
          >
            <LogIn class="w-3.5 h-3.5 mr-1" />
            <span>{{ authStore.isAuthenticated ? 'Portal' : 'Login' }}</span>
          </button>

          <!-- Daftar Button (Solid Green) -->
          <button
            type="button"
            class="btn btn-xs sm:btn-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-3.5 sm:px-5 text-[11px] sm:text-xs font-semibold shadow-sm border-none hidden sm:inline-flex"
            @click="handleOpenRegisterModal"
          >
            <UserPlus class="w-3.5 h-3.5 mr-1" />
            <span>Daftar</span>
          </button>

          <!-- Mobile Hamburger Toggle -->
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-xs sm:btn-sm lg:hidden text-base-content"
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
        class="lg:hidden border-t border-stone-200 dark:border-base-300 bg-[#faf8f5] dark:bg-base-100 px-4 py-4 space-y-2.5 shadow-lg transition-all"
      >
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-700" @click="scrollToSection('tentang')">Tentang</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-700" @click="scrollToSection('program')">Program Pendidikan</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-700" @click="scrollToSection('fasilitas')">Fasilitas</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-700" @click="scrollToSection('prestasi')">Prestasi</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-700" @click="scrollToSection('testimoni')">Testimoni</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-700" @click="scrollToSection('cara-daftar')">Cara Mendaftar</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-700" @click="scrollToSection('jadwal')">Jadwal Penting</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-700" @click="scrollToSection('faq')">Pertanyaan Umum (FAQ)</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-emerald-700 dark:text-emerald-400" @click="scrollToSection('cek-status')">Cek Status Pendaftaran</button>
        <div class="pt-2 border-t border-stone-200 dark:border-base-300">
          <button
            type="button"
            class="btn btn-sm w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold border-none"
            @click="handleOpenRegisterModal"
          >
            Daftar Sekarang
          </button>
        </div>
      </div>
    </header>

    <!-- MAIN PAGE CONTENT -->
    <main class="space-y-16 sm:space-y-28 pb-20">
      <!-- 2. HERO SECTION -->
      <section id="hero" class="pt-6 sm:pt-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <!-- Left Column (Texts & CTA) -->
          <div class="lg:col-span-7 space-y-4 sm:space-y-6">
            <!-- Green Section Tag -->
            <div class="inline-flex items-center gap-2">
              <span class="w-6 h-0.5 bg-emerald-600 rounded-full"></span>
              <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                TAHUN AJARAN {{ stats.tahun_ajaran }}
              </span>
            </div>

            <!-- Arabic Greeting -->
            <div class="font-serif italic text-emerald-800 dark:text-emerald-400 text-xs sm:text-base font-semibold leading-relaxed">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ — Assalamu'alaikum Warahmatullahi Wabarakatuh
            </div>

            <!-- Big Main Headline -->
            <h1 class="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold text-base-content leading-tight tracking-tight">
              Sistem Penerimaan Murid Baru
              <span class="text-emerald-700 dark:text-emerald-400 font-extrabold">(SPMB)</span>
            </h1>

            <!-- Subtitle -->
            <p class="text-[11px] sm:text-xs font-semibold tracking-wide uppercase text-base-content/70">
              TELAH DIBUKA PENDAFTARAN INDEN TAHUN AJARAN {{ stats.tahun_ajaran }}
            </p>

            <!-- CTA Buttons (Full width on mobile Android) -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                class="btn bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-xl px-6 py-3 font-semibold shadow-md flex items-center justify-center gap-2 text-xs sm:text-sm"
                @click="handleOpenRegisterModal"
              >
                <FileCheck class="w-4 h-4" />
                <span>Daftar Sekarang</span>
              </button>

              <button
                type="button"
                class="btn btn-outline border-stone-300 dark:border-base-300 text-base-content rounded-xl px-6 py-3 font-semibold hover:bg-stone-100 dark:hover:bg-base-200 flex items-center justify-center gap-2 text-xs sm:text-sm"
                @click="scrollToSection('cara-daftar')"
              >
                <Compass class="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>Informasi Pendaftaran</span>
              </button>
            </div>
          </div>

          <!-- Right Column: Hero Highlight Stats Card -->
          <div class="lg:col-span-5">
            <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
              <!-- 2x2 Grid of Highlights -->
              <div class="grid grid-cols-2 gap-4 sm:gap-6">
                <!-- Stat 1: Tahun Pengabdian -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <Calendar class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="font-serif text-2xl sm:text-3xl font-bold text-base-content mt-1.5">{{ stats.tahun_pengabdian }}</p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Tahun Pengabdian</p>
                </div>

                <!-- Stat 2: Alumni Tersebar -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <GraduationCap class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="font-serif text-2xl sm:text-3xl font-bold text-base-content mt-1.5">{{ stats.alumni_tersebar }}</p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Alumni Tersebar</p>
                </div>

                <!-- Stat 3: Tenaga Pendidik -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <Users class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="font-serif text-2xl sm:text-3xl font-bold text-base-content mt-1.5">{{ stats.tenaga_pendidik }}</p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Tenaga Pendidik</p>
                </div>

                <!-- Stat 4: Penghargaan -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <Trophy class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="font-serif text-2xl sm:text-3xl font-bold text-base-content mt-1.5">{{ stats.penghargaan }}</p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Penghargaan</p>
                </div>
              </div>

              <!-- Accreditation Pill -->
              <div class="pt-2 text-center border-t border-stone-100 dark:border-base-300/60">
                <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span class="w-2 h-2 rounded-full bg-emerald-600"></span>
                  <span>Terakreditasi A — Unggul</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. SECTION: MENGAPA MEMILIH KAMI -->
      <section id="tentang" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">KENAPA KAMI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Mengapa Memilih <span class="text-emerald-700 dark:text-emerald-400">MTs. Assa'adah II</span>?
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Kami percaya pendidikan terbaik memadukan ilmu pengetahuan, nilai-nilai Islami, dan pembentukan karakter.
          </p>
        </div>

        <!-- 6 Feature Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <!-- Card 1 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Building class="w-5 h-5" />
            </div>
            <h3 class="font-serif font-bold text-base text-base-content">Nilai-Nilai Islami</h3>
            <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              Pembiasaan ibadah, akhlak mulia, dan lingkungan religius yang kondusif menjadi fondasi setiap kegiatan belajar-mengajar.
            </p>
            <ul class="text-xs text-base-content/75 space-y-1.5 pt-2 border-t border-stone-100 dark:border-base-300/50">
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Shalat berjamaah & tahfidz Al-Qur'an</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Pembiasaan akhlak karimah sehari-hari</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Kajian keislaman rutin</span>
              </li>
            </ul>
          </div>

          <!-- Card 2 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Sparkles class="w-5 h-5" />
            </div>
            <h3 class="font-serif font-bold text-base text-base-content">Keunggulan Akademik</h3>
            <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              Kurikulum nasional terpadu dengan pendalaman materi diniyyah/muatan lokal khas pesantren.
            </p>
            <ul class="text-xs text-base-content/75 space-y-1.5 pt-2 border-t border-stone-100 dark:border-base-300/50">
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Kurikulum madrasah & muatan khas</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Bimbingan olimpiade sains intensif</span>
              </li>
            </ul>
          </div>

          <!-- Card 3 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Award class="w-5 h-5" />
            </div>
            <h3 class="font-serif font-bold text-base text-base-content">Guru Profesional</h3>
            <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              Tenaga pendidik berpengalaman, bersertifikasi, dan terus mengembangkan kompetensi pedagogik serta dedikasi santun.
            </p>
            <ul class="text-xs text-base-content/75 space-y-1.5 pt-2 border-t border-stone-100 dark:border-base-300/50">
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Pendidik lulusan universitas ternama</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Bimbingan konseling peserta didik</span>
              </li>
            </ul>
          </div>

          <!-- Card 4 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Users class="w-5 h-5" />
            </div>
            <h3 class="font-serif font-bold text-base text-base-content">Pendidikan Karakter</h3>
            <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              Pembinaan kepribadian unggul melalui program pengembangan karakter dan kepemimpinan santri.
            </p>
            <ul class="text-xs text-base-content/75 space-y-1.5 pt-2 border-t border-stone-100 dark:border-base-300/50">
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Program leadership & kepengurusan OSIS</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Kegiatan sosial & bakti masyarakat</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Pembinaan mental & kedisiplinan</span>
              </li>
            </ul>
          </div>

          <!-- Card 5 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Laptop class="w-5 h-5" />
            </div>
            <h3 class="font-serif font-bold text-base text-base-content">Pembelajaran Modern</h3>
            <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              Integrasi teknologi digital dalam proses belajar mengajar untuk mempersiapkan siswa menghadapi era global.
            </p>
            <ul class="text-xs text-base-content/75 space-y-1.5 pt-2 border-t border-stone-100 dark:border-base-300/50">
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Ruang kelas berbasis multimedia</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Asesmen berbasis Computer-Based Test (CBT)</span>
              </li>
            </ul>
          </div>

          <!-- Card 6 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck class="w-5 h-5" />
            </div>
            <h3 class="font-serif font-bold text-base text-base-content">Lingkungan Aman</h3>
            <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              Sekolah dengan sistem keamanan terpadu dan budaya saling peduli antar warga sekolah & asrama.
            </p>
            <ul class="text-xs text-base-content/75 space-y-1.5 pt-2 border-t border-stone-100 dark:border-base-300/50">
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Pengawasan 24 jam di area pesantren</span>
              </li>
              <li class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 flex-shrink-0" />
                <span>Budaya asri, bersih, dan anti-perundungan</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 4. SECTION: PROGRAM PENDIDIKAN KAMI -->
      <section id="program" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">PROGRAM UNGGULAN</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Program <span class="text-emerald-700 dark:text-emerald-400">Pendidikan</span> Kami
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Program terpadu yang mengembangkan potensi akademik, spiritual, dan sosial siswa.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <!-- Program 1 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 text-center space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between">
            <div class="space-y-3">
              <div class="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <BookOpen class="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 class="font-serif font-bold text-base sm:text-lg text-base-content">Tahfidz & Al-Qur'an</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Program hafalan Al-Qur'an dengan target mutqin selama 3 tahun, didampingi guru tersanad dan evaluasi berkala.
              </p>
            </div>
          </div>

          <!-- Program 2 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 text-center space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between">
            <div class="space-y-3">
              <div class="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <Sparkles class="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 class="font-serif font-bold text-base sm:text-lg text-base-content">Sains & Teknologi</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Laboratorium IPA dan komputer untuk mengembangkan kemampuan saintifik, literasi digital, dan problem solving.
              </p>
            </div>
          </div>

          <!-- Program 3 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 text-center space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between">
            <div class="space-y-3">
              <div class="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <MessageCircle class="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 class="font-serif font-bold text-base sm:text-lg text-base-content">Bahasa Arab & Inggris</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Program bilingual dengan penekanan pada percakapan aktif dalam bahasa Arab dan Inggris serta kajian literatur.
              </p>
            </div>
          </div>

          <!-- Program 4 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 text-center space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between">
            <div class="space-y-3">
              <div class="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <Trophy class="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 class="font-serif font-bold text-base sm:text-lg text-base-content">Ekstrakurikuler</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Pramuka, Silat, Kaligrafi, Rebana, Qira'ah, Futsal, Palang Merah, dan Tim Jurnalistik untuk menyalurkan bakat santri.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. SECTION: FASILITAS SEKOLAH -->
      <section id="fasilitas" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">FASILITAS</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Fasilitas <span class="text-emerald-700 dark:text-emerald-400">Sekolah</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Sarana dan prasarana modern untuk mendukung proses belajar-mengajar yang nyaman dan efektif.
          </p>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <div
            v-for="(item, idx) in fasilitasList"
            :key="idx"
            class="relative overflow-hidden bg-stone-200/80 dark:bg-base-300/40 border border-stone-300/70 dark:border-base-300 rounded-xl sm:rounded-2xl h-36 sm:h-48 flex flex-col justify-between p-3.5 sm:p-6 group hover:shadow-md transition-all"
          >
            <!-- Center Icon -->
            <div class="flex-1 flex items-center justify-center">
              <component :is="item.icon" class="w-8 h-8 sm:w-12 sm:h-12 text-emerald-700/60 dark:text-emerald-400/60 group-hover:scale-110 group-hover:text-emerald-700 transition-all duration-300" />
            </div>

            <!-- Bottom Gradient Dark Label Bar -->
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-900/95 via-stone-900/70 to-transparent p-2.5 sm:p-4 text-white">
              <p class="font-serif font-bold text-xs sm:text-sm tracking-wide leading-tight">{{ item.nama }}</p>
              <p class="text-[10px] sm:text-[11px] text-stone-300 line-clamp-1 opacity-90 hidden sm:block">{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 6. SECTION: KEGIATAN SISWA -->
      <section id="kegiatan" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">AKTIVITAS</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Kegiatan <span class="text-emerald-700 dark:text-emerald-400">Siswa</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Berbagai kegiatan menarik untuk mengembangkan potensi diri di luar kelas.
          </p>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <div
            v-for="(item, idx) in aktivitasList"
            :key="idx"
            class="relative overflow-hidden bg-stone-200/80 dark:bg-base-300/40 border border-stone-300/70 dark:border-base-300 rounded-xl sm:rounded-2xl h-36 sm:h-48 flex flex-col justify-between p-3.5 sm:p-6 group hover:shadow-md transition-all"
          >
            <!-- Center Icon -->
            <div class="flex-1 flex items-center justify-center">
              <component :is="item.icon" class="w-8 h-8 sm:w-12 sm:h-12 text-emerald-700/60 dark:text-emerald-400/60 group-hover:scale-110 group-hover:text-emerald-700 transition-all duration-300" />
            </div>

            <!-- Bottom Gradient Dark Label Bar -->
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-900/95 via-stone-900/70 to-transparent p-2.5 sm:p-4 text-white">
              <p class="font-serif font-bold text-xs sm:text-sm tracking-wide leading-tight">{{ item.nama }}</p>
              <p class="text-[10px] sm:text-[11px] text-stone-300 line-clamp-1 opacity-90 hidden sm:block">{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 7. SECTION: PRESTASI -->
      <section id="prestasi" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">PRESTASI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Prestasi <span class="text-emerald-700 dark:text-emerald-400">MTs. Assa'adah II</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Kebanggaan kami adalah prestasi yang diraih siswa/siswi di berbagai bidang kejuaraan.
          </p>
        </div>

        <div class="max-w-2xl mx-auto space-y-3 sm:space-y-4">
          <!-- Prestasi Card 1 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4 hover:border-emerald-500/50 shadow-xs transition-all">
            <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Trophy class="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">
                Juara I Musabaqah Tartil Qur'an
              </h4>
              <p class="text-xs sm:text-sm text-base-content/75 mt-1 leading-relaxed">
                Ananda Syakila Febriyana meraih Juara 1 Tartil Qur'an dan Juara Umum Islamic Science & Language Competition Tingkat Wilayah 2026.
              </p>
            </div>
          </div>

          <!-- Prestasi Card 2 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4 hover:border-emerald-500/50 shadow-xs transition-all">
            <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Award class="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">
                Medali Emas Olimpiade Sains Madrasah (KSM)
              </h4>
              <p class="text-xs sm:text-sm text-base-content/75 mt-1 leading-relaxed">
                Bidang Matematika & IPA Terintegrasi Tingkat Kabupaten dan melaju ke babak final tingkat Provinsi Jawa Timur.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- 8. SECTION: APA KATA MEREKA? (TESTIMONI) -->
      <section id="testimoni" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">TESTIMONI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Apa Kata <span class="text-emerald-700 dark:text-emerald-400">Mereka</span>?
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Pengalaman orang tua dan alumni tentang MTs. Assa'adah II.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div
            v-for="(item, idx) in testimoniList"
            :key="idx"
            class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 space-y-4 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between"
          >
            <div class="space-y-2.5">
              <!-- 5 Stars -->
              <div class="flex items-center gap-1 text-amber-500">
                <Star v-for="s in item.bintang" :key="s" class="w-3.5 h-3.5 fill-amber-400" />
              </div>
              <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed italic">
                "{{ item.text }}"
              </p>
            </div>

            <div class="pt-3.5 border-t border-stone-100 dark:border-base-300/60 flex items-center gap-3">
              <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                {{ item.nama.charAt(0) }}
              </div>
              <div>
                <p class="font-serif font-bold text-xs sm:text-sm text-base-content">{{ item.nama }}</p>
                <p class="text-[10px] sm:text-[11px] text-base-content/60">{{ item.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 9. SECTION: CARA MENDAFTAR (PROSES SPMB) -->
      <section id="cara-daftar" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">PROSES SPMB</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Cara <span class="text-emerald-700 dark:text-emerald-400">Mendaftar</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Hanya perlu beberapa langkah mudah untuk memulai perjalanan pendidikan putra-putri Anda di MTs. Assa'adah II.
          </p>
        </div>

        <!-- 4 Steps (2x2 Grid) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
          <!-- Step 1 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-serif font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              1
            </div>
            <div class="space-y-1">
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">Buat Akun</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Isi formulir pendaftaran online dengan data diri calon siswa dan orang tua secara lengkap.
              </p>
            </div>
          </div>

          <!-- Step 2 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-serif font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              2
            </div>
            <div class="space-y-1">
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">Unggah Dokumen</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Upload berkas persyaratan seperti KK, akta kelahiran, ijazah/rapor, dan pas foto.
              </p>
            </div>
          </div>

          <!-- Step 3 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-serif font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              3
            </div>
            <div class="space-y-1">
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">Verifikasi</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Tim kami akan memeriksa data dan dokumen yang telah Anda kirimkan melalui sistem.
              </p>
            </div>
          </div>

          <!-- Step 4 -->
          <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-serif font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              4
            </div>
            <div class="space-y-1">
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">Konfirmasi & Daftar Ulang</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Pantau pengumuman hasil seleksi dan lakukan daftar ulang jika dinyatakan diterima.
              </p>
            </div>
          </div>
        </div>

        <!-- Center CTA Button -->
        <div class="text-center mt-6 sm:mt-8">
          <button
            type="button"
            class="btn bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-7 py-2.5 text-xs font-semibold shadow-md inline-flex items-center gap-2 border-none"
            @click="handleOpenRegisterModal"
          >
            <FileCheck class="w-4 h-4" />
            <span>Mulai Pendaftaran</span>
          </button>
        </div>
      </section>

      <!-- 10. SECTION: TANGGAL PENTING (JADWAL) -->
      <section id="jadwal" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">JADWAL</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Tanggal <span class="text-emerald-700 dark:text-emerald-400">Penting</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Catat tanggal-tanggal penting agenda SPMB MTs. Assa'adah II berikut ini.
          </p>
        </div>

        <!-- Responsive Layout: Desktop Table & Mobile Stacked Cards -->
        <div class="max-w-4xl mx-auto">
          <!-- 1. Mobile Android Card View (Shown on mobile screens < 640px) -->
          <div class="block sm:hidden space-y-3">
            <div
              v-for="(item, idx) in jadwalList"
              :key="idx"
              class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-xl p-4 space-y-2 shadow-xs"
            >
              <div class="flex items-center justify-between gap-2">
                <span
                  :class="[
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold',
                    item.badgeVariant === 'success'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : item.badgeVariant === 'warning'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-stone-200 text-stone-700 dark:bg-base-300 dark:text-base-content/70',
                  ]"
                >
                  {{ item.status }}
                </span>
                <span class="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  {{ item.tanggal }}
                </span>
              </div>
              <p class="font-serif font-bold text-xs text-base-content leading-snug">
                {{ item.kegiatan }}
              </p>
            </div>
          </div>

          <!-- 2. Desktop Table View (Shown on >= 640px) -->
          <div class="hidden sm:block overflow-hidden rounded-2xl border border-stone-200 dark:border-base-300 bg-white dark:bg-base-100 shadow-xs">
            <table class="w-full text-left text-xs sm:text-sm">
              <thead class="bg-stone-100/70 dark:bg-base-200/60 text-base-content/70 font-semibold uppercase tracking-wider text-[11px] border-b border-stone-200 dark:border-base-300">
                <tr>
                  <th class="py-3.5 px-5">Kegiatan</th>
                  <th class="py-3.5 px-5">Tanggal</th>
                  <th class="py-3.5 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100 dark:divide-base-300/60">
                <tr v-for="(item, idx) in jadwalList" :key="idx" class="hover:bg-stone-50 dark:hover:bg-base-200/50 transition-colors">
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
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : item.badgeVariant === 'warning'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-stone-200 text-stone-700 dark:bg-base-300 dark:text-base-content/70',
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

      <!-- 11. SECTION: CEK STATUS PENDAFTARAN CEPAT -->
      <section id="cek-status" class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xs space-y-5">
          <div class="flex items-center gap-3.5">
            <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Search class="w-5 h-5" />
            </div>
            <div>
              <h2 class="font-serif font-bold text-base sm:text-xl text-base-content">
                Cek Status Pendaftaran Cepat
              </h2>
              <p class="text-[11px] sm:text-xs text-base-content/70 mt-0.5">
                Masukkan Nomor Registrasi (contoh: <code class="font-mono font-bold text-emerald-700 dark:text-emerald-400">REG2026001</code>) atau NIK santri
              </p>
            </div>
          </div>

          <!-- Search Form -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
            <div class="flex-1">
              <BaseInput
                v-model="searchStatusQuery"
                label="Nomor Registrasi atau NIK"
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
          >
            <div
              v-if="searchStatusResult"
              class="p-4 sm:p-5 rounded-2xl bg-stone-100 dark:bg-base-200 border border-stone-200 dark:border-base-300 space-y-3"
            >
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div class="flex items-center gap-2">
                  <CheckCircle2 class="w-5 h-5 text-emerald-600" />
                  <span class="font-bold text-xs sm:text-sm text-base-content">Data Pendaftaran Ditemukan</span>
                </div>
                <BaseBadge
                  :variant="searchStatusResult.status_verifikasi === 'TERVERIFIKASI' ? 'success' : searchStatusResult.status_verifikasi === 'DITOLAK' ? 'error' : 'warning'"
                  size="md"
                >
                  {{ searchStatusResult.status_verifikasi }}
                </BaseBadge>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-stone-200 dark:border-base-300/60">
                <div>
                  <span class="text-base-content/65">Nomor Registrasi:</span>
                  <p class="font-mono font-bold text-base-content">{{ searchStatusResult.no_registrasi }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Nama Calon Santri:</span>
                  <p class="font-bold text-base-content">{{ searchStatusResult.nama_lengkap }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Asal Sekolah:</span>
                  <p class="font-medium text-base-content">{{ searchStatusResult.sekolah_asal || '-' }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Tanggal Pendaftaran:</span>
                  <p class="font-medium text-base-content">{{ searchStatusResult.tanggal_daftar }}</p>
                </div>
              </div>

              <div
                v-if="searchStatusResult.status_verifikasi === 'TERVERIFIKASI'"
                class="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs flex items-center gap-2 font-medium"
              >
                <CheckCircle2 class="w-4 h-4 flex-shrink-0" />
                <span>Selamat! Berkas Anda telah diverifikasi. Silakan menunggu informasi jadwal tes observasi & daftar ulang.</span>
              </div>
            </div>
          </transition>
        </div>
      </section>

      <!-- 12. SECTION: PERTANYAAN UMUM (FAQ) -->
      <section id="faq" class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">FAQ</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Pertanyaan <span class="text-emerald-700 dark:text-emerald-400">Umum</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Temukan jawaban atas pertanyaan yang sering diajukan tentang SPMB.
          </p>
        </div>

        <div class="divide-y divide-stone-200 dark:divide-base-300 border-y border-stone-200 dark:border-base-300">
          <div
            v-for="(item, idx) in faqList"
            :key="idx"
            class="py-3.5 sm:py-4 cursor-pointer select-none"
            @click="toggleFaq(idx)"
          >
            <div class="flex items-center justify-between gap-3">
              <span class="font-serif font-bold text-xs sm:text-base text-base-content hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
                {{ item.q }}
              </span>
              <span class="text-base-content/50 flex-shrink-0">
                <Minus v-if="openFaqIndex === idx" class="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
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

      <!-- 13. SECTION: CALL TO ACTION BANNER -->
      <section class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div class="bg-white dark:bg-base-100 border border-stone-200 dark:border-base-300 rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-center shadow-xs space-y-5">
          <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <FileCheck class="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          <div class="space-y-2 max-w-xl mx-auto">
            <h2 class="font-serif text-lg sm:text-2xl lg:text-3xl font-bold text-base-content leading-snug">
              Siap Bergabung dengan <span class="text-emerald-700 dark:text-emerald-400">Keluarga Besar</span> MTs. Assa'adah II?
            </h2>
            <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              Daftarkan putra-putri Anda sekarang dan jadilah bagian dari generasi unggul yang berakhlak mulia. Kuota terbatas!
            </p>
          </div>

          <!-- Buttons (Stack nicely on mobile Android) -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
            <button
              type="button"
              class="btn bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-6 py-2.5 text-xs sm:text-sm font-semibold shadow-md inline-flex items-center justify-center gap-2 border-none"
              @click="handleOpenRegisterModal"
            >
              <FileCheck class="w-4 h-4" />
              <span>Daftar Sekarang</span>
            </button>

            <button
              type="button"
              class="btn btn-outline border-stone-300 dark:border-base-300 text-base-content rounded-xl px-6 py-2.5 text-xs sm:text-sm font-semibold hover:bg-stone-100 dark:hover:bg-base-200 inline-flex items-center justify-center gap-2"
              @click="router.push('/login')"
            >
              <LogIn class="w-4 h-4" />
              <span>Sudah Punya Akun? Login</span>
            </button>
          </div>

          <!-- WhatsApp Link -->
          <div class="pt-2">
            <a
              href="https://wa.me/6281234567890?text=Halo%20Admin%20SPMB%20MTs.%20Assa'adah%20II,%20saya%20ingin%20bertanya%20tentang%20pendaftaran"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-xs text-base-content/75 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              <MessageCircle class="w-4 h-4 text-emerald-600" />
              <span>Hubungi kami via WhatsApp untuk informasi lebih lanjut</span>
            </a>
          </div>
        </div>
      </section>

      <!-- 14. FOOTER: CLOSING GREETING -->
      <section class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-4 text-center space-y-2">
        <h3 class="font-serif text-lg sm:text-2xl font-bold text-base-content">
          Wassalamu'alaikum Warahmatullahi Wabarakatuh
        </h3>
        <p class="font-serif text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-400">
          — Tim SPMB MTs. Assa'adah II
        </p>
        <p class="text-[11px] sm:text-xs text-base-content/65 italic pt-1">
          "Membangun Generasi Unggul, Berakhlak Mulia" &bull; Terakreditasi A — Unggul &bull; Berdiri sejak 1987
        </p>
      </section>
    </main>

    <!-- 15. BOTTOM FOOTER BAR -->
    <footer class="border-t border-stone-200 dark:border-base-300 bg-[#faf8f5] dark:bg-base-100 py-6 px-4 sm:px-6 lg:px-8 text-xs text-base-content/65">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <!-- Left Logo -->
        <div class="flex items-center justify-center md:justify-start gap-2.5">
          <School class="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span class="font-serif font-bold text-base-content">SPMB MTs. Assa'adah II</span>
          <span class="hidden sm:inline text-stone-300 dark:text-base-300">|</span>
          <span class="hidden sm:inline">Penerimaan Santri Baru Online</span>
        </div>

        <!-- Middle Quick Links -->
        <div class="flex flex-wrap items-center justify-center gap-3 text-base-content/75 font-medium text-[11px] sm:text-xs">
          <button type="button" class="hover:text-emerald-700 transition-colors" @click="router.push('/login')">Login</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-700 transition-colors" @click="handleOpenRegisterModal">Daftar</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-700 transition-colors" @click="scrollToSection('cara-daftar')">Tata Cara</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-700 transition-colors" @click="scrollToSection('faq')">Hubungi Kami</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-700 transition-colors" @click="router.push('/portal')">Portal Admin</button>
        </div>

        <!-- Right Copyright -->
        <p>&copy; {{ new Date().getFullYear() }} MTs. Assa'adah II. All rights reserved.</p>
      </div>
    </footer>

    <!-- MODAL REGISTRASI PENDAFTARAN CEPAT -->
    <BaseModal
      v-model="isRegisterModalOpen"
      title="Formulir Pendaftaran Calon Santri Baru (SPMB)"
      max-width="2xl"
    >
      <!-- Success State -->
      <div v-if="registrationSuccess" class="py-6 text-center space-y-4">
        <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 class="w-10 h-10" />
        </div>
        <div class="space-y-1">
          <h3 class="font-serif text-xl font-bold text-base-content">Pendaftaran Berhasil Dikirim!</h3>
          <p class="text-xs sm:text-sm text-base-content/70">
            Simpan nomor registrasi Anda untuk melakukan pengecekan status berkas dan tes seleksi:
          </p>
        </div>
        <div class="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 max-w-sm mx-auto">
          <p class="text-xs text-base-content/60 uppercase tracking-wider font-semibold">Nomor Registrasi Anda</p>
          <p class="text-2xl font-mono font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">{{ registrationSuccess.no_registrasi }}</p>
        </div>
        <p class="text-xs text-base-content/70">
          Atas nama: <strong class="text-base-content">{{ registrationSuccess.nama_lengkap }}</strong>
        </p>
      </div>

      <!-- Input Form -->
      <div v-else class="space-y-4 py-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="registerForm.nama_lengkap"
            label="Nama Lengkap Santri *"
            placeholder="Sesuai akta kelahiran"
            required
          />
          <BaseInput
            v-model="registerForm.nik"
            label="NIK (Nomor Induk Kependudukan) *"
            placeholder="16 digit angka"
            required
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseSelect
            v-model="registerForm.jenis_kelamin"
            label="Jenis Kelamin *"
            :options="genderOptions"
            required
          />
          <BaseInput
            v-model="registerForm.sekolah_asal"
            label="Sekolah Asal"
            placeholder="MI / SD asal"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="registerForm.tempat_lahir"
            label="Tempat Lahir"
            placeholder="Kota kelahiran"
          />
          <BaseInput
            v-model="registerForm.tanggal_lahir"
            type="date"
            label="Tanggal Lahir"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-200 dark:border-base-200">
          <BaseInput
            v-model="registerForm.nama_wali"
            label="Nama Orang Tua / Wali *"
            placeholder="Nama ayah / ibu / wali"
            required
          />
          <BaseInput
            v-model="registerForm.telepon_wali"
            type="tel"
            label="Nomor WhatsApp / HP Wali *"
            placeholder="Contoh: 081234567890"
            required
          />
        </div>
      </div>

      <template #footer>
        <div v-if="registrationSuccess" class="flex justify-end">
          <BaseButton variant="primary" size="sm" @click="isRegisterModalOpen = false">
            Selesai
          </BaseButton>
        </div>
        <div v-else class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isRegisterModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :loading="registerSubmitting"
            @click="handleSubmitRegistration"
          >
            Kirim Pendaftaran
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
