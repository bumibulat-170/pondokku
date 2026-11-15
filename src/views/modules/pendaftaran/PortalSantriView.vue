<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import logoQomaruddin from '@/assets/images/Logo_Qomaruddin.png'
import {
  BaseModal,
  BaseButton,
  BaseInput,
  BaseSelect,
} from '@/components/base'
import {
  Menu,
  X,
  Gauge,
  FileText,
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
  ChevronDown,
  User,
  ShieldCheck,
  Check,
  Calendar,
  Phone,
  AlertCircle,
  FolderCheck,
  Building,
  Save,
  Download,
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()

// Sidebar Collapse State
const isSidebarOpen = ref(true)
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}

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

// Modals State
const isPreviewModalOpen = ref(false)
const selectedDocForPreview = ref(null)

const isUploadModalOpen = ref(false)
const selectedDocForUpload = ref(null)
const selectedFile = ref(null)
const isUploading = ref(false)
const uploadProgress = ref(0)

const isPrintReceiptOpen = ref(false)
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
</script>

<template>
  <div class="min-h-screen bg-[#f3f6f9] dark:bg-base-300 font-sans text-base-content antialiased flex flex-col">
    <!-- ==================== 1. TOP NAVBAR (MATCHING SCREENSHOT) ==================== -->
    <header class="bg-[#0e3a6c] text-white h-14 sm:h-16 flex items-center justify-between px-4 sm:px-6 z-40 sticky top-0 shadow-md">
      <!-- Left: Logo & Brand -->
      <div class="flex items-center gap-4">
        <router-link to="/pendaftaran" class="flex items-center gap-2.5 group">
          <img :src="logoQomaruddin" alt="Logo" class="w-8 h-8 sm:w-9 sm:h-9 object-contain" />
          <div class="leading-tight">
            <span class="font-black text-sm sm:text-base tracking-wide block uppercase text-white">
              SPMB
            </span>
            <span class="text-[10px] sm:text-[11px] text-white/80 font-medium block -mt-0.5">
              Pondok Pesantren Qomaruddin
            </span>
          </div>
        </router-link>

        <!-- Sidebar Toggle Hamburger Button -->
        <button
          type="button"
          class="btn btn-ghost btn-square btn-sm text-white/90 hover:text-white hover:bg-white/10 ml-2"
          title="Toggle Menu Samping"
          @click="toggleSidebar"
        >
          <Menu class="w-5 h-5" />
        </button>
      </div>

      <!-- Right: User Avatar & Switcher -->
      <div class="flex items-center gap-3">
        <!-- Theme Toggle -->
        <button
          type="button"
          class="btn btn-ghost btn-circle btn-sm text-white/80 hover:text-white hover:bg-white/10"
          title="Toggle Dark/Light Mode"
          @click="appStore.toggleTheme"
        >
          <Sun v-if="appStore.currentTheme === 'dark'" class="w-4 h-4 text-warning" />
          <Moon v-else class="w-4 h-4 text-white" />
        </button>

        <!-- User Profile Dropdown -->
        <div class="dropdown dropdown-end">
          <button
            tabindex="0"
            type="button"
            class="flex items-center gap-2.5 py-1.5 px-2 rounded-xl hover:bg-white/10 transition-colors text-left"
          >
            <div class="w-8 h-8 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs shrink-0 ring-1 ring-white/30">
              <User class="w-4 h-4" />
            </div>
            <span class="text-xs sm:text-sm font-semibold text-white hidden md:inline truncate max-w-[180px]">
              {{ currentApplicant.nama_lengkap }}
            </span>
            <ChevronDown class="w-3.5 h-3.5 opacity-70 hidden sm:inline" />
          </button>
          <ul
            tabindex="0"
            class="dropdown-content menu z-50 p-2 shadow-2xl bg-base-100 text-base-content rounded-2xl w-64 border border-base-200 text-xs space-y-1 mt-2"
          >
            <li class="menu-title px-2 py-1 text-[10px] text-base-content/50 uppercase font-bold">
              Calon Santri Terhubung
            </li>
            <li class="px-2 py-1.5 bg-base-200 rounded-xl mb-1">
              <span class="font-bold text-xs">{{ currentApplicant.nama_lengkap }}</span>
              <span class="font-mono text-[10px] text-base-content/60">{{ currentApplicant.no_registrasi }}</span>
            </li>
            <li class="menu-title px-2 py-1 text-[10px] text-base-content/50 uppercase font-bold">
              Ganti Akun Demo
            </li>
            <li v-for="demo in demoAccounts" :key="demo.no_registrasi">
              <button
                type="button"
                :class="['flex justify-between items-center py-2 px-3 rounded-xl', currentApplicant.no_registrasi === demo.no_registrasi ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-base-200']"
                @click="switchDemo(demo)"
              >
                <span>{{ demo.nama_lengkap }}</span>
                <span class="badge badge-xs" :class="demo.status_pendaftaran === 'DITERIMA' ? 'badge-success text-white' : 'badge-warning'">
                  {{ demo.status_text }}
                </span>
              </button>
            </li>
            <li class="border-t border-base-200 my-1"></li>
            <li>
              <button
                type="button"
                class="flex items-center gap-2 py-2 px-3 text-error hover:bg-error/10 rounded-xl font-medium"
                @click="handleLogout"
              >
                <LogOut class="w-4 h-4" />
                <span>Keluar dari Portal</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </header>

    <!-- ==================== 2. LAYOUT BODY (SIDEBAR + MAIN CONTENT) ==================== -->
    <div class="flex-1 flex max-w-full overflow-hidden">
      <!-- Left Sidebar (Matching Screenshot) -->
      <aside
        :class="[
          'bg-base-100 border-r border-base-300 transition-all duration-300 z-30 shrink-0 flex flex-col',
          isSidebarOpen ? 'w-56 sm:w-60' : 'w-0 -translate-x-full sm:translate-x-0 sm:w-16'
        ]"
      >
        <div class="p-3.5 space-y-4">
          <span
            v-if="isSidebarOpen"
            class="text-[11px] font-bold text-base-content/50 uppercase tracking-wider px-3 block"
          >
            MENU UTAMA
          </span>

          <nav class="space-y-1">
            <!-- 1. Beranda -->
            <button
              type="button"
              :class="[
                'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all text-left',
                activeMenu === 'beranda'
                  ? 'bg-[#e6f0fa] dark:bg-primary/20 text-[#0e3a6c] dark:text-primary border-l-4 border-[#0e3a6c] dark:border-primary font-bold'
                  : 'text-base-content/75 hover:bg-base-200 hover:text-base-content'
              ]"
              title="Beranda Dashboard"
              @click="activeMenu = 'beranda'"
            >
              <Gauge class="w-4 h-4 shrink-0" />
              <span v-if="isSidebarOpen">Beranda</span>
            </button>

            <!-- 2. Lengkapi Data -->
            <button
              type="button"
              :class="[
                'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all text-left',
                activeMenu === 'lengkapi-data'
                  ? 'bg-[#e6f0fa] dark:bg-primary/20 text-[#0e3a6c] dark:text-primary border-l-4 border-[#0e3a6c] dark:border-primary font-bold'
                  : 'text-base-content/75 hover:bg-base-200 hover:text-base-content'
              ]"
              title="Lengkapi Data & Berkas"
              @click="activeMenu = 'lengkapi-data'"
            >
              <FileText class="w-4 h-4 shrink-0" />
              <span v-if="isSidebarOpen">Lengkapi Data</span>
            </button>

            <!-- 3. Pengumuman -->
            <button
              type="button"
              :class="[
                'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all text-left',
                activeMenu === 'pengumuman'
                  ? 'bg-[#e6f0fa] dark:bg-primary/20 text-[#0e3a6c] dark:text-primary border-l-4 border-[#0e3a6c] dark:border-primary font-bold'
                  : 'text-base-content/75 hover:bg-base-200 hover:text-base-content'
              ]"
              title="Pengumuman & Jadwal"
              @click="activeMenu = 'pengumuman'"
            >
              <Megaphone class="w-4 h-4 shrink-0" />
              <span v-if="isSidebarOpen">Pengumuman</span>
            </button>
          </nav>
        </div>
      </aside>

      <!-- Main Content Container -->
      <main class="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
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
            class="p-4 bg-success text-success-content rounded-xl shadow-lg flex items-center gap-3 text-xs sm:text-sm font-semibold"
          >
            <CheckCircle2 class="w-5 h-5 shrink-0" />
            <span>{{ toastMessage }}</span>
          </div>
        </transition>

        <!-- ==================== VIEW 1: BERANDA (PERSIS SESUAI SCREENSHOT) ==================== -->
        <section v-if="activeMenu === 'beranda'" class="space-y-6">
          <!-- Top Title & Breadcrumb -->
          <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-1">
            <div class="flex items-baseline gap-2">
              <h2 class="text-xl sm:text-2xl font-black text-base-content tracking-tight">
                Dashboard
              </h2>
              <span class="text-sm sm:text-base text-base-content/50 font-normal">
                Welcome
              </span>
            </div>

            <!-- Breadcrumbs -->
            <div class="text-xs text-base-content/60 flex items-center gap-1.5">
              <span>Dashboard</span>
              <span>&gt;</span>
              <span class="font-medium text-base-content/80">Welcome</span>
            </div>
          </div>

          <!-- CARD 1: SELAMAT DATANG BANNER (Matching Screenshot) -->
          <div class="bg-base-100 rounded-xl border border-base-300 p-5 sm:p-6 shadow-2xs">
            <h3 class="text-sm sm:text-base font-bold text-base-content leading-relaxed">
              Selamat Datang di <strong>SPMB Pondok Pesantren Qomaruddin</strong>
            </h3>
          </div>

          <!-- CARD 2: STATUS PENDAFTARAN (Matching Screenshot) -->
          <div class="bg-base-100 rounded-xl border border-base-300 shadow-2xs overflow-hidden">
            <div class="px-5 py-3.5 border-b border-base-200 font-bold text-xs sm:text-sm text-base-content">
              Status Pendaftaran
            </div>
            <div class="p-5 sm:p-6">
              <div
                v-if="currentApplicant.status_pendaftaran === 'DITERIMA'"
                class="flex items-center gap-2.5 text-success font-bold text-sm sm:text-base"
              >
                <CheckCircle2 class="w-5 h-5 text-success shrink-0" />
                <span>Selamat! Kamu telah DITERIMA di Pondok Pesantren Qomaruddin.</span>
              </div>
              <div
                v-else
                class="flex items-center gap-2.5 text-warning font-bold text-sm sm:text-base"
              >
                <Clock class="w-5 h-5 text-warning shrink-0" />
                <span>Berkas pendaftaran sedang dalam proses verifikasi panitia SPMB Pondok Pesantren Qomaruddin.</span>
              </div>
            </div>
          </div>

          <!-- CARD 3: STATUS PENGISIAN DATA (Matching Screenshot) -->
          <div class="bg-base-100 rounded-xl border border-base-300 shadow-2xs overflow-hidden">
            <div class="px-5 py-3.5 border-b border-base-200 font-bold text-xs sm:text-sm text-base-content">
              Status Pengisian Data
            </div>
            <div class="p-5 sm:p-6 space-y-4">
              <!-- Count & Percentage -->
              <div class="flex items-baseline justify-between">
                <span class="text-xs sm:text-sm text-base-content/75 font-medium">
                  {{ currentApplicant.status_isian.terisi }} dari {{ currentApplicant.status_isian.total }} isian wajib terisi
                </span>
                <span class="text-2xl sm:text-3xl font-black text-[#13558f] dark:text-primary">
                  {{ currentApplicant.status_isian.persen }}%
                </span>
              </div>

              <!-- Solid Teal/Blue Progress Bar -->
              <div class="w-full bg-base-200 rounded-full h-3.5 overflow-hidden">
                <div
                  class="bg-[#1b75bb] h-full transition-all duration-700 rounded-full"
                  :style="{ width: `${currentApplicant.status_isian.persen}%` }"
                ></div>
              </div>

              <p class="text-xs text-base-content/60 leading-relaxed">
                Persentase mengikuti isian wajib pada formulir pendaftaran. Simpan perubahan agar status pengisian diperbarui.
              </p>

              <!-- Action Buttons (Exact Match: Lengkapi Data & Cetak Tanda Terima) -->
              <div class="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  class="btn btn-sm bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none rounded-lg px-4 gap-2 font-medium text-xs shadow-2xs"
                  @click="activeMenu = 'lengkapi-data'"
                >
                  <SquarePen class="w-3.5 h-3.5" />
                  <span>Lengkapi Data</span>
                </button>

                <button
                  type="button"
                  class="btn btn-sm bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none rounded-lg px-4 gap-2 font-medium text-xs shadow-2xs"
                  @click="isPrintReceiptOpen = true"
                >
                  <Printer class="w-3.5 h-3.5" />
                  <span>Cetak Tanda Terima</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== VIEW 2: LENGKAPI DATA & BERKAS PERSYARATAN ==================== -->
        <section v-else-if="activeMenu === 'lengkapi-data'" class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-1">
            <div>
              <h2 class="text-xl sm:text-2xl font-black text-base-content tracking-tight">
                Lengkapi Data Pendaftaran
              </h2>
              <p class="text-xs text-base-content/60 mt-0.5">
                Pastikan data kependudukan dan scan berkas persyaratan sudah benar.
              </p>
            </div>

            <!-- Breadcrumbs -->
            <div class="text-xs text-base-content/60 flex items-center gap-1.5">
              <span>Dashboard</span>
              <span>&gt;</span>
              <span class="font-medium text-base-content/80">Lengkapi Data</span>
            </div>
          </div>

          <!-- Subtab Navigation -->
          <div class="tabs tabs-boxed bg-base-100 border border-base-300 p-1.5 rounded-xl gap-1">
            <button
              type="button"
              :class="['tab rounded-lg font-medium text-xs transition-all gap-1.5', activeLengkapiSubtab === 'berkas' ? 'tab-active bg-[#13558f] text-white' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'berkas'"
            >
              <FolderCheck class="w-3.5 h-3.5" />
              <span>Berkas Persyaratan Digital</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-lg font-medium text-xs transition-all gap-1.5', activeLengkapiSubtab === 'identitas' ? 'tab-active bg-[#13558f] text-white' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'identitas'"
            >
              <User class="w-3.5 h-3.5" />
              <span>Identitas Santri</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-lg font-medium text-xs transition-all gap-1.5', activeLengkapiSubtab === 'alamat' ? 'tab-active bg-[#13558f] text-white' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'alamat'"
            >
              <Building class="w-3.5 h-3.5" />
              <span>Alamat & Domisili</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-lg font-medium text-xs transition-all gap-1.5', activeLengkapiSubtab === 'wali' ? 'tab-active bg-[#13558f] text-white' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'wali'"
            >
              <Users class="w-3.5 h-3.5" />
              <span>Orang Tua & Wali</span>
            </button>
          </div>

          <!-- SUBTAB 1: TABEL BERKAS PERSYARATAN (MATCHING PREVIOUS SCREENSHOT) -->
          <div v-show="activeLengkapiSubtab === 'berkas'" class="bg-base-100 rounded-xl border border-base-300 shadow-2xs overflow-hidden">
            <div class="p-5 border-b border-base-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                <h3 class="font-bold text-sm sm:text-base text-base-content">
                  IV. BERKAS PERSYARATAN & DOKUMEN DIGITAL
                </h3>
              </div>
              <span class="badge badge-sm badge-success text-white font-semibold self-start sm:self-center">
                5 Dokumen Terdaftar
              </span>
            </div>

            <div class="overflow-x-auto">
              <table class="table w-full text-xs">
                <thead class="bg-base-200/80 text-base-content uppercase font-bold text-[11px] border-b border-base-300">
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
                  <tr v-for="doc in currentApplicant.documents" :key="doc.id" class="hover:bg-base-200/40 transition-colors">
                    <td class="text-center font-mono font-bold">{{ doc.no }}</td>
                    <td>
                      <div class="flex items-start gap-2.5">
                        <div class="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                          <FileText class="w-4 h-4" />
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
                      <span class="badge badge-success badge-sm text-white font-bold gap-1 py-2.5">
                        <Check class="w-3 h-3" />
                        {{ doc.status }}
                      </span>
                    </td>
                    <td>
                      <div class="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          class="btn btn-xs btn-ghost btn-square text-primary hover:bg-primary/10"
                          title="Lihat Pratinjau Dokumen"
                          @click="openPreview(doc)"
                        >
                          <Eye class="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          class="btn btn-xs bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none gap-1 rounded-lg font-semibold"
                          title="Ganti Berkas"
                          @click="openUpload(doc)"
                        >
                          <Upload class="w-3 h-3" />
                          <span>Ganti</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- SUBTAB 2: IDENTITAS SANTRI -->
          <div v-show="activeLengkapiSubtab === 'identitas'" class="bg-base-100 rounded-xl border border-base-300 p-6 space-y-5">
            <h3 class="font-bold text-sm text-base-content border-b border-base-200 pb-2">
              Identitas Pribadi Calon Santri
            </h3>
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
              <button
                type="button"
                class="btn btn-sm bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none gap-2 rounded-lg font-medium text-xs"
                @click="handleSaveData"
              >
                <Save class="w-3.5 h-3.5" />
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </div>

          <!-- SUBTAB 3: ALAMAT & DOMISILI -->
          <div v-show="activeLengkapiSubtab === 'alamat'" class="bg-base-100 rounded-xl border border-base-300 p-6 space-y-5">
            <h3 class="font-bold text-sm text-base-content border-b border-base-200 pb-2">
              Alamat Domisili Tempat Tinggal
            </h3>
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
              <button
                type="button"
                class="btn btn-sm bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none gap-2 rounded-lg font-medium text-xs"
                @click="handleSaveData"
              >
                <Save class="w-3.5 h-3.5" />
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </div>

          <!-- SUBTAB 4: ORANG TUA & WALI -->
          <div v-show="activeLengkapiSubtab === 'wali'" class="bg-base-100 rounded-xl border border-base-300 p-6 space-y-5">
            <h3 class="font-bold text-sm text-base-content border-b border-base-200 pb-2">
              Data Orang Tua & Kontak Wali
            </h3>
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
              <button
                type="button"
                class="btn btn-sm bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none gap-2 rounded-lg font-medium text-xs"
                @click="handleSaveData"
              >
                <Save class="w-3.5 h-3.5" />
                <span>Simpan Perubahan</span>
              </button>
            </div>
          </div>
        </section>

        <!-- ==================== VIEW 3: PENGUMUMAN ==================== -->
        <section v-else-if="activeMenu === 'pengumuman'" class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-1">
            <div>
              <h2 class="text-xl sm:text-2xl font-black text-base-content tracking-tight">
                Pengumuman & Agenda SPMB
              </h2>
              <p class="text-xs text-base-content/60 mt-0.5">
                Informasi jadwal pelaksanaan tes seleksi, wawancara, dan registrasi ulang.
              </p>
            </div>

            <!-- Breadcrumbs -->
            <div class="text-xs text-base-content/60 flex items-center gap-1.5">
              <span>Dashboard</span>
              <span>&gt;</span>
              <span class="font-medium text-base-content/80">Pengumuman</span>
            </div>
          </div>

          <div class="space-y-4">
            <div class="bg-base-100 rounded-xl border border-base-300 p-6 shadow-2xs space-y-3">
              <div class="flex items-center gap-2">
                <span class="badge badge-success text-white badge-sm font-bold">Resmi</span>
                <span class="text-xs text-base-content/60 font-mono">15 November 2026</span>
              </div>
              <h3 class="text-base font-bold text-base-content">
                Hasil Seleksi Berkas Calon Santri Gelombang Inden 2027/2028
              </h3>
              <p class="text-xs text-base-content/75 leading-relaxed">
                Alhamdulillah, pendaftaran Ananda <strong>{{ currentApplicant.nama_lengkap }}</strong> telah dinyatakan <strong>DITERIMA</strong> pada Pondok Pesantren Qomaruddin. Silakan unduh dan cetak Bukti Tanda Terima (TT-SPMB) untuk dibawa saat tes fisik dan daftar ulang.
              </p>
            </div>

            <div class="bg-base-100 rounded-xl border border-base-300 p-6 shadow-2xs space-y-3">
              <div class="flex items-center gap-2">
                <span class="badge badge-primary text-white badge-sm font-bold">Jadwal</span>
                <span class="text-xs text-base-content/60 font-mono">20 Desember 2026</span>
              </div>
              <h3 class="text-base font-bold text-base-content">
                Pelaksanaan Ujian Masuk & Wawancara Santri / Wali
              </h3>
              <p class="text-xs text-base-content/75 leading-relaxed">
                Tes kemampuan baca Al-Qur'an dan wawancara komitmen wali santri dilaksanakan bertempat di Gedung Pusat SPMB Pondok Pesantren Qomaruddin Sampurnan Bungah Gresik pukul 08.00 WIB s.d selesai.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>

    <!-- ==================== MODAL 1: PREVIEW DOKUMEN ==================== -->
    <BaseModal
      v-model="isPreviewModalOpen"
      :title="`Pratinjau: ${selectedDocForPreview?.name || 'Dokumen'}`"
      size="md"
    >
      <div v-if="selectedDocForPreview" class="space-y-4 py-2">
        <div class="p-3 bg-base-200/60 rounded-xl flex items-center justify-between text-xs">
          <div>
            <div class="font-bold text-base-content">{{ selectedDocForPreview.fileName }}</div>
            <div class="text-[11px] text-base-content/60">{{ selectedDocForPreview.category }} • {{ selectedDocForPreview.format }}</div>
          </div>
          <span class="badge badge-success badge-sm text-white font-bold">Valid & Terverifikasi</span>
        </div>

        <div class="p-8 rounded-2xl bg-base-100 border border-base-300 shadow-inner flex flex-col items-center justify-center min-h-[180px] text-center space-y-2">
          <FolderCheck class="w-12 h-12 text-[#13558f]" />
          <h4 class="font-bold text-sm text-base-content">{{ selectedDocForPreview.name }}</h4>
          <p class="text-xs text-base-content/60 max-w-xs">
            Dokumen resmi tersimpan aman di server SPMB Pondok Pesantren Qomaruddin.
          </p>
        </div>
      </div>
      <template #footer>
        <div class="flex justify-end">
          <button
            type="button"
            class="btn btn-sm bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none rounded-lg text-xs"
            @click="isPreviewModalOpen = false"
          >
            Tutup
          </button>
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
        <div class="p-3 bg-base-200/60 rounded-xl text-xs space-y-1">
          <span class="text-base-content/60 font-semibold uppercase text-[10px] block">Ketentuan Berkas:</span>
          <p class="text-base-content/80">
            Format yang didukung: <strong>PDF, JPG, PNG</strong>. Maksimal ukuran file <strong>2 MB</strong>.
          </p>
        </div>

        <!-- File Picker -->
        <div class="border-2 border-dashed border-base-300 hover:border-[#13558f] p-6 rounded-2xl text-center space-y-3 bg-base-100 transition-colors">
          <Upload class="w-10 h-10 text-[#13558f] mx-auto" />
          <div>
            <label class="btn btn-sm bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none rounded-lg cursor-pointer text-xs">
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
          <div v-if="selectedFile" class="p-2 bg-success/10 text-success rounded-lg font-mono text-xs">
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
          <button
            type="button"
            class="btn btn-sm bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none rounded-lg text-xs"
            :disabled="!selectedFile || isUploading"
            @click="handleUploadFile"
          >
            Unggah Sekarang
          </button>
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
          <span class="badge badge-success badge-sm text-white font-bold">TERCATAT</span>
        </div>

        <!-- Rincian -->
        <div class="bg-base-200/50 p-4 rounded-xl space-y-2 font-mono text-xs">
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">No. Registrasi:</span>
            <strong class="text-[#13558f] font-bold text-sm">{{ currentApplicant.no_registrasi }}</strong>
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
            <span class="badge badge-success badge-xs text-white font-bold">{{ currentApplicant.status_pendaftaran }}</span>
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
          <button
            type="button"
            class="btn btn-sm bg-[#13558f] hover:bg-[#0e3a6c] text-white border-none rounded-lg text-xs gap-1.5"
            @click="() => window.print()"
          >
            <Printer class="w-3.5 h-3.5" />
            <span>Cetak Tanda Terima</span>
          </button>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
