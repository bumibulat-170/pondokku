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
  ChevronRight,
  ChevronLeft,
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
  AlertCircle,
  KeyRound,
  Trophy,
  Award,
  Plus,
  Trash2,
  Info,
  MapPin,
  GraduationCap,
  BookOpen,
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

// Subtab for Lengkapi Data: 'santri' | 'orangtua' | 'prestasi' | 'registrasi' | 'berkas'
const activeLengkapiSubtab = ref('santri')

// Mock Registered Applicant Data (Unified with Buku Induk Schema)
const currentApplicant = reactive({
  id: 'reg-2026-001',
  nama_lengkap: 'Afanin Huriyah Huwaida',
  no_registrasi: 'REG2026001',
  nik: '3525104404150001',
  nisn: '0159627796',
  nomor_kk: '3525101007140002',
  jenis_kelamin: 'P',
  tempat_lahir: 'Gresik',
  tanggal_lahir: '2015-04-24',
  anak_ke: 2,
  jumlah_saudara: 2,
  riwayat_sakit: 'TIDAK ADA',
  no_whatsapp: '081217629545',
  kewarganegaraan: 'Indonesia (WNI)',
  negara: 'Indonesia',
  tempat_tinggal: 'Bersama Orang Tua',
  transportasi: 'Mobil Pribadi',

  // Domisili
  alamat: 'Perum GSR blok D2/16 RT 02 RW 24',
  rt: '2',
  rw: '24',
  dusun: 'Suci',
  desa: 'Suci',
  kecamatan: 'Manyar',
  kabupaten: 'Gresik',
  provinsi: 'Jawa Timur',
  kode_pos: '61151',

  // Asal Sekolah
  sekolah_asal_kategori: 'Lainnya',
  sekolah_asal: 'UPT SDN 47 GRESIK',
  tahun_lulus: '2026',

  // Data Orang Tua: Ayah
  nama_ayah: 'Mashuri',
  nik_ayah: '3517070406750003',
  tempat_lahir_ayah: 'Jombang',
  tanggal_lahir_ayah: '1975-06-04',
  telepon_ayah: '081217629545',
  status_ayah: 'Masih Hidup',
  pendidikan_ayah: 'SMA Sederajat',
  pekerjaan_ayah: 'Karyawan Swasta',
  penghasilan_ayah: 'Rp. 2.000.000 - Rp. 4.999.999',

  // Data Orang Tua: Ibu
  nama_ibu: 'Nur Qomariah',
  nik_ibu: '3517077005820005',
  tempat_lahir_ibu: 'Sidoarjo',
  tanggal_lahir_ibu: '1982-05-30',
  telepon_ibu: '089676058662',
  status_ibu: 'Masih Hidup',
  pendidikan_ibu: 'SMA Sederajat',
  pekerjaan_ibu: 'Tidak Bekerja',
  penghasilan_ibu: 'Tidak Berpenghasilan',

  // Wali
  status_wali: 'Sama dengan orang tua',
  nama_wali: '',
  nik_wali: '',
  telepon_wali: '081217629545',
  pekerjaan_wali: '',
  email_wali: 'afanin.huwaida@gmail.com',

  // Prestasi (array dinamis)
  prestasi: [
    {
      id: 1,
      jenis: 'Lain-lain',
      tingkat: 'Kabupaten',
      nama: 'JUARA 1 LOMBA HAFALAN DOA KATEGORI SD KELAS ATAS',
      tahun: '2022',
      penyelenggara: 'RAMAYANA GRESIK',
    },
    {
      id: 2,
      jenis: 'Lain-lain',
      tingkat: 'Kabupaten',
      nama: 'JUARA 2 LOMBA HAFALAN QS. PENDEK KATEGORI SD',
      tahun: '2024',
      penyelenggara: 'STAR GEMILANG EVENT ORGANIZER',
    },
    {
      id: 3,
      jenis: 'Sains',
      tingkat: 'Provinsi',
      nama: 'JUARA HARAPAN 1 OLIMPIADE SAINS KATEGORI SD',
      tahun: '2023',
      penyelenggara: 'STAR GEMILANG EVENT ORGANIZER',
    },
  ],

  // Registrasi & Pilihan
  jenis_pendaftaran: 'Siswa Baru',
  sekolah_tujuan: "MTs Assa'adah II",
  gelombang: 'Gelombang Inden 2027/2028',
  status_mondok: 'Mondok (Santri Mukim)',
  hafalan_quran: 'Ya',
  jumlah_juz: '2',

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
      fileName: 'KK_3525101007140002.pdf',
      format: 'PDF (840 KB)',
      status: 'Terunggah',
      isUploaded: true,
      allowedTypes: 'PDF, JPG, PNG',
      keterangan: 'Scan asli / fotokopi legalisir, NIK & nama terbaca jelas',
    },
    {
      id: 'doc-akta',
      no: 2,
      name: 'Akta Kelahiran Calon Santri',
      category: 'Dokumen Kependudukan',
      fileName: 'AKTA_Afanin_Huriyah_Huwaida.pdf',
      format: 'PDF (1.1 MB)',
      status: 'Terunggah',
      isUploaded: true,
      allowedTypes: 'PDF, JPG, PNG',
      keterangan: 'Scan akta kelahiran resmi dari Disdukcapil',
    },
    {
      id: 'doc-skl',
      no: 3,
      name: 'Ijazah / Surat Keterangan Lulus (SKL)',
      category: 'Dokumen Akademik Asal',
      fileName: 'SKL_UPT_SDN_47_GRESIK.pdf',
      format: 'PDF (650 KB)',
      status: 'Terunggah',
      isUploaded: true,
      allowedTypes: 'PDF, JPG, PNG',
      keterangan: 'Scan ijazah asli atau SKL legalisir kepala sekolah',
    },
    {
      id: 'doc-foto',
      no: 4,
      name: 'Pas Foto 3×4 Calon Santri',
      category: 'Foto Formal Berwarna',
      fileName: 'FOTO_3525104404150001.jpg',
      format: 'JPG (420 KB)',
      status: 'Terunggah',
      isUploaded: true,
      allowedTypes: 'JPG, JPEG, PNG, WEBP',
      keterangan: 'Foto formal berseragam / rapi background merah/biru',
    },
    {
      id: 'doc-pembayaran',
      no: 5,
      name: 'Bukti Pembayaran & Formulir Online',
      category: 'Arsip Pendaftaran',
      fileName: 'Formulir_Resmi_PSB_2026.pdf',
      format: 'URL / PDF (Google Drive Dokumen)',
      status: 'Terunggah',
      isUploaded: true,
      allowedTypes: 'PDF, JPG, PNG',
      keterangan: 'Bukti transfer pendaftaran / bukti pengisian form',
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

// Document Handlers & File Validation
const uploadValidationError = ref('')
const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'webp']
const maxFileSize = 2 * 1024 * 1024 // 2 MB

const validateAndSetFile = (file) => {
  uploadValidationError.value = ''
  if (!file) return false

  const ext = file.name.split('.').pop().toLowerCase()
  if (!allowedExtensions.includes(ext)) {
    uploadValidationError.value = `Format file .${ext.toUpperCase()} tidak didukung. Harap pilih berkas berformat PDF, JPG, JPEG, PNG, atau WEBP.`
    selectedFile.value = null
    return false
  }

  if (file.size > maxFileSize) {
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(2)
    uploadValidationError.value = `Ukuran file terlalu besar (${sizeInMb} MB). Batas maksimal ukuran dokumen adalah 2 MB.`
    selectedFile.value = null
    return false
  }

  selectedFile.value = file
  return true
}

const openPreview = (doc) => {
  selectedDocForPreview.value = doc
  isPreviewModalOpen.value = true
}

const openUpload = (doc) => {
  selectedDocForUpload.value = doc
  selectedFile.value = null
  uploadProgress.value = 0
  uploadValidationError.value = ''
  isUploadModalOpen.value = true
}

const onFileSelected = (e) => {
  const f = e.target.files?.[0]
  if (f) validateAndSetFile(f)
}

const onFileDropped = (e) => {
  const f = e.dataTransfer?.files?.[0]
  if (f) validateAndSetFile(f)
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

// Prestasi Handlers
const addPrestasi = () => {
  currentApplicant.prestasi.push({
    id: Date.now(),
    jenis: 'Sains',
    tingkat: 'Kabupaten',
    nama: '',
    tahun: new Date().getFullYear().toString(),
    penyelenggara: '',
  })
}

const removePrestasi = (idx) => {
  currentApplicant.prestasi.splice(idx, 1)
}

const handleSaveData = () => {
  // Update status isian
  currentApplicant.status_isian.terisi = 39
  currentApplicant.status_isian.persen = 100

  // Local sync payload for Buku Induk
  try {
    const syncData = {
      no_registrasi: currentApplicant.no_registrasi,
      nisn: currentApplicant.nisn,
      nik: currentApplicant.nik,
      nomor_kk: currentApplicant.nomor_kk,
      nama_lengkap: currentApplicant.nama_lengkap,
      jenis_kelamin: currentApplicant.jenis_kelamin,
      tempat_lahir: currentApplicant.tempat_lahir,
      tanggal_lahir: currentApplicant.tanggal_lahir,
      anak_ke: currentApplicant.anak_ke,
      jumlah_saudara: currentApplicant.jumlah_saudara,
      no_whatsapp: currentApplicant.no_whatsapp,
      kewarganegaraan: currentApplicant.kewarganegaraan,
      negara: currentApplicant.negara,
      tempat_tinggal: currentApplicant.tempat_tinggal,
      transportasi: currentApplicant.transportasi,
      alamat: currentApplicant.alamat,
      rt: currentApplicant.rt,
      rw: currentApplicant.rw,
      dusun: currentApplicant.dusun,
      desa: currentApplicant.desa,
      kecamatan: currentApplicant.kecamatan,
      kabupaten: currentApplicant.kabupaten,
      provinsi: currentApplicant.provinsi,
      kode_pos: currentApplicant.kode_pos,
      sekolah_asal: currentApplicant.sekolah_asal,
      sekolah_asal_kategori: currentApplicant.sekolah_asal_kategori,
      sekolah_tujuan: currentApplicant.sekolah_tujuan,
      nama_ayah: currentApplicant.nama_ayah,
      nik_ayah: currentApplicant.nik_ayah,
      pekerjaan_ayah: currentApplicant.pekerjaan_ayah,
      pendidikan_ayah: currentApplicant.pendidikan_ayah,
      status_ayah: currentApplicant.status_ayah,
      penghasilan_ayah: currentApplicant.penghasilan_ayah,
      telepon_ayah: currentApplicant.telepon_ayah,
      nama_ibu: currentApplicant.nama_ibu,
      nik_ibu: currentApplicant.nik_ibu,
      pekerjaan_ibu: currentApplicant.pekerjaan_ibu,
      pendidikan_ibu: currentApplicant.pendidikan_ibu,
      status_ibu: currentApplicant.status_ibu,
      penghasilan_ibu: currentApplicant.penghasilan_ibu,
      telepon_ibu: currentApplicant.telepon_ibu,
      status_wali: currentApplicant.status_wali,
      nama_wali: currentApplicant.status_wali === 'Sama dengan orang tua' ? currentApplicant.nama_ayah : currentApplicant.nama_wali,
      telepon_wali: currentApplicant.telepon_wali,
      email_wali: currentApplicant.email_wali,
      jenis_pendaftaran: currentApplicant.jenis_pendaftaran,
      gelombang: currentApplicant.gelombang,
      prestasi: currentApplicant.prestasi,
      hafalan_quran: currentApplicant.hafalan_quran,
      jumlah_juz: currentApplicant.jumlah_juz,
      updated_at: new Date().toISOString(),
    }
    const payloadStr = JSON.stringify(syncData)
    localStorage.setItem('sync_psb_buku_induk', payloadStr)
    localStorage.setItem('sync_spmb_buku_induk', payloadStr)
  } catch (e) {
    console.warn('Failed to sync to localStorage:', e)
  }

  showToast('Data formulir pendaftaran berhasil disimpan dan disinkronkan ke Buku Induk!')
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
              PSB Qomaruddin
            </span>
            <span class="text-[11px] font-medium text-primary truncate">
              Penerimaan Santri Baru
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
        <BaseBadge variant="primary" size="sm" class="font-mono text-[10px] font-bold">2027/2028</BaseBadge>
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
                @click="activeMenu = 'lengkapi-data'; activeLengkapiSubtab = 'santri'; closeMobile()"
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
              Portal Calon Santri PSB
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
              class="dropdown-content menu z-50 p-2 shadow-2xl bg-base-100 rounded-2xl w-64 max-w-[calc(100vw-2rem)] border border-base-300 text-xs space-y-1 mt-2"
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
                  <BaseBadge :variant="demo.status_pendaftaran === 'DITERIMA' ? 'success' : 'warning'" size="xs">
                    {{ demo.status_text }}
                  </BaseBadge>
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
              class="dropdown-content menu p-2 shadow-2xl bg-base-100 rounded-2xl w-60 max-w-[calc(100vw-2rem)] border border-base-300 z-50 text-xs space-y-1 mt-2"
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
                  Selamat Datang di <span class="text-primary font-black">PSB Pondok Pesantren Qomaruddin</span>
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
                <span>Berkas pendaftaran sedang dalam tahap verifikasi panitia PSB (Penerimaan Santri Baru) Pondok Pesantren Qomaruddin.</span>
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
                  @click="activeMenu = 'lengkapi-data'; activeLengkapiSubtab = 'santri'"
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

          <!-- ==================== PETUNJUK PENGISIAN (MATCHING USER SCREENSHOT) ==================== -->
          <BaseCard class="border-l-4 border-l-primary bg-primary/5 shadow-2xs">
            <div class="space-y-3">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-xl bg-primary text-primary-content flex items-center justify-center shrink-0">
                  <Info class="w-4 h-4" />
                </div>
                <div>
                  <h3 class="font-bold text-sm sm:text-base text-base-content">Petunjuk Pengisian</h3>
                  <p class="text-[11px] text-base-content/60">Panduan pengisian formulir pendaftaran santri baru</p>
                </div>
              </div>
              <ol class="list-decimal list-inside space-y-1.5 text-xs sm:text-sm text-base-content/85 pl-1 leading-relaxed">
                <li>
                  Silahkan isi data yang ada pada form di bawah per bagian, setelah itu tekan tombol
                  <span class="font-bold text-primary">Lanjutkan</span>.
                </li>
                <li>
                  Isian yang ada tanda bintang merah (<span class="text-error font-bold">*</span>) wajib diisi.
                </li>
                <li>
                  Setelah selesai mengisi data, silahkan tekan tombol
                  <span class="font-bold text-success">Simpan</span> yang ada pada bagian akhir form.
                </li>
                <li>
                  Jika sudah selesai mengisi data, silahkan cetak tanda terima formulir dengan menekan tombol
                  <span class="font-bold text-primary">Cetak Tanda Terima</span> di bagian paling bawah.
                </li>
              </ol>
            </div>
          </BaseCard>

          <!-- ==================== SUBTAB NAVIGATION (5 TABS) ==================== -->
          <div class="tabs tabs-boxed bg-base-100 border border-base-300 p-1.5 rounded-2xl flex flex-wrap gap-1 shadow-2xs">
            <button
              type="button"
              :class="['tab rounded-xl font-medium text-xs sm:text-sm transition-all gap-1.5', activeLengkapiSubtab === 'santri' ? 'tab-active bg-primary text-primary-content font-bold shadow-xs' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'santri'"
            >
              <User class="w-4 h-4" />
              <span>Data Santri & Domisili</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-xl font-medium text-xs sm:text-sm transition-all gap-1.5', activeLengkapiSubtab === 'orangtua' ? 'tab-active bg-primary text-primary-content font-bold shadow-xs' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'orangtua'"
            >
              <Users class="w-4 h-4" />
              <span>Data Orang Tua & Wali</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-xl font-medium text-xs sm:text-sm transition-all gap-1.5', activeLengkapiSubtab === 'prestasi' ? 'tab-active bg-primary text-primary-content font-bold shadow-xs' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'prestasi'"
            >
              <Trophy class="w-4 h-4" />
              <span>Prestasi</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-xl font-medium text-xs sm:text-sm transition-all gap-1.5', activeLengkapiSubtab === 'registrasi' ? 'tab-active bg-primary text-primary-content font-bold shadow-xs' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'registrasi'"
            >
              <GraduationCap class="w-4 h-4" />
              <span>Data Registrasi</span>
            </button>
            <button
              type="button"
              :class="['tab rounded-xl font-medium text-xs sm:text-sm transition-all gap-1.5', activeLengkapiSubtab === 'berkas' ? 'tab-active bg-primary text-primary-content font-bold shadow-xs' : 'text-base-content/70']"
              @click="activeLengkapiSubtab = 'berkas'"
            >
              <FolderCheck class="w-4 h-4" />
              <span>Berkas Persyaratan</span>
            </button>
          </div>

          <!-- ==================== TAB 1: DATA SANTRI & DOMISILI ==================== -->
          <div v-show="activeLengkapiSubtab === 'santri'">
            <BaseCard title="Data Calon Santri & Domisili">
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 py-2">
                <!-- Kolom Kiri -->
                <div class="space-y-4">
                  <BaseInput
                    v-model="currentApplicant.nama_lengkap"
                    label="Nama Lengkap *"
                    placeholder="Nama lengkap sesuai KK / Akta"
                    required
                  />

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <BaseInput
                      v-model="currentApplicant.tempat_lahir"
                      label="Tempat Lahir *"
                      placeholder="Kota kelahiran"
                      required
                    />
                    <BaseInput
                      v-model="currentApplicant.tanggal_lahir"
                      type="date"
                      label="Tanggal Lahir *"
                      required
                    />
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <BaseInput
                      v-model="currentApplicant.nisn"
                      label="NISN *"
                      placeholder="10 digit nomor NISN"
                      required
                    />
                    <BaseSelect
                      v-model="currentApplicant.jenis_kelamin"
                      label="Jenis Kelamin *"
                      :options="[
                        { label: 'Perempuan (PI)', value: 'P' },
                        { label: 'Laki-laki (PA)', value: 'L' }
                      ]"
                    />
                  </div>

                  <BaseInput
                    v-model="currentApplicant.nik"
                    label="NIK *"
                    placeholder="16 digit NIK Santri"
                    required
                  />

                  <BaseInput
                    v-model="currentApplicant.nomor_kk"
                    label="No KK *"
                    placeholder="16 digit Nomor Kartu Keluarga"
                    required
                  />

                  <BaseInput
                    v-model="currentApplicant.alamat"
                    label="Alamat Lengkap *"
                    placeholder="Perum GSR blok D2/16 RT 02 RW 24 Suci, Manyar, Gresik"
                    required
                  />

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <BaseSelect
                      v-model="currentApplicant.sekolah_asal_kategori"
                      label="Sekolah Asal *"
                      :options="[
                        { label: 'Lainnya', value: 'Lainnya' },
                        { label: 'SD Negeri', value: 'SD Negeri' },
                        { label: 'MI (Madrasah Ibtidaiyah)', value: 'MI' },
                        { label: 'SD Swasta', value: 'SD Swasta' }
                      ]"
                    />
                    <BaseInput
                      v-model="currentApplicant.sekolah_asal"
                      label="Nama Sekolah Asal (Lainnya) *"
                      placeholder="UPT SDN 47 GRESIK"
                      required
                    />
                  </div>

                  <div class="grid grid-cols-3 gap-3">
                    <BaseInput v-model="currentApplicant.rt" label="RT *" placeholder="2" required />
                    <BaseInput v-model="currentApplicant.rw" label="RW *" placeholder="24" required />
                    <BaseInput v-model="currentApplicant.dusun" label="Dusun *" placeholder="Suci" required />
                  </div>
                </div>

                <!-- Kolom Kanan -->
                <div class="space-y-4">
                  <BaseInput
                    v-model="currentApplicant.desa"
                    label="Kelurahan *"
                    placeholder="Suci"
                    required
                  />

                  <BaseInput
                    v-model="currentApplicant.kecamatan"
                    label="Kecamatan *"
                    placeholder="Manyar"
                    required
                  />

                  <BaseInput
                    v-model="currentApplicant.kode_pos"
                    label="Kode Pos *"
                    placeholder="61151"
                    required
                  />

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <BaseSelect
                      v-model="currentApplicant.kewarganegaraan"
                      label="Kewarganegaraan *"
                      :options="[
                        { label: 'Indonesia (WNI)', value: 'Indonesia (WNI)' },
                        { label: 'WNA (Asing)', value: 'WNA' }
                      ]"
                    />
                    <BaseInput
                      v-model="currentApplicant.negara"
                      label="Nama Negara"
                      placeholder="Indonesia"
                    />
                  </div>

                  <BaseSelect
                    v-model="currentApplicant.tempat_tinggal"
                    label="Tempat Tinggal *"
                    :options="[
                      { label: 'Bersama Orang Tua', value: 'Bersama Orang Tua' },
                      { label: 'Pesantren / Asrama', value: 'Pesantren / Asrama' },
                      { label: 'Wali / Saudara', value: 'Wali / Saudara' },
                      { label: 'Kost / Mandiri', value: 'Kost / Mandiri' }
                    ]"
                  />

                  <BaseSelect
                    v-model="currentApplicant.transportasi"
                    label="Moda Transportasi *"
                    :options="[
                      { label: 'Mobil Pribadi', value: 'Mobil Pribadi' },
                      { label: 'Sepeda Motor', value: 'Sepeda Motor' },
                      { label: 'Jalan Kaki', value: 'Jalan Kaki' },
                      { label: 'Angkutan Umum / Bus Jemputan', value: 'Angkutan Umum' },
                      { label: 'Sepeda Onthel', value: 'Sepeda Onthel' }
                    ]"
                  />

                  <div class="grid grid-cols-2 gap-3">
                    <BaseInput
                      v-model="currentApplicant.anak_ke"
                      type="number"
                      label="Anak Keberapa *"
                      min="1"
                      required
                    />
                    <BaseInput
                      v-model="currentApplicant.jumlah_saudara"
                      type="number"
                      label="Jumlah Saudara Kandung *"
                      min="0"
                      required
                    />
                  </div>

                  <BaseInput
                    v-model="currentApplicant.no_whatsapp"
                    label="Nomor WhatsApp *"
                    placeholder="6281217629545"
                    required
                  />
                </div>
              </div>

              <template #footer>
                <div class="flex justify-end gap-2">
                  <BaseButton variant="primary" size="sm" @click="activeLengkapiSubtab = 'orangtua'">
                    <span>Lanjutkan</span>
                    <template #icon-right>
                      <ChevronRight class="w-4 h-4" />
                    </template>
                  </BaseButton>
                </div>
              </template>
            </BaseCard>
          </div>

          <!-- ==================== TAB 2: DATA ORANG TUA & WALI ==================== -->
          <div v-show="activeLengkapiSubtab === 'orangtua'">
            <BaseCard title="Data Orang Tua">
              <div class="space-y-6 py-2">
                <!-- Data Ayah Kandung -->
                <div>
                  <div class="flex items-center gap-2 mb-3 pb-2 border-b border-base-300">
                    <span class="w-6 h-6 rounded-full bg-primary text-white font-bold inline-flex items-center justify-center text-xs shadow-2xs">1</span>
                    <h4 class="font-bold text-sm text-base-content">Data Ayah Kandung</h4>
                  </div>
                  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div class="space-y-4">
                      <BaseInput
                        v-model="currentApplicant.nama_ayah"
                        label="Nama Ayah Kandung *"
                        placeholder="Mashuri"
                        required
                      />
                      <BaseInput
                        v-model="currentApplicant.nik_ayah"
                        label="NIK Ayah *"
                        placeholder="3517070406750003"
                        required
                      />
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <BaseInput
                          v-model="currentApplicant.tempat_lahir_ayah"
                          label="Tempat Lahir *"
                          placeholder="Jombang"
                          required
                        />
                        <BaseInput
                          v-model="currentApplicant.tanggal_lahir_ayah"
                          type="date"
                          label="Tanggal Lahir *"
                          required
                        />
                      </div>
                      <BaseInput
                        v-model="currentApplicant.telepon_ayah"
                        label="Nomor Hp *"
                        placeholder="081217629545"
                        required
                      />
                    </div>
                    <div class="space-y-4">
                      <BaseSelect
                        v-model="currentApplicant.status_ayah"
                        label="Status Ayah Kandung *"
                        :options="[
                          { label: 'Masih Hidup', value: 'Masih Hidup' },
                          { label: 'Meninggal', value: 'Meninggal' }
                        ]"
                      />
                      <BaseSelect
                        v-model="currentApplicant.pendidikan_ayah"
                        label="Pendidikan *"
                        :options="[
                          { label: 'SD / Sederajat', value: 'SD / Sederajat' },
                          { label: 'SMP / Sederajat', value: 'SMP / Sederajat' },
                          { label: 'SMA Sederajat', value: 'SMA Sederajat' },
                          { label: 'D3', value: 'D3' },
                          { label: 'S1', value: 'S1' },
                          { label: 'S2', value: 'S2' },
                          { label: 'S3', value: 'S3' },
                          { label: 'Tidak Bersekolah', value: 'Tidak Bersekolah' }
                        ]"
                      />
                      <BaseSelect
                        v-model="currentApplicant.pekerjaan_ayah"
                        label="Pekerjaan *"
                        :options="[
                          { label: 'Karyawan Swasta', value: 'Karyawan Swasta' },
                          { label: 'PNS / ASN', value: 'PNS' },
                          { label: 'Wiraswasta', value: 'Wiraswasta' },
                          { label: 'Petani / Peternak', value: 'Petani' },
                          { label: 'Buruh', value: 'Buruh' },
                          { label: 'Guru / Dosen', value: 'Guru' },
                          { label: 'TNI / Polri', value: 'TNI/Polri' },
                          { label: 'Lainnya', value: 'Lainnya' }
                        ]"
                      />
                      <BaseSelect
                        v-model="currentApplicant.penghasilan_ayah"
                        label="Penghasilan Bulanan *"
                        :options="[
                          { label: '< Rp. 1.000.000', value: '< Rp. 1.000.000' },
                          { label: 'Rp. 1.000.000 - Rp. 1.999.999', value: 'Rp. 1.000.000 - Rp. 1.999.999' },
                          { label: 'Rp. 2.000.000 - Rp. 4.999.999', value: 'Rp. 2.000.000 - Rp. 4.999.999' },
                          { label: 'Rp. 5.000.000 - Rp. 9.999.999', value: 'Rp. 5.000.000 - Rp. 9.999.999' },
                          { label: '>= Rp. 10.000.000', value: '>= Rp. 10.000.000' },
                          { label: 'Tidak Berpenghasilan', value: 'Tidak Berpenghasilan' }
                        ]"
                      />
                    </div>
                  </div>
                </div>

                <!-- Data Ibu Kandung -->
                <div class="pt-4 border-t border-base-300">
                  <div class="flex items-center gap-2 mb-3 pb-2 border-b border-base-300">
                    <span class="w-6 h-6 rounded-full bg-primary text-white font-bold inline-flex items-center justify-center text-xs shadow-2xs">2</span>
                    <h4 class="font-bold text-sm text-base-content">Data Ibu Kandung</h4>
                  </div>
                  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div class="space-y-4">
                      <BaseInput
                        v-model="currentApplicant.nama_ibu"
                        label="Nama Ibu Kandung *"
                        placeholder="Nur Qomariah"
                        required
                      />
                      <BaseInput
                        v-model="currentApplicant.nik_ibu"
                        label="NIK Ibu *"
                        placeholder="3517077005820005"
                        required
                      />
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <BaseInput
                          v-model="currentApplicant.tempat_lahir_ibu"
                          label="Tempat Lahir *"
                          placeholder="Sidoarjo"
                          required
                        />
                        <BaseInput
                          v-model="currentApplicant.tanggal_lahir_ibu"
                          type="date"
                          label="Tanggal Lahir *"
                          required
                        />
                      </div>
                      <BaseInput
                        v-model="currentApplicant.telepon_ibu"
                        label="Nomor Hp *"
                        placeholder="089676058662"
                        required
                      />
                    </div>
                    <div class="space-y-4">
                      <BaseSelect
                        v-model="currentApplicant.status_ibu"
                        label="Status Ibu Kandung *"
                        :options="[
                          { label: 'Masih Hidup', value: 'Masih Hidup' },
                          { label: 'Meninggal', value: 'Meninggal' }
                        ]"
                      />
                      <BaseSelect
                        v-model="currentApplicant.pendidikan_ibu"
                        label="Pendidikan *"
                        :options="[
                          { label: 'SD / Sederajat', value: 'SD / Sederajat' },
                          { label: 'SMP / Sederajat', value: 'SMP / Sederajat' },
                          { label: 'SMA Sederajat', value: 'SMA Sederajat' },
                          { label: 'D3', value: 'D3' },
                          { label: 'S1', value: 'S1' },
                          { label: 'S2', value: 'S2' },
                          { label: 'S3', value: 'S3' },
                          { label: 'Tidak Bersekolah', value: 'Tidak Bersekolah' }
                        ]"
                      />
                      <BaseSelect
                        v-model="currentApplicant.pekerjaan_ibu"
                        label="Pekerjaan *"
                        :options="[
                          { label: 'Tidak Bekerja', value: 'Tidak Bekerja' },
                          { label: 'Ibu Rumah Tangga', value: 'Ibu Rumah Tangga' },
                          { label: 'Karyawan Swasta', value: 'Karyawan Swasta' },
                          { label: 'PNS / ASN', value: 'PNS' },
                          { label: 'Wiraswasta', value: 'Wiraswasta' },
                          { label: 'Guru / Dosen', value: 'Guru' },
                          { label: 'Lainnya', value: 'Lainnya' }
                        ]"
                      />
                      <BaseSelect
                        v-model="currentApplicant.penghasilan_ibu"
                        label="Penghasilan Bulanan *"
                        :options="[
                          { label: 'Tidak Berpenghasilan', value: 'Tidak Berpenghasilan' },
                          { label: '< Rp. 1.000.000', value: '< Rp. 1.000.000' },
                          { label: 'Rp. 1.000.000 - Rp. 1.999.999', value: 'Rp. 1.000.000 - Rp. 1.999.999' },
                          { label: 'Rp. 2.000.000 - Rp. 4.999.999', value: 'Rp. 2.000.000 - Rp. 4.999.999' },
                          { label: '>= Rp. 5.000.000', value: '>= Rp. 5.000.000' }
                        ]"
                      />
                    </div>
                  </div>
                </div>

                <!-- Data Wali -->
                <div class="pt-4 border-t border-base-300">
                  <div class="flex items-center gap-2 mb-3 pb-2 border-b border-base-300">
                    <span class="w-6 h-6 rounded-full bg-primary text-white font-bold inline-flex items-center justify-center text-xs shadow-2xs">3</span>
                    <h4 class="font-bold text-sm text-base-content">Data Wali</h4>
                  </div>
                  <div class="space-y-4">
                    <BaseSelect
                      v-model="currentApplicant.status_wali"
                      label="Punya Wali? *"
                      :options="[
                        { label: 'Sama dengan orang tua', value: 'Sama dengan orang tua' },
                        { label: 'Ya (Ada Wali Khusus)', value: 'Ada Wali Khusus' },
                        { label: 'Tidak Ada Wali', value: 'Tidak Ada Wali' }
                      ]"
                    />

                    <div
                      v-if="currentApplicant.status_wali === 'Ada Wali Khusus'"
                      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-base-200/50 rounded-2xl border border-base-300 mt-2"
                    >
                      <BaseInput v-model="currentApplicant.nama_wali" label="Nama Lengkap Wali" />
                      <BaseInput v-model="currentApplicant.nik_wali" label="NIK Wali" />
                      <BaseInput v-model="currentApplicant.telepon_wali" label="No. WhatsApp Wali" />
                      <BaseInput v-model="currentApplicant.pekerjaan_wali" label="Pekerjaan Wali" />
                    </div>
                  </div>
                </div>
              </div>

              <template #footer>
                <div class="flex justify-between items-center w-full">
                  <BaseButton variant="ghost" size="sm" @click="activeLengkapiSubtab = 'santri'">
                    <template #icon-left>
                      <ChevronLeft class="w-4 h-4" />
                    </template>
                    <span>Kembali</span>
                  </BaseButton>
                  <BaseButton variant="primary" size="sm" @click="activeLengkapiSubtab = 'prestasi'">
                    <span>Lanjutkan</span>
                    <template #icon-right>
                      <ChevronRight class="w-4 h-4" />
                    </template>
                  </BaseButton>
                </div>
              </template>
            </BaseCard>
          </div>

          <!-- ==================== TAB 3: PRESTASI ==================== -->
          <div v-show="activeLengkapiSubtab === 'prestasi'">
            <BaseCard title="Prestasi">
              <div class="space-y-4 py-2">
                <p class="text-xs text-base-content/75 italic">
                  *Isi data jika punya, jika tidak maka bisa dikosongkan saja
                </p>

                <!-- Tabel Dinamis Prestasi -->
                <div class="overflow-x-auto rounded-xl border border-base-300">
                  <table class="table w-full text-xs">
                    <thead class="bg-base-200/90 text-base-content text-[11px] uppercase font-bold border-b border-base-300">
                      <tr>
                        <th class="w-10 text-center">#</th>
                        <th class="min-w-[130px]">Jenis</th>
                        <th class="min-w-[130px]">Tingkat</th>
                        <th class="min-w-[260px]">Nama</th>
                        <th class="min-w-[90px]">Tahun</th>
                        <th class="min-w-[190px]">Penyelenggara</th>
                        <th class="w-12 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-base-200">
                      <tr v-for="(item, idx) in currentApplicant.prestasi" :key="item.id || idx" class="hover:bg-base-200/40">
                        <td class="text-center font-bold text-base-content/60">{{ idx + 1 }}</td>
                        <td>
                          <select v-model="item.jenis" class="select select-bordered select-xs w-full rounded-lg">
                            <option value="Sains">Sains</option>
                            <option value="Keagamaan">Keagamaan</option>
                            <option value="Olahraga">Olahraga</option>
                            <option value="Seni & Budaya">Seni & Budaya</option>
                            <option value="Bahasa">Bahasa</option>
                            <option value="Lain-lain">Lain-lain</option>
                          </select>
                        </td>
                        <td>
                          <select v-model="item.tingkat" class="select select-bordered select-xs w-full rounded-lg">
                            <option value="Kecamatan">Kecamatan</option>
                            <option value="Kabupaten">Kabupaten</option>
                            <option value="Provinsi">Provinsi</option>
                            <option value="Nasional">Nasional</option>
                            <option value="Internasional">Internasional</option>
                          </select>
                        </td>
                        <td>
                          <input
                            v-model="item.nama"
                            type="text"
                            class="input input-bordered input-xs w-full rounded-lg"
                            placeholder="Nama prestasi / kejuaraan"
                          />
                        </td>
                        <td>
                          <input
                            v-model="item.tahun"
                            type="text"
                            class="input input-bordered input-xs w-full rounded-lg text-center"
                            placeholder="2024"
                          />
                        </td>
                        <td>
                          <input
                            v-model="item.penyelenggara"
                            type="text"
                            class="input input-bordered input-xs w-full rounded-lg"
                            placeholder="Penyelenggara kegiatan"
                          />
                        </td>
                        <td class="text-center">
                          <button
                            type="button"
                            class="btn btn-ghost btn-xs btn-square text-error hover:bg-error/10"
                            title="Hapus baris prestasi"
                            @click="removePrestasi(idx)"
                          >
                            <Trash2 class="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                      <tr v-if="currentApplicant.prestasi.length === 0">
                        <td colspan="7" class="text-center py-6 text-base-content/50">
                          Belum ada data prestasi. Silakan klik tombol di bawah untuk menambah baris prestasi jika ada.
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="pt-1">
                  <BaseButton variant="outline" size="xs" class="gap-1.5 font-medium" @click="addPrestasi">
                    <template #icon-left>
                      <Plus class="w-3.5 h-3.5" />
                    </template>
                    Tambah Baris Prestasi
                  </BaseButton>
                </div>
              </div>

              <template #footer>
                <div class="flex justify-between items-center w-full">
                  <BaseButton variant="ghost" size="sm" @click="activeLengkapiSubtab = 'orangtua'">
                    <template #icon-left>
                      <ChevronLeft class="w-4 h-4" />
                    </template>
                    <span>Kembali</span>
                  </BaseButton>
                  <BaseButton variant="primary" size="sm" @click="activeLengkapiSubtab = 'registrasi'">
                    <span>Lanjutkan</span>
                    <template #icon-right>
                      <ChevronRight class="w-4 h-4" />
                    </template>
                  </BaseButton>
                </div>
              </template>
            </BaseCard>
          </div>

          <!-- ==================== TAB 4: DATA REGISTRASI ==================== -->
          <div v-show="activeLengkapiSubtab === 'registrasi'">
            <BaseCard title="Data Registrasi">
              <div class="space-y-5 py-2">
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  <div class="sm:col-span-2 lg:col-span-3">
                    <BaseSelect
                      v-model="currentApplicant.jenis_pendaftaran"
                      label="Jenis Pendaftaran"
                      :options="[
                        { label: 'Siswa Baru', value: 'Siswa Baru' },
                        { label: 'Pindahan', value: 'Pindahan' }
                      ]"
                    />
                  </div>

                  <div class="sm:col-span-2 lg:col-span-3">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <BaseSelect
                        v-model="currentApplicant.hafalan_quran"
                        label="Hafalan Al-Quran"
                        :options="[
                          { label: 'Ya', value: 'Ya' },
                          { label: 'Tidak', value: 'Tidak' }
                        ]"
                      />
                      <BaseInput
                        v-if="currentApplicant.hafalan_quran === 'Ya'"
                        v-model="currentApplicant.jumlah_juz"
                        type="number"
                        label="Jumlah Juz"
                        placeholder="2"
                        min="1"
                        max="30"
                      />
                    </div>
                  </div>

                  <BaseSelect
                    v-model="currentApplicant.sekolah_tujuan"
                    label="Pilihan Madrasah / Sekolah"
                    :options="[
                      { label: 'MTs Assa\'adah II', value: 'MTs Assa\'adah II' },
                      { label: 'MA Assa\'adah', value: 'MA Assa\'adah' },
                      { label: 'SMP Qomaruddin', value: 'SMP Qomaruddin' },
                      { label: 'SMA Assa\'adah', value: 'SMA Assa\'adah' },
                      { label: 'SMK Qomaruddin', value: 'SMK Qomaruddin' }
                    ]"
                  />

                  <BaseSelect
                    v-model="currentApplicant.gelombang"
                    label="Gelombang Pendaftaran"
                    :options="[
                      { label: 'Gelombang Inden 2027/2028', value: 'Gelombang Inden 2027/2028' },
                      { label: 'Gelombang 1 Reguler', value: 'Gelombang 1 Reguler' },
                      { label: 'Gelombang 2 Reguler', value: 'Gelombang 2 Reguler' }
                    ]"
                  />

                  <BaseSelect
                    v-model="currentApplicant.status_mondok"
                    label="Rencana Status Mondok"
                    :options="[
                      { label: 'Mondok (Santri Mukim)', value: 'Mondok (Santri Mukim)' },
                      { label: 'Non-Mukim (Santri Kalong / Laju)', value: 'Non-Mukim' }
                    ]"
                  />
                </div>
              </div>

              <template #footer>
                <div class="flex justify-between items-center w-full">
                  <BaseButton variant="ghost" size="sm" @click="activeLengkapiSubtab = 'prestasi'">
                    <template #icon-left>
                      <ChevronLeft class="w-4 h-4" />
                    </template>
                    <span>Kembali</span>
                  </BaseButton>
                  <div class="flex items-center gap-2">
                    <BaseButton variant="outline" size="sm" @click="activeLengkapiSubtab = 'berkas'">
                      <span>Berkas Persyaratan</span>
                      <template #icon-right>
                        <ChevronRight class="w-4 h-4" />
                      </template>
                    </BaseButton>
                    <BaseButton variant="primary" size="sm" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold" @click="handleSaveData">
                      <template #icon-left>
                        <Save class="w-4 h-4" />
                      </template>
                      <span>Simpan</span>
                    </BaseButton>
                  </div>
                </div>
              </template>
            </BaseCard>
          </div>

          <!-- ==================== TAB 5: BERKAS PERSYARATAN & DOKUMEN DIGITAL ==================== -->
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

              <!-- ==================== PETUNJUK & PANDUAN UNGGAH BERKAS ==================== -->
              <div class="mb-6 p-4 sm:p-5 rounded-2xl bg-base-200/50 border border-base-300 space-y-4">
                <div class="flex items-start sm:items-center justify-between gap-3 flex-wrap border-b border-base-300 pb-3">
                  <div class="flex items-center gap-2.5">
                    <div class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <FolderCheck class="w-5 h-5" />
                    </div>
                    <div>
                      <h4 class="font-bold text-sm sm:text-base text-base-content">
                        Petunjuk & Ketentuan Unggah Berkas Persyaratan
                      </h4>
                      <p class="text-[11px] text-base-content/60">
                        Harap baca panduan format dan batas ukuran dokumen berikut agar proses verifikasi berjalan lancar
                      </p>
                    </div>
                  </div>

                  <!-- Supported Formats Badges -->
                  <div class="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <BaseBadge variant="primary" size="sm" class="font-mono font-bold">.PDF</BaseBadge>
                    <BaseBadge variant="neutral" size="sm" class="font-mono font-bold">.JPG</BaseBadge>
                    <BaseBadge variant="neutral" size="sm" class="font-mono font-bold">.JPEG</BaseBadge>
                    <BaseBadge variant="neutral" size="sm" class="font-mono font-bold">.PNG</BaseBadge>
                    <BaseBadge variant="neutral" size="sm" class="font-mono font-bold">.WEBP</BaseBadge>
                    <BaseBadge variant="warning" size="sm" class="font-semibold">Maks. 2 MB</BaseBadge>
                  </div>
                </div>

                <!-- Guidance Steps Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs text-base-content/85">
                  <div class="flex items-start gap-2.5 p-3 rounded-xl bg-base-100 border border-base-200">
                    <div class="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                      1
                    </div>
                    <div class="space-y-0.5">
                      <p class="font-bold text-base-content">Format Dokumen Resmi (PDF & Gambar)</p>
                      <p class="text-[11px] text-base-content/70 leading-relaxed">
                        Dokumen kependudukan dan akademik (KK, Akta Kelahiran, SKL/Ijazah, Bukti Pendaftaran) disarankan dalam format <strong>PDF</strong>. Untuk Pas Foto Santri gunakan <strong>JPG/PNG/WEBP</strong> latar berwarna formal.
                      </p>
                    </div>
                  </div>

                  <div class="flex items-start gap-2.5 p-3 rounded-xl bg-base-100 border border-base-200">
                    <div class="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                      2
                    </div>
                    <div class="space-y-0.5">
                      <p class="font-bold text-base-content">Batas Ukuran & Kejernihan File</p>
                      <p class="text-[11px] text-base-content/70 leading-relaxed">
                        Ukuran tiap file <strong>maksimal 2 MB (2.048 KB)</strong>. Pastikan hasil scan atau foto dokumen tidak buram, teks/tulisan NIK dan nama terbaca jelas, tidak terpotong, dan stempel/tanda tangan terlihat utuh.
                      </p>
                    </div>
                  </div>

                  <div class="flex items-start gap-2.5 p-3 rounded-xl bg-base-100 border border-base-200">
                    <div class="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                      3
                    </div>
                    <div class="space-y-0.5">
                      <p class="font-bold text-base-content">Cara Unggah / Ganti Berkas</p>
                      <p class="text-[11px] text-base-content/70 leading-relaxed">
                        Klik tombol <strong>Unggah / Ganti</strong> pada baris berkas di tabel bawah. Anda dapat memilih file dari galeri HP / folder komputer atau menyeret (drag-and-drop) file langsung ke area unggahan.
                      </p>
                    </div>
                  </div>

                  <div class="flex items-start gap-2.5 p-3 rounded-xl bg-base-100 border border-base-200">
                    <div class="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                      4
                    </div>
                    <div class="space-y-0.5">
                      <p class="font-bold text-base-content">Pratinjau & Simpan Perubahan</p>
                      <p class="text-[11px] text-base-content/70 leading-relaxed">
                        Gunakan tombol <strong>Pratinjau (Ikon Mata)</strong> untuk mengecek apakah berkas yang diunggah sudah benar. Setelah seluruh berkas terunggah, tekan tombol <strong>Simpan Seluruh Data</strong> dan <strong>Cetak Tanda Terima</strong>.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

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
                            <div class="flex items-center gap-2 flex-wrap">
                              <span class="font-bold text-base-content text-xs sm:text-sm">{{ doc.name }}</span>
                              <BaseBadge variant="neutral" outline size="xs" class="font-mono text-[10px]">{{ doc.allowedTypes || 'PDF, JPG, PNG' }}</BaseBadge>
                            </div>
                            <div class="font-mono text-[10px] text-base-content/60 mt-0.5">
                              {{ doc.fileName }}
                            </div>
                            <div v-if="doc.keterangan" class="text-[10px] text-base-content/50 italic mt-0.5">
                              *{{ doc.keterangan }}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span class="text-base-content/80 font-medium">{{ doc.category }}</span>
                      </td>
                      <td>
                        <BaseBadge variant="ghost" size="sm" class="font-mono text-[11px]">
                          {{ doc.format }}
                        </BaseBadge>
                      </td>
                      <td>
                        <BaseBadge :variant="doc.isUploaded ? 'success' : 'neutral'" size="sm" class="font-bold gap-1">
                          <Check v-if="doc.isUploaded" class="w-3 h-3" />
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
                            :title="doc.isUploaded ? 'Ganti Berkas' : 'Unggah Berkas'"
                            @click="openUpload(doc)"
                          >
                            <template #icon-left>
                              <Upload class="w-3 h-3" />
                            </template>
                            {{ doc.isUploaded ? 'Ganti' : 'Unggah' }}
                          </BaseButton>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <template #footer>
                <div class="flex flex-wrap justify-between items-center gap-2 w-full">
                  <BaseButton variant="ghost" size="sm" @click="activeLengkapiSubtab = 'registrasi'">
                    <template #icon-left>
                      <ChevronLeft class="w-4 h-4" />
                    </template>
                    <span>Kembali</span>
                  </BaseButton>

                  <div class="flex items-center gap-2">
                    <BaseButton
                      variant="outline"
                      size="sm"
                      class="font-semibold"
                      @click="isPrintReceiptOpen = true"
                    >
                      <template #icon-left>
                        <Printer class="w-4 h-4" />
                      </template>
                      <span>Cetak Tanda Terima</span>
                    </BaseButton>

                    <BaseButton
                      variant="primary"
                      size="sm"
                      class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                      @click="handleSaveData"
                    >
                      <template #icon-left>
                        <Save class="w-4 h-4" />
                      </template>
                      <span>Simpan Seluruh Data</span>
                    </BaseButton>
                  </div>
                </div>
              </template>
            </BaseCard>
          </div>
        </section>

        <!-- ==================== VIEW 3: PENGUMUMAN ==================== -->
        <section v-else-if="activeMenu === 'pengumuman'" class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
            <div>
              <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-base-content flex items-center gap-2">
                <Megaphone class="w-6 h-6 text-primary" />
                <span>Pengumuman & Agenda PSB</span>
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
                  Alhamdulillah, pendaftaran Ananda <strong>{{ currentApplicant.nama_lengkap }}</strong> telah dinyatakan <strong>DITERIMA</strong> pada Pondok Pesantren Qomaruddin. Silakan unduh dan cetak Bukti Tanda Terima (TT-PSB) untuk dibawa saat tes fisik dan daftar ulang.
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
                  Tes kemampuan baca Al-Qur'an dan wawancara komitmen wali santri dilaksanakan bertempat di Gedung Pusat PSB Pondok Pesantren Qomaruddin Sampurnan Bungah Gresik pukul 08.00 WIB s.d selesai.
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
            Dokumen resmi tersimpan aman di server PSB Pondok Pesantren Qomaruddin.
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
        <!-- Petunjuk Singkat Validasi -->
        <div class="p-3 bg-base-200/70 rounded-xl text-xs space-y-2 border border-base-300">
          <div class="flex items-center justify-between">
            <span class="text-base-content/70 font-bold uppercase text-[10px] tracking-wider">Ketentuan Berkas Valid:</span>
            <BaseBadge variant="warning" size="xs" class="font-bold">Maks. 2 MB</BaseBadge>
          </div>
          <p class="text-base-content/80 text-[11px] leading-relaxed">
            Format yang didukung: <strong>PDF, JPG, JPEG, PNG, WEBP</strong>. Dokumen harus jelas, terbaca sempurna, dan tidak terpotong.
          </p>
          <div class="flex flex-wrap gap-1 pt-0.5">
            <span class="px-2 py-0.5 rounded bg-base-100 border border-base-300 font-mono text-[10px] font-bold text-primary">.pdf</span>
            <span class="px-2 py-0.5 rounded bg-base-100 border border-base-300 font-mono text-[10px] font-bold">.jpg</span>
            <span class="px-2 py-0.5 rounded bg-base-100 border border-base-300 font-mono text-[10px] font-bold">.jpeg</span>
            <span class="px-2 py-0.5 rounded bg-base-100 border border-base-300 font-mono text-[10px] font-bold">.png</span>
            <span class="px-2 py-0.5 rounded bg-base-100 border border-base-300 font-mono text-[10px] font-bold">.webp</span>
          </div>
        </div>

        <!-- Warning / Error Alert jika format / size salah -->
        <div v-if="uploadValidationError" class="alert alert-error shadow-xs py-2.5 px-3 rounded-xl text-xs flex items-start gap-2">
          <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
          <span>{{ uploadValidationError }}</span>
        </div>

        <!-- File Picker -->
        <div
          class="border-2 border-dashed border-base-300 hover:border-primary p-6 rounded-2xl text-center space-y-3 bg-base-100 transition-colors cursor-pointer group"
          @dragover.prevent
          @drop.prevent="onFileDropped"
        >
          <div class="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
            <Upload class="w-6 h-6" />
          </div>
          <div>
            <label class="btn btn-sm btn-primary rounded-xl cursor-pointer text-xs shadow-xs">
              <span>Pilih File dari Komputer / HP</span>
              <input
                type="file"
                class="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                @change="onFileSelected"
              />
            </label>
            <p class="text-[11px] text-base-content/50 mt-2">atau tarik & lepaskan (drag and drop) file ke area ini</p>
          </div>
          <div v-if="selectedFile" class="p-2.5 bg-success/10 text-success rounded-xl font-mono text-xs border border-success/20 flex items-center justify-center gap-2">
            <CheckCircle2 class="w-4 h-4 shrink-0" />
            <span class="truncate max-w-[280px]">File siap diunggah: <strong>{{ selectedFile.name }}</strong> ({{ Math.round(selectedFile.size / 1024) }} KB)</span>
          </div>
        </div>

        <!-- Progress Indicator -->
        <div v-if="isUploading" class="space-y-1.5">
          <div class="flex justify-between text-xs font-mono">
            <span>Mengunggah dokumen...</span>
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
            class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
            @click="handleUploadFile"
          >
            <template #icon-left>
              <Upload class="w-4 h-4" />
            </template>
            <span>{{ isUploading ? 'Mengunggah...' : 'Konfirmasi & Unggah' }}</span>
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL 3: CETAK TANDA TERIMA (TT-PSB) ==================== -->
    <BaseModal
      v-model="isPrintReceiptOpen"
      title="Cetak Tanda Terima Pendaftaran (TT-PSB)"
      size="md"
    >
      <div class="p-6 bg-base-100 border-2 border-dashed border-base-300 rounded-2xl shadow-sm text-base-content text-xs font-sans space-y-4">
        <!-- Kop TT -->
        <div class="flex items-center justify-between border-b border-base-200 pb-3">
          <div class="flex items-center gap-3">
            <img :src="logoQomaruddin" alt="Logo" class="w-10 h-10 object-contain" />
            <div>
              <h4 class="font-bold text-xs uppercase tracking-wide text-base-content">Pondok Pesantren Qomaruddin</h4>
              <p class="text-[10px] text-base-content/60">Bukti Tanda Terima Pendaftaran (TT-PSB)</p>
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
          <strong>Perhatian:</strong> Simpan lembar Tanda Terima (TT-PSB) ini untuk dibawa saat verifikasi fisik & pelaksanaan tes seleksi santri baru.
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
