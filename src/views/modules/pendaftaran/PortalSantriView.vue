<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import logoQomaruddin from '@/assets/images/Logo_Qomaruddin.png'
import {
  BaseCard,
  BaseButton,
  BaseInput,
  BaseBadge,
  BaseModal,
} from '@/components/base'
import {
  User,
  Users,
  FileText,
  Upload,
  Printer,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileCheck,
  FolderCheck,
  Phone,
  Eye,
  LogOut,
  Sun,
  Moon,
  ArrowLeft,
  Calendar,
  Building,
  GraduationCap,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Check,
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()

// Mock list of registered student accounts for simulation
const mockApplicants = [
  {
    id: 'reg-2026-001',
    nama_lengkap: 'AQILAH PUTRI ASY SYIFAH',
    no_registrasi: 'REG2026001',
    nik: '3525106606130002',
    nisn: '3130003981',
    nomor_kk: '3525100207130011',
    jenis_kelamin: 'P',
    tempat_lahir: 'GRESIK',
    tanggal_lahir: '26/06/2013',
    anak_ke: 1,
    alamat: 'JL. ABDUL ROCHIM 2/4 RT 02 RW 01',
    desa: 'Yosowilangun',
    kecamatan: 'Manyar',
    kabupaten: 'Gresik',
    sekolah_asal: 'SD NU NURUL ISHLAH',
    sekolah_tujuan: 'MTs Assa\'adah II',
    gelombang: 'Gelombang Inden 2027/2028',
    nama_ayah: 'PUJIANTO',
    nama_ibu: 'SITI ANISA SARI',
    telepon_wali: '083830250483',
    status_verifikasi: 'MENUNGGU',
    tanggal_daftar: '27/01/2026',
    documents: [
      {
        id: 'doc-kk',
        name: 'Kartu Keluarga (KK)',
        category: 'Dokumen Kependudukan',
        fileName: 'KK_3525100207130011.pdf',
        format: 'PDF (840 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '27/01/2026',
      },
      {
        id: 'doc-akta',
        name: 'Akta Kelahiran Calon Santri',
        category: 'Dokumen Kependudukan',
        fileName: 'AKTA_AQILAH_PUTRI_ASY_SYIFAH.pdf',
        format: 'PDF (1.1 MB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '27/01/2026',
      },
      {
        id: 'doc-skl',
        name: 'Ijazah / Surat Keterangan Lulus (SKL)',
        category: 'Dokumen Akademik Asal',
        fileName: 'SKL_SD_NU_NURUL_ISHLAH.pdf',
        format: 'PDF (650 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '27/01/2026',
      },
      {
        id: 'doc-foto',
        name: 'Pas Foto 3x4 Calon Santri',
        category: 'Foto Formal Berwarna',
        fileName: 'FOTO_3525106606130002.jpg',
        format: 'JPG (420 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '27/01/2026',
      },
      {
        id: 'doc-pembayaran',
        name: 'Bukti Pembayaran & Formulir Online',
        category: 'Arsip Pendaftaran',
        fileName: 'Formulir_Resmi_SPMB.pdf',
        format: 'URL / PDF (Google Drive Dokumen)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '27/01/2026',
      },
    ],
  },
  {
    id: 'reg-2026-002',
    nama_lengkap: 'NUR ANDINI AZZAHRAH',
    no_registrasi: 'REG2026002',
    nik: '3525094405140001',
    nisn: '0146657897',
    nomor_kk: '3525090708140002',
    jenis_kelamin: 'P',
    tempat_lahir: 'GRESIK',
    tanggal_lahir: '04/05/2014',
    anak_ke: 1,
    alamat: 'Petiyin RT 06 RW 08',
    desa: 'Wadeng',
    kecamatan: 'Sidayu',
    kabupaten: 'Gresik',
    sekolah_asal: 'SDN 272 GRESIK',
    sekolah_tujuan: 'MTs Assa\'adah II',
    gelombang: 'Gelombang Inden 2027/2028',
    nama_ayah: 'MAS EKO HARIYANTO',
    nama_ibu: 'FATMAWATI',
    telepon_wali: '081234567891',
    status_verifikasi: 'TERVERIFIKASI',
    tanggal_daftar: '28/01/2026',
    documents: [
      {
        id: 'doc-kk',
        name: 'Kartu Keluarga (KK)',
        category: 'Dokumen Kependudukan',
        fileName: 'KK_3525090708140002.pdf',
        format: 'PDF (920 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '28/01/2026',
      },
      {
        id: 'doc-akta',
        name: 'Akta Kelahiran Calon Santri',
        category: 'Dokumen Kependudukan',
        fileName: 'AKTA_NUR_ANDINI.pdf',
        format: 'PDF (1.2 MB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '28/01/2026',
      },
      {
        id: 'doc-skl',
        name: 'Ijazah / Surat Keterangan Lulus (SKL)',
        category: 'Dokumen Akademik Asal',
        fileName: 'SKL_SDN_272.pdf',
        format: 'PDF (710 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '28/01/2026',
      },
      {
        id: 'doc-foto',
        name: 'Pas Foto 3x4 Calon Santri',
        category: 'Foto Formal Berwarna',
        fileName: 'FOTO_ANDINI.jpg',
        format: 'JPG (390 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '28/01/2026',
      },
      {
        id: 'doc-pembayaran',
        name: 'Bukti Pembayaran & Formulir Online',
        category: 'Arsip Pendaftaran',
        fileName: 'Bukti_Transfer_SPMB.pdf',
        format: 'PDF (450 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '28/01/2026',
      },
    ],
  },
  {
    id: 'reg-2026-005',
    nama_lengkap: 'ACHMAD DANI SAPUTRA',
    no_registrasi: 'REG2026005',
    nik: '3525062208130001',
    nisn: '0139987211',
    nomor_kk: '3525061109130005',
    jenis_kelamin: 'L',
    tempat_lahir: 'GRESIK',
    tanggal_lahir: '22/08/2013',
    anak_ke: 2,
    alamat: 'Jl. Pemuda No. 45',
    desa: 'Dukunanyar',
    kecamatan: 'Dukun',
    kabupaten: 'Gresik',
    sekolah_asal: 'MI Tarbiyatul Islamiyah',
    sekolah_tujuan: 'SMP Assa\'adah',
    gelombang: 'Gelombang Inden 2027/2028',
    nama_ayah: 'SUDARMANTO',
    nama_ibu: 'KASANAH',
    telepon_wali: '081345678901',
    status_verifikasi: 'MENUNGGU',
    tanggal_daftar: '30/01/2026',
    documents: [
      {
        id: 'doc-kk',
        name: 'Kartu Keluarga (KK)',
        category: 'Dokumen Kependudukan',
        fileName: 'KK_3525061109130005.pdf',
        format: 'PDF (780 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '30/01/2026',
      },
      {
        id: 'doc-akta',
        name: 'Akta Kelahiran Calon Santri',
        category: 'Dokumen Kependudukan',
        fileName: 'AKTA_DANI.pdf',
        format: 'PDF (890 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '30/01/2026',
      },
      {
        id: 'doc-skl',
        name: 'Ijazah / Surat Keterangan Lulus (SKL)',
        category: 'Dokumen Akademik Asal',
        fileName: '',
        format: 'PDF / JPG (Maks 2 MB)',
        status: 'Belum Diunggah',
        isUploaded: false,
        uploadDate: '-',
      },
      {
        id: 'doc-foto',
        name: 'Pas Foto 3x4 Calon Santri',
        category: 'Foto Formal Berwarna',
        fileName: 'FOTO_DANI.jpg',
        format: 'JPG (350 KB)',
        status: 'Terunggah',
        isUploaded: true,
        uploadDate: '30/01/2026',
      },
      {
        id: 'doc-pembayaran',
        name: 'Bukti Pembayaran & Formulir Online',
        category: 'Arsip Pendaftaran',
        fileName: '',
        format: 'PDF / JPG (Maks 2 MB)',
        status: 'Belum Diunggah',
        isUploaded: false,
        uploadDate: '-',
      },
    ],
  },
]

// Auth State
const isLoggedIn = ref(true) // Defaults to true for immediate interactive frontend exploration
const currentApplicant = ref({ ...mockApplicants[0] })
const loginInput = reactive({
  identifier: 'REG2026001',
  pin: 'SPMB2026',
})
const loginError = ref('')

// Tabs: 'berkas' | 'biodata' | 'jadwal'
const activeTab = ref('berkas')

// Modals
const isPreviewModalOpen = ref(false)
const selectedDocForPreview = ref(null)

const isUploadModalOpen = ref(false)
const selectedDocForUpload = ref(null)
const selectedFile = ref(null)
const uploadProgress = ref(0)
const isUploading = ref(false)

const isPrintReceiptOpen = ref(false)

// Select / switch applicant for demo
const switchApplicant = (applicant) => {
  currentApplicant.value = JSON.parse(JSON.stringify(applicant))
  isLoggedIn.value = true
}

const handleLogin = () => {
  loginError.value = ''
  const q = loginInput.identifier.trim().toLowerCase()
  const found = mockApplicants.find(
    (a) => a.no_registrasi.toLowerCase() === q || a.nik === q
  )
  if (found) {
    currentApplicant.value = JSON.parse(JSON.stringify(found))
    isLoggedIn.value = true
  } else {
    loginError.value = 'Nomor registrasi atau NIK tidak ditemukan. Gunakan demo akun di bawah.'
  }
}

const handleLogout = () => {
  isLoggedIn.value = false
}

// Document actions
const openPreview = (doc) => {
  selectedDocForPreview.value = doc
  isPreviewModalOpen.value = true
}

const openUploadModal = (doc) => {
  selectedDocForUpload.value = doc
  selectedFile.value = null
  uploadProgress.value = 0
  isUploadModalOpen.value = true
}

const onFileSelected = (event) => {
  const file = event.target.files[0]
  if (file) {
    selectedFile.value = file
  }
}

const executeUpload = () => {
  if (!selectedFile.value || !selectedDocForUpload.value) return
  isUploading.value = true
  uploadProgress.value = 20

  const interval = setInterval(() => {
    uploadProgress.value += 20
    if (uploadProgress.value >= 100) {
      clearInterval(interval)
      // Update doc in current applicant
      const doc = currentApplicant.value.documents.find(
        (d) => d.id === selectedDocForUpload.value.id
      )
      if (doc) {
        doc.fileName = selectedFile.value.name
        doc.format = `${selectedFile.value.name.split('.').pop().toUpperCase()} (${Math.round(selectedFile.value.size / 1024)} KB)`
        doc.status = 'Terunggah'
        doc.isUploaded = true
        doc.uploadDate = new Date().toLocaleDateString('id-ID')
      }
      isUploading.value = false
      isUploadModalOpen.value = false
    }
  }, 250)
}

// Progress calculation
const uploadedDocsCount = computed(() => {
  return currentApplicant.value.documents.filter((d) => d.isUploaded).length
})

const uploadPercentage = computed(() => {
  const total = currentApplicant.value.documents.length
  return total > 0 ? Math.round((uploadedDocsCount.value / total) * 100) : 0
})
</script>

<template>
  <div class="min-h-screen bg-base-200/50 font-sans text-base-content antialiased pb-16">
    <!-- Top Global Header -->
    <header class="bg-base-100 border-b border-base-300 sticky top-0 z-30 shadow-2xs">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <router-link to="/pendaftaran" class="flex items-center gap-3 group">
            <img :src="logoQomaruddin" alt="Logo Pondok" class="w-10 h-10 object-contain drop-shadow-xs" />
            <div>
              <h1 class="font-bold text-sm sm:text-base leading-tight group-hover:text-primary transition-colors">
                Portal Calon Santri
              </h1>
              <p class="text-[11px] text-base-content/60">
                Pondok Pesantren Qomaruddin Bungah Gresik
              </p>
            </div>
          </router-link>
        </div>

        <div class="flex items-center gap-2">
          <!-- Theme Toggle -->
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-sm"
            @click="appStore.toggleTheme"
            title="Ganti Tema Tampilan"
          >
            <Sun v-if="appStore.currentTheme === 'dark'" class="w-4 h-4 text-warning" />
            <Moon v-else class="w-4 h-4 text-base-content/70" />
          </button>

          <template v-if="isLoggedIn">
            <!-- Account Quick Switcher Dropdown -->
            <div class="dropdown dropdown-end">
              <button
                tabindex="0"
                type="button"
                class="btn btn-sm btn-ghost border border-base-300 rounded-xl gap-2 font-medium text-xs hidden sm:inline-flex"
              >
                <Users class="w-3.5 h-3.5 text-primary" />
                <span>Ganti Akun Demo</span>
              </button>
              <ul
                tabindex="0"
                class="dropdown-content menu z-50 p-2 shadow-2xl bg-base-100 rounded-2xl w-72 border border-base-200 text-xs space-y-1 mt-1"
              >
                <li class="menu-title text-[10px] text-base-content/50 uppercase font-bold px-2 py-1">
                  Pilih Simulasi Calon Santri
                </li>
                <li v-for="applicant in mockApplicants" :key="applicant.id">
                  <button
                    type="button"
                    :class="[
                      'flex items-center justify-between p-2 rounded-xl text-left',
                      currentApplicant.id === applicant.id ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-base-200'
                    ]"
                    @click="switchApplicant(applicant)"
                  >
                    <div>
                      <div class="font-bold">{{ applicant.nama_lengkap }}</div>
                      <div class="font-mono text-[10px] opacity-70">{{ applicant.no_registrasi }}</div>
                    </div>
                    <span
                      :class="[
                        'badge badge-xs',
                        applicant.status_verifikasi === 'TERVERIFIKASI' ? 'badge-success text-white' : 'badge-warning'
                      ]"
                    >
                      {{ applicant.status_verifikasi }}
                    </span>
                  </button>
                </li>
              </ul>
            </div>

            <!-- Logout Button -->
            <button
              type="button"
              class="btn btn-sm btn-outline border-base-300 hover:border-error hover:bg-error/10 hover:text-error rounded-xl gap-1.5 text-xs font-semibold"
              @click="handleLogout"
            >
              <LogOut class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">Keluar</span>
            </button>
          </template>

          <template v-else>
            <router-link to="/pendaftaran" class="btn btn-sm btn-ghost gap-1.5 text-xs">
              <ArrowLeft class="w-3.5 h-3.5" />
              <span>Ke Beranda</span>
            </router-link>
          </template>
        </div>
      </div>
    </header>

    <!-- ==================== STATE 1: LOGIN FORM IF LOGGED OUT ==================== -->
    <div v-if="!isLoggedIn" class="max-w-md mx-auto px-4 pt-12">
      <div class="card bg-base-100 border border-base-300 shadow-xl rounded-2xl p-6 sm:p-8 space-y-6">
        <div class="text-center space-y-2">
          <div class="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto shadow-inner">
            <User class="w-8 h-8" />
          </div>
          <h2 class="text-xl font-bold text-base-content">Masuk Portal Santri</h2>
          <p class="text-xs text-base-content/70">
            Gunakan Nomor Registrasi atau NIK yang telah didaftarkan untuk melengkapi berkas & pantau verifikasi.
          </p>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <BaseInput
            v-model="loginInput.identifier"
            label="Nomor Registrasi atau NIK"
            placeholder="Contoh: REG2026001 atau 35251066..."
            required
          />

          <BaseInput
            v-model="loginInput.pin"
            type="password"
            label="Password / PIN Akun"
            placeholder="Masukkan kata sandi akun"
            required
          />

          <div v-if="loginError" class="p-3 bg-error/10 border border-error/20 text-error text-xs rounded-xl flex items-center gap-2">
            <AlertCircle class="w-4 h-4 shrink-0" />
            <span>{{ loginError }}</span>
          </div>

          <BaseButton type="submit" variant="primary" block size="md" class="font-bold">
            Masuk ke Akun Santri
          </BaseButton>
        </form>

        <div class="border-t border-base-200 pt-4 space-y-2">
          <span class="text-[11px] font-bold text-base-content/50 uppercase tracking-wider block text-center">
            Atau Coba 1-Klik Akun Demo Frontend:
          </span>
          <div class="space-y-2">
            <button
              v-for="applicant in mockApplicants"
              :key="applicant.id"
              type="button"
              class="w-full text-left p-2.5 rounded-xl border border-base-300 hover:border-primary hover:bg-primary/5 transition-all flex items-center justify-between text-xs"
              @click="switchApplicant(applicant)"
            >
              <div>
                <span class="font-bold text-base-content block">{{ applicant.nama_lengkap }}</span>
                <span class="font-mono text-[10px] text-base-content/60">{{ applicant.no_registrasi }} • {{ applicant.sekolah_tujuan }}</span>
              </div>
              <span class="badge badge-sm badge-outline text-primary">Login</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== STATE 2: LOGGED-IN SANTRI DASHBOARD ==================== -->
    <main v-else class="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
      <!-- 1. Hero Welcome & Verification Status Banner -->
      <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl p-6 sm:p-8 overflow-hidden relative">
        <div class="absolute -right-8 -bottom-8 w-44 h-44 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>

        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div class="space-y-3">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
              <Sparkles class="w-3.5 h-3.5" />
              <span>SPMB Tahun Ajaran 2026/2027 • {{ currentApplicant.gelombang }}</span>
            </div>

            <div class="space-y-1">
              <h2 class="text-xl sm:text-2xl font-black text-base-content tracking-tight">
                Ahlan wa Sahlan, {{ currentApplicant.nama_lengkap }}!
              </h2>
              <div class="flex flex-wrap items-center gap-3 text-xs text-base-content/70">
                <span class="font-mono font-bold text-primary px-2 py-0.5 rounded bg-base-200">
                  No. Reg: {{ currentApplicant.no_registrasi }}
                </span>
                <span>•</span>
                <span>Pilihan: <strong>{{ currentApplicant.sekolah_tujuan }}</strong></span>
                <span>•</span>
                <span>Asal: {{ currentApplicant.sekolah_asal }}</span>
              </div>
            </div>
          </div>

          <!-- Status Badge Card -->
          <div class="p-4 rounded-2xl bg-base-200/60 border border-base-300 flex flex-col items-start md:items-end gap-1.5 shrink-0">
            <span class="text-[10px] uppercase font-bold tracking-wider text-base-content/60">Status Verifikasi Pendaftaran:</span>
            <div class="flex items-center gap-2">
              <span
                v-if="currentApplicant.status_verifikasi === 'TERVERIFIKASI'"
                class="badge badge-success badge-lg text-white font-bold gap-1.5 py-4 px-3"
              >
                <CheckCircle2 class="w-4 h-4" />
                BERKAS TERVERIFIKASI
              </span>
              <span
                v-else
                class="badge badge-warning badge-lg text-warning-content font-bold gap-1.5 py-4 px-3"
              >
                <Clock class="w-4 h-4" />
                MENUNGGU VERIFIKASI
              </span>
            </div>
            <span class="text-[11px] text-base-content/60">
              {{ currentApplicant.status_verifikasi === 'TERVERIFIKASI' ? 'Dokumen valid & siap mengikuti seleksi santri' : 'Dokumen sedang ditinjau panitia SPMB' }}
            </span>
          </div>
        </div>

        <!-- Progress Kelengkapan Berkas -->
        <div class="mt-6 pt-6 border-t border-base-200 space-y-2">
          <div class="flex justify-between items-center text-xs">
            <span class="font-semibold text-base-content flex items-center gap-1.5">
              <ShieldCheck class="w-4 h-4 text-primary" />
              Kelengkapan Berkas Persyaratan Digital
            </span>
            <span class="font-bold text-primary font-mono">
              {{ uploadedDocsCount }} dari {{ currentApplicant.documents.length }} Berkas ({{ uploadPercentage }}%)
            </span>
          </div>
          <progress
            class="progress progress-primary w-full h-2.5 rounded-full"
            :value="uploadPercentage"
            max="100"
          ></progress>
        </div>
      </div>

      <!-- 2. Quick Action Toolbar -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          class="p-4 rounded-2xl bg-base-100 border border-base-300 hover:border-primary/50 hover:shadow-md transition-all flex items-center gap-3 text-left group"
          @click="isPrintReceiptOpen = true"
        >
          <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Printer class="w-5 h-5" />
          </div>
          <div>
            <h4 class="font-bold text-xs sm:text-sm text-base-content">Cetak Bukti Tanda Terima</h4>
            <p class="text-[11px] text-base-content/60">Lembar TT-SPMB untuk tes fisik</p>
          </div>
        </button>

        <a
          :href="`https://wa.me/6281234567890?text=Halo%20Panitia%20SPMB,%20saya%20${encodeURIComponent(currentApplicant.nama_lengkap)}%20(${currentApplicant.no_registrasi})`"
          target="_blank"
          rel="noopener noreferrer"
          class="p-4 rounded-2xl bg-base-100 border border-base-300 hover:border-success/50 hover:shadow-md transition-all flex items-center gap-3 text-left group"
        >
          <div class="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Phone class="w-5 h-5" />
          </div>
          <div>
            <h4 class="font-bold text-xs sm:text-sm text-base-content">Helpdesk Panitia SPMB</h4>
            <p class="text-[11px] text-base-content/60">Layanan info via WhatsApp</p>
          </div>
        </a>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center gap-3 text-left">
          <div class="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
            <Calendar class="w-5 h-5" />
          </div>
          <div>
            <h4 class="font-bold text-xs sm:text-sm text-base-content">Jadwal Seleksi Masuk</h4>
            <p class="text-[11px] text-base-content/60">20 Desember 2026</p>
          </div>
        </div>
      </div>

      <!-- 3. Navigation Tabs -->
      <div class="tabs tabs-boxed bg-base-200 p-1 rounded-2xl gap-1">
        <button
          type="button"
          :class="['tab rounded-xl font-semibold text-xs sm:text-sm py-2 px-4 transition-all gap-2', activeTab === 'berkas' ? 'tab-active bg-primary text-white shadow-xs' : 'text-base-content/70']"
          @click="activeTab = 'berkas'"
        >
          <FolderCheck class="w-4 h-4" />
          <span>Berkas Persyaratan & Dokumen Digital</span>
          <span class="badge badge-sm" :class="activeTab === 'berkas' ? 'badge-neutral' : 'badge-ghost'">
            {{ uploadedDocsCount }}/{{ currentApplicant.documents.length }}
          </span>
        </button>

        <button
          type="button"
          :class="['tab rounded-xl font-semibold text-xs sm:text-sm py-2 px-4 transition-all gap-2', activeTab === 'biodata' ? 'tab-active bg-primary text-white shadow-xs' : 'text-base-content/70']"
          @click="activeTab = 'biodata'"
        >
          <User class="w-4 h-4" />
          <span>Biodata Calon Santri</span>
        </button>

        <button
          type="button"
          :class="['tab rounded-xl font-semibold text-xs sm:text-sm py-2 px-4 transition-all gap-2', activeTab === 'jadwal' ? 'tab-active bg-primary text-white shadow-xs' : 'text-base-content/70']"
          @click="activeTab = 'jadwal'"
        >
          <Calendar class="w-4 h-4" />
          <span>Tahapan & Pengumuman</span>
        </button>
      </div>

      <!-- ==================== TAB 1: BERKAS PERSYARATAN (MATCHING USER SCREENSHOT) ==================== -->
      <div v-show="activeTab === 'berkas'" class="space-y-4">
        <BaseCard>
          <template #header>
            <div class="flex items-center justify-between w-full">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                <h3 class="font-bold text-sm sm:text-base text-base-content">
                  IV. BERKAS PERSYARATAN & DOKUMEN DIGITAL
                </h3>
              </div>
              <span class="badge badge-sm badge-outline font-semibold">
                {{ uploadedDocsCount }} Dokumen Terdaftar
              </span>
            </div>
          </template>

          <p class="text-xs text-base-content/70 mb-4">
            Silakan unggah dokumen persyaratan dalam format <strong>PDF atau Gambar (JPG/PNG)</strong> dengan ukuran maksimal 2 MB per file. Dokumen ini menjadi dasar verifikasi oleh panitia penerimaan santri.
          </p>

          <!-- Table of Documents (Identik dengan format yang ada di screenshot) -->
          <div class="overflow-x-auto rounded-xl border border-base-300">
            <table class="table w-full text-xs">
              <thead class="bg-base-200/80 text-base-content uppercase font-bold text-[11px]">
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
                <tr v-for="(doc, idx) in currentApplicant.documents" :key="doc.id" class="hover:bg-base-200/40 transition-colors">
                  <td class="text-center font-mono font-bold">{{ idx + 1 }}</td>
                  <td>
                    <div class="flex items-start gap-2.5">
                      <div class="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                        <FileText class="w-4 h-4" />
                      </div>
                      <div>
                        <div class="font-bold text-base-content text-xs sm:text-sm">{{ doc.name }}</div>
                        <div class="font-mono text-[10px] text-base-content/60">
                          {{ doc.fileName || 'Belum ada file yang diunggah' }}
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
                    <span
                      v-if="doc.isUploaded"
                      class="badge badge-success badge-sm text-white font-bold gap-1 py-2.5"
                    >
                      <Check class="w-3 h-3" />
                      Terunggah
                    </span>
                    <span
                      v-else
                      class="badge badge-warning badge-sm text-warning-content font-bold gap-1 py-2.5"
                    >
                      <Clock class="w-3 h-3" />
                      Belum Diunggah
                    </span>
                  </td>
                  <td>
                    <div class="flex items-center justify-center gap-1.5">
                      <button
                        v-if="doc.isUploaded"
                        type="button"
                        class="btn btn-xs btn-ghost btn-square text-primary hover:bg-primary/10"
                        title="Lihat Pratinjau Dokumen"
                        @click="openPreview(doc)"
                      >
                        <Eye class="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        class="btn btn-xs btn-primary gap-1 rounded-lg font-semibold"
                        :title="doc.isUploaded ? 'Ganti File Berkas' : 'Unggah File Berkas'"
                        @click="openUploadModal(doc)"
                      >
                        <Upload class="w-3 h-3" />
                        <span>{{ doc.isUploaded ? 'Ganti' : 'Upload' }}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </BaseCard>
      </div>

      <!-- ==================== TAB 2: BIODATA CALON SANTRI ==================== -->
      <div v-show="activeTab === 'biodata'" class="space-y-4">
        <BaseCard title="Rangkuman Data Pribadi Calon Santri">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">Nama Lengkap</span>
              <strong class="text-base-content">{{ currentApplicant.nama_lengkap }}</strong>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">Nomor Registrasi</span>
              <span class="font-mono font-bold text-primary">{{ currentApplicant.no_registrasi }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">NIK</span>
              <span class="font-mono text-base-content">{{ currentApplicant.nik }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">NISN</span>
              <span class="font-mono text-base-content">{{ currentApplicant.nisn }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">Jenis Kelamin</span>
              <span class="font-medium text-base-content">
                {{ currentApplicant.jenis_kelamin === 'L' ? 'Laki-laki (PA)' : 'Perempuan (PI)' }}
              </span>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">Tempat, Tanggal Lahir</span>
              <span class="text-base-content">{{ currentApplicant.tempat_lahir }}, {{ currentApplicant.tanggal_lahir }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">Asal Sekolah</span>
              <span class="text-base-content">{{ currentApplicant.sekolah_asal }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">Pilihan Sekolah Formal</span>
              <strong class="text-primary">{{ currentApplicant.sekolah_tujuan }}</strong>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">Nama Ayah</span>
              <span class="text-base-content">{{ currentApplicant.nama_ayah }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200">
              <span class="text-base-content/60">Nama Ibu</span>
              <span class="text-base-content">{{ currentApplicant.nama_ibu }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-base-200 sm:col-span-2">
              <span class="text-base-content/60">Alamat Lengkap</span>
              <span class="text-base-content text-right">{{ currentApplicant.alamat }}, Desa {{ currentApplicant.desa }}, Kec. {{ currentApplicant.kecamatan }}, Kab. {{ currentApplicant.kabupaten }}</span>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- ==================== TAB 3: TAHAPAN SELEKSI ==================== -->
      <div v-show="activeTab === 'jadwal'" class="space-y-4">
        <BaseCard title="Alur Pelaksanaan Penerimaan Santri Baru (SPMB)">
          <div class="space-y-6 py-2">
            <div class="flex items-start gap-4">
              <div class="w-8 h-8 rounded-full bg-success text-white flex items-center justify-center font-bold text-xs shrink-0">
                ✓
              </div>
              <div>
                <h4 class="font-bold text-sm text-base-content">1. Pendaftaran Online & Pembuatan Akun</h4>
                <p class="text-xs text-base-content/60">Calon santri mengisi data diri awal dan memperoleh nomor registrasi resmi.</p>
                <span class="badge badge-xs badge-success text-white mt-1">Selesai</span>
              </div>
            </div>

            <div class="flex items-start gap-4">
              <div class="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs shrink-0">
                2
              </div>
              <div>
                <h4 class="font-bold text-sm text-base-content">2. Upload Dokumen & Verifikasi Berkas</h4>
                <p class="text-xs text-base-content/60">Melengkapi upload scan KK, Akta, SKL, Foto 3x4, dan Bukti Pembayaran di portal santri.</p>
                <span class="badge badge-xs badge-primary mt-1">Tahap Saat Ini</span>
              </div>
            </div>

            <div class="flex items-start gap-4">
              <div class="w-8 h-8 rounded-full bg-base-300 text-base-content/60 flex items-center justify-center font-bold text-xs shrink-0">
                3
              </div>
              <div>
                <h4 class="font-bold text-sm text-base-content">3. Pelaksanaan Ujian Seleksi Masuk</h4>
                <p class="text-xs text-base-content/60">Tes baca tulis Al-Qur'an, tes kemampuan akademik dasar, dan wawancara santri & wali.</p>
                <span class="text-xs text-base-content/50 block mt-0.5">Jadwal: 20 Desember 2026 di Kompleks Ponpes Qomaruddin</span>
              </div>
            </div>

            <div class="flex items-start gap-4">
              <div class="w-8 h-8 rounded-full bg-base-300 text-base-content/60 flex items-center justify-center font-bold text-xs shrink-0">
                4
              </div>
              <div>
                <h4 class="font-bold text-sm text-base-content">4. Pengumuman Kelulusan & Registrasi Ulang</h4>
                <p class="text-xs text-base-content/60">Pengumuman hasil seleksi dapat dilihat langsung melalui portal akun masing-masing.</p>
                <span class="text-xs text-base-content/50 block mt-0.5">Pengumuman: 25 Desember 2026</span>
              </div>
            </div>
          </div>
        </BaseCard>
      </div>
    </main>

    <!-- MODAL 1: PREVIEW DOKUMEN -->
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
          <span class="badge badge-success badge-sm text-white">Valid</span>
        </div>

        <div class="p-8 rounded-2xl bg-base-100 border border-base-300 shadow-inner flex flex-col items-center justify-center min-h-[200px] text-center space-y-2">
          <FolderCheck class="w-12 h-12 text-primary" />
          <h4 class="font-bold text-sm text-base-content">{{ selectedDocForPreview.name }}</h4>
          <p class="text-xs text-base-content/60 max-w-xs">
            Dokumen tersimpan aman di server SPMB Pondok Pesantren Qomaruddin.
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

    <!-- MODAL 2: UPLOAD / GANTI BERKAS -->
    <BaseModal
      v-model="isUploadModalOpen"
      :title="`Unggah Berkas: ${selectedDocForUpload?.name || 'Dokumen'}`"
      size="md"
    >
      <div v-if="selectedDocForUpload" class="space-y-4 py-2">
        <div class="p-3 bg-base-200/60 rounded-xl text-xs space-y-1">
          <span class="text-base-content/60 font-semibold uppercase text-[10px] block">Ketentuan Berkas:</span>
          <p class="text-base-content/80">
            Format yang didukung: <strong>PDF, JPG, PNG</strong>. Maksimal ukuran file <strong>2 MB</strong>. Pastikan tulisan dan dokumen terbaca jelas.
          </p>
        </div>

        <!-- File Dropzone -->
        <div class="border-2 border-dashed border-base-300 hover:border-primary p-6 rounded-2xl text-center space-y-3 bg-base-100 transition-colors">
          <Upload class="w-10 h-10 text-primary mx-auto" />
          <div>
            <label class="btn btn-sm btn-primary rounded-xl cursor-pointer">
              <span>Pilih File dari Perangkat</span>
              <input
                type="file"
                class="hidden"
                accept=".pdf,.jpg,.jpeg,.png"
                @change="onFileSelected"
              />
            </label>
            <p class="text-[11px] text-base-content/50 mt-2">atau tarik file langsung ke sini</p>
          </div>
          <div v-if="selectedFile" class="p-2 bg-success/10 text-success rounded-lg font-mono text-xs">
            File terpilih: <strong>{{ selectedFile.name }}</strong> ({{ Math.round(selectedFile.size / 1024) }} KB)
          </div>
        </div>

        <!-- Upload Progress Indicator -->
        <div v-if="isUploading" class="space-y-1.5">
          <div class="flex justify-between text-xs">
            <span class="text-base-content/70">Mengunggah ke server...</span>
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
            @click="executeUpload"
          >
            Simpan & Unggah
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- MODAL 3: CETAK TANDA TERIMA (TT-SPMB) -->
    <BaseModal
      v-model="isPrintReceiptOpen"
      title="Bukti Tanda Terima Pendaftaran (TT-SPMB)"
      size="md"
    >
      <div class="p-6 bg-base-100 border-2 border-dashed border-base-300 rounded-2xl shadow-sm text-base-content text-xs font-sans space-y-4">
        <!-- Kop TT -->
        <div class="flex items-center justify-between border-b border-base-200 pb-3">
          <div class="flex items-center gap-3">
            <img :src="logoQomaruddin" alt="Logo" class="w-10 h-10 object-contain" />
            <div>
              <h4 class="font-bold text-xs uppercase tracking-wide text-base-content">Pondok Pesantren Qomaruddin</h4>
              <p class="text-[10px] text-base-content/60">Tanda Terima Pendaftaran (TT-SPMB)</p>
            </div>
          </div>
          <span class="badge badge-success badge-sm text-white font-bold">VALID</span>
        </div>

        <!-- Rincian -->
        <div class="bg-base-200/50 p-4 rounded-xl space-y-2 font-mono text-xs">
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">No. Registrasi:</span>
            <strong class="text-primary font-bold text-sm">{{ currentApplicant.no_registrasi }}</strong>
          </div>
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">Nama Pendaftar:</span>
            <strong class="text-base-content font-sans">{{ currentApplicant.nama_lengkap }}</strong>
          </div>
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">Sekolah Tujuan:</span>
            <span class="text-base-content font-sans font-medium">{{ currentApplicant.sekolah_tujuan }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-base-content/60 font-sans">Gelombang:</span>
            <span class="text-base-content font-sans">{{ currentApplicant.gelombang }}</span>
          </div>
        </div>

        <div class="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-700 dark:text-amber-300">
          <strong>Perhatian:</strong> Harap cetak dan simpan lembar tanda terima ini untuk dibawa saat pelaksanaan verifikasi fisik dan ujian tes seleksi santri.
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
            Cetak Sekarang
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
