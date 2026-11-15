<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import logoQomaruddin from '@/assets/images/Logo_Qomaruddin.png'
import {
  BaseCard,
  BaseButton,
  BaseInput,
  BaseSelect,
  BaseBadge,
  BaseModal,
} from '@/components/base'
import {
  LayoutDashboard,
  FileCheck2,
  Megaphone,
  CheckCircle2,
  Clock,
  SquarePen,
  Printer,
  Upload,
  Eye,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  ChevronDown,
  User,
  ShieldCheck,
  Check,
  Calendar,
  Phone,
  FolderCheck,
  Building,
  Save,
  Download,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  Layers,
  Users,
  Sparkles,
  ExternalLink,
  School,
  AlertTriangle,
  KeyRound,
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()

// Local sidebar state for standalone portal
const isCollapsed = ref(false)
const isMobileOpen = ref(false)

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

const toggleMobile = () => {
  isMobileOpen.value = !isMobileOpen.value
}

const closeMobile = () => {
  isMobileOpen.value = false
}

// Current date formatted in Indonesian (matching AppHeader)
const currentDate = computed(() => {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
})

// Active Menu Navigation: 'beranda' | 'lengkapi-data' | 'pengumuman'
const activeMenu = ref('beranda')

// Subtab for Lengkapi Data: 'berkas' | 'identitas' | 'alamat' | 'wali'
const activeLengkapiSubtab = ref('berkas')

// Mock Registered Applicant Data
const currentApplicant = reactive({
  id: 'reg-2026-001',
  nama_lengkap: 'Afanin Huriyah Huwaida',
  no_registrasi: 'REG2026001',
  nik: '3525106606130002',
  nisn: '3130003981',
  nomor_kk: '3525100207130011',
  jenis_kelamin: 'P',
  tempat_lahir: 'Gresik',
  tanggal_lahir: '26/06/2013',
  anak_ke: 1,
  riwayat_sakit: 'TIDAK ADA',

  alamat: 'Jl. Raya Sampurnan No. 24 RT 02 RW 01',
  rt: '02',
  rw: '01',
  dusun: 'Sampurnan',
  desa: 'Bungah',
  kecamatan: 'Bungah',
  kabupaten: 'Gresik',
  provinsi: 'Jawa Timur',
  kode_pos: '61151',

  sekolah_asal: 'SD NU Nurul Ishlah',
  tahun_lulus: '2026',
  sekolah_tujuan: "MTs Assa'adah II",
  gelombang: 'Gelombang Inden 2027/2028',

  nama_ayah: 'Pujianto',
  nik_ayah: '3525102605870001',
  pekerjaan_ayah: 'Wiraswasta',
  nama_ibu: 'Siti Anisa Sari',
  nik_ibu: '3525146604830001',
  pekerjaan_ibu: 'Ibu Rumah Tangga',
  nama_wali: 'Pujianto',
  telepon_wali: '083830250483',
  email_wali: 'afanin.huwaida@gmail.com',

  status_pendaftaran: 'DITERIMA', // 'DITERIMA' | 'MENUNGGU'
  status_isian: {
    terisi: 39,
    total: 39,
    persen: 100,
  },

  documents: [
    {
      id: 'doc-kk',
      no: 1,
      name: 'Kartu Keluarga (KK)',
      category: 'Dokumen Kependudukan',
      fileName: 'KK_3525100207130011.pdf',
      format: 'PDF (840 KB)',
      status: 'Terunggah',
      isUploaded: true,
    },
    {
      id: 'doc-akta',
      no: 2,
      name: 'Akta Kelahiran Calon Santri',
      category: 'Dokumen Kependudukan',
      fileName: 'AKTA_Afanin_Huriyah.pdf',
      format: 'PDF (1.1 MB)',
      status: 'Terunggah',
      isUploaded: true,
    },
    {
      id: 'doc-skl',
      no: 3,
      name: 'Ijazah / Surat Keterangan Lulus (SKL)',
      category: 'Dokumen Akademik Asal',
      fileName: 'SKL_SD_NU_Nurul_Ishlah.pdf',
      format: 'PDF (650 KB)',
      status: 'Terunggah',
      isUploaded: true,
    },
    {
      id: 'doc-foto',
      no: 4,
      name: 'Pas Foto 3×4 Calon Santri',
      category: 'Foto Formal Berwarna',
      fileName: 'FOTO_3525106606130002.jpg',
      format: 'JPG (420 KB)',
      status: 'Terunggah',
      isUploaded: true,
    },
    {
      id: 'doc-pembayaran',
      no: 5,
      name: 'Bukti Pembayaran & Formulir Online',
      category: 'Arsip Pendaftaran',
      fileName: 'Formulir_Resmi_SPMB.pdf',
      format: 'URL / PDF (Google Drive Dokumen)',
      status: 'Terunggah',
      isUploaded: true,
    },
  ],
})

// Demo Accounts List for quick switching
const demoAccounts = [
  {
    nama_lengkap: 'Afanin Huriyah Huwaida',
    no_registrasi: 'REG2026001',
    status_pendaftaran: 'DITERIMA',
    status_text: 'Diterima',
  },
  {
    nama_lengkap: 'AQILAH PUTRI ASY SYIFAH',
    no_registrasi: 'REG2026002',
    status_pendaftaran: 'MENUNGGU',
    status_text: 'Menunggu Verifikasi',
  },
  {
    nama_lengkap: 'ACHMAD DANI SAPUTRA',
    no_registrasi: 'REG2026005',
    status_pendaftaran: 'MENUNGGU',
    status_text: 'Berkas Belum Lengkap',
  },
]

const switchDemo = (acc) => {
  currentApplicant.nama_lengkap = acc.nama_lengkap
  currentApplicant.no_registrasi = acc.no_registrasi
  currentApplicant.status_pendaftaran = acc.status_pendaftaran
}

// User avatar using dicebear identical to admin
const userAvatar = computed(() => {
  return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentApplicant.nama_lengkap)}`
})

// Modals State
const isPreviewModalOpen = ref(false)
const selectedDocForPreview = ref(null)

const isUploadModalOpen = ref(false)
const selectedDocForUpload = ref(null)
const selectedFile = ref(null)
const isUploading = ref(false)
const uploadProgress = ref(0)

const isPrintReceiptOpen = ref(false)

// Change Password Modal State
const isChangePasswordModalOpen = ref(false)
const passwordForm = reactive({
  passwordLama: '',
  passwordBaru: '',
  konfirmasiPassword: '',
})
const isSavingPassword = ref(false)
const passwordError = ref('')

const openChangePasswordModal = () => {
  passwordForm.passwordLama = ''
  passwordForm.passwordBaru = ''
  passwordForm.konfirmasiPassword = ''
  passwordError.value = ''
  isChangePasswordModalOpen.value = true
}

const handleChangePassword = () => {
  if (!passwordForm.passwordLama || !passwordForm.passwordBaru || !passwordForm.konfirmasiPassword) {
    passwordError.value = 'Semua bidang kata sandi wajib diisi.'
    return
  }
  if (passwordForm.passwordBaru.length < 6) {
    passwordError.value = 'Kata sandi baru minimal 6 karakter.'
    return
  }
  if (passwordForm.passwordBaru !== passwordForm.konfirmasiPassword) {
    passwordError.value = 'Konfirmasi kata sandi tidak cocok.'
    return
  }

  isSavingPassword.value = true
  setTimeout(() => {
    isSavingPassword.value = false
    isChangePasswordModalOpen.value = false
    showToast('Kata sandi berhasil diperbarui!')
  }, 600)
}

const toastMessage = ref('')

const showToast = (msg) => {
  toastMessage.value = msg
  setTimeout(() => {
    toastMessage.value = ''
  }, 3500)
}

// Document Handlers
const openPreview = (doc) => {
  selectedDocForPreview.value = doc
  isPreviewModalOpen.value = true
}

const openUpload = (doc) => {
  selectedDocForUpload.value = doc
  selectedFile.value = null
  uploadProgress.value = 0
  isUploadModalOpen.value = true
}

const onFileSelected = (e) => {
  const f = e.target.files[0]
  if (f) selectedFile.value = f
}

const handleUploadFile = () => {
  if (!selectedFile.value || !selectedDocForUpload.value) return
  isUploading.value = true
  uploadProgress.value = 25

  const interval = setInterval(() => {
    uploadProgress.value += 25
    if (uploadProgress.value >= 100) {
      clearInterval(interval)
      const doc = currentApplicant.documents.find((d) => d.id === selectedDocForUpload.value.id)
      if (doc) {
        doc.fileName = selectedFile.value.name
        doc.format = `${selectedFile.value.name.split('.').pop().toUpperCase()} (${Math.round(selectedFile.value.size / 1024)} KB)`
        doc.status = 'Terunggah'
        doc.isUploaded = true
      }
      isUploading.value = false
      isUploadModalOpen.value = false
      showToast(`Berkas ${selectedDocForUpload.value.name} berhasil diunggah.`)
    }
  }, 200)
}

const handleSaveData = () => {
  showToast('Perubahan data formulir pendaftaran berhasil disimpan.')
  activeMenu.value = 'beranda'
}

const handleLogout = () => {
  router.push('/pendaftaran')
}

// Responsive listener
const handleResize = () => {
  if (window.innerWidth >= 1024 && isMobileOpen.value) {
    isMobileOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="min-h-screen bg-base-200 text-base-content flex flex-col font-sans antialiased">
    <!-- ==================== MOBILE BACKDROP ==================== -->
    <transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isMobileOpen"
        class="fixed inset-0 z-40 bg-neutral/50 backdrop-blur-xs lg:hidden"
        @click="closeMobile"
      ></div>
    </transition>

    <!-- ==================== 1. SIDEBAR (MATCHING ADMIN APPSIDEBAR) ==================== -->
    <aside
      :class="[
        'fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-base-100 border-r border-base-300 transition-all duration-300 ease-in-out',
        isCollapsed ? 'lg:w-20' : 'lg:w-64',
        isMobileOpen ? 'translate-x-0 w-64 shadow-2xl' : '-translate-x-full lg:translate-x-0',
      ]"
    >
      <!-- Brand Top Header (Matching Admin AppSidebar) -->
      <div class="h-16 flex items-center justify-between px-4 border-b border-base-300 flex-shrink-0">
        <router-link
          to="/pendaftaran"
          class="flex items-center gap-3 overflow-hidden focus:outline-none group"
        >
          <div class="w-10 h-10 rounded-xl bg-white p-1 shadow-xs border border-base-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img
              :src="logoQomaruddin"
              alt="Logo Pondok Pesantren Qomaruddin"
              class="w-full h-full object-contain"
            />
          </div>

          <div
            v-if="!isCollapsed || isMobileOpen"
            class="flex flex-col overflow-hidden transition-opacity duration-200"
          >
            <span class="font-bold text-sm tracking-tight text-base-content truncate group-hover:text-primary transition-colors">
              SPMB Qomaruddin
            </span>
            <span class="text-[11px] font-medium text-primary truncate">
              Portal Calon Santri
            </span>
          </div>
        </router-link>

        <!-- Mobile Close Button (X) -->
        <button
          type="button"
          class="btn btn-ghost btn-sm btn-circle lg:hidden text-base-content/70"
          @click="closeMobile"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Quick Module Status / Info Pill -->
      <div
        v-if="!isCollapsed || isMobileOpen"
        class="px-4 py-3 bg-base-200/50 border-b border-base-300 flex items-center justify-between flex-shrink-0 text-xs"
      >
        <div class="flex items-center gap-2 text-base-content/70 truncate">
          <Sparkles class="w-3.5 h-3.5 text-primary flex-shrink-0" />
          <span class="truncate font-medium">Gelombang Inden</span>
        </div>
        <span class="badge badge-primary badge-sm font-mono text-[10px] font-bold">2027/2028</span>
      </div>

      <!-- Navigation Menu List -->
      <div class="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <span
            v-if="!isCollapsed || isMobileOpen"
            class="text-[10px] font-bold text-base-content/50 uppercase tracking-wider px-3 mb-2 block"
          >
            MENU UTAMA
          </span>

          <ul class="space-y-1">
            <!-- 1. Beranda -->
            <li>
              <button
                type="button"
                :class="[
                  'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all text-left group',
                  activeMenu === 'beranda'
                    ? 'bg-primary text-primary-content font-bold shadow-xs'
                    : 'text-base-content/75 hover:bg-base-200 hover:text-base-content'
                ]"
                :title="isCollapsed ? 'Beranda Dashboard' : ''"
                @click="activeMenu = 'beranda'; closeMobile()"
              >
                <LayoutDashboard class="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span v-if="!isCollapsed || isMobileOpen" class="truncate">Beranda</span>
              </button>
            </li>

            <!-- 2. Lengkapi Data -->
            <li>
              <button
                type="button"
                :class="[
                  'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all text-left group',
                  activeMenu === 'lengkapi-data'
                    ? 'bg-primary text-primary-content font-bold shadow-xs'
                    : 'text-base-content/75 hover:bg-base-200 hover:text-base-content'
                ]"
                :title="isCollapsed ? 'Lengkapi Data & Berkas' : ''"
                @click="activeMenu = 'lengkapi-data'; closeMobile()"
              >
                <FileCheck2 class="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span v-if="!isCollapsed || isMobileOpen" class="truncate">Lengkapi Data</span>
              </button>
            </li>

            <!-- 3. Pengumuman -->
            <li>
              <button
                type="button"
                :class="[
                  'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all text-left group',
                  activeMenu === 'pengumuman'
                    ? 'bg-primary text-primary-content font-bold shadow-xs'
                    : 'text-base-content/75 hover:bg-base-200 hover:text-base-content'
                ]"
                :title="isCollapsed ? 'Pengumuman & Agenda' : ''"
                @click="activeMenu = 'pengumuman'; closeMobile()"
              >
                <Megaphone class="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                <span v-if="!isCollapsed || isMobileOpen" class="truncate">Pengumuman</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </aside>

    <!-- ==================== 2. MAIN CONTENT WRAPPER ==================== -->
    <div
      :class="[
        'flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out',
        isCollapsed ? 'lg:pl-20' : 'lg:pl-64',
      ]"
    >
      <!-- ==================== APP HEADER (MATCHING ADMIN APPHEADER) ==================== -->
      <header class="sticky top-0 z-30 flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8 bg-base-100/90 border-b border-base-300 backdrop-blur-md">
        <!-- Left Section: Mobile Drawer Toggle & Desktop Sidebar Collapse -->
        <div class="flex items-center gap-3">
          <!-- Mobile Hamburger Toggle -->
          <button
            type="button"
            class="btn btn-ghost btn-sm btn-circle lg:hidden text-base-content/70 hover:text-base-content"
            aria-label="Toggle menu mobile"
            @click="toggleMobile"
          >
            <Menu class="w-5 h-5" />
          </button>

          <!-- Desktop Sidebar Collapse Toggle -->
          <button
            type="button"
            class="hidden lg:flex btn btn-ghost btn-sm btn-circle text-base-content/70 hover:text-base-content rounded-xl border border-base-300/60"
            :title="isCollapsed ? 'Perlebar Sidebar' : 'Perkecil Sidebar'"
            @click="toggleCollapse"
          >
            <PanelLeftOpen v-if="isCollapsed" class="w-5 h-5" />
            <PanelLeftClose v-else class="w-5 h-5" />
          </button>

          <!-- Active Page Header Title / Badge -->
          <div class="hidden sm:flex items-center gap-2 pl-1">
            <span class="badge badge-ghost border-base-300 font-semibold text-xs py-3.5 px-3.5 gap-2 rounded-full">
              <span class="w-2 h-2 rounded-full bg-primary inline-block"></span>
              Portal Calon Santri SPMB
            </span>
          </div>
        </div>

        <!-- Right Section: Actions (Date Badge, Theme Toggle, Notification, User Profile) -->
        <div class="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <!-- Date Pill Badge (Identical to Admin AppHeader) -->
          <div class="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-base-200/80 border border-base-300 text-[11px] font-medium text-base-content/70">
            <Calendar class="w-3.5 h-3.5 text-primary" />
            <span>{{ currentDate }}</span>
          </div>

          <!-- Light / Dark Theme Switcher Toggle -->
          <button
            type="button"
            class="btn btn-ghost btn-sm btn-circle text-base-content/70 hover:text-base-content rounded-full border border-base-300/60"
            :title="appStore.isDark ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'"
            aria-label="Toggle tema tampilan"
            @click="appStore.toggleTheme"
          >
            <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning transition-transform hover:rotate-45" />
            <Moon v-else class="w-4 h-4 text-secondary transition-transform hover:-rotate-12" />
          </button>

          <!-- Demo Account Switcher Dropdown -->
          <div class="dropdown dropdown-end">
            <label
              tabindex="0"
              role="button"
              class="btn btn-ghost h-9 min-h-0 px-3.5 py-1.5 border border-base-300/70 rounded-full text-xs gap-2 hidden md:inline-flex items-center hover:bg-base-200/80 cursor-pointer"
            >
              <Users class="w-3.5 h-3.5 text-primary shrink-0" />
              <span class="font-medium">Ganti Akun Demo</span>
            </label>
            <ul
              tabindex="0"
              class="dropdown-content menu z-50 p-2 shadow-2xl bg-base-100 rounded-2xl w-64 border border-base-300 text-xs space-y-1 mt-2"
            >
              <li class="menu-title px-2 py-1 text-[10px] text-base-content/50 uppercase font-bold">
                Pilih Calon Santri Demo
              </li>
              <li v-for="demo in demoAccounts" :key="demo.no_registrasi">
                <button
                  type="button"
                  :class="['flex justify-between items-center py-2 px-3 rounded-xl', currentApplicant.no_registrasi === demo.no_registrasi ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-base-200']"
                  @click="switchDemo(demo)"
                >
                  <span class="truncate">{{ demo.nama_lengkap }}</span>
                  <span class="badge badge-xs" :class="demo.status_pendaftaran === 'DITERIMA' ? 'badge-success text-white' : 'badge-warning'">
                    {{ demo.status_text }}
                  </span>
                </button>
              </li>
            </ul>
          </div>

          <!-- User Profile Dropdown with Glowing Ring (Identical to Admin AppHeader) -->
          <div class="dropdown dropdown-end">
            <label
              tabindex="0"
              role="button"
              class="btn btn-ghost h-10 min-h-0 py-1 pl-1.5 pr-3.5 rounded-full border border-base-300/80 hover:bg-base-200/80 hover:border-base-content/20 transition-all flex items-center gap-2.5 cursor-pointer shadow-2xs"
            >
              <!-- Glowing Ring Avatar -->
              <div class="relative flex items-center justify-center p-0.5 rounded-full bg-gradient-to-tr from-primary to-secondary shrink-0">
                <div class="avatar">
                  <div class="w-7 h-7 rounded-full ring-2 ring-base-100 overflow-hidden">
                    <img :src="userAvatar" :alt="currentApplicant.nama_lengkap" class="w-full h-full object-cover" />
                  </div>
                </div>
              </div>

              <!-- Name & Role Label with proper breathing room -->
              <div class="hidden md:flex flex-col text-left justify-center pr-0.5">
                <span class="text-xs font-bold text-base-content leading-snug truncate max-w-[160px]">
                  {{ currentApplicant.nama_lengkap }}
                </span>
                <span class="text-[10px] font-medium text-primary leading-tight mt-0.5">
                  Calon Santri
                </span>
              </div>
              <ChevronDown class="w-3.5 h-3.5 text-base-content/50 shrink-0" />
            </label>

            <!-- Menu Content -->
            <ul
              tabindex="0"
              class="dropdown-content menu p-2 shadow-2xl bg-base-100 rounded-2xl w-60 border border-base-300 z-50 text-xs space-y-1 mt-2"
            >
              <li class="px-3 py-2 bg-base-200/50 rounded-xl mb-1">
                <span class="font-bold text-xs text-base-content block">{{ currentApplicant.nama_lengkap }}</span>
                <span class="font-mono text-[10px] text-primary block">No. Reg: {{ currentApplicant.no_registrasi }}</span>
              </li>
              <li>
                <button type="button" class="py-2 flex items-center gap-2" @click="openChangePasswordModal">
                  <KeyRound class="w-4 h-4 text-base-content/70" />
                  <span>Ganti Password</span>
                </button>
              </li>
              <li class="border-t border-base-200 my-1"></li>
              <li>
                <button type="button" class="py-2 text-error hover:bg-error/10 font-semibold flex items-center gap-2" @click="handleLogout">
                  <LogOut class="w-4 h-4 text-error" />
                  <span>Keluar ke Beranda</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </header>

      <!-- ==================== MAIN PAGE VIEW AREA ==================== -->
      <main class="flex-1 p-3.5 sm:p-5 lg:p-6 xl:p-8 w-full max-w-[1600px] mx-auto space-y-6">
        <!-- Toast Notification -->
        <transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="opacity-0 -translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-200 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-2"
        >
          <div
            v-if="toastMessage"
            class="p-4 bg-success text-success-content rounded-2xl shadow-lg flex items-center gap-3 text-xs sm:text-sm font-semibold"
          >
            <CheckCircle2 class="w-5 h-5 shrink-0" />
            <span>{{ toastMessage }}</span>
          </div>
        </transition>

        <!-- ==================== VIEW 1: BERANDA (MATCHING ADMIN DASHBOARD LOOK) ==================== -->
        <section v-if="activeMenu === 'beranda'" class="space-y-6">
          <!-- Top Title Bar & Breadcrumbs -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
            <div>
              <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-base-content flex items-center gap-2">
                <LayoutDashboard class="w-6 h-6 text-primary" />
                <span>Dashboard</span>
                <span class="text-sm sm:text-base font-normal text-base-content/50">Welcome</span>
              </h1>
              <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
                Portal resmi calon santri baru Pondok Pesantren Qomaruddin.
              </p>
            </div>

            <div class="text-xs breadcrumbs py-0 text-base-content/70">
              <ul>
                <li><router-link to="/pendaftaran">Beranda</router-link></li>
                <li><span>Portal Santri</span></li>
                <li class="font-semibold text-primary">Dashboard</li>
              </ul>
            </div>
          </div>

          <!-- CARD 1: WELCOME BANNER (BaseCard) -->
          <BaseCard>
            <div class="flex items-center gap-3 py-1">
              <div class="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Sparkles class="w-5 h-5" />
              </div>
              <div>
                <h2 class="text-sm sm:text-base font-bold text-base-content">
                  Selamat Datang di <span class="text-primary font-black">SPMB Pondok Pesantren Qomaruddin</span>
                </h2>
                <p class="text-xs text-base-content/60">
                  Tahun Ajaran 2026/2027 • {{ currentApplicant.gelombang }}
                </p>
              </div>
            </div>
          </BaseCard>

          <!-- CARD 2: STATUS PENDAFTARAN (BaseCard) -->
          <BaseCard title="Status Pendaftaran">
            <div class="py-2">
              <div
                v-if="currentApplicant.status_pendaftaran === 'DITERIMA'"
                class="flex items-center gap-3 p-4 rounded-2xl bg-success/10 border border-success/20 text-success font-bold text-sm sm:text-base"
              >
                <CheckCircle2 class="w-6 h-6 text-success shrink-0" />
                <span>Selamat! Kamu telah DITERIMA di Pondok Pesantren Qomaruddin.</span>
              </div>
              <div
                v-else
                class="flex items-center gap-3 p-4 rounded-2xl bg-warning/10 border border-warning/20 text-warning-content font-bold text-sm sm:text-base"
              >
                <Clock class="w-6 h-6 text-warning shrink-0" />
                <span>Berkas pendaftaran sedang dalam tahap verifikasi panitia SPMB Pondok Pesantren Qomaruddin.</span>
              </div>
            </div>
          </BaseCard>

          <!-- CARD 3: STATUS PENGISIAN DATA (BaseCard with Progress & Standard Buttons) -->
          <BaseCard title="Status Pengisian Data">
            <div class="space-y-4 py-2">
              <!-- Counts & Percentage -->
              <div class="flex items-baseline justify-between">
                <span class="text-xs sm:text-sm text-base-content/75 font-medium">
                  {{ currentApplicant.status_isian.terisi }} dari {{ currentApplicant.status_isian.total }} isian wajib terisi
                </span>
                <span class="text-2xl sm:text-3xl font-black text-primary font-mono">
                  {{ currentApplicant.status_isian.persen }}%
                </span>
              </div>

              <!-- Standard DaisyUI Progress Bar -->
              <progress
                class="progress progress-primary w-full h-3 rounded-full"
                :value="currentApplicant.status_isian.persen"
                max="100"
              ></progress>

              <p class="text-xs text-base-content/60 leading-relaxed">
                Persentase mengikuti isian wajib pada formulir pendaftaran. Simpan perubahan agar status pengisian diperbarui.
              </p>

              <!-- Action Buttons (Standard BaseButton variant="primary" and variant="outline") -->
              <div class="flex flex-wrap items-center gap-3 pt-2">
                <BaseButton
                  variant="primary"
                  size="sm"
                  class="font-semibold shadow-xs"
                  @click="activeMenu = 'lengkapi-data'"
                >
                  <template #icon-left>
                    <SquarePen class="w-4 h-4" />
                  </template>
                  Lengkapi Data
                </BaseButton>

                <BaseButton
                  variant="outline"
                  size="sm"
                  class="font-semibold"
                  @click="isPrintReceiptOpen = true"
                >
                  <template #icon-left>
                    <Printer class="w-4 h-4" />
                  </template>
                  Cetak Tanda Terima
                </BaseButton>
              </div>
            </div>
          </BaseCard>
        </section>

        <!-- ==================== VIEW 2: LENGKAPI DATA & BERKAS PERSYARATAN ==================== -->
        <section v-else-if="activeMenu === 'lengkapi-data'" class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
            <div>
              <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-base-content flex items-center gap-2">
                <FileCheck2 class="w-6 h-6 text-primary" />
                <span>Lengkapi Data Calon Santri</span>
              </h1>
              <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
                Pastikan seluruh data pokok dan berkas scan persyaratan terisi lengkap.
              </p>
            </div>

            <div class="text-xs breadcrumbs py-0 text-base-content/70">
              <ul>
                <li><a class="cursor-pointer" @click="activeMenu = 'beranda'">Dashboard</a></li>
                <li><span>Portal Santri</span></li>
                <li class="font-semibold text-primary">Lengkapi Data</li>
              </ul>
            </div>
          </div>

          <!-- Subtab Navigation (Standard Admin Tabs) -->
          <div class="tabs tabs-boxed bg-base-100 border border-base-300 p-1.5 rounded-2xl gap-1">
            <button
              type="button"
              :class="['tab rounded-xl font-medium text-xs sm:text-sm transition-all gap-1.5', activeLengkapiSubtab === 'berkas' ? 'tab-active bg-primary text-primary-content font-bold shadow-xs' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'berkas'"
            >
              <FolderCheck class="w-4 h-4" />
              <span>Berkas Dokumen Digital</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-xl font-medium text-xs sm:text-sm transition-all gap-1.5', activeLengkapiSubtab === 'identitas' ? 'tab-active bg-primary text-primary-content font-bold shadow-xs' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'identitas'"
            >
              <User class="w-4 h-4" />
              <span>Identitas Santri</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-xl font-medium text-xs sm:text-sm transition-all gap-1.5', activeLengkapiSubtab === 'alamat' ? 'tab-active bg-primary text-primary-content font-bold shadow-xs' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'alamat'"
            >
              <Building class="w-4 h-4" />
              <span>Alamat & Domisili</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-xl font-medium text-xs sm:text-sm transition-all gap-1.5', activeLengkapiSubtab === 'wali' ? 'tab-active bg-primary text-primary-content font-bold shadow-xs' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'wali'"
            >
              <Users class="w-4 h-4" />
              <span>Orang Tua & Wali</span>
            </button>
          </div>

          <!-- SUBTAB 1: TABEL BERKAS PERSYARATAN DIGITAL (MATCHING USER SCREENSHOT) -->
          <div v-show="activeLengkapiSubtab === 'berkas'">
            <BaseCard>
              <template #header>
                <div class="flex items-center justify-between w-full">
                  <div class="flex items-center gap-2">
                    <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                    <h3 class="font-bold text-sm sm:text-base text-base-content">
                      IV. BERKAS PERSYARATAN & DOKUMEN DIGITAL
                    </h3>
                  </div>
                  <BaseBadge variant="success" size="sm">
                    5 Dokumen Terdaftar
                  </BaseBadge>
                </div>
              </template>

              <p class="text-xs text-base-content/70 mb-4">
                Silakan unggah dokumen persyaratan dalam format <strong>PDF atau Gambar (JPG/PNG)</strong> dengan ukuran maksimal 2 MB per file.
              </p>

              <!-- Table with Base Table / DaisyUI Zebra Style -->
              <div class="overflow-x-auto rounded-xl border border-base-300">
                <table class="table table-zebra w-full text-xs">
                  <thead class="bg-base-200/90 text-base-content uppercase font-bold text-[11px] border-b border-base-300">
                    <tr>
                      <th class="w-12 text-center">NO</th>
                      <th>NAMA BERKAS DOKUMEN</th>
                      <th>KATEGORI</th>
                      <th>FORMAT & UKURAN</th>
                      <th>STATUS</th>
                      <th class="text-center w-36">AKSI</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-base-200">
                    <tr v-for="doc in currentApplicant.documents" :key="doc.id" class="hover:bg-base-200/50 transition-colors">
                      <td class="text-center font-mono font-bold">{{ doc.no }}</td>
                      <td>
                        <div class="flex items-start gap-2.5">
                          <div class="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                            <FileCheck2 class="w-4 h-4" />
                          </div>
                          <div>
                            <div class="font-bold text-base-content text-xs sm:text-sm">{{ doc.name }}</div>
                            <div class="font-mono text-[10px] text-base-content/60">
                              {{ doc.fileName }}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span class="text-base-content/80 font-medium">{{ doc.category }}</span>
                      </td>
                      <td>
                        <span class="badge badge-sm badge-ghost font-mono text-[11px]">
                          {{ doc.format }}
                        </span>
                      </td>
                      <td>
                        <BaseBadge variant="success" size="sm" class="font-bold gap-1">
                          <Check class="w-3 h-3" />
                          {{ doc.status }}
                        </BaseBadge>
                      </td>
                      <td>
                        <div class="flex items-center justify-center gap-1.5">
                          <BaseButton
                            variant="ghost"
                            size="xs"
                            class="btn-square text-primary hover:bg-primary/10"
                            title="Lihat Pratinjau Dokumen"
                            @click="openPreview(doc)"
                          >
                            <Eye class="w-3.5 h-3.5" />
                          </BaseButton>

                          <BaseButton
                            variant="primary"
                            size="xs"
                            class="gap-1 font-semibold"
                            title="Ganti Berkas"
                            @click="openUpload(doc)"
                          >
                            <template #icon-left>
                              <Upload class="w-3 h-3" />
                            </template>
                            Ganti
                          </BaseButton>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </BaseCard>
          </div>

          <!-- SUBTAB 2: IDENTITAS SANTRI -->
          <div v-show="activeLengkapiSubtab === 'identitas'">
            <BaseCard title="Identitas Pribadi Calon Santri">
              <div class="space-y-5 py-2">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div class="sm:col-span-2">
                    <BaseInput v-model="currentApplicant.nama_lengkap" label="Nama Lengkap Calon Santri" required />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.no_registrasi" label="Nomor Registrasi" disabled />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.nik" label="NIK Calon Santri" required />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.nisn" label="NISN" required />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.nomor_kk" label="Nomor Kartu Keluarga (KK)" required />
                  </div>
                  <div>
                    <BaseSelect
                      v-model="currentApplicant.jenis_kelamin"
                      label="Jenis Kelamin"
                      :options="[
                        { label: 'Perempuan (PI)', value: 'P' },
                        { label: 'Laki-laki (PA)', value: 'L' }
                      ]"
                    />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.tempat_lahir" label="Tempat Lahir" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.tanggal_lahir" label="Tanggal Lahir" />
                  </div>
                </div>
                <div class="flex justify-end pt-2">
                  <BaseButton variant="primary" size="sm" @click="handleSaveData">
                    <template #icon-left>
                      <Save class="w-4 h-4" />
                    </template>
                    Simpan Perubahan
                  </BaseButton>
                </div>
              </div>
            </BaseCard>
          </div>

          <!-- SUBTAB 3: ALAMAT & DOMISILI -->
          <div v-show="activeLengkapiSubtab === 'alamat'">
            <BaseCard title="Alamat Domisili Tempat Tinggal">
              <div class="space-y-5 py-2">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div class="sm:col-span-3">
                    <BaseInput v-model="currentApplicant.alamat" label="Alamat Jalan / Blok / No. Rumah" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.rt" label="RT" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.rw" label="RW" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.desa" label="Desa / Kelurahan" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.kecamatan" label="Kecamatan" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.kabupaten" label="Kabupaten / Kota" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.kode_pos" label="Kode Pos" />
                  </div>
                </div>
                <div class="flex justify-end pt-2">
                  <BaseButton variant="primary" size="sm" @click="handleSaveData">
                    <template #icon-left>
                      <Save class="w-4 h-4" />
                    </template>
                    Simpan Perubahan
                  </BaseButton>
                </div>
              </div>
            </BaseCard>
          </div>

          <!-- SUBTAB 4: ORANG TUA & WALI -->
          <div v-show="activeLengkapiSubtab === 'wali'">
            <BaseCard title="Data Orang Tua & Kontak Wali">
              <div class="space-y-5 py-2">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <BaseInput v-model="currentApplicant.nama_ayah" label="Nama Ayah" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.pekerjaan_ayah" label="Pekerjaan Ayah" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.nama_ibu" label="Nama Ibu" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.pekerjaan_ibu" label="Pekerjaan Ibu" />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.telepon_wali" label="No. WhatsApp Wali" required />
                  </div>
                  <div>
                    <BaseInput v-model="currentApplicant.email_wali" label="Email Wali" />
                  </div>
                </div>
                <div class="flex justify-end pt-2">
                  <BaseButton variant="primary" size="sm" @click="handleSaveData">
                    <template #icon-left>
                      <Save class="w-4 h-4" />
                    </template>
                    Simpan Perubahan
                  </BaseButton>
                </div>
              </div>
            </BaseCard>
          </div>
        </section>

        <!-- ==================== VIEW 3: PENGUMUMAN ==================== -->
        <section v-else-if="activeMenu === 'pengumuman'" class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
            <div>
              <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-base-content flex items-center gap-2">
                <Megaphone class="w-6 h-6 text-primary" />
                <span>Pengumuman & Agenda SPMB</span>
              </h1>
              <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
                Informasi jadwal pelaksanaan tes seleksi, wawancara, dan registrasi ulang santri baru.
              </p>
            </div>

            <div class="text-xs breadcrumbs py-0 text-base-content/70">
              <ul>
                <li><a class="cursor-pointer" @click="activeMenu = 'beranda'">Dashboard</a></li>
                <li><span>Portal Santri</span></li>
                <li class="font-semibold text-primary">Pengumuman</li>
              </ul>
            </div>
          </div>

          <div class="space-y-4">
            <BaseCard>
              <div class="space-y-3 py-1">
                <div class="flex items-center gap-2">
                  <BaseBadge variant="success" size="sm" class="font-bold">Pengumuman Resmi</BaseBadge>
                  <span class="text-xs text-base-content/60 font-mono">15 November 2026</span>
                </div>
                <h3 class="text-base font-bold text-base-content">
                  Hasil Seleksi Berkas Calon Santri Gelombang Inden 2027/2028
                </h3>
                <p class="text-xs text-base-content/75 leading-relaxed">
                  Alhamdulillah, pendaftaran Ananda <strong>{{ currentApplicant.nama_lengkap }}</strong> telah dinyatakan <strong>DITERIMA</strong> pada Pondok Pesantren Qomaruddin. Silakan unduh dan cetak Bukti Tanda Terima (TT-SPMB) untuk dibawa saat tes fisik dan daftar ulang.
                </p>
              </div>
            </BaseCard>

            <BaseCard>
              <div class="space-y-3 py-1">
                <div class="flex items-center gap-2">
                  <BaseBadge variant="primary" size="sm" class="font-bold">Jadwal Ujian</BaseBadge>
                  <span class="text-xs text-base-content/60 font-mono">20 Desember 2026</span>
                </div>
                <h3 class="text-base font-bold text-base-content">
                  Pelaksanaan Ujian Masuk & Wawancara Santri / Wali
                </h3>
                <p class="text-xs text-base-content/75 leading-relaxed">
                  Tes kemampuan baca Al-Qur'an dan wawancara komitmen wali santri dilaksanakan bertempat di Gedung Pusat SPMB Pondok Pesantren Qomaruddin Sampurnan Bungah Gresik pukul 08.00 WIB s.d selesai.
                </p>
              </div>
            </BaseCard>
          </div>
        </section>
      </main>

      <!-- Minimalist App Footer (Matching Admin MainLayout) -->
      <footer class="py-4 px-6 text-center text-xs text-base-content/50 border-t border-base-300">
        <p>Sistem Informasi Buku Induk & Pendaftaran &bull; Pondok Pesantren Qomaruddin &copy; {{ new Date().getFullYear() }}. All rights reserved.</p>
      </footer>
    </div>

    <!-- ==================== MODAL 1: PREVIEW DOKUMEN ==================== -->
    <BaseModal
      v-model="isPreviewModalOpen"
      :title="`Pratinjau: ${selectedDocForPreview?.name || 'Dokumen'}`"
      size="md"
    >
      <div v-if="selectedDocForPreview" class="space-y-4 py-2">
        <div class="p-3 bg-base-200/60 rounded-xl flex items-center justify-between text-xs border border-base-300">
          <div>
            <div class="font-bold text-base-content">{{ selectedDocForPreview.fileName }}</div>
            <div class="text-[11px] text-base-content/60">{{ selectedDocForPreview.category }} • {{ selectedDocForPreview.format }}</div>
          </div>
          <BaseBadge variant="success" size="sm" class="font-bold">Valid & Terverifikasi</BaseBadge>
        </div>

        <div class="p-8 rounded-2xl bg-base-100 border border-base-300 shadow-inner flex flex-col items-center justify-center min-h-[180px] text-center space-y-2">
          <FolderCheck class="w-12 h-12 text-primary" />
          <h4 class="font-bold text-sm text-base-content">{{ selectedDocForPreview.name }}</h4>
          <p class="text-xs text-base-content/60 max-w-xs">
            Dokumen resmi tersimpan aman di server SPMB Pondok Pesantren Qomaruddin.
          </p>
        </div>
      </div>
      <template #footer>
        <div class="flex justify-end">
          <BaseButton variant="primary" size="sm" @click="isPreviewModalOpen = false">
            Tutup
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL 2: GANTI / UPLOAD BERKAS ==================== -->
    <BaseModal
      v-model="isUploadModalOpen"
      :title="`Unggah Berkas: ${selectedDocForUpload?.name || 'Dokumen'}`"
      size="md"
    >
      <div v-if="selectedDocForUpload" class="space-y-4 py-2">
        <div class="p-3 bg-base-200/60 rounded-xl text-xs space-y-1 border border-base-300">
          <span class="text-base-content/60 font-semibold uppercase text-[10px] block">Ketentuan Berkas:</span>
          <p class="text-base-content/80">
            Format yang didukung: <strong>PDF, JPG, PNG</strong>. Maksimal ukuran file <strong>2 MB</strong>.
          </p>
        </div>

        <!-- File Picker -->
        <div class="border-2 border-dashed border-base-300 hover:border-primary p-6 rounded-2xl text-center space-y-3 bg-base-100 transition-colors">
          <Upload class="w-10 h-10 text-primary mx-auto" />
          <div>
            <label class="btn btn-sm btn-primary rounded-xl cursor-pointer text-xs">
              <span>Pilih File dari Komputer / HP</span>
              <input
                type="file"
                class="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                @change="onFileSelected"
              />
            </label>
            <p class="text-[11px] text-base-content/50 mt-2">atau tarik file langsung ke area ini</p>
          </div>
          <div v-if="selectedFile" class="p-2 bg-success/10 text-success rounded-xl font-mono text-xs border border-success/20">
            File terpilih: <strong>{{ selectedFile.name }}</strong> ({{ Math.round(selectedFile.size / 1024) }} KB)
          </div>
        </div>

        <!-- Progress Indicator -->
        <div v-if="isUploading" class="space-y-1.5">
          <div class="flex justify-between text-xs font-mono">
            <span>Mengunggah...</span>
            <span class="font-bold text-primary">{{ uploadProgress }}%</span>
          </div>
          <progress class="progress progress-primary w-full h-2" :value="uploadProgress" max="100"></progress>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" :disabled="isUploading" @click="isUploadModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!selectedFile || isUploading"
            :loading="isUploading"
            @click="handleUploadFile"
          >
            Unggah Sekarang
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL 3: CETAK TANDA TERIMA (TT-SPMB) ==================== -->
    <BaseModal
      v-model="isPrintReceiptOpen"
      title="Cetak Tanda Terima Pendaftaran (TT-SPMB)"
      size="md"
    >
      <div class="p-6 bg-base-100 border-2 border-dashed border-base-300 rounded-2xl shadow-sm text-base-content text-xs font-sans space-y-4">
        <!-- Kop TT -->
        <div class="flex items-center justify-between border-b border-base-200 pb-3">
          <div class="flex items-center gap-3">
            <img :src="logoQomaruddin" alt="Logo" class="w-10 h-10 object-contain" />
            <div>
              <h4 class="font-bold text-xs uppercase tracking-wide text-base-content">Pondok Pesantren Qomaruddin</h4>
              <p class="text-[10px] text-base-content/60">Bukti Tanda Terima Pendaftaran (TT-SPMB)</p>
            </div>
          </div>
          <BaseBadge variant="success" size="sm" class="font-bold">TERCATAT</BaseBadge>
        </div>

        <!-- Rincian -->
        <div class="bg-base-200/50 p-4 rounded-xl space-y-2 font-mono text-xs border border-base-300">
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">No. Registrasi:</span>
            <strong class="text-primary font-bold text-sm">{{ currentApplicant.no_registrasi }}</strong>
          </div>
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">Nama Santri:</span>
            <strong class="text-base-content font-sans">{{ currentApplicant.nama_lengkap }}</strong>
          </div>
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">Sekolah Pilihan:</span>
            <span class="text-base-content font-sans font-medium">{{ currentApplicant.sekolah_tujuan }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">Gelombang:</span>
            <span class="text-base-content font-sans">{{ currentApplicant.gelombang }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">Status Verifikasi:</span>
            <BaseBadge variant="success" size="xs" class="font-bold">{{ currentApplicant.status_pendaftaran }}</BaseBadge>
          </div>
        </div>

        <div class="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-700 dark:text-amber-300">
          <strong>Perhatian:</strong> Simpan lembar Tanda Terima (TT-SPMB) ini untuk dibawa saat verifikasi fisik & pelaksanaan tes seleksi santri baru.
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isPrintReceiptOpen = false">
            Tutup
          </BaseButton>
          <BaseButton variant="primary" size="sm" @click="() => window.print()">
            <template #icon-left>
              <Printer class="w-4 h-4" />
            </template>
            Cetak Tanda Terima
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL 4: GANTI PASSWORD ==================== -->
    <BaseModal
      v-model="isChangePasswordModalOpen"
      title="Ganti Kata Sandi Akun"
      size="sm"
    >
      <div class="space-y-4 py-1">
        <p class="text-xs text-base-content/70">
          Ubah kata sandi untuk akun santri <strong>{{ currentApplicant.nama_lengkap }}</strong> ({{ currentApplicant.no_registrasi }}).
        </p>

        <div v-if="passwordError" class="p-3 bg-error/10 border border-error/20 text-error rounded-xl text-xs flex items-center gap-2">
          <AlertTriangle class="w-4 h-4 shrink-0" />
          <span>{{ passwordError }}</span>
        </div>

        <BaseInput
          v-model="passwordForm.passwordLama"
          type="password"
          label="Kata Sandi Saat Ini *"
          placeholder="Masukkan sandi saat ini"
          required
        />

        <BaseInput
          v-model="passwordForm.passwordBaru"
          type="password"
          label="Kata Sandi Baru *"
          placeholder="Minimal 6 karakter"
          required
        />

        <BaseInput
          v-model="passwordForm.konfirmasiPassword"
          type="password"
          label="Konfirmasi Kata Sandi Baru *"
          placeholder="Ulangi sandi baru"
          required
        />
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" :disabled="isSavingPassword" @click="isChangePasswordModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :loading="isSavingPassword"
            @click="handleChangePassword"
          >
            <template #icon-left>
              <KeyRound class="w-4 h-4" />
            </template>
            Simpan Kata Sandi
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
