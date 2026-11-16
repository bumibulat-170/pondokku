<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
  BaseInput,
  BaseSelect,
  BaseModal,
} from '@/components/base'
import {
  Home,
  Plus,
  Search,
  Users,
  Edit,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  Save,
  Building,
  Eye,
  UserCheck,
  UserX,
  AlertCircle,
  Inbox,
  Download,
  Upload,
  FileSpreadsheet,
  Info,
  ChevronDown,
  X,
} from 'lucide-vue-next'
import { bukuIndukService } from '@/services/bukuIndukService'

const router = useRouter()

// 12 Master Kamar Asrama Dataset
const kamarList = ref([
  {
    id: 'kmr-01',
    nama_kamar: 'Komplek Al-Fattah / Kamar A.01',
    gedung: 'Gedung Asrama Putra Al-Fattah Lt. 1',
    gender_group: 'PA',
    musyrif: 'Ustadz Zainal Abidin, S.Ag.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-02',
    nama_kamar: 'Komplek Al-Fattah / Kamar A.02',
    gedung: 'Gedung Asrama Putra Al-Fattah Lt. 1',
    gender_group: 'PA',
    musyrif: 'Ustadz Zainal Abidin, S.Ag.',
    kuota: 12,
    terisi: 1,
  },
  {
    id: 'kmr-03',
    nama_kamar: 'Komplek Al-Ghazali / Kamar B.01',
    gedung: 'Gedung Asrama Putra Al-Ghazali Lt. 1',
    gender_group: 'PA',
    musyrif: 'Ustadz Hasan Basri, Lc.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-04',
    nama_kamar: 'Komplek Al-Ghazali / Kamar B.02',
    gedung: 'Gedung Asrama Putra Al-Ghazali Lt. 2',
    gender_group: 'PA',
    musyrif: 'Ustadz Hasan Basri, Lc.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-05',
    nama_kamar: 'Komplek Ibnu Rusyd / Kamar C.01',
    gedung: 'Gedung Asrama Putra Ibnu Rusyd Lt. 1',
    gender_group: 'PA',
    musyrif: 'Ustadz Nur Hidayat, S.Pd.',
    kuota: 12,
    terisi: 1,
  },
  {
    id: 'kmr-06',
    nama_kamar: 'Komplek Ibnu Sina / Kamar C.02',
    gedung: 'Gedung Asrama Putra Ibnu Sina Lt. 2',
    gender_group: 'PA',
    musyrif: 'Ustadz Nur Hidayat, S.Pd.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-07',
    nama_kamar: 'Komplek Khadijah / Kamar D.01',
    gedung: 'Gedung Asrama Putri Khadijah Lt. 1',
    gender_group: 'PI',
    musyrif: 'Ustadzah Fatimah, M.Pd.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-08',
    nama_kamar: 'Komplek Khadijah / Kamar D.02',
    gedung: 'Gedung Asrama Putri Khadijah Lt. 2',
    gender_group: 'PI',
    musyrif: 'Ustadzah Fatimah, M.Pd.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-09',
    nama_kamar: 'Komplek Aisyah / Kamar E.01',
    gedung: 'Gedung Asrama Putri Aisyah Lt. 1',
    gender_group: 'PI',
    musyrif: 'Ustadzah Aminah, S.Pd.I.',
    kuota: 12,
    terisi: 1,
  },
  {
    id: 'kmr-10',
    nama_kamar: 'Komplek Aisyah / Kamar E.02',
    gedung: 'Gedung Asrama Putri Aisyah Lt. 2',
    gender_group: 'PI',
    musyrif: 'Ustadzah Aminah, S.Pd.I.',
    kuota: 12,
    terisi: 1,
  },
  {
    id: 'kmr-11',
    nama_kamar: 'Komplek Fatimah / Kamar F.01',
    gedung: 'Gedung Asrama Putri Fatimah Lt. 1',
    gender_group: 'PI',
    musyrif: 'Ustadzah Nurul Izzah, S.Si.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-12',
    nama_kamar: 'Komplek Maryam / Kamar F.02',
    gedung: 'Gedung Asrama Putri Maryam Lt. 2',
    gender_group: 'PI',
    musyrif: 'Ustadzah Nurul Izzah, S.Si.',
    kuota: 12,
    terisi: 2,
  },
])

// View Mode: 'list' | 'form' | 'roster'
const viewMode = ref('list')
const isEdit = ref(false)
const currentEditId = ref(null)

// Toast & Notifications
const notificationMessage = ref('')
const itemToDelete = ref(null)
const isDeleteModalOpen = ref(false)

const showNotification = (msg) => {
  notificationMessage.value = msg
  setTimeout(() => {
    notificationMessage.value = ''
  }, 3500)
}

// Search & Filter Tabs
const searchQuery = ref('')
const activeGenderTab = ref('SEMUA') // 'SEMUA' | 'PA' | 'PI'

const paKamarCount = computed(() => kamarList.value.filter((k) => k.gender_group === 'PA').length)
const piKamarCount = computed(() => kamarList.value.filter((k) => k.gender_group === 'PI').length)
const totalSantriMukim = computed(() => kamarList.value.reduce((acc, k) => acc + (k.terisi || 0), 0))

const filteredKamarList = computed(() => {
  return kamarList.value.filter((k) => {
    const matchGender = activeGenderTab.value === 'SEMUA' || k.gender_group === activeGenderTab.value
    const q = searchQuery.value.toLowerCase().trim()
    const matchSearch =
      !q ||
      k.nama_kamar.toLowerCase().includes(q) ||
      k.gedung.toLowerCase().includes(q) ||
      k.musyrif.toLowerCase().includes(q)
    return matchGender && matchSearch
  })
})

// Table Columns for Master Kamar
const columns = [
  { key: 'nama_kamar', label: 'Nama Kamar', class: 'font-bold whitespace-nowrap min-w-[160px]' },
  { key: 'gedung', label: 'Gedung / Komplek', class: 'whitespace-nowrap min-w-[180px]' },
  { key: 'gender_group', label: 'Asrama', class: 'whitespace-nowrap min-w-[90px]' },
  { key: 'musyrif', label: 'Musyrif', class: 'whitespace-nowrap min-w-[140px]' },
  { key: 'terisi', label: 'Penghuni', class: 'font-bold whitespace-nowrap min-w-[90px]' },
  { key: 'kondisi', label: 'Status', class: 'whitespace-nowrap min-w-[90px]' },
]

// Form State for CRUD Kamar
const form = ref({
  nama_kamar: '',
  gedung: '',
  gender_group: 'PA',
  musyrif: '',
  kuota: 12,
})

const genderOptions = [
  { label: 'Asrama Putra (PA)', value: 'PA' },
  { label: 'Asrama Putri (PI)', value: 'PI' },
]

const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    nama_kamar: '',
    gedung: '',
    gender_group: 'PA',
    musyrif: '',
    kuota: 12,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenEdit = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = true
  currentEditId.value = item.id
  form.value = {
    nama_kamar: item.nama_kamar,
    gedung: item.gedung,
    gender_group: item.gender_group,
    musyrif: item.musyrif,
    kuota: item.kuota,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleCancelForm = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  viewMode.value = 'list'
  isEdit.value = false
  currentEditId.value = null
}

const isSubmitting = ref(false)
const handleSaveKamar = () => {
  if (!form.value.nama_kamar) return
  isSubmitting.value = true

  setTimeout(() => {
    if (isEdit.value && currentEditId.value) {
      const idx = kamarList.value.findIndex((k) => k.id === currentEditId.value)
      if (idx !== -1) {
        kamarList.value[idx] = {
          ...kamarList.value[idx],
          ...form.value,
        }
        showNotification(`Data kamar "${form.value.nama_kamar}" berhasil diperbarui.`)
      }
    } else {
      kamarList.value.push({
        id: `kmr-${Date.now()}`,
        ...form.value,
        terisi: 0,
      })
      showNotification(`Kamar "${form.value.nama_kamar}" berhasil ditambahkan ke master asrama.`)
    }
    isSubmitting.value = false
    viewMode.value = 'list'
  }, 250)
}

// Delete Kamar
const promptDelete = (item) => {
  itemToDelete.value = item
  isDeleteModalOpen.value = true
}

const cancelDelete = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}

const confirmDelete = () => {
  if (!itemToDelete.value) return
  const deletedName = itemToDelete.value.nama_kamar
  kamarList.value = kamarList.value.filter((k) => k.id !== itemToDelete.value.id)
  showNotification(`Kamar "${deletedName}" berhasil dihapus dari master asrama.`)
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}

// Roster santri kamar integration
const selectedKamar = ref(null)
const kamarRoster = ref([])
const loadingRoster = ref(false)

const rosterColumns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold whitespace-nowrap min-w-[90px]' },
  { key: 'nama_lengkap', label: 'Nama Santri', class: 'font-bold whitespace-nowrap min-w-[170px]' },
  { key: 'jenis_kelamin', label: 'Gender', class: 'whitespace-nowrap min-w-[70px]' },
  { key: 'kelas_madin', label: 'Kelas Madin', class: 'whitespace-nowrap min-w-[110px]' },
  { key: 'desa', label: 'Asal Daerah', class: 'whitespace-nowrap min-w-[120px]' },
  { key: 'status', label: 'Status', class: 'whitespace-nowrap min-w-[80px]' },
]

// Load enrolled santri for this kamar from Master Data Buku Induk
const loadKamarRoster = async (kamarNama) => {
  loadingRoster.value = true
  try {
    const res = await bukuIndukService.getAll()
    const all = res.data || []
    kamarRoster.value = all.filter(
      (s) => s.kamar_pondok === kamarNama || (s.asrama && s.asrama.includes(kamarNama))
    )
    // Synchronize local count with actual count in master data
    const idx = kamarList.value.findIndex((k) => k.nama_kamar === kamarNama)
    if (idx !== -1) {
      kamarList.value[idx].terisi = kamarRoster.value.length
    }
  } catch (err) {
    console.error('Gagal memuat roster kamar:', err)
  } finally {
    loadingRoster.value = false
  }
}

const openRosterKamar = async (kamar) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  selectedKamar.value = kamar
  viewMode.value = 'roster'
  window.scrollTo({ top: 0, behavior: 'smooth' })
  await loadKamarRoster(kamar.nama_kamar)
}

const backToKamarList = () => {
  viewMode.value = 'list'
  selectedKamar.value = null
}

// Modal: Tambah Santri dari Master Data ke Kamar Ini
const isAddSantriModalOpen = ref(false)
const masterSantriList = ref([])
const loadingMasterSantri = ref(false)
const masterSearchQuery = ref('')
const filterOnlyUnassigned = ref(true)
const selectedSantriIds = ref([])
const isSavingEnrollment = ref(false)

const openAddSantriModal = async () => {
  isAddSantriModalOpen.value = true
  selectedSantriIds.value = []
  masterSearchQuery.value = ''
  loadingMasterSantri.value = true
  try {
    const res = await bukuIndukService.getAll()
    masterSantriList.value = res.data || []
  } catch (err) {
    console.error('Gagal memuat data master santri:', err)
  } finally {
    loadingMasterSantri.value = false
  }
}

const filteredMasterSantri = computed(() => {
  let list = masterSantriList.value
  if (!selectedKamar.value) return list

  // Match gender (PA with L, PI with P)
  if (selectedKamar.value.gender_group === 'PA') {
    list = list.filter((s) => s.jenis_kelamin === 'L')
  } else if (selectedKamar.value.gender_group === 'PI') {
    list = list.filter((s) => s.jenis_kelamin === 'P')
  }

  // Filter students who are not yet in this room
  if (filterOnlyUnassigned.value) {
    list = list.filter((s) => s.kamar_pondok !== selectedKamar.value.nama_kamar)
  }

  // Search filter
  const q = masterSearchQuery.value.toLowerCase().trim()
  if (q) {
    list = list.filter(
      (s) =>
        s.nama_lengkap.toLowerCase().includes(q) ||
        (s.nomor_induk && s.nomor_induk.includes(q)) ||
        (s.desa && s.desa.toLowerCase().includes(q))
    )
  }

  return list
})

const isSantriSelected = (id) => selectedSantriIds.value.includes(id)

const toggleSantriSelection = (id) => {
  const idx = selectedSantriIds.value.indexOf(id)
  if (idx > -1) {
    selectedSantriIds.value.splice(idx, 1)
  } else {
    selectedSantriIds.value.push(id)
  }
}

const selectAllFiltered = () => {
  const ids = filteredMasterSantri.value.map((s) => s.id)
  selectedSantriIds.value = Array.from(new Set([...selectedSantriIds.value, ...ids]))
}

const deselectAll = () => {
  selectedSantriIds.value = []
}

// Enroll Selected Santri into this room in Master Data
const handleSaveSantriToKamar = async () => {
  if (!selectedKamar.value || selectedSantriIds.value.length === 0) return
  isSavingEnrollment.value = true

  try {
    for (const santriId of selectedSantriIds.value) {
      await bukuIndukService.update(santriId, {
        kamar_pondok: selectedKamar.value.nama_kamar,
        status_mondok: 'Mondok (Santri Mukim)',
      })
    }

    showNotification(
      `${selectedSantriIds.value.length} santri berhasil dialokasikan ke "${selectedKamar.value.nama_kamar}".`
    )
    isAddSantriModalOpen.value = false
    selectedSantriIds.value = []
    await loadKamarRoster(selectedKamar.value.nama_kamar)
  } catch (err) {
    console.error('Gagal menambahkan santri ke kamar:', err)
    showNotification('Terjadi kendala saat memperbarui kamar santri di master data.')
  } finally {
    isSavingEnrollment.value = false
  }
}

// Remove santri from this room in Master Data
const removeSantriFromKamar = async (santri) => {
  if (!selectedKamar.value) return
  try {
    await bukuIndukService.update(santri.id, {
      kamar_pondok: '- (Santri Kalong)',
      status_mondok: 'Non-Mukim (Santri Kalong)',
    })
    showNotification(`Santri "${santri.nama_lengkap}" berhasil dilepas dari "${selectedKamar.value.nama_kamar}".`)
    await loadKamarRoster(selectedKamar.value.nama_kamar)
  } catch (err) {
    console.error('Gagal melepas santri dari kamar:', err)
  }
}

// Synchronize initial room counts on component mount
onMounted(async () => {
  try {
    const res = await bukuIndukService.getAll()
    const allSantri = res.data || []
    kamarList.value.forEach((k) => {
      const count = allSantri.filter((s) => s.kamar_pondok === k.nama_kamar).length
      if (count > 0) {
        k.terisi = count
      }
    })
  } catch (err) {
    console.error('Initial room count sync:', err)
  }
})
// Export & Import Handlers for Kamar Asrama
const handleExportKamar = () => {
  const headers = ['Nama Kelompok Kamar / Asrama', 'Gedung Komplek', 'Kelompok Santri', 'Musyrif / Pembina Kamar', 'Kapasitas Kuota', 'Penghuni Terdaftar']
  const rows = kamarList.value.map((k) => [
    `"${k.nama_kamar}"`,
    `"${k.gedung}"`,
    k.gender_group === 'PA' ? 'Putra (PA)' : 'Putri (PI)',
    `"${k.musyrif}"`,
    k.kuota,
    k.terisi,
  ])

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `master_kamar_asrama_${new Date().toISOString().split('T')[0]}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const isImportModalOpen = ref(false)
const selectedImportFile = ref(null)
const isImporting = ref(false)
const fileInputRef = ref(null)

const handleFileSelected = (e) => {
  const file = e.target.files?.[0]
  if (file) {
    selectedImportFile.value = file
  }
}

const formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const handleDownloadTemplate = () => {
  const headers = ['Nama Kelompok Kamar / Asrama', 'Gedung Komplek', 'Kelompok (PA/PI)', 'Musyrif / Pembina Kamar', 'Kapasitas Kuota']
  const sampleRow = ['Komplek Al-Fattah / Kamar A.03', 'Gedung Asrama Putra Al-Fattah Lt. 1', 'PA', 'Ustadz Zainal Abidin, S.Ag.', '12']
  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), sampleRow.join(',')].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', 'template_import_master_kamar_asrama.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const handleProcessImport = async () => {
  if (!selectedImportFile.value) return
  isImporting.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 800))
    showNotification(`Berhasil mengimpor berkas "${selectedImportFile.value.name}". Data siap disinkronkan backend.`)
    isImportModalOpen.value = false
    selectedImportFile.value = null
  } catch (err) {
    alert(err.message || 'Gagal memproses berkas impor.')
  } finally {
    isImporting.value = false
  }
}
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
        v-if="notificationMessage"
        class="p-4 bg-success text-success-content rounded-xl shadow-lg flex items-center justify-between text-sm font-medium"
      >
        <div class="flex items-center gap-2">
          <CheckCircle2 class="w-5 h-5 flex-shrink-0" />
          <span>{{ notificationMessage }}</span>
        </div>
      </div>
    </transition>

    <!-- ==================== VIEW 1: LIST TABLE MODE ==================== -->
    <template v-if="viewMode === 'list'">
      <!-- Top Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
              <Home class="w-6 h-6 text-primary" />
              Master Kamar Asrama
            </h1>
            <BaseBadge variant="primary" size="sm">
              {{ kamarList.length }} Kamar
            </BaseBadge>
          </div>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Pengaturan gedung dan daya tampung kamar asrama santri.
          </p>
        </div>

        <div class="flex items-center flex-wrap gap-2">
          <BaseButton variant="outline" size="sm" @click="handleExportKamar">
            <template #icon-left>
              <Download class="w-4 h-4" />
            </template>
            Ekspor Data
          </BaseButton>

          <BaseButton variant="outline" size="sm" @click="isImportModalOpen = true">
            <template #icon-left>
              <Upload class="w-4 h-4" />
            </template>
            Impor Data
          </BaseButton>

          <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
            <template #icon-left>
              <Plus class="w-4 h-4" />
            </template>
            Tambah Kamar Baru
          </BaseButton>
        </div>
      </div>

      <!-- Quick Metrics Summary Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Home class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Total Kamar</span>
            <span class="text-xl font-black text-primary">{{ kamarList.length }} Kamar</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <Building class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Asrama Putra (PA)</span>
            <span class="text-xl font-black text-info">{{ paKamarCount }} Kamar</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
            <Building class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Asrama Putri (PI)</span>
            <span class="text-xl font-black text-secondary">{{ piKamarCount }} Kamar</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Santri Terisi</span>
            <span class="text-xl font-black text-success">{{ totalSantriMukim }} Santri</span>
          </div>
        </div>
      </div>

      <!-- Filter Toolbar Card -->
      <BaseCard>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <!-- Gender Tab Buttons -->
          <div class="join bg-base-200/60 p-1 rounded-xl self-start border border-base-300">
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'SEMUA' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'SEMUA'"
            >
              Semua ({{ kamarList.length }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'PA' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'PA'"
            >
              Putra PA ({{ paKamarCount }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'PI' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'PI'"
            >
              Putri PI ({{ piKamarCount }})
            </button>
          </div>

          <!-- Search Input -->
          <div class="relative w-full sm:w-72">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari kamar, gedung, musyrif..."
              class="input input-sm input-bordered w-full pl-9 rounded-xl text-xs bg-base-100"
            />
          </div>
        </div>
      </BaseCard>

      <!-- Main Kamar Table Card -->
      <BaseCard
        title="Daftar Kamar Asrama"
        subtitle="Daftar unit kamar asrama dan kapasitas hunian."
      >
        <BaseTable
          :columns="columns"
          :items="filteredKamarList"
          paginated
          :page-size="10"
          :page-size-options="[5, 10, 20]"
        >
          <!-- Custom Cell Nama Kamar (Clickable to Roster) -->
          <template #cell-nama_kamar="{ value, item }">
            <button
              type="button"
              class="font-bold text-left text-base-content hover:text-primary transition-colors cursor-pointer"
              title="Klik untuk melihat & mengelola santri di kamar ini"
              @click="openRosterKamar(item)"
            >
              {{ value }}
            </button>
          </template>

          <!-- Custom Gender Group -->
          <template #cell-gender_group="{ value }">
            <BaseBadge
              variant="ghost"
              size="sm"
              class="font-mono"
            >
              {{ value === 'PA' ? 'Putra (PA)' : 'Putri (PI)' }}
            </BaseBadge>
          </template>

          <!-- Custom Terisi -->
          <template #cell-terisi="{ value, item }">
            <div class="flex items-center gap-1.5">
              <span class="font-bold text-base-content">{{ value }}</span>
              <span class="text-xs text-base-content/60">/ {{ item.kuota }} santri</span>
            </div>
          </template>

          <!-- Custom Kondisi Kuota -->
          <template #cell-kondisi="{ item }">
            <BaseBadge
              :variant="item.terisi >= item.kuota ? 'error' : 'success'"
              size="sm"
            >
              {{ item.terisi >= item.kuota ? 'Penuh' : 'Tersedia' }}
            </BaseBadge>
          </template>

          <!-- Actions Slot: Kelola Santri, Ubah, Hapus -->
          <template #actions="{ item, index }">
            <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
              <button
                tabindex="0"
                type="button"
                class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                title="Menu Aksi Kamar"
              >
                <span class="leading-none select-none">Aksi</span>
                <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
              </button>
              <ul
                tabindex="0"
                class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-48 border border-base-200 text-xs space-y-0.5 my-1"
              >
                <li>
                  <button
                    type="button"
                    class="flex items-center gap-3 py-2 px-3 font-medium text-primary hover:bg-primary/10 rounded-xl transition-colors"
                    @click="openRosterKamar(item)"
                  >
                    <Users class="w-4 h-4 text-primary shrink-0" />
                    <span>Kelola Santri</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                    @click="handleOpenEdit(item)"
                  >
                    <Edit class="w-4 h-4 text-warning shrink-0" />
                    <span>Edit Kamar</span>
                  </button>
                </li>
                <li class="border-t border-base-200 my-1"></li>
                <li>
                  <button
                    type="button"
                    class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                    @click.stop="promptDelete(item)"
                  >
                    <Trash2 class="w-4 h-4 text-error shrink-0" />
                    <span>Hapus Kamar</span>
                  </button>
                </li>
              </ul>
            </div>
          </template>
        </BaseTable>
      </BaseCard>
    </template>

    <!-- ==================== VIEW 2: FORM TAMBAH / UBAH KAMAR ==================== -->
    <template v-else-if="viewMode === 'form'">
      <!-- Navigation Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-base-200">
        <div>
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><a class="cursor-pointer" @click="handleCancelForm">Kamar Asrama</a></li>
              <li class="font-semibold text-primary">{{ isEdit ? 'Ubah Kamar' : 'Tambah Kamar Baru' }}</li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content mt-1 flex items-center gap-2">
            <Home class="w-6 h-6 text-primary" />
            {{ isEdit ? 'Ubah Data Kamar Asrama' : 'Tambah Kamar Asrama Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65">
            Lengkapi identitas gedung dan kapasitas kamar.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="handleCancelForm">
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Batal
          </BaseButton>
        </div>
      </div>

      <!-- Form Card -->
      <div class="card bg-base-100 border border-base-300 shadow-sm">
        <div class="card-body p-6 space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="text-base font-bold text-base-content">Informasi Unit Kamar & Kapasitas</h3>
            <p class="text-xs text-base-content/60">Lengkapi data kamar asrama pondok berikut.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Nama Kamar -->
            <div class="md:col-span-2">
              <BaseInput
                v-model="form.nama_kamar"
                label="Nama Kamar / Identitas Asrama *"
                placeholder="Contoh: Komplek Al-Fattah / Kamar A.03"
                required
              />
            </div>

            <!-- Komplek / Gedung -->
            <div>
              <BaseInput
                v-model="form.gedung"
                label="Gedung & Lokasi Lantai *"
                placeholder="Contoh: Gedung Asrama Putra Al-Fattah Lt. 2"
                required
              />
            </div>

            <!-- Kelompok Gender -->
            <div>
              <BaseSelect
                v-model="form.gender_group"
                label="Kelompok Santri & Gender *"
                :options="genderOptions"
                required
              />
            </div>

            <!-- Musyrif / Pembina -->
            <div>
              <BaseInput
                v-model="form.musyrif"
                label="Musyrif / Pembina Kamar"
                placeholder="Contoh: Ustadz Zainal Abidin, S.Ag."
              />
            </div>

            <!-- Kuota Santri -->
            <div>
              <BaseInput
                v-model="form.kuota"
                type="number"
                label="Kapasitas Maksimal Ranjang / Santri"
                placeholder="12"
              />
            </div>
          </div>

          <!-- Bottom Actions inside card (Single Save Button Standard) -->
          <div class="pt-6 border-t border-base-200 flex items-center justify-end gap-3">
            <BaseButton variant="ghost" size="sm" @click="handleCancelForm">
              Batal
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              :loading="isSubmitting"
              @click="handleSaveKamar"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan Kamar' : 'Simpan Data Kamar' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 3: DEDICATED ROSTER SANTRI IN KAMAR ==================== -->
    <template v-else-if="viewMode === 'roster' && selectedKamar">
      <!-- Navigation Header -->
      <div class="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-3 border-b border-base-200">
        <div class="min-w-0 flex-1 space-y-1">
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60 py-0">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><a class="cursor-pointer hover:underline" @click="backToKamarList">Kamar Asrama</a></li>
              <li class="font-semibold text-primary truncate max-w-[200px] sm:max-w-xs">{{ selectedKamar.nama_kamar }}</li>
            </ul>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-0.5">
            <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
              <Home class="w-6 h-6 text-primary shrink-0" />
              <span>{{ selectedKamar.nama_kamar }}</span>
            </h1>
            <BaseBadge variant="ghost" size="sm" class="font-mono shrink-0">
              {{ selectedKamar.gender_group === 'PA' ? 'Putra (PA)' : 'Putri (PI)' }}
            </BaseBadge>
          </div>
          <p class="text-xs sm:text-sm text-base-content/65">
            Musyrif: <strong>{{ selectedKamar.musyrif || '-' }}</strong> • Lokasi: <strong>{{ selectedKamar.gedung }}</strong>
          </p>
        </div>

        <div class="flex items-center gap-2 flex-wrap shrink-0">
          <BaseButton variant="ghost" size="sm" @click="backToKamarList">
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Kembali
          </BaseButton>

          <BaseButton variant="primary" size="sm" @click="openAddSantriModal">
            <template #icon-left>
              <UserCheck class="w-4 h-4" />
            </template>
            Tambah Santri
          </BaseButton>
        </div>
      </div>

      <!-- Quick Metrics Cards for this Room -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Santri Menempati</span>
            <span class="text-xl font-black text-primary">{{ kamarRoster.length }} Santri</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <Home class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Kapasitas Maksimal</span>
            <span class="text-xl font-black text-info">{{ selectedKamar.kuota }} Ranjang</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Sisa Ranjang Kosong</span>
            <span class="text-xl font-black text-success">{{ Math.max(0, selectedKamar.kuota - kamarRoster.length) }} Ranjang</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
            <Building class="w-5 h-5" />
          </div>
          <div class="min-w-0">
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Komplek Gedung</span>
            <span class="text-xs font-bold text-base-content truncate block" :title="selectedKamar.gedung">{{ selectedKamar.gedung }}</span>
          </div>
        </div>
      </div>

      <!-- Roster Santri Table Card -->
      <BaseCard
        title="Daftar Santri Penghuni"
        subtitle="Santri mukim aktif yang menempati unit kamar ini."
      >
        <BaseTable
          :columns="rosterColumns"
          :items="kamarRoster"
          :loading="loadingRoster"
          searchable
          search-placeholder="Cari santri di kamar ini..."
          paginated
          :page-size="10"
          empty-text="Belum ada santri terdaftar di kamar ini. Klik 'Tambah Santri' untuk mengalokasikan santri."
        >
          <!-- NIS Cell -->
          <template #cell-nomor_induk="{ value }">
            <span class="font-mono text-xs font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
              {{ value }}
            </span>
          </template>

          <!-- Nama Lengkap Cell -->
          <template #cell-nama_lengkap="{ value, item }">
            <div class="flex items-center gap-2">
              <span class="font-bold text-base-content">{{ value }}</span>
              <span v-if="item.nisn" class="text-[10px] font-mono text-base-content/50">NISN: {{ item.nisn }}</span>
            </div>
          </template>

          <!-- Gender Cell -->
          <template #cell-jenis_kelamin="{ value }">
            <BaseBadge
              variant="ghost"
              size="sm"
              class="font-mono"
            >
              {{ value === 'L' ? 'L (PA)' : 'P (PI)' }}
            </BaseBadge>
          </template>

          <!-- Status Cell -->
          <template #cell-status="{ value }">
            <BaseBadge :variant="value === 'AKTIF' ? 'success' : 'neutral'" size="sm">
              {{ value || 'AKTIF' }}
            </BaseBadge>
          </template>

          <!-- Table Actions: Detail & Lepas dari Kamar -->
          <template #actions="{ item, index }">
            <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
              <button
                tabindex="0"
                type="button"
                class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                title="Menu Aksi Santri"
              >
                <span class="leading-none select-none">Aksi</span>
                <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
              </button>
              <ul
                tabindex="0"
                class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-48 border border-base-200 text-xs space-y-0.5 my-1"
              >
                <li>
                  <button
                    type="button"
                    class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                    @click="router.push(`/modules/buku-induk/data-pokok/detail/${item.id}`)"
                  >
                    <Eye class="w-4 h-4 text-primary shrink-0" />
                    <span>Detail Santri</span>
                  </button>
                </li>
                <li class="border-t border-base-200 my-1"></li>
                <li>
                  <button
                    type="button"
                    class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                    @click="removeSantriFromKamar(item)"
                  >
                    <UserX class="w-4 h-4 text-error shrink-0" />
                    <span>Keluarkan Santri</span>
                  </button>
                </li>
              </ul>
            </div>
          </template>
        </BaseTable>
      </BaseCard>
    </template>

    <!-- ==================== MODAL: TAMBAH SANTRI DARI MASTER DATA ==================== -->
    <BaseModal
      v-model="isAddSantriModalOpen"
      :title="`Tambah Santri ke ${selectedKamar?.nama_kamar || 'Kamar'}`"
      max-width="2xl"
    >
      <div class="space-y-4">
        <p class="text-xs text-base-content/70">
          Pilih santri dari <strong>Master Data Buku Induk</strong> yang akan ditempatkan di kamar ini. Santri terpilih akan otomatis diperbarui kamar pondoknya.
        </p>

        <!-- Search & Filter Controls -->
        <div class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div class="relative flex-1">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="masterSearchQuery"
              type="text"
              placeholder="Cari santri berdasarkan nama atau NIS..."
              class="input input-sm input-bordered w-full pl-9 rounded-xl text-xs bg-base-100"
            />
          </div>

          <label class="label cursor-pointer justify-start gap-2 py-0">
            <input
              v-model="filterOnlyUnassigned"
              type="checkbox"
              class="checkbox checkbox-primary checkbox-xs rounded"
            />
            <span class="label-text text-xs">Belum di kamar ini</span>
          </label>
        </div>

        <!-- Selection Toolbar -->
        <div class="flex items-center justify-between text-xs text-base-content/65 pt-1">
          <span>
            Terpilih: <strong>{{ selectedSantriIds.length }}</strong> santri
            (Kapasitas sisa: <strong>{{ Math.max(0, (selectedKamar?.kuota || 12) - (kamarRoster.length || 0)) }}</strong>)
          </span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="text-primary hover:underline font-semibold cursor-pointer"
              @click="selectAllFiltered"
            >
              Pilih Semua ({{ filteredMasterSantri.length }})
            </button>
            <span>•</span>
            <button
              type="button"
              class="text-base-content/60 hover:underline cursor-pointer"
              @click="deselectAll"
            >
              Batal Pilih
            </button>
          </div>
        </div>

        <!-- Santri Checklist List -->
        <div class="max-h-72 overflow-y-auto border border-base-300 rounded-xl divide-y divide-base-200 bg-base-100">
          <div v-if="loadingMasterSantri" class="p-8 text-center text-xs text-base-content/60">
            Memuat data master santri...
          </div>
          <div v-else-if="filteredMasterSantri.length === 0" class="p-8 text-center text-xs text-base-content/60 flex flex-col items-center gap-2">
            <Inbox class="w-8 h-8 text-base-content/30" />
            <span>Tidak ada santri yang sesuai kriteria pencarian.</span>
          </div>
          <label
            v-for="santri in filteredMasterSantri"
            :key="santri.id"
            class="flex items-center justify-between p-3 hover:bg-base-200/60 cursor-pointer transition-colors"
          >
            <div class="flex items-center gap-3">
              <input
                type="checkbox"
                class="checkbox checkbox-primary checkbox-sm rounded"
                :checked="isSantriSelected(santri.id)"
                @change="toggleSantriSelection(santri.id)"
              />
              <div>
                <p class="font-bold text-xs text-base-content flex items-center gap-2">
                  {{ santri.nama_lengkap }}
                  <span class="font-mono text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                    {{ santri.nomor_induk }}
                  </span>
                </p>
                <p class="text-[11px] text-base-content/60 mt-0.5">
                  {{ santri.desa ? santri.desa + ', ' : '' }}{{ santri.kabupaten || 'Jawa Timur' }} •
                  <span class="text-primary font-medium">Kamar Saat Ini: {{ santri.kamar_pondok || 'Belum Ditempatkan' }}</span>
                </p>
              </div>
            </div>

            <div class="text-right">
              <BaseBadge variant="ghost" size="sm" class="font-mono">
                {{ santri.jenis_kelamin === 'L' ? 'PA' : 'PI' }}
              </BaseBadge>
            </div>
          </label>
        </div>
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-2 w-full">
          <BaseButton variant="ghost" size="sm" @click="isAddSantriModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="selectedSantriIds.length === 0"
            :loading="isSavingEnrollment"
            @click="handleSaveSantriToKamar"
          >
            <template #icon-left>
              <UserCheck class="w-4 h-4" />
            </template>
            Tempatkan {{ selectedSantriIds.length }} Santri ke Kamar
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL: HAPUS KAMAR ==================== -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Kamar Asrama"
      max-width="md"
    >
      <div class="space-y-3">
        <p class="text-sm text-base-content/80">
          Apakah Anda yakin ingin menghapus kamar <strong>"{{ itemToDelete?.nama_kamar }}"</strong>?
        </p>
        <p class="text-xs text-error font-medium flex items-center gap-1.5">
          <AlertCircle class="w-4 h-4 shrink-0" />
          Tindakan ini akan menghapus data kamar dari master asrama pondok.
        </p>
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-2 w-full">
          <BaseButton variant="ghost" size="sm" @click="cancelDelete">
            Batal
          </BaseButton>
          <BaseButton variant="error" size="sm" @click="confirmDelete">
            <template #icon-left>
              <Trash2 class="w-4 h-4" />
            </template>
            Ya, Hapus Kamar
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Modal Impor Data Kamar Asrama (Excel / CSV) -->
    <BaseModal
      v-model="isImportModalOpen"
      title="Impor Master Data Kamar Asrama"
      max-width="lg"
      @close="isImportModalOpen = false; selectedImportFile = null"
    >
      <div class="space-y-4">
        <!-- Panduan & Format Template -->
        <div class="p-4 rounded-2xl bg-base-200/50 border border-base-300 text-xs space-y-2">
          <div class="flex items-start gap-2.5 text-base-content/85">
            <Info class="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div class="flex-1">
              <span class="font-bold text-base-content block text-xs">Petunjuk Pengunggahan Berkas</span>
              <p class="text-base-content/70 mt-0.5 leading-relaxed">
                Pastikan berkas memuat nama kamar asrama, gedung komplek, alokasi santri (PA/PI), musyrif pembina kamar, dan kapasitas kuota.
              </p>
            </div>
          </div>
          <div class="pt-2 border-t border-base-300/60 flex items-center justify-between">
            <span class="text-[11px] text-base-content/60">Format didukung: <strong>.xlsx, .xls, .csv</strong></span>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
              @click="handleDownloadTemplate"
            >
              <Download class="w-3.5 h-3.5" />
              Unduh Template Kamar
            </button>
          </div>
        </div>

        <!-- File Upload Area -->
        <div
          class="border-2 border-dashed border-base-300 hover:border-primary/60 rounded-2xl p-6 text-center transition-all bg-base-100 hover:bg-base-200/40 cursor-pointer"
          @click="fileInputRef?.click()"
        >
          <input
            ref="fileInputRef"
            type="file"
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            class="hidden"
            @change="handleFileSelected"
          />
          <div class="flex flex-col items-center justify-center gap-2">
            <div class="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Upload class="w-6 h-6" />
            </div>
            <div>
              <p class="font-bold text-sm text-base-content">
                Pilih atau Tarik Berkas ke Sini
              </p>
              <p class="text-xs text-base-content/60 mt-0.5">
                Maksimal ukuran file 10 MB (.xlsx, .xls, .csv)
              </p>
            </div>
          </div>
        </div>

        <!-- File Preview Badge -->
        <div
          v-if="selectedImportFile"
          class="p-3 rounded-xl bg-success/10 border border-success/30 flex items-center justify-between gap-3"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <FileSpreadsheet class="w-5 h-5 text-success shrink-0" />
            <div class="min-w-0">
              <p class="font-bold text-xs text-base-content truncate">{{ selectedImportFile.name }}</p>
              <p class="text-[10px] text-base-content/60 font-mono">{{ formatFileSize(selectedImportFile.size) }} • Siap diproses</p>
            </div>
          </div>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-circle text-base-content/50 hover:text-error"
            title="Hapus berkas"
            @click="selectedImportFile = null"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Modal Action Footer -->
        <div class="modal-action border-t border-base-200 pt-3">
          <BaseButton variant="ghost" size="sm" @click="isImportModalOpen = false; selectedImportFile = null">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!selectedImportFile"
            :loading="isImporting"
            @click="handleProcessImport"
          >
            <template #icon-left>
              <Upload class="w-4 h-4" />
            </template>
            Mulai Impor Data
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

