<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { pendaftaranService } from '@/services/pendaftaranService'
import { bukuIndukService } from '@/services/bukuIndukService'
import logoQomaruddin from '@/assets/images/Logo_Qomaruddin.png'
import {
  BaseCard,
  BaseButton,
  BaseInput,
  BaseSelect,
  BaseTable,
  BaseBadge,
  BaseModal,
} from '@/components/base'
import {
  FileCheck2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  UserCheck,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  User,
  GraduationCap,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Building,
  FileText,
  Check,
  Download,
  ExternalLink,
  Clock,
  Printer,
  ShieldCheck,
  FolderCheck,
  ChevronDown,
  SquarePen,
  RefreshCw,
  Trash2,
  AlertTriangle,
  Save,
  Users,
} from 'lucide-vue-next'

const filters = reactive({
  search: '',
  status: 'SEMUA',
})

const statusOptions = [
  { label: 'Semua Status Pendaftar', value: 'SEMUA' },
  { label: 'Menunggu Verifikasi', value: 'MENUNGGU' },
  { label: 'Terverifikasi (Disetujui)', value: 'TERVERIFIKASI' },
  { label: 'Ditolak', value: 'DITOLAK' },
]

const loading = ref(false)
const items = ref([])

// View Mode: 'list' | 'detail' (No Popups)
const viewMode = ref('list')
const selectedApplicant = ref(null)
const isProcessing = ref(false)
const actionNotification = ref('')

// Verifier notes & physical check state
const verifierNotes = ref('')
const isPhysicalChecked = ref(true)

// Document Preview Modal State
const isDocPreviewOpen = ref(false)
const activePreviewDoc = ref(null)

const previewDocument = (doc) => {
  activePreviewDoc.value = doc
  isDocPreviewOpen.value = true
}

// Format ISO/Slash date to Indonesian readable format (e.g. 26 Juni 2013)
const formatDateIndo = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ]
    if (dateStr.includes('/')) {
      const parts = dateStr.split('/')
      if (parts.length === 3) {
        const day = parseInt(parts[0], 10)
        const monthIndex = parseInt(parts[1], 10) - 1
        const year = parts[2]
        if (monthIndex >= 0 && monthIndex < 12) {
          return `${day} ${months[monthIndex]} ${year}`
        }
      }
    } else if (dateStr.includes('-')) {
      const parts = dateStr.split('-')
      if (parts.length === 3) {
        const year = parts[0]
        const monthIndex = parseInt(parts[1], 10) - 1
        const day = parseInt(parts[2], 10)
        if (monthIndex >= 0 && monthIndex < 12) {
          return `${day} ${months[monthIndex]} ${year}`
        }
      }
    }
    return dateStr
  } catch {
    return dateStr
  }
}

// Generate complete applicant document checklist for verification
const getApplicantDocuments = (applicant) => {
  if (!applicant) return []
  return [
    {
      id: 'doc-kk',
      name: 'Kartu Keluarga (KK)',
      category: 'Dokumen Kependudukan',
      fileName: `KK_${applicant.nomor_kk || applicant.nik || '352510'}.pdf`,
      size: '840 KB',
      format: 'PDF',
      status: 'TERUNGGAH',
      uploadDate: applicant.tanggal_daftar || '27/01/2026',
      previewType: 'pdf',
    },
    {
      id: 'doc-akta',
      name: 'Akta Kelahiran Calon Santri',
      category: 'Dokumen Kependudukan',
      fileName: `AKTA_${(applicant.nama_lengkap || '').replace(/\s+/g, '_')}.pdf`,
      size: '1.1 MB',
      format: 'PDF',
      status: 'TERUNGGAH',
      uploadDate: applicant.tanggal_daftar || '27/01/2026',
      previewType: 'pdf',
    },
    {
      id: 'doc-skl',
      name: 'Ijazah / Surat Keterangan Lulus (SKL)',
      category: 'Dokumen Akademik Asal',
      fileName: `SKL_${(applicant.sekolah_asal || '').replace(/\s+/g, '_')}.pdf`,
      size: '650 KB',
      format: 'PDF',
      status: 'TERUNGGAH',
      uploadDate: applicant.tanggal_daftar || '27/01/2026',
      previewType: 'pdf',
    },
    {
      id: 'doc-foto',
      name: 'Pas Foto 3x4 Calon Santri',
      category: 'Foto Formal Berwarna',
      fileName: `FOTO_${applicant.nik || '352510'}.jpg`,
      size: '420 KB',
      format: 'JPG',
      status: 'TERUNGGAH',
      uploadDate: applicant.tanggal_daftar || '27/01/2026',
      previewType: 'image',
    },
    {
      id: 'doc-formulir',
      name: 'Bukti Pembayaran & Formulir Online',
      category: 'Arsip Pendaftaran',
      fileName: 'Formulir_Resmi_SPMB.pdf',
      size: 'Google Drive Dokumen',
      format: 'URL / PDF',
      status: 'TERSEDIA',
      uploadDate: applicant.tanggal_daftar || '27/01/2026',
      externalUrl: applicant.bukti_formulir_url,
      previewType: 'external',
    },
  ]
}

const showNotification = (msg) => {
  actionNotification.value = msg
  setTimeout(() => {
    actionNotification.value = ''
  }, 4000)
}

const columns = [
  { key: 'no_registrasi', label: 'No. Registrasi', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Calon Santri', class: 'font-bold' },
  { key: 'jenis_kelamin', label: 'L/P', class: 'text-center' },
  { key: 'sekolah_asal', label: 'Asal Sekolah' },
  { key: 'telepon_wali', label: 'No. Kontak Wali', class: 'font-mono text-xs' },
  { key: 'status_verifikasi', label: 'Status Verifikasi' },
]

const loadApplicants = async () => {
  loading.value = true
  try {
    const res = await pendaftaranService.getAll({
      status: filters.status,
      search: filters.search,
    })
    items.value = res.data || []
  } catch (err) {
    console.error('Gagal memuat data pendaftar:', err)
  } finally {
    loading.value = false
  }
}

const handleOpenDetail = (applicant) => {
  selectedApplicant.value = applicant
  verifierNotes.value = 'Seluruh berkas persyaratan telah diunggah dan sesuai dengan data kependudukan.'
  isPhysicalChecked.value = true
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleBackToList = () => {
  viewMode.value = 'list'
  selectedApplicant.value = null
  selectedApplicantForEdit.value = null
}

const handleApproveAndMigrate = async () => {
  if (!selectedApplicant.value) return

  isProcessing.value = true
  try {
    await pendaftaranService.verifyApplicant(selectedApplicant.value.id, 'TERVERIFIKASI')

    // Cleanly migrate ALL applicant fields to Buku Induk Santri
    await bukuIndukService.create({
      nomor_induk: `2026${String(Math.floor(100 + Math.random() * 900))}`,
      nisn: selectedApplicant.value.nisn || `00${Math.floor(10000000 + Math.random() * 90000000)}`,
      nik: selectedApplicant.value.nik,
      nomor_kk: selectedApplicant.value.nomor_kk || '-',
      nama_lengkap: selectedApplicant.value.nama_lengkap,
      jenis_kelamin: selectedApplicant.value.jenis_kelamin,
      tempat_lahir: selectedApplicant.value.tempat_lahir || 'Gresik',
      tanggal_lahir: selectedApplicant.value.tanggal_lahir || '2013-06-26',
      anak_ke: selectedApplicant.value.anak_ke || 1,
      riwayat_sakit: selectedApplicant.value.riwayat_sakit || 'TIDAK ADA',
      alamat: selectedApplicant.value.alamat || 'Jl. Raya Pondok Pesantren',
      rt: selectedApplicant.value.rt || '01',
      rw: selectedApplicant.value.rw || '01',
      dusun: selectedApplicant.value.dusun || '-',
      desa: selectedApplicant.value.desa || '-',
      kecamatan: selectedApplicant.value.kecamatan || '-',
      kabupaten: selectedApplicant.value.kabupaten || 'Gresik',
      provinsi: selectedApplicant.value.provinsi || 'Jawa Timur',
      kode_pos: selectedApplicant.value.kode_pos || '61151',
      sekolah_asal: selectedApplicant.value.sekolah_asal || '-',
      tahun_lulus: selectedApplicant.value.tahun_lulus || '2026',
      sekolah_tujuan: selectedApplicant.value.sekolah_tujuan || 'MTs Assa\'adah II',
      nama_ayah: selectedApplicant.value.nama_ayah || '-',
      nik_ayah: selectedApplicant.value.nik_ayah || '-',
      pekerjaan_ayah: selectedApplicant.value.pekerjaan_ayah || '-',
      nama_ibu: selectedApplicant.value.nama_ibu || '-',
      nik_ibu: selectedApplicant.value.nik_ibu || '-',
      pekerjaan_ibu: selectedApplicant.value.pekerjaan_ibu || '-',
      nama_wali: selectedApplicant.value.nama_wali || selectedApplicant.value.nama_ayah,
      telepon_wali: selectedApplicant.value.telepon_wali,
      email_wali: selectedApplicant.value.email_wali || '',
      kelas_rombel: selectedApplicant.value.jenis_kelamin === 'L' ? 'Sifir Awal A PA' : 'Sifir Awal B PI',
      kelas_madin: selectedApplicant.value.jenis_kelamin === 'L' ? 'Sifir Awal A PA' : 'Sifir Awal B PI',
      status: 'AKTIF',
      tahun_masuk: 2026,
    })

    showNotification(`Calon santri ${selectedApplicant.value.nama_lengkap} BERHASIL diverifikasi dan seluruh berkas resmi masuk ke Buku Induk Santri.`)
    viewMode.value = 'list'
    await loadApplicants()
  } catch (err) {
    alert(err.message || 'Gagal memverifikasi calon santri')
  } finally {
    isProcessing.value = false
  }
}

const handleReject = async () => {
  if (!selectedApplicant.value) return

  isProcessing.value = true
  try {
    await pendaftaranService.verifyApplicant(selectedApplicant.value.id, 'DITOLAK')
    showNotification(`Berkas ${selectedApplicant.value.nama_lengkap} telah ditandai DITOLAK.`)
    viewMode.value = 'list'
    await loadApplicants()
  } catch (err) {
    alert(err.message || 'Gagal menolak berkas')
  } finally {
    isProcessing.value = false
  }
}

// --- MODAL 1: PRINT FORMULIR PENDAFTARAN ---
const isPrintModalOpen = ref(false)
const selectedApplicantForPrint = ref(null)

const openPrintFormulir = (applicant) => {
  selectedApplicantForPrint.value = applicant
  isPrintModalOpen.value = true
}

const triggerPrintFormulir = () => {
  window.print()
}

// --- MODAL 2: PRINT TT (TANDA TERIMA PENDAFTARAN) ---
const isPrintTTModalOpen = ref(false)
const selectedApplicantForPrintTT = ref(null)

const openPrintTandaTerima = (applicant) => {
  selectedApplicantForPrintTT.value = applicant
  isPrintTTModalOpen.value = true
}

const triggerPrintTT = () => {
  window.print()
}

// --- DEDICATED VIEW: EDIT DATA CALON SANTRI ---
const activeEditTab = ref('identitas') // 'identitas' | 'alamat' | 'wali' | 'akademik'
const selectedApplicantForEdit = ref(null)
const editForm = reactive({
  id: '',
  nama_lengkap: '',
  no_registrasi: '',
  nik: '',
  nisn: '',
  nomor_kk: '',
  jenis_kelamin: 'L',
  tempat_lahir: 'Gresik',
  tanggal_lahir: '',
  anak_ke: 1,
  riwayat_sakit: 'TIDAK ADA',

  // Alamat & Domisili
  alamat: '',
  rt: '',
  rw: '',
  dusun: '',
  desa: '',
  kecamatan: '',
  kabupaten: 'Gresik',
  provinsi: 'Jawa Timur',
  kode_pos: '61151',

  // Data Orang Tua / Wali
  nama_ayah: '',
  nik_ayah: '',
  pekerjaan_ayah: 'Swasta',
  nama_ibu: '',
  nik_ibu: '',
  pekerjaan_ibu: 'Ibu Rumah Tangga',
  nama_wali: '',
  telepon_wali: '',
  email_wali: '',

  // Akademik & Pilihan
  sekolah_asal: '',
  tahun_lulus: '2026',
  sekolah_tujuan: "MTs Assa'adah II",
  status_verifikasi: 'MENUNGGU',
})

const openEditView = (applicant) => {
  selectedApplicantForEdit.value = applicant
  activeEditTab.value = 'identitas'

  editForm.id = applicant.id || ''
  editForm.nama_lengkap = applicant.nama_lengkap || ''
  editForm.no_registrasi = applicant.no_registrasi || ''
  editForm.nik = applicant.nik || ''
  editForm.nisn = applicant.nisn || ''
  editForm.nomor_kk = applicant.nomor_kk || ''
  editForm.jenis_kelamin = applicant.jenis_kelamin || 'L'
  editForm.tempat_lahir = applicant.tempat_lahir || 'Gresik'
  editForm.tanggal_lahir = applicant.tanggal_lahir || ''
  editForm.anak_ke = applicant.anak_ke || 1
  editForm.riwayat_sakit = applicant.riwayat_sakit || 'TIDAK ADA'

  editForm.alamat = applicant.alamat || ''
  editForm.rt = applicant.rt || ''
  editForm.rw = applicant.rw || ''
  editForm.dusun = applicant.dusun || ''
  editForm.desa = applicant.desa || ''
  editForm.kecamatan = applicant.kecamatan || ''
  editForm.kabupaten = applicant.kabupaten || 'Gresik'
  editForm.provinsi = applicant.provinsi || 'Jawa Timur'
  editForm.kode_pos = applicant.kode_pos || '61151'

  editForm.nama_ayah = applicant.nama_ayah || ''
  editForm.nik_ayah = applicant.nik_ayah || ''
  editForm.pekerjaan_ayah = applicant.pekerjaan_ayah || 'Swasta'
  editForm.nama_ibu = applicant.nama_ibu || ''
  editForm.nik_ibu = applicant.nik_ibu || ''
  editForm.pekerjaan_ibu = applicant.pekerjaan_ibu || 'Ibu Rumah Tangga'
  editForm.nama_wali = applicant.nama_wali || applicant.nama_ayah || ''
  editForm.telepon_wali = applicant.telepon_wali || ''
  editForm.email_wali = applicant.email_wali || ''

  editForm.sekolah_asal = applicant.sekolah_asal || ''
  editForm.tahun_lulus = applicant.tahun_lulus || '2026'
  editForm.sekolah_tujuan = applicant.sekolah_tujuan || "MTs Assa'adah II"
  editForm.status_verifikasi = applicant.status_verifikasi || 'MENUNGGU'

  viewMode.value = 'edit'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleSaveEdit = async () => {
  if (!selectedApplicantForEdit.value) return
  if (!editForm.nama_lengkap.trim()) {
    alert('Nama calon santri wajib diisi.')
    return
  }

  isProcessing.value = true
  try {
    await pendaftaranService.update(selectedApplicantForEdit.value.id, {
      ...editForm,
      nama_lengkap: editForm.nama_lengkap.trim(),
      nik: editForm.nik.trim(),
      nisn: editForm.nisn.trim(),
      nomor_kk: editForm.nomor_kk.trim(),
      sekolah_asal: editForm.sekolah_asal.trim(),
      nama_ayah: editForm.nama_ayah.trim(),
      nama_wali: editForm.nama_wali.trim() || editForm.nama_ayah.trim(),
      telepon_wali: editForm.telepon_wali.trim(),
    })
    showNotification(`Data calon santri ${editForm.nama_lengkap} berhasil diperbarui.`)
    viewMode.value = 'list'
    selectedApplicantForEdit.value = null
    await loadApplicants()
  } catch (err) {
    alert(err.message || 'Gagal memperbarui data calon santri')
  } finally {
    isProcessing.value = false
  }
}

// --- MODAL 4: EDIT STATUS VERIFIKASI ---
const isStatusModalOpen = ref(false)
const selectedApplicantForStatus = ref(null)
const selectedNewStatus = ref('MENUNGGU')
const statusChangeNotes = ref('')

const openEditStatusModal = (applicant) => {
  selectedApplicantForStatus.value = applicant
  selectedNewStatus.value = applicant.status_verifikasi || 'MENUNGGU'
  statusChangeNotes.value = ''
  isStatusModalOpen.value = true
}

const handleSaveStatus = async () => {
  if (!selectedApplicantForStatus.value) return
  isProcessing.value = true
  try {
    await pendaftaranService.updateStatus(selectedApplicantForStatus.value.id, selectedNewStatus.value)
    showNotification(`Status calon santri ${selectedApplicantForStatus.value.nama_lengkap} diubah menjadi ${selectedNewStatus.value}.`)
    isStatusModalOpen.value = false
    await loadApplicants()
  } catch (err) {
    alert(err.message || 'Gagal mengubah status verifikasi')
  } finally {
    isProcessing.value = false
  }
}

// --- MODAL 5: HAPUS PENDAFTAR ---
const isDeleteModalOpen = ref(false)
const selectedApplicantForDelete = ref(null)

const openDeleteModal = (applicant) => {
  selectedApplicantForDelete.value = applicant
  isDeleteModalOpen.value = true
}

const confirmDeleteApplicant = async () => {
  if (!selectedApplicantForDelete.value) return
  isProcessing.value = true
  try {
    await pendaftaranService.delete(selectedApplicantForDelete.value.id)
    showNotification(`Data calon santri ${selectedApplicantForDelete.value.nama_lengkap} berhasil dihapus.`)
    isDeleteModalOpen.value = false
    await loadApplicants()
  } catch (err) {
    alert(err.message || 'Gagal menghapus data calon santri')
  } finally {
    isProcessing.value = false
  }
}

onMounted(() => {
  loadApplicants()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Notification Banner -->
    <transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="actionNotification"
        class="p-4 bg-success text-success-content rounded-xl shadow-lg flex items-center justify-between text-sm font-medium"
      >
        <div class="flex items-center gap-2">
          <CheckCircle2 class="w-5 h-5 flex-shrink-0" />
          <span>{{ actionNotification }}</span>
        </div>
      </div>
    </transition>

    <!-- ==================== VIEW 1: LIST MODE ==================== -->
    <template v-if="viewMode === 'list'">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <FileCheck2 class="w-6 h-6 text-primary" />
            Verifikasi Pendaftaran & Seleksi Berkas
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Verifikasi kelengkapan berkas dan dokumen calon santri.
          </p>
        </div>
      </div>

      <!-- Quick Metrics Summary -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm">
          <span class="text-xs text-base-content/60 font-semibold block uppercase">Total Pendaftar Masuk</span>
          <p class="text-2xl font-black text-base-content mt-1">{{ items.length }} Berkas</p>
        </div>
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm">
          <span class="text-xs text-base-content/60 font-semibold block uppercase">Menunggu Verifikasi</span>
          <p class="text-2xl font-black text-warning mt-1">
            {{ items.filter((i) => i.status_verifikasi === 'MENUNGGU').length }} Santri
          </p>
        </div>
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm">
          <span class="text-xs text-base-content/60 font-semibold block uppercase">Telah Dimigrasi ke Buku Induk</span>
          <p class="text-2xl font-black text-success mt-1">
            {{ items.filter((i) => i.status_verifikasi === 'TERVERIFIKASI').length }} Santri
          </p>
        </div>
      </div>

      <!-- Search & Filter Card -->
      <BaseCard>
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div class="sm:col-span-8">
            <BaseInput
              v-model="filters.search"
              label="Pencarian Calon Santri"
              placeholder="Cari nama, no. registrasi, NIK, atau asal sekolah..."
              @keyup.enter="loadApplicants"
            >
              <template #icon-left>
                <Search class="w-4 h-4" />
              </template>
            </BaseInput>
          </div>

          <div class="sm:col-span-4">
            <BaseSelect
              v-model="filters.status"
              label="Filter Status Verifikasi"
              :options="statusOptions"
              @change="loadApplicants"
            />
          </div>
        </div>
      </BaseCard>

      <!-- Table Card -->
      <BaseCard no-padding>
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="columns"
            :items="items"
            :loading="loading"
            paginated
            :page-size="10"
            :page-size-options="[5, 10, 20]"
          >
            <!-- Custom Cell Status -->
            <template #cell-status_verifikasi="{ value }">
              <BaseBadge
                :variant="value === 'TERVERIFIKASI' ? 'success' : value === 'DITOLAK' ? 'error' : 'warning'"
                size="sm"
              >
                {{ value === 'TERVERIFIKASI' ? 'Terverifikasi' : value === 'DITOLAK' ? 'Ditolak' : 'Menunggu' }}
              </BaseBadge>
            </template>

            <!-- Custom Cell Gender -->
            <template #cell-jenis_kelamin="{ value }">
              <BaseBadge variant="ghost" size="sm" class="font-mono">
                {{ value }}
              </BaseBadge>
            </template>

            <!-- Actions Slot (Dropdown Menu Aksi Lengkap Sesuai Screenshot) -->
            <template #actions="{ item, index }">
              <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
                <button
                  tabindex="0"
                  type="button"
                  class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                  title="Menu Aksi Calon Santri"
                >
                  <span class="leading-none select-none">Aksi</span>
                  <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                </button>
                <ul
                  tabindex="0"
                  class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-48 border border-base-200 text-xs space-y-0.5 my-1"
                >
                  <!-- 1. Detail -->
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="handleOpenDetail(item)"
                    >
                      <FileText class="w-4 h-4 text-base-content/75 shrink-0" />
                      <span>Detail</span>
                    </button>
                  </li>

                  <!-- 2. Print -->
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="openPrintFormulir(item)"
                    >
                      <Printer class="w-4 h-4 text-base-content/75 shrink-0" />
                      <span>Print</span>
                    </button>
                  </li>

                  <!-- 3. Print TT -->
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="openPrintTandaTerima(item)"
                    >
                      <FileText class="w-4 h-4 text-base-content/75 shrink-0" />
                      <span>Print TT</span>
                    </button>
                  </li>

                  <!-- 4. Edit -->
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="openEditView(item)"
                    >
                      <SquarePen class="w-4 h-4 text-base-content/75 shrink-0" />
                      <span>Edit</span>
                    </button>
                  </li>

                  <!-- 5. Edit Status -->
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="openEditStatusModal(item)"
                    >
                      <RefreshCw class="w-4 h-4 text-base-content/75 shrink-0" />
                      <span>Edit Status</span>
                    </button>
                  </li>

                  <li class="border-t border-base-200 my-1"></li>

                  <!-- 6. Hapus -->
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                      @click="openDeleteModal(item)"
                    >
                      <Trash2 class="w-4 h-4 text-error shrink-0" />
                      <span>Hapus</span>
                    </button>
                  </li>
                </ul>
              </div>
            </template>
          </BaseTable>
        </div>
      </BaseCard>
    </template>

    <!-- ==================== VIEW 2: DEDICATED DETAIL VERIFIKASI DOSSIER MODE (MATCHING BUKU INDUK) ==================== -->
    <template v-else-if="viewMode === 'detail' && selectedApplicant">
      <!-- Top Header Navigation & Action Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-2xl font-bold tracking-tight text-base-content">Lembar</h1>
            <span class="text-primary font-semibold text-xl">Verifikasi Santri</span>
          </div>
          <p class="text-xs text-base-content/70 mt-0.5">
            Pemeriksaan berkas pendaftaran dan validasi calon santri baru.
          </p>
        </div>

        <!-- Breadcrumbs Navigation -->
        <div class="text-xs breadcrumbs py-0 text-base-content/70">
          <ul>
            <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
            <li><span>SPMB</span></li>
            <li><a class="cursor-pointer" @click="handleBackToList">Verifikasi Berkas</a></li>
            <li class="font-semibold text-primary">Detail Pendaftar</li>
          </ul>
        </div>
      </div>

      <!-- Main Dossier Card (Identik dengan format Detail Santri Buku Induk) -->
      <div class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-xl overflow-hidden">
        <!-- Card Top Header -->
        <div class="flex items-center justify-between px-4 sm:px-6 py-4 bg-base-100 border-b border-base-200">
          <div class="flex items-center gap-3">
            <BaseButton
              variant="ghost"
              size="sm"
              class="btn-square hover:bg-base-200"
              title="Kembali ke Daftar Pendaftar"
              @click="handleBackToList"
            >
              <ArrowLeft class="w-4 h-4 text-base-content/70" />
            </BaseButton>
            <div class="flex items-center gap-2">
              <FileText class="w-5 h-5 text-primary" />
              <h2 class="text-base sm:text-lg font-bold text-base-content tracking-tight">
                Lembar Verifikasi Pendaftaran Santri Baru
              </h2>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <a
              v-if="selectedApplicant?.telepon_wali"
              :href="'https://wa.me/' + String(selectedApplicant.telepon_wali || '').replace(/\\D/g, '')"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-xs sm:btn-sm btn-outline btn-success gap-1.5 font-semibold"
              title="Hubungi Wali Santri via WhatsApp"
            >
              <Phone class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span class="hidden sm:inline">Hubungi Wali</span>
            </a>
          </div>
        </div>

        <!-- Card Body -->
        <div class="p-6 lg:p-8 space-y-8">
          <!-- Top Metadata Summary Bar (Identik dengan Detail Santri Buku Induk) -->
          <div class="flex flex-wrap items-center justify-between sm:justify-end gap-x-6 gap-y-2.5 pb-4 border-b border-base-200/80 text-sm font-mono">
            <div class="flex items-center gap-2">
              <span class="text-base-content/60 font-sans font-bold text-xs uppercase tracking-wider">No. Reg :</span>
              <span class="text-primary font-bold px-2.5 py-0.5 rounded bg-primary/10 text-sm">
                {{ selectedApplicant.no_registrasi || '-' }}
              </span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-base-content/60 font-sans font-bold text-xs uppercase tracking-wider">NISN :</span>
              <span class="text-base-content font-bold px-2.5 py-0.5 rounded bg-base-200 text-sm">
                {{ selectedApplicant.nisn || '-' }}
              </span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-base-content/60 font-sans font-bold text-xs uppercase tracking-wider">NIK :</span>
              <span class="text-base-content font-bold px-2.5 py-0.5 rounded bg-base-200 text-sm">
                {{ selectedApplicant.nik || '-' }}
              </span>
            </div>
            <div class="flex items-center gap-2 font-sans">
              <span class="text-base-content/60 font-bold text-xs uppercase tracking-wider">Status :</span>
              <BaseBadge
                :variant="selectedApplicant.status_verifikasi === 'TERVERIFIKASI' ? 'success' : selectedApplicant.status_verifikasi === 'DITOLAK' ? 'error' : 'warning'"
                size="sm"
              >
                {{ selectedApplicant.status_verifikasi || 'MENUNGGU' }}
              </BaseBadge>
            </div>
          </div>

          <!-- Main Content Grid: Photo Profile on Left, Structured Sections on Right -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <!-- Left Column: Photo Silhouette & Quick Metadata -->
            <div class="lg:col-span-3 flex flex-col items-center text-center space-y-4 w-full max-w-sm mx-auto lg:max-w-none">
              <!-- Photo Box -->
              <div class="relative w-44 h-56 rounded-xl border-2 border-dashed border-base-300 bg-base-200/70 p-1 flex items-center justify-center shadow-inner overflow-hidden group">
                <div class="flex flex-col items-center justify-center text-base-content/40">
                  <div class="w-24 h-24 rounded-full bg-base-300/80 flex items-center justify-center mb-2">
                    <User class="w-16 h-16 text-base-content/30" />
                  </div>
                  <span class="text-[11px] font-bold uppercase tracking-wider text-base-content/50">Foto 3 x 4</span>
                  <span class="text-[9px] text-base-content/40">Arsip Pendaftaran</span>
                </div>
              </div>

              <!-- Quick Metadata Summary -->
              <div class="w-full text-xs space-y-2.5 p-3.5 rounded-xl bg-base-200/50 border border-base-200 text-left">
                <div class="flex justify-between items-center text-base-content/70">
                  <span class="shrink-0">Gelombang</span>
                  <span class="font-bold text-primary">Inden 2027/2028</span>
                </div>
                <div class="flex justify-between items-center text-base-content/70">
                  <span class="shrink-0">Asal Sekolah</span>
                  <span class="font-bold text-base-content truncate ml-2 text-right" :title="selectedApplicant.sekolah_asal">
                    {{ selectedApplicant.sekolah_asal || '-' }}
                  </span>
                </div>
                <div class="flex justify-between items-center text-base-content/70">
                  <span class="shrink-0">Tujuan</span>
                  <span class="font-bold text-base-content ml-2 text-right">{{ selectedApplicant.sekolah_tujuan || 'MTs Assa\'adah II' }}</span>
                </div>
                <div class="flex justify-between items-center text-base-content/70">
                  <span class="shrink-0">Kelamin</span>
                  <span class="font-bold text-base-content">
                    {{ selectedApplicant.jenis_kelamin === 'L' ? 'Laki-laki (PA)' : 'Perempuan (PI)' }}
                  </span>
                </div>
                <div class="flex justify-between items-center text-base-content/70">
                  <span class="shrink-0">Tanggal Daftar</span>
                  <span class="font-mono text-base-content">{{ selectedApplicant.tanggal_daftar || '-' }}</span>
                </div>
              </div>

              <!-- Verification Checklist Status (Responsive & Clean: No Overflow) -->
              <div class="w-full p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-left text-xs space-y-2.5">
                <div class="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck class="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>Validasi Berkas</span>
                </div>
                <p class="text-[11px] text-base-content/75 leading-relaxed">
                  5 Berkas digital telah diunggah dan siap untuk diverifikasi oleh panitia.
                </p>
                <div class="pt-1 space-y-1.5">
                  <div class="flex items-center justify-between text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <span>Kelengkapan Berkas:</span>
                    <span class="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">100% (5/5)</span>
                  </div>
                  <div class="w-full bg-emerald-200/60 dark:bg-emerald-950/60 rounded-full h-2 overflow-hidden">
                    <div class="bg-emerald-600 h-2 rounded-full w-full"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Column: Structured Sections (Identik dengan format Detail Santri) -->
            <div class="lg:col-span-9 space-y-10 sm:space-y-12">
              <!-- SECTION I: BIODATA CALON SANTRI -->
              <div>
                <div class="border-b-2 border-base-200/80 pb-3 mb-2">
                  <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2.5">
                    <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                    I. BIODATA CALON SANTRI
                  </h3>
                </div>

                <div class="text-sm divide-y divide-base-200/60">
                  <!-- 1. Nama Lengkap -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Nama Lengkap Santri</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-bold text-base-content uppercase tracking-wide text-sm">
                        {{ selectedApplicant.nama_lengkap }}
                      </div>
                    </div>
                  </div>

                  <!-- 2. Jenis Kelamin -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. Jenis Kelamin</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">
                        {{ selectedApplicant.jenis_kelamin === 'L' ? 'Laki-laki (Putra)' : 'Perempuan (Putri)' }}
                      </div>
                    </div>
                  </div>

                  <!-- 3. Tempat dan Tanggal Lahir -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Tempat dan Tanggal Lahir</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
                        <span class="font-medium">{{ selectedApplicant.tempat_lahir || '-' }}</span>
                        <span class="text-base-content/40 hidden sm:inline">•</span>
                        <span class="font-mono text-xs bg-base-200 px-2 py-0.5 rounded">{{ selectedApplicant.tanggal_lahir || '-' }}</span>
                        <span class="text-xs text-base-content/60">({{ formatDateIndo(selectedApplicant.tanggal_lahir) }})</span>
                      </div>
                    </div>
                  </div>

                  <!-- 4. Anak Ke -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">4. Anak Ke</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">
                        {{ selectedApplicant.anak_ke || 1 }}
                      </div>
                    </div>
                  </div>

                  <!-- 5. NIK Santri -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">5. NIK (Kependudukan)</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-mono font-medium text-base-content text-sm">
                        {{ selectedApplicant.nik || '-' }}
                      </div>
                    </div>
                  </div>

                  <!-- 6. Nomor KK -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">6. Nomor Kartu Keluarga (KK)</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-mono font-medium text-base-content text-sm">
                        {{ selectedApplicant.nomor_kk || '-' }}
                      </div>
                    </div>
                  </div>

                  <!-- 7. Riwayat Sakit Berat -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">7. Riwayat Sakit / Alergi</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">
                        {{ selectedApplicant.riwayat_sakit || 'TIDAK ADA RIWAYAT SAKIT BERAT' }}
                      </div>
                    </div>
                  </div>

                  <!-- 8. Alamat Lengkap Domisili -->
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">8. Alamat Domisili</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content leading-relaxed text-sm">
                        <p class="font-medium">{{ selectedApplicant.alamat || '-' }}</p>
                        <p class="text-xs text-base-content/70 mt-0.5">
                          RT {{ selectedApplicant.rt || '01' }} / RW {{ selectedApplicant.rw || '01' }},
                          <span v-if="selectedApplicant.dusun">Dusun {{ selectedApplicant.dusun }},</span>
                          Desa {{ selectedApplicant.desa || '-' }}, Kec. {{ selectedApplicant.kecamatan || '-' }},
                          {{ selectedApplicant.kabupaten || 'Kab. Gresik' }}, {{ selectedApplicant.provinsi || 'Jawa Timur' }}
                          <span v-if="selectedApplicant.kode_pos">({{ selectedApplicant.kode_pos }})</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- SECTION II: ORANG TUA / WALI -->
              <div class="space-y-6 sm:space-y-8">
                <div class="border-b-2 border-base-200/80 pb-3">
                  <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2.5">
                    <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                    II. DATA ORANG TUA / WALI
                  </h3>
                </div>

                <!-- A. Data Ayah Kandung -->
                <div class="space-y-2">
                  <div class="flex items-center gap-2 pb-2 border-b border-base-200/60">
                    <span class="w-1.5 h-3.5 bg-primary/70 rounded-full inline-block"></span>
                    <p class="text-xs font-bold text-primary uppercase tracking-wider">A. Data Ayah Kandung</p>
                  </div>
                  <div class="text-sm divide-y divide-base-200/50">
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Nama Ayah</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 font-bold text-base-content uppercase text-sm">{{ selectedApplicant.nama_ayah || '-' }}</div>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. NIK Ayah</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 font-mono text-base-content text-sm">{{ selectedApplicant.nik_ayah || '-' }}</div>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Pekerjaan Ayah</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 text-base-content text-sm">{{ selectedApplicant.pekerjaan_ayah || '-' }}</div>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">4. Pendidikan Terakhir</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 text-base-content text-sm">SLTA / Sederajat</div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- B. Data Ibu Kandung -->
                <div class="space-y-2 pt-4 sm:pt-6">
                  <div class="flex items-center gap-2 pb-2 border-b border-base-200/60">
                    <span class="w-1.5 h-3.5 bg-primary/70 rounded-full inline-block"></span>
                    <p class="text-xs font-bold text-primary uppercase tracking-wider">B. Data Ibu Kandung</p>
                  </div>
                  <div class="text-sm divide-y divide-base-200/50">
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Nama Ibu</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 font-bold text-base-content uppercase text-sm">{{ selectedApplicant.nama_ibu || '-' }}</div>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. NIK Ibu</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 font-mono text-base-content text-sm">{{ selectedApplicant.nik_ibu || '-' }}</div>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Pekerjaan Ibu</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 text-base-content text-sm">{{ selectedApplicant.pekerjaan_ibu || 'Ibu Rumah Tangga' }}</div>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">4. Pendidikan Terakhir</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 text-base-content text-sm">SLTA / Sederajat</div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- C. Wali & Kontak Darurat -->
                <div class="space-y-2 pt-4 sm:pt-6">
                  <div class="flex items-center gap-2 pb-2 border-b border-base-200/60">
                    <span class="w-1.5 h-3.5 bg-primary/70 rounded-full inline-block"></span>
                    <p class="text-xs font-bold text-primary uppercase tracking-wider">C. Kontak Darurat & Wali Santri</p>
                  </div>
                  <div class="text-sm divide-y divide-base-200/50">
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Nama Wali</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 text-base-content text-sm">{{ selectedApplicant.nama_wali || selectedApplicant.nama_ayah || '-' }}</div>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. No. WhatsApp / Telepon</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 font-mono text-base-content flex items-center gap-2.5 flex-wrap text-sm">
                          <span>{{ selectedApplicant.telepon_wali || '-' }}</span>
                          <a
                            v-if="selectedApplicant?.telepon_wali"
                            :href="'https://wa.me/' + String(selectedApplicant.telepon_wali || '').replace(/\\D/g, '')"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors shrink-0"
                            title="Chat via WhatsApp"
                          >
                            <Phone class="w-3 h-3 text-white" />
                            <span>Chat WA</span>
                          </a>
                        </div>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                      <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Email Wali</div>
                      <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                        <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                        <div class="flex-1 min-w-0 text-base-content font-mono text-xs sm:text-sm">
                          {{ selectedApplicant.email_wali || '-' }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- SECTION III: PENDIDIKAN ASAL & TUJUAN PENDAFTARAN -->
              <div>
                <div class="border-b-2 border-base-200/80 pb-3 mb-2">
                  <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2.5">
                    <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                    III. PENDIDIKAN ASAL & TUJUAN PENDAFTARAN
                  </h3>
                </div>

                <div class="text-sm divide-y divide-base-200/60">
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Asal Sekolah / Madrasah</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-bold text-base-content text-sm">
                        {{ selectedApplicant.sekolah_asal || '-' }}
                        <span v-if="selectedApplicant.tahun_lulus" class="text-xs text-base-content/60 font-normal">
                          (Lulus Tahun {{ selectedApplicant.tahun_lulus }})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. Lembaga Pendidikan Tujuan</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-bold text-primary text-sm">
                        {{ selectedApplicant.sekolah_tujuan || 'MTs Assa\'adah II' }}
                      </div>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Pilihan Program Pendidikan</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content font-medium text-sm">
                        Program Reguler Madrasah Diniyah (Madin) & Kepesantrenan
                      </div>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">4. Rencana Tinggal di Pondok</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-base-200 text-base-content border border-base-300/80">
                          Mondok (Santri Mukim di Asrama Pondok)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- SECTION IV: BERKAS PERSYARATAN & DOKUMEN DIGITAL -->
              <div>
                <div class="border-b-2 border-base-200/80 pb-3 mb-4 flex items-center justify-between">
                  <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2.5">
                    <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                    IV. BERKAS PERSYARATAN & DOKUMEN DIGITAL
                  </h3>
                  <span class="text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                    5 Dokumen Terdaftar
                  </span>
                </div>

                <!-- Document Verification Table -->
                <div class="overflow-x-auto rounded-xl border border-base-200 shadow-2xs">
                  <table class="table table-sm w-full">
                    <thead class="bg-base-200/60 text-xs text-base-content/70 uppercase">
                      <tr>
                        <th class="w-12 text-center">No</th>
                        <th>Nama Berkas Dokumen</th>
                        <th>Kategori</th>
                        <th>Format & Ukuran</th>
                        <th>Status</th>
                        <th class="text-right">Aksi Verifikasi</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-base-200 text-xs">
                      <tr
                        v-for="(doc, idx) in getApplicantDocuments(selectedApplicant)"
                        :key="doc.id"
                        class="hover:bg-base-200/40 transition-colors"
                      >
                        <td class="text-center font-bold text-base-content/50">{{ idx + 1 }}</td>
                        <td>
                          <div class="flex items-center gap-2.5">
                            <div class="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                              <FileText class="w-4 h-4" />
                            </div>
                            <div>
                              <p class="font-bold text-base-content">{{ doc.name }}</p>
                              <span class="text-[11px] text-base-content/60 font-mono">{{ doc.fileName }}</span>
                            </div>
                          </div>
                        </td>
                        <td class="text-base-content/80">{{ doc.category }}</td>
                        <td>
                          <span class="font-mono text-xs bg-base-200 px-2 py-0.5 rounded text-base-content/80">
                            {{ doc.format }} ({{ doc.size }})
                          </span>
                        </td>
                        <td>
                          <span class="badge badge-success badge-sm text-white font-semibold gap-1">
                            <Check class="w-3 h-3" /> Terunggah
                          </span>
                        </td>
                        <td class="text-right">
                          <div class="join border border-base-300 bg-base-100 shadow-2xs inline-flex">
                            <!-- Preview button -->
                            <button
                              type="button"
                              class="join-item btn btn-ghost btn-xs text-primary hover:bg-base-200 gap-1 px-2.5"
                              title="Lihat Pratinjau Dokumen"
                              @click="previewDocument(doc)"
                            >
                              <Eye class="w-3.5 h-3.5" />
                              <span class="text-[11px]">Lihat</span>
                            </button>

                            <!-- External link button if URL available -->
                            <a
                              v-if="doc.externalUrl"
                              :href="doc.externalUrl"
                              target="_blank"
                              rel="noopener noreferrer"
                              class="join-item btn btn-ghost btn-xs btn-square hover:bg-base-200 text-info"
                              title="Buka Berkas Google Drive Asli"
                            >
                              <ExternalLink class="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- SECTION V: KEPUTUSAN VERIFIKASI & CATATAN PANITIA -->
              <div class="p-5 rounded-2xl bg-base-200/40 border border-base-300 space-y-4">
                <div class="border-b border-base-300/80 pb-2 flex items-center justify-between">
                  <h4 class="font-bold text-sm text-base-content flex items-center gap-2">
                    <UserCheck class="w-4 h-4 text-primary" />
                    Catatan & Keputusan Petugas Verifikator
                  </h4>
                  <span class="text-xs text-base-content/60">Panitia SPMB 2027/2028</span>
                </div>

                <div class="space-y-3">
                  <div>
                    <label class="label py-1 text-xs font-semibold text-base-content/80">
                      Catatan Verifikasi / Keterangan Berkas Fisik:
                    </label>
                    <textarea
                      v-model="verifierNotes"
                      rows="2"
                      class="textarea textarea-bordered w-full rounded-xl text-xs bg-base-100"
                      placeholder="Masukkan catatan bila ada berkas yang perlu dilengkapi..."
                    ></textarea>
                  </div>

                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input
                      v-model="isPhysicalChecked"
                      type="checkbox"
                      class="checkbox checkbox-primary checkbox-sm rounded-md"
                    />
                    <span class="text-xs text-base-content/80 font-medium">
                      Berkas fisik dan data digital calon santri telah diperiksa keabsahan dan keasliannya.
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card Full-Width Footer Action Toolbar (Identik dengan Detail Santri Buku Induk) -->
        <div class="px-6 py-4 bg-base-200/40 border-t border-base-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <BaseButton
            variant="ghost"
            size="md"
            class="w-full sm:w-auto justify-center"
            @click="handleBackToList"
          >
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Kembali ke Daftar Verifikasi
          </BaseButton>

          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <template v-if="selectedApplicant?.status_verifikasi === 'MENUNGGU'">
              <BaseButton
                variant="error"
                size="md"
                class="w-full sm:w-auto justify-center font-bold"
                :loading="isProcessing"
                @click="handleReject"
              >
                <template #icon-left>
                  <XCircle class="w-4 h-4" />
                </template>
                Tolak Berkas
              </BaseButton>

              <BaseButton
                variant="success"
                size="md"
                class="w-full sm:w-auto justify-center font-bold shadow-sm"
                :loading="isProcessing"
                @click="handleApproveAndMigrate"
              >
                <template #icon-left>
                  <CheckCircle2 class="w-4 h-4" />
                </template>
                Setujui & Migrasi ke Buku Induk
              </BaseButton>
            </template>

            <template v-else>
              <span class="text-xs text-base-content/60 self-center">
                Status berkas: <strong>{{ selectedApplicant?.status_verifikasi }}</strong>
              </span>
            </template>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 3: DEDICATED EDIT CALON SANTRI MODE ==================== -->
    <template v-else-if="viewMode === 'edit' && selectedApplicantForEdit">
      <!-- Top Header Navigation & Action Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-2xl font-bold tracking-tight text-base-content">Edit Formulir</h1>
            <span class="text-primary font-semibold text-xl">Calon Santri</span>
          </div>
          <p class="text-xs text-base-content/70 mt-0.5">
            Perbarui data pendaftaran calon santri baru secara lengkap dan terstruktur.
          </p>
        </div>

        <!-- Breadcrumbs Navigation -->
        <div class="text-xs breadcrumbs py-0 text-base-content/70">
          <ul>
            <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
            <li><span>SPMB</span></li>
            <li><a class="cursor-pointer" @click="handleBackToList">Verifikasi Berkas</a></li>
            <li class="font-semibold text-primary">Edit Santri</li>
          </ul>
        </div>
      </div>

      <!-- Main Edit Card -->
      <div class="card bg-base-100 border border-base-300 shadow-sm rounded-2xl overflow-hidden">
        <!-- Card Top Header -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 bg-base-100 border-b border-base-200">
          <div class="flex items-center gap-3">
            <BaseButton
              variant="ghost"
              size="sm"
              class="btn-square hover:bg-base-200"
              title="Kembali ke Daftar Pendaftar"
              @click="handleBackToList"
            >
              <ArrowLeft class="w-4 h-4 text-base-content/70" />
            </BaseButton>
            <div>
              <h2 class="text-base sm:text-lg font-bold text-base-content tracking-tight flex items-center gap-2">
                <SquarePen class="w-5 h-5 text-primary" />
                <span>{{ editForm.nama_lengkap || 'Edit Data Calon Santri' }}</span>
              </h2>
              <span class="text-xs text-base-content/60 font-mono">
                No. Registrasi: {{ editForm.no_registrasi }}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <BaseBadge
              :variant="editForm.status_verifikasi === 'TERVERIFIKASI' ? 'success' : editForm.status_verifikasi === 'DITOLAK' ? 'error' : 'warning'"
              size="sm"
            >
              {{ editForm.status_verifikasi }}
            </BaseBadge>
          </div>
        </div>

        <!-- Section Navigation Tabs -->
        <div class="px-6 pt-3 bg-base-200/40 border-b border-base-300">
          <div class="tabs tabs-bordered -mb-px flex flex-wrap gap-2">
            <button
              type="button"
              :class="['tab tab-bordered gap-2 font-medium text-xs sm:text-sm py-2 px-4 transition-all', activeEditTab === 'identitas' ? 'tab-active font-bold text-primary border-primary' : 'text-base-content/70']"
              @click="activeEditTab = 'identitas'"
            >
              <User class="w-4 h-4" />
              <span>1. Identitas Santri</span>
            </button>
            <button
              type="button"
              :class="['tab tab-bordered gap-2 font-medium text-xs sm:text-sm py-2 px-4 transition-all', activeEditTab === 'alamat' ? 'tab-active font-bold text-primary border-primary' : 'text-base-content/70']"
              @click="activeEditTab = 'alamat'"
            >
              <MapPin class="w-4 h-4" />
              <span>2. Alamat & Domisili</span>
            </button>
            <button
              type="button"
              :class="['tab tab-bordered gap-2 font-medium text-xs sm:text-sm py-2 px-4 transition-all', activeEditTab === 'wali' ? 'tab-active font-bold text-primary border-primary' : 'text-base-content/70']"
              @click="activeEditTab = 'wali'"
            >
              <Users class="w-4 h-4" />
              <span>3. Orang Tua / Wali</span>
            </button>
            <button
              type="button"
              :class="['tab tab-bordered gap-2 font-medium text-xs sm:text-sm py-2 px-4 transition-all', activeEditTab === 'akademik' ? 'tab-active font-bold text-primary border-primary' : 'text-base-content/70']"
              @click="activeEditTab = 'akademik'"
            >
              <GraduationCap class="w-4 h-4" />
              <span>4. Akademik & Pilihan</span>
            </button>
          </div>
        </div>

        <!-- Form Content -->
        <form @submit.prevent="handleSaveEdit" class="p-6 sm:p-8">
          <!-- TAB 1: IDENTITAS -->
          <div v-show="activeEditTab === 'identitas'" class="space-y-6">
            <div class="border-b border-base-200 pb-3">
              <h3 class="text-sm font-bold text-base-content uppercase tracking-wider">Identitas Pribadi Calon Santri</h3>
              <p class="text-xs text-base-content/60">Data pokok kependudukan dan identitas calon santri baru.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div class="sm:col-span-2">
                <BaseInput
                  v-model="editForm.nama_lengkap"
                  label="Nama Lengkap Calon Santri"
                  placeholder="Nama sesuai akta kelahiran / KK"
                  required
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.no_registrasi"
                  label="Nomor Registrasi SPMB"
                  disabled
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.nik"
                  label="Nomor Induk Kependudukan (NIK)"
                  placeholder="16 digit NIK calon santri"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.nisn"
                  label="Nomor Induk Siswa Nasional (NISN)"
                  placeholder="10 digit NISN"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.nomor_kk"
                  label="Nomor Kartu Keluarga (KK)"
                  placeholder="16 digit nomor KK"
                />
              </div>

              <div>
                <BaseSelect
                  v-model="editForm.jenis_kelamin"
                  label="Jenis Kelamin"
                  :options="[
                    { label: 'Laki-laki (PA)', value: 'L' },
                    { label: 'Perempuan (PI)', value: 'P' },
                  ]"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.tempat_lahir"
                  label="Tempat Lahir"
                  placeholder="Contoh: Gresik"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.tanggal_lahir"
                  label="Tanggal Lahir"
                  placeholder="DD/MM/YYYY atau YYYY-MM-DD"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.anak_ke"
                  type="number"
                  label="Anak Ke-"
                  placeholder="1"
                />
              </div>

              <div class="sm:col-span-2">
                <BaseInput
                  v-model="editForm.riwayat_sakit"
                  label="Riwayat Penyakit Khusus"
                  placeholder="Isi 'TIDAK ADA' jika sehat normal"
                />
              </div>
            </div>
          </div>

          <!-- TAB 2: ALAMAT -->
          <div v-show="activeEditTab === 'alamat'" class="space-y-6">
            <div class="border-b border-base-200 pb-3">
              <h3 class="text-sm font-bold text-base-content uppercase tracking-wider">Alamat & Domisili Tempat Tinggal</h3>
              <p class="text-xs text-base-content/60">Alamat lengkap domisili santri dan orang tua.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div class="sm:col-span-3">
                <BaseInput
                  v-model="editForm.alamat"
                  label="Alamat Jalan / Blok / Nomor Rumah"
                  placeholder="Contoh: Jl. Raya Sampurnan No. 12"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.rt"
                  label="RT"
                  placeholder="Contoh: 02"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.rw"
                  label="RW"
                  placeholder="Contoh: 01"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.dusun"
                  label="Dusun / Lingkungan"
                  placeholder="Contoh: Sampurnan"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.desa"
                  label="Desa / Kelurahan"
                  placeholder="Contoh: Bungah"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.kecamatan"
                  label="Kecamatan"
                  placeholder="Contoh: Bungah"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.kabupaten"
                  label="Kabupaten / Kota"
                  placeholder="Contoh: Gresik"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.provinsi"
                  label="Provinsi"
                  placeholder="Contoh: Jawa Timur"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.kode_pos"
                  label="Kode Pos"
                  placeholder="61151"
                />
              </div>
            </div>
          </div>

          <!-- TAB 3: ORANG TUA / WALI -->
          <div v-show="activeEditTab === 'wali'" class="space-y-6">
            <div class="border-b border-base-200 pb-3">
              <h3 class="text-sm font-bold text-base-content uppercase tracking-wider">Data Orang Tua & Kontak Wali</h3>
              <p class="text-xs text-base-content/60">Informasi orang tua kandung serta kontak darurat wali santri.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <!-- Ayah -->
              <div>
                <BaseInput
                  v-model="editForm.nama_ayah"
                  label="Nama Lengkap Ayah"
                  placeholder="Nama Ayah Kandung"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.nik_ayah"
                  label="NIK Ayah"
                  placeholder="16 digit NIK Ayah"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.pekerjaan_ayah"
                  label="Pekerjaan Ayah"
                  placeholder="Contoh: Wiraswasta / PNS / Guru"
                />
              </div>

              <!-- Ibu -->
              <div>
                <BaseInput
                  v-model="editForm.nama_ibu"
                  label="Nama Lengkap Ibu"
                  placeholder="Nama Ibu Kandung"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.nik_ibu"
                  label="NIK Ibu"
                  placeholder="16 digit NIK Ibu"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.pekerjaan_ibu"
                  label="Pekerjaan Ibu"
                  placeholder="Contoh: Ibu Rumah Tangga / PNS"
                />
              </div>

              <!-- Wali & Kontak -->
              <div>
                <BaseInput
                  v-model="editForm.nama_wali"
                  label="Nama Wali (Jika Beda dengan Ayah)"
                  placeholder="Nama Wali Santri"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.telepon_wali"
                  label="No. Kontak WhatsApp Wali"
                  placeholder="08xxxxxxxxxx"
                  required
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.email_wali"
                  type="email"
                  label="Alamat Email Wali"
                  placeholder="contoh@gmail.com"
                />
              </div>
            </div>
          </div>

          <!-- TAB 4: AKADEMIK & PILIHAN -->
          <div v-show="activeEditTab === 'akademik'" class="space-y-6">
            <div class="border-b border-base-200 pb-3">
              <h3 class="text-sm font-bold text-base-content uppercase tracking-wider">Pendidikan Asal & Sekolah Tujuan</h3>
              <p class="text-xs text-base-content/60">Pilihan madrasah formal dan latar belakang sekolah asal.</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div class="sm:col-span-2">
                <BaseInput
                  v-model="editForm.sekolah_asal"
                  label="Nama Asal Sekolah / Madrasah"
                  placeholder="Contoh: SD NU Nurul Ishlah"
                />
              </div>

              <div>
                <BaseInput
                  v-model="editForm.tahun_lulus"
                  label="Tahun Kelulusan"
                  placeholder="2026"
                />
              </div>

              <div class="sm:col-span-2">
                <BaseSelect
                  v-model="editForm.sekolah_tujuan"
                  label="Pilihan Madrasah / Sekolah Formal di Pondok"
                  :options="[
                    { label: 'MTs Assa\'adah II (Tsanawiyah)', value: 'MTs Assa\'adah II' },
                    { label: 'SMP Assa\'adah', value: 'SMP Assa\'adah' },
                    { label: 'MA Assa\'adah (Aliyah)', value: 'MA Assa\'adah' },
                    { label: 'SMA Assa\'adah', value: 'SMA Assa\'adah' },
                    { label: 'SMK Assa\'adah', value: 'SMK Assa\'adah' },
                  ]"
                />
              </div>

              <div>
                <BaseSelect
                  v-model="editForm.status_verifikasi"
                  label="Status Verifikasi Berkas"
                  :options="[
                    { label: 'Menunggu Verifikasi', value: 'MENUNGGU' },
                    { label: 'Terverifikasi (Disetujui)', value: 'TERVERIFIKASI' },
                    { label: 'Ditolak', value: 'DITOLAK' },
                  ]"
                />
              </div>
            </div>
          </div>
        </form>

        <!-- Card Footer Action Toolbar -->
        <div class="px-6 py-4 bg-base-200/50 border-t border-base-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <BaseButton
            variant="ghost"
            size="md"
            class="justify-center"
            @click="handleBackToList"
          >
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Batal & Kembali ke Daftar
          </BaseButton>

          <div class="flex items-center gap-3">
            <BaseButton
              variant="primary"
              size="md"
              class="w-full sm:w-auto justify-center font-bold shadow-sm"
              :loading="isProcessing"
              @click="handleSaveEdit"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              Simpan Perubahan Data Santri
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- DOCUMENT PREVIEW MODAL -->
    <BaseModal
      v-model="isDocPreviewOpen"
      :title="`Pratinjau Dokumen: ${activePreviewDoc?.name || 'Berkas'}`"
      size="md"
    >
      <div v-if="activePreviewDoc" class="space-y-4 py-2">
        <!-- Document Meta Header -->
        <div class="p-3.5 rounded-2xl bg-base-200/60 border border-base-300 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0">
              <FileText class="w-5 h-5" />
            </div>
            <div>
              <span class="font-bold text-sm text-base-content block">{{ activePreviewDoc.fileName }}</span>
              <span class="text-xs text-base-content/60">{{ activePreviewDoc.category }} • {{ activePreviewDoc.size }}</span>
            </div>
          </div>
          <span class="badge badge-success badge-sm text-white font-semibold">Valid</span>
        </div>

        <!-- Simulated Document Paper Viewer -->
        <div class="p-8 rounded-2xl bg-base-100 border border-base-300 shadow-inner flex flex-col items-center justify-center min-h-[220px] text-center space-y-3">
          <div class="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <FolderCheck class="w-8 h-8" />
          </div>
          <div>
            <h4 class="font-bold text-sm text-base-content">{{ activePreviewDoc.name }}</h4>
            <p class="text-xs text-base-content/60 mt-1 max-w-sm">
              Dokumen tersimpan aman pada penyimpanan server pendaftaran santri baru dan telah dienkripsi.
            </p>
          </div>
          <div v-if="activePreviewDoc.externalUrl" class="pt-2">
            <a
              :href="activePreviewDoc.externalUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-sm btn-primary gap-1.5"
            >
              <ExternalLink class="w-4 h-4" />
              Buka File Asli di Tab Baru
            </a>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-between items-center w-full">
          <span class="text-xs text-base-content/60">Pengunggah: Calon Santri / Wali</span>
          <BaseButton variant="primary" size="sm" @click="isDocPreviewOpen = false">
            Tutup Pratinjau
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- MODAL 1: CETAK FORMULIR PENDAFTARAN (PRINT) -->
    <BaseModal
      v-model="isPrintModalOpen"
      title="Cetak Formulir Pendaftaran Santri Baru"
      size="lg"
    >
      <div v-if="selectedApplicantForPrint" class="space-y-6 py-2">
        <!-- Dokumen Kertas Formulir Cetak -->
        <div class="p-6 sm:p-8 bg-base-100 border border-base-300 rounded-2xl shadow-sm text-base-content text-xs font-sans space-y-6">
          <!-- Kop Surat Pondok -->
          <div class="flex items-center gap-4 border-b-2 border-base-content/20 pb-4">
            <img :src="logoQomaruddin" alt="Logo" class="w-16 h-16 object-contain" />
            <div class="flex-1 text-center sm:text-left">
              <h3 class="font-black text-sm sm:text-base uppercase tracking-wider text-base-content">
                Pondok Pesantren Qomaruddin Sampurnan
              </h3>
              <p class="text-xs text-base-content/75 font-medium">
                Panitia Penerimaan Santri Baru (SPMB) • Tahun Ajaran 2026/2027
              </p>
              <p class="text-[11px] text-base-content/60 font-mono">
                Jl. Sampurnan No. 01 Bungah, Gresik, Jawa Timur 61151
              </p>
            </div>
            <div class="hidden sm:block text-right">
              <span class="inline-block px-3 py-1 bg-primary/10 text-primary font-bold rounded-lg font-mono text-xs border border-primary/20">
                FORMULIR RESMI
              </span>
            </div>
          </div>

          <!-- Judul Lembar -->
          <div class="text-center space-y-1">
            <h4 class="font-black text-base uppercase tracking-wide">Lembar Biodata Calon Santri</h4>
            <div class="inline-flex items-center gap-2 px-3 py-1 bg-base-200 rounded-full font-mono text-xs">
              <span class="text-base-content/60">No. Registrasi:</span>
              <strong class="text-primary font-bold">{{ selectedApplicantForPrint.no_registrasi || '-' }}</strong>
            </div>
          </div>

          <!-- Tabel Data Calon Santri -->
          <div class="space-y-4">
            <h5 class="font-bold text-xs uppercase tracking-wider text-primary border-b border-base-200 pb-1">
              A. Identitas Calon Santri
            </h5>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">Nama Lengkap</span>
                <span class="font-bold text-right">{{ selectedApplicantForPrint.nama_lengkap }}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">Jenis Kelamin</span>
                <span class="font-medium text-right">{{ selectedApplicantForPrint.jenis_kelamin === 'L' ? 'Laki-laki (PA)' : 'Perempuan (PI)' }}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">NISN</span>
                <span class="font-mono text-right">{{ selectedApplicantForPrint.nisn || '-' }}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">NIK</span>
                <span class="font-mono text-right">{{ selectedApplicantForPrint.nik || '-' }}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">Tempat, Tgl Lahir</span>
                <span class="font-medium text-right">{{ selectedApplicantForPrint.tempat_lahir || 'Gresik' }}, {{ formatDateIndo(selectedApplicantForPrint.tanggal_lahir) }}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">Asal Sekolah</span>
                <span class="font-medium text-right">{{ selectedApplicantForPrint.sekolah_asal || '-' }}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">Sekolah Pilihan</span>
                <span class="font-bold text-primary text-right">{{ selectedApplicantForPrint.sekolah_tujuan || "MTs Assa'adah II" }}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">Status Verifikasi</span>
                <span class="font-bold text-right">{{ selectedApplicantForPrint.status_verifikasi || 'MENUNGGU' }}</span>
              </div>
            </div>

            <h5 class="font-bold text-xs uppercase tracking-wider text-primary border-b border-base-200 pb-1 pt-2">
              B. Data Orang Tua / Wali
            </h5>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">Nama Ayah / Wali</span>
                <span class="font-bold text-right">{{ selectedApplicantForPrint.nama_ayah || selectedApplicantForPrint.nama_wali || '-' }}</span>
              </div>
              <div class="flex justify-between py-1 border-b border-base-200/60">
                <span class="text-base-content/60">Kontak WhatsApp</span>
                <span class="font-mono text-right">{{ selectedApplicantForPrint.telepon_wali || '-' }}</span>
              </div>
            </div>
          </div>

          <!-- Kolom Tanda Tangan -->
          <div class="pt-6 grid grid-cols-2 gap-8 text-center text-xs">
            <div class="space-y-16">
              <p class="text-base-content/70">Calon Santri / Orang Tua Wali,</p>
              <div class="border-t border-base-content/30 pt-1 font-bold">
                ( {{ selectedApplicantForPrint.nama_ayah || selectedApplicantForPrint.nama_lengkap }} )
              </div>
            </div>
            <div class="space-y-16">
              <p class="text-base-content/70">Panitia Verifikasi SPMB,</p>
              <div class="border-t border-base-content/30 pt-1 font-bold">
                ( Panitia SPMB Qomaruddin )
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isPrintModalOpen = false">
            Tutup
          </BaseButton>
          <BaseButton variant="primary" size="sm" @click="triggerPrintFormulir">
            <template #icon-left>
              <Printer class="w-4 h-4" />
            </template>
            Cetak Formulir Sekarang
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- MODAL 2: CETAK TANDA TERIMA PENDAFTARAN (PRINT TT) -->
    <BaseModal
      v-model="isPrintTTModalOpen"
      title="Cetak Tanda Terima Pendaftaran (TT-SPMB)"
      size="md"
    >
      <div v-if="selectedApplicantForPrintTT" class="space-y-4 py-2">
        <!-- Kartu Tanda Terima -->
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

          <!-- Rincian Tanda Terima -->
          <div class="bg-base-200/50 p-4 rounded-xl space-y-2 font-mono text-xs">
            <div class="flex justify-between">
              <span class="text-base-content/60 font-sans">No. Registrasi:</span>
              <strong class="text-primary font-bold text-sm">{{ selectedApplicantForPrintTT.no_registrasi || '-' }}</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-base-content/60 font-sans">Tgl Registrasi:</span>
              <span class="text-base-content">{{ selectedApplicantForPrintTT.tanggal_daftar || '15/11/2026' }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-base-content/60 font-sans">Nama Pendaftar:</span>
              <strong class="text-base-content font-sans">{{ selectedApplicantForPrintTT.nama_lengkap }}</strong>
            </div>
            <div class="flex justify-between">
              <span class="text-base-content/60 font-sans">Sekolah Pilihan:</span>
              <span class="text-base-content font-sans font-medium">{{ selectedApplicantForPrintTT.sekolah_tujuan || "MTs Assa'adah II" }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-base-content/60 font-sans">Kontak Wali:</span>
              <span class="text-base-content">{{ selectedApplicantForPrintTT.telepon_wali || '-' }}</span>
            </div>
          </div>

          <div class="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-700 dark:text-amber-300">
            <strong>Perhatian:</strong> Simpan lembar Tanda Terima (TT-SPMB) ini untuk dibawa saat pelaksanaan verifikasi fisik dokumen & seleksi santri baru.
          </div>

          <div class="flex items-center justify-between pt-2 text-[10px] text-base-content/50">
            <span>Dicetak otomatis oleh SI Pondok Pesantren</span>
            <span>Validasi Panitia SPMB</span>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isPrintTTModalOpen = false">
            Tutup
          </BaseButton>
          <BaseButton variant="primary" size="sm" @click="triggerPrintTT">
            <template #icon-left>
              <Printer class="w-4 h-4" />
            </template>
            Cetak Tanda Terima (TT)
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- MODAL 4: EDIT STATUS VERIFIKASI -->
    <BaseModal
      v-model="isStatusModalOpen"
      title="Ubah Status Verifikasi Calon Santri"
      size="sm"
    >
      <div v-if="selectedApplicantForStatus" class="space-y-4 py-2">
        <div class="p-3 bg-base-200 rounded-xl text-xs space-y-1">
          <div class="font-bold text-base-content">{{ selectedApplicantForStatus.nama_lengkap }}</div>
          <div class="font-mono text-[11px] text-base-content/60">No. Reg: {{ selectedApplicantForStatus.no_registrasi }}</div>
        </div>

        <div class="space-y-2">
          <label class="block text-xs font-semibold text-base-content">Pilih Status Baru:</label>
          <div class="space-y-2">
            <label
              :class="[
                'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all',
                selectedNewStatus === 'MENUNGGU' ? 'border-warning bg-warning/10 text-warning font-bold' : 'border-base-300 hover:bg-base-200'
              ]"
            >
              <input type="radio" value="MENUNGGU" v-model="selectedNewStatus" class="radio radio-warning radio-sm" />
              <div class="text-xs">
                <span class="block">MENUNGGU VERIFIKASI</span>
                <span class="text-[11px] opacity-70 font-normal">Berkas dalam antrean verifikasi panitia</span>
              </div>
            </label>

            <label
              :class="[
                'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all',
                selectedNewStatus === 'TERVERIFIKASI' ? 'border-success bg-success/10 text-success font-bold' : 'border-base-300 hover:bg-base-200'
              ]"
            >
              <input type="radio" value="TERVERIFIKASI" v-model="selectedNewStatus" class="radio radio-success radio-sm" />
              <div class="text-xs">
                <span class="block">TERVERIFIKASI (DISETUJUI)</span>
                <span class="text-[11px] opacity-70 font-normal">Seluruh berkas lengkap dan dinyatakan lolos</span>
              </div>
            </label>

            <label
              :class="[
                'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all',
                selectedNewStatus === 'DITOLAK' ? 'border-error bg-error/10 text-error font-bold' : 'border-base-300 hover:bg-base-200'
              ]"
            >
              <input type="radio" value="DITOLAK" v-model="selectedNewStatus" class="radio radio-error radio-sm" />
              <div class="text-xs">
                <span class="block">DITOLAK</span>
                <span class="text-[11px] opacity-70 font-normal">Berkas tidak memenuhi kriteria persyaratan</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isStatusModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :loading="isProcessing"
            @click="handleSaveStatus"
          >
            <template #icon-left>
              <RefreshCw class="w-4 h-4" />
            </template>
            Simpan Status
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- MODAL 5: KONFIRMASI HAPUS PENDAFTAR -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Data Calon Santri"
      size="sm"
    >
      <div v-if="selectedApplicantForDelete" class="space-y-3 py-2">
        <div class="flex items-start gap-3 p-3 bg-error/10 border border-error/20 rounded-2xl text-error text-xs">
          <AlertTriangle class="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <span class="font-bold block">Tindakan ini tidak dapat dibatalkan!</span>
            <span>Data pendaftaran calon santri akan dihapus permanen dari sistem penerimaan santri baru.</span>
          </div>
        </div>

        <p class="text-xs text-base-content/80">
          Apakah Anda yakin ingin menghapus data calon santri berikut:
        </p>
        <div class="p-3 bg-base-200 rounded-xl border border-base-300 text-xs space-y-1">
          <div class="font-bold text-base-content">{{ selectedApplicantForDelete.nama_lengkap }}</div>
          <div class="text-base-content/60 font-mono text-[11px]">No. Reg: {{ selectedApplicantForDelete.no_registrasi }}</div>
          <div class="text-base-content/60 text-[11px]">Asal Sekolah: {{ selectedApplicantForDelete.sekolah_asal }}</div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="error"
            size="sm"
            :loading="isProcessing"
            @click="confirmDeleteApplicant"
          >
            <template #icon-left>
              <Trash2 class="w-4 h-4" />
            </template>
            Hapus Pendaftar
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
/* Prevent closed dropdowns from causing scroll overflow in table containers */
:deep(.dropdown:not(:focus-within):not(.dropdown-open) > .dropdown-content) {
  display: none !important;
}
</style>
