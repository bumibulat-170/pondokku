<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { bukuIndukService } from '@/services/bukuIndukService'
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
  BookOpen,
  Plus,
  Users,
  Search,
  Eye,
  Edit,
  Trash2,
  School,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Save,
  RotateCcw,
  UserPlus,
  UserMinus,
  Check,
  Filter,
  Download,
  Upload,
  FileSpreadsheet,
  Info,
  ChevronDown,
  X,
} from 'lucide-vue-next'

const router = useRouter()

// 12 Kelas Madin resmi PP. Qomaruddin - Fleksibel alokasi santri
const kelasMadinList = ref([
  {
    id: 'km-01',
    nama: 'Sifir Awal A PA',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Hasan Basri, Lc.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putra Lt. 1',
  },
  {
    id: 'km-02',
    nama: 'Sifir Awal B PI',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Nurul Izzah, S.Si.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putri Lt. 1',
  },
  {
    id: 'km-03',
    nama: 'Sifir Tsani PA',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Nur Hidayat, S.Pd.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putra Lt. 1',
  },
  {
    id: 'km-04',
    nama: 'Sifir Tsani PI',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Fatimah, M.Pd.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putri Lt. 1',
  },
  {
    id: 'km-05',
    nama: '1 Ula A PA',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Zainal Abidin, S.Ag.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putra Lt. 2',
  },
  {
    id: 'km-06',
    nama: '1 Ula B PI',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Aminah, S.Pd.I.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putri Lt. 2',
  },
  {
    id: 'km-07',
    nama: '2 Ula PA',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz M. Yusuf, S.Th.I.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putra Lt. 2',
  },
  {
    id: 'km-08',
    nama: '2 Ula PI',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Halimah, M.Ag.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putri Lt. 2',
  },
  {
    id: 'km-09',
    nama: '1 Wustho PA',
    tingkat: 'Wustho (Tsanawiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Dahlan, Lc.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putra Lt. 3',
  },
  {
    id: 'km-10',
    nama: '1 Wustho PI',
    tingkat: 'Wustho (Tsanawiyah)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Siti Maryam, M.Pd.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putri Lt. 3',
  },
  {
    id: 'km-11',
    nama: '2 Wustho PA',
    tingkat: 'Wustho (Tsanawiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Syukri, M.A.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Putra Lt. 3',
  },
  {
    id: 'km-12',
    nama: '1 Ulya (Aliyah)',
    tingkat: 'Ulya (Aliyah)',
    gender_group: 'Campur',
    wali_kelas: 'Ustadz Bilal, M.Pd.',
    kuota: 30,
    terisi: 0,
    ruangan: 'Gedung Madin Utama Lt. 1',
  },
])

// View Mode: 'list' | 'form'
const viewMode = ref('list')
const isEdit = ref(false)
const currentEditId = ref(null)

// Toast & Delete States
const notificationMessage = ref('')
const itemToDelete = ref(null)

const showNotification = (msg) => {
  notificationMessage.value = msg
  setTimeout(() => {
    notificationMessage.value = ''
  }, 3500)
}

// Filter Gender Tab
const activeGenderTab = ref('SEMUA') // 'SEMUA' | 'PA' | 'PI'
const searchQuery = ref('')

const filteredKelasList = computed(() => {
  return kelasMadinList.value.filter((item) => {
    const matchGender =
      activeGenderTab.value === 'SEMUA' ||
      item.gender_group === activeGenderTab.value ||
      (activeGenderTab.value === 'PA' && item.gender_group === 'Campur') ||
      (activeGenderTab.value === 'PI' && item.gender_group === 'Campur')

    const q = searchQuery.value.toLowerCase().trim()
    const matchSearch =
      !q ||
      item.nama.toLowerCase().includes(q) ||
      item.wali_kelas.toLowerCase().includes(q) ||
      item.tingkat.toLowerCase().includes(q) ||
      item.ruangan.toLowerCase().includes(q)

    return matchGender && matchSearch
  })
})

const paCount = computed(() => kelasMadinList.value.filter((k) => k.gender_group === 'PA' || k.gender_group === 'Campur').length)
const piCount = computed(() => kelasMadinList.value.filter((k) => k.gender_group === 'PI' || k.gender_group === 'Campur').length)
const totalSantriTerdistribusi = computed(() =>
  kelasMadinList.value.reduce((total, k) => total + (Number(k.terisi) || 0), 0)
)

// Columns (No 'kode' column as requested)
const columns = [
  { key: 'nama', label: 'Nama Kelas', class: 'font-bold whitespace-nowrap min-w-[150px]' },
  { key: 'tingkat', label: 'Jenjang Madin', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'gender_group', label: 'Rombel', class: 'whitespace-nowrap min-w-[80px]' },
  { key: 'wali_kelas', label: 'Wali Kelas / Ustadz', class: 'whitespace-nowrap min-w-[160px]' },
  { key: 'terisi', label: 'Santri / Kuota', class: 'font-bold whitespace-nowrap min-w-[100px]' },
  { key: 'ruangan', label: 'Ruang Belajar', class: 'whitespace-nowrap min-w-[150px]' },
]

// Form State (No 'kode' field)
const form = ref({
  nama: '',
  tingkat: 'Sifir (Persiapan)',
  gender_group: 'PA',
  wali_kelas: '',
  ruangan: '',
  kuota: 30,
})

const tingkatOptions = [
  { label: 'Sifir (I\'dadiyah / Persiapan)', value: 'Sifir (Persiapan)' },
  { label: 'Ula (Madrasah Ibtidaiyah)', value: 'Ula (Ibtidaiyah)' },
  { label: 'Wustho (Madrasah Tsanawiyah)', value: 'Wustho (Tsanawiyah)' },
  { label: 'Ulya (Madrasah Aliyah)', value: 'Ulya (Aliyah)' },
]

const genderOptions = [
  { label: 'Putra (Santri Putra / PA)', value: 'PA' },
  { label: 'Putri (Santri Putri / PI)', value: 'PI' },
  { label: 'Campur (Santri Putra & Putri)', value: 'Campur' },
]

// Variant resolvers for unified DaisyUI badge styling
const resolveTingkatVariant = (tingkat) => {
  if (!tingkat) return 'neutral'
  if (tingkat.includes('Sifir')) return 'warning'
  if (tingkat.includes('Ula') && !tingkat.includes('Ulya')) return 'primary'
  if (tingkat.includes('Wustho')) return 'info'
  if (tingkat.includes('Ulya')) return 'secondary'
  return 'neutral'
}

const resolveGenderVariant = (gender) => {
  return 'ghost'
}

const resolveGenderLabel = (gender) => {
  if (gender === 'PA') return 'Putra (PA)'
  if (gender === 'PI') return 'Putri (PI)'
  return 'Campur'
}

// Switch to Add Form Mode
const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    nama: '',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PA',
    wali_kelas: '',
    ruangan: '',
    kuota: 30,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Switch to Edit Form Mode
const handleOpenEdit = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = true
  currentEditId.value = item.id
  form.value = {
    nama: item.nama,
    tingkat: item.tingkat,
    gender_group: item.gender_group,
    wali_kelas: item.wali_kelas,
    ruangan: item.ruangan,
    kuota: item.kuota || 30,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Cancel Form
const handleCancelForm = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  viewMode.value = 'list'
  isEdit.value = false
  currentEditId.value = null
}

// Save Kelas (Create / Update)
const isSubmitting = ref(false)
const handleSaveKelas = () => {
  if (!form.value.nama) return
  isSubmitting.value = true

  setTimeout(() => {
    if (isEdit.value && currentEditId.value) {
      const idx = kelasMadinList.value.findIndex((k) => k.id === currentEditId.value)
      if (idx !== -1) {
        kelasMadinList.value[idx] = {
          ...kelasMadinList.value[idx],
          ...form.value,
        }
        showNotification(`Kelas Madin "${form.value.nama}" berhasil diperbarui.`)
      }
    } else {
      kelasMadinList.value.push({
        id: `km-${Date.now()}`,
        ...form.value,
        terisi: 0,
      })
      showNotification(`Kelas Madin "${form.value.nama}" berhasil ditambahkan.`)
    }
    isSubmitting.value = false
    viewMode.value = 'list'
  }, 250)
}

// Delete Confirmation Modal
const isDeleteModalOpen = ref(false)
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
  const deletedName = itemToDelete.value.nama
  kelasMadinList.value = kelasMadinList.value.filter((k) => k.id !== itemToDelete.value.id)
  showNotification(`Kelas Madin "${deletedName}" berhasil dihapus.`)
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}

// Roster santri master integration
const selectedKelas = ref(null)
const classRoster = ref([])
const loadingRoster = ref(false)

const rosterColumns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold whitespace-nowrap min-w-[90px]' },
  { key: 'nama_lengkap', label: 'Nama Santri', class: 'font-bold whitespace-nowrap min-w-[170px]' },
  { key: 'jenis_kelamin', label: 'Gender', class: 'text-center whitespace-nowrap min-w-[70px]' },
  { key: 'tahun_masuk', label: 'Masuk', class: 'text-center whitespace-nowrap min-w-[80px]' },
  { key: 'desa', label: 'Asal Daerah', class: 'whitespace-nowrap min-w-[120px]' },
  { key: 'status', label: 'Status', class: 'whitespace-nowrap min-w-[80px]' },
]

// Load Roster for Selected Kelas from Master Data Santri
const loadClassRoster = async (kelasNama) => {
  loadingRoster.value = true
  try {
    const res = await bukuIndukService.getAll()
    const all = res.data || []
    classRoster.value = all.filter(
      (s) => s.kelas_madin === kelasNama || s.kelas_rombel === kelasNama
    )
    // Synchronize local class count with actual count in master santri
    const kIdx = kelasMadinList.value.findIndex((k) => k.nama === kelasNama)
    if (kIdx !== -1) {
      kelasMadinList.value[kIdx].terisi = classRoster.value.length
    }
  } catch (err) {
    console.error('Gagal memuat roster kelas:', err)
  } finally {
    loadingRoster.value = false
  }
}

// Open Dedicated Roster View
const openRosterKelas = async (kelas) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  selectedKelas.value = kelas
  viewMode.value = 'roster'
  window.scrollTo({ top: 0, behavior: 'smooth' })
  await loadClassRoster(kelas.nama)
}

const backToClassList = () => {
  viewMode.value = 'list'
  selectedKelas.value = null
}

// Modal: Pick Santri from Master Data to Enroll in this Class
const isAddSantriModalOpen = ref(false)
const masterSantriList = ref([])
const loadingMasterSantri = ref(false)
const masterSearchQuery = ref('')
const filterOnlyUnassigned = ref(true)
const selectedSantriIds = ref([])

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
  if (filterOnlyUnassigned.value && selectedKelas.value) {
    // Show students who are not yet in this class
    list = list.filter((s) => s.kelas_madin !== selectedKelas.value.nama)
  }
  if (masterSearchQuery.value.trim()) {
    const q = masterSearchQuery.value.toLowerCase().trim()
    list = list.filter(
      (s) =>
        s.nama_lengkap.toLowerCase().includes(q) ||
        s.nomor_induk.toLowerCase().includes(q) ||
        (s.desa && s.desa.toLowerCase().includes(q))
    )
  }
  return list
})

const toggleSelectSantri = (id) => {
  if (selectedSantriIds.value.includes(id)) {
    selectedSantriIds.value = selectedSantriIds.value.filter((i) => i !== id)
  } else {
    selectedSantriIds.value.push(id)
  }
}

const toggleSelectAll = () => {
  if (selectedSantriIds.value.length === filteredMasterSantri.value.length) {
    selectedSantriIds.value = []
  } else {
    selectedSantriIds.value = filteredMasterSantri.value.map((s) => s.id)
  }
}

// Assign Selected Santri to Selected Class in Master Data
const isAssigningSantri = ref(false)
const confirmAssignSantri = async () => {
  if (!selectedKelas.value || selectedSantriIds.value.length === 0) return
  isAssigningSantri.value = true
  try {
    const targetKelas = selectedKelas.value.nama
    for (const sId of selectedSantriIds.value) {
      await bukuIndukService.update(sId, {
        kelas_madin: targetKelas,
        kelas_rombel: targetKelas,
      })
    }
    showNotification(`Berhasil menambahkan ${selectedSantriIds.value.length} santri ke kelas "${targetKelas}".`)
    isAddSantriModalOpen.value = false
    selectedSantriIds.value = []
    await loadClassRoster(targetKelas)
  } catch (err) {
    alert(err.message || 'Gagal menambahkan santri ke kelas')
  } finally {
    isAssigningSantri.value = false
  }
}

// Remove Santri from this Class (Clears kelas_madin in Master Data)
const removeSantriFromKelas = async (santri) => {
  if (!selectedKelas.value) return
  try {
    await bukuIndukService.update(santri.id, {
      kelas_madin: '',
      kelas_rombel: '',
    })
    showNotification(`Santri "${santri.nama_lengkap}" dikeluarkan dari kelas ${selectedKelas.value.nama}.`)
    await loadClassRoster(selectedKelas.value.nama)
  } catch (err) {
    alert(err.message || 'Gagal mengeluarkan santri dari kelas')
  }
}

// Export & Import Handlers for Kelas Madin
const handleExportKelas = () => {
  const headers = ['Nama Kelas Madin', 'Jenjang Tingkat', 'Kelompok Santri', 'Wali Kelas / Pengampu', 'Ruangan Belajar', 'Kapasitas Kuota', 'Santri Terisi']
  const rows = kelasMadinList.value.map((k) => [
    `"${k.nama}"`,
    `"${k.tingkat}"`,
    k.gender_group === 'PA' ? 'Putra (PA)' : 'Putri (PI)',
    `"${k.wali_kelas}"`,
    `"${k.ruangan}"`,
    k.kuota,
    k.terisi,
  ])

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `master_kelas_madin_${new Date().toISOString().split('T')[0]}.csv`)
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
  const headers = ['Nama Kelas Madin', 'Jenjang Tingkat', 'Kelompok (PA/PI)', 'Wali Kelas / Pengampu', 'Ruangan Belajar', 'Kapasitas Kuota']
  const sampleRow = ['1 Wustho A PA', 'Wustho (Menengah)', 'PA', 'Ustadz Ahmad Dahlan, Lc.', 'Gedung Madin Putra Lt. 2', '30']
  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), sampleRow.join(',')].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', 'template_import_master_kelas_madin.csv')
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

// Initialize count from Master Data on mount
onMounted(async () => {
  try {
    const res = await bukuIndukService.getAll()
    const allSantri = res.data || []
    kelasMadinList.value.forEach((k) => {
      const count = allSantri.filter((s) => s.kelas_madin === k.nama || s.kelas_rombel === k.nama).length
      k.terisi = count
    })
  } catch (err) {
    console.error('Initial count sync:', err)
  }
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
        v-if="notificationMessage"
        class="p-4 bg-success text-success-content rounded-xl shadow-lg flex items-center justify-between text-sm font-medium"
      >
        <div class="flex items-center gap-2">
          <CheckCircle2 class="w-5 h-5 flex-shrink-0" />
          <span>{{ notificationMessage }}</span>
        </div>
      </div>
    </transition>

    <!-- View 1: List Table Mode -->
    <template v-if="viewMode === 'list'">
      <!-- Top Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
              <BookOpen class="w-6 h-6 text-primary" />
              Master Kelas Madin
            </h1>
            <BaseBadge variant="primary" size="sm">
              {{ kelasMadinList.length }} Kelas
            </BaseBadge>
          </div>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Struktur jenjang madin, rombel santri, dan ustadz pengampu.
          </p>
        </div>

        <div class="flex items-center flex-wrap gap-2">
          <BaseButton variant="outline" size="sm" @click="handleExportKelas">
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
            Tambah Kelas Baru
          </BaseButton>
        </div>
      </div>

      <!-- Quick Distribution Summary Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <School class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Total Kelas</span>
            <span class="text-xl font-black text-base-content">{{ kelasMadinList.length }} Kelas</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Kelas Putra (PA)</span>
            <span class="text-xl font-black text-info">{{ paCount }} Kelas</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Kelas Putri (PI)</span>
            <span class="text-xl font-black text-secondary">{{ piCount }} Kelas</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Total Santri</span>
            <span class="text-xl font-black text-success">{{ totalSantriTerdistribusi }} Santri</span>
          </div>
        </div>
      </div>

      <!-- Filter Tabs & Search Bar -->
      <BaseCard>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <!-- Gender Category Tabs -->
          <div class="join bg-base-200/60 p-1 rounded-xl self-start border border-base-300">
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'SEMUA' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab === 'SEMUA'"
            >
              Semua ({{ kelasMadinList.length }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'PA' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'PA'"
            >
              Putra PA ({{ paCount }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'PI' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'PI'"
            >
              Putri PI ({{ piCount }})
            </button>
          </div>

          <!-- Search Input -->
          <div class="relative w-full sm:w-72">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="searchQuery"
              type="text"
              aria-label="Cari kelas, wali kelas, atau marhalah"
              placeholder="Cari kelas, wali kelas, marhalah..."
              class="input input-sm input-bordered w-full pl-9 rounded-xl text-xs bg-base-100"
            />
          </div>
        </div>
      </BaseCard>

      <!-- Main Kelas Table Card -->
      <BaseCard
        title="Daftar Rombel Kelas Madin"
        subtitle="Rombel santri aktif dan kuota per jenjang madin."
      >
        <BaseTable
          :columns="columns"
          :items="filteredKelasList"
          paginated
          :page-size="10"
          :page-size-options="[5, 10, 20]"
          empty-text="Tidak ada data kelas madin yang sesuai dengan filter atau kata kunci pencarian."
        >
          <!-- Custom Cell Nama (Clickable to Roster) -->
          <template #cell-nama="{ value, item }">
            <button
              type="button"
              class="font-bold text-left text-base-content hover:text-primary transition-colors cursor-pointer"
              title="Klik untuk melihat & mengelola santri di kelas ini"
              @click="openRosterKelas(item)"
            >
              {{ value }}
            </button>
          </template>

          <!-- Custom Tingkat Badge -->
          <template #cell-tingkat="{ value }">
            <BaseBadge :variant="resolveTingkatVariant(value)" size="sm">
              {{ value }}
            </BaseBadge>
          </template>

          <!-- Custom Gender Group -->
          <template #cell-gender_group="{ value }">
            <BaseBadge variant="ghost" size="sm" class="font-mono">
              {{ resolveGenderLabel(value) }}
            </BaseBadge>
          </template>

          <!-- Custom Terisi -->
          <template #cell-terisi="{ value, item }">
            <div class="flex items-center gap-1.5">
              <span class="font-bold text-base-content">{{ value }}</span>
              <span class="text-xs text-base-content/60">/ {{ item.kuota }} santri</span>
            </div>
          </template>

          <!-- Actions Slot: Detail Santri, Ubah, Hapus -->
          <template #actions="{ item, index }">
            <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
              <button
                tabindex="0"
                type="button"
                class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                title="Menu Aksi Kelas"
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
                    @click="openRosterKelas(item)"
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
                    <span>Edit Kelas</span>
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
                    <span>Hapus Kelas</span>
                  </button>
                </li>
              </ul>
            </div>
          </template>
        </BaseTable>
      </BaseCard>
    </template>

    <!-- View 2: Form Mode -->
    <template v-else-if="viewMode === 'form'">
      <!-- Form Navigation Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><button type="button" class="hover:underline cursor-pointer" @click="handleCancelForm">Kelas Madin</button></li>
              <li class="font-semibold text-primary">
                {{ isEdit ? 'Ubah Data Kelas' : 'Tambah Kelas Baru' }}
              </li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <BookOpen class="w-6 h-6 text-primary" />
            {{ isEdit ? `Ubah Data: ${form.nama}` : 'Tambah Kelas Madin Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Konfigurasi jenjang, ruang, dan kuota rombel santri.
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

      <!-- Main Form Card (Full-width, Beautiful, Consistent) -->
      <div class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-2xl overflow-hidden">
        <div class="p-6 sm:p-8 space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="font-bold text-base text-base-content flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-primary"></span>
              Informasi Utama Kelas Madin
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Masukkan nama kelas, marhalah tingkatan, dan pembagian gender santri.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Nama Kelas -->
            <div class="md:col-span-2">
              <BaseInput
                v-model="form.nama"
                label="Nama Kelas Madin *"
                placeholder="Contoh: Sifir Awal A PA / 1 Ula B PI / 1 Wustho PA"
                required
              />
            </div>

            <!-- Tingkat / Marhalah -->
            <div>
              <BaseSelect
                v-model="form.tingkat"
                label="Tingkat / Marhalah Madin *"
                :options="tingkatOptions"
                required
              />
            </div>

            <!-- Kelompok Santri -->
            <div>
              <BaseSelect
                v-model="form.gender_group"
                label="Kelompok Santri & Gender *"
                :options="genderOptions"
                required
              />
            </div>

            <!-- Wali Kelas / Ustadz Pengampu -->
            <div>
              <BaseInput
                v-model="form.wali_kelas"
                label="Wali Kelas / Ustadz Pengampu"
                placeholder="Contoh: Ustadz Hasan Basri, Lc."
              />
            </div>

            <!-- Ruang Belajar -->
            <div>
              <BaseInput
                v-model="form.ruangan"
                label="Ruang Belajar / Gedung"
                placeholder="Contoh: Gedung Madin Putra Lt. 1"
              />
            </div>

            <!-- Kuota Santri -->
            <div>
              <BaseInput
                v-model="form.kuota"
                type="number"
                label="Kapasitas / Kuota Maksimal Santri"
                placeholder="30"
              />
            </div>
          </div>

          <!-- Bottom Actions inside card -->
          <div class="pt-6 border-t border-base-200 flex items-center justify-end gap-3">
            <BaseButton variant="ghost" size="sm" @click="handleCancelForm">
              Batal
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              :loading="isSubmitting"
              @click="handleSaveKelas"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan Kelas' : 'Simpan Data Kelas' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- View 3: Roster Mode -->
    <template v-else-if="viewMode === 'roster' && selectedKelas">
      <!-- Navigation Header -->
      <div class="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-3 border-b border-base-200">
        <div class="min-w-0 flex-1 space-y-1">
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60 py-0">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><button type="button" class="hover:underline cursor-pointer" @click="backToClassList">Kelas Madin</button></li>
              <li class="font-semibold text-primary truncate max-w-[200px] sm:max-w-xs">{{ selectedKelas.nama }}</li>
            </ul>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-0.5">
            <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
              <BookOpen class="w-6 h-6 text-primary shrink-0" />
              <span>{{ selectedKelas.nama }}</span>
            </h1>
            <BaseBadge
              variant="ghost"
              size="sm"
              class="font-mono shrink-0"
            >
              {{ resolveGenderLabel(selectedKelas.gender_group) }}
            </BaseBadge>
          </div>
          <p class="text-xs sm:text-sm text-base-content/65">
            Wali Kelas: <strong>{{ selectedKelas.wali_kelas }}</strong> • Ruang: <strong>{{ selectedKelas.ruangan }}</strong> • Kapasitas: <strong>{{ classRoster.length }} / {{ selectedKelas.kuota }} Santri</strong>
          </p>
        </div>

        <div class="flex items-center gap-2 flex-wrap shrink-0">
          <BaseButton variant="ghost" size="sm" @click="backToClassList">
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Kembali
          </BaseButton>

          <BaseButton variant="primary" size="sm" @click="openAddSantriModal">
            <template #icon-left>
              <UserPlus class="w-4 h-4" />
            </template>
            Tambah Santri
          </BaseButton>
        </div>
      </div>

      <!-- Quick Metrics Summary -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Santri di Kelas</span>
            <span class="text-xl font-black text-base-content">{{ classRoster.length }} Santri</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <School class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Kapasitas Maksimal</span>
            <span class="text-xl font-black text-info">{{ selectedKelas.kuota }} Santri</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Sisa Kuota Kursi</span>
            <span class="text-xl font-black text-success">{{ Math.max(0, selectedKelas.kuota - classRoster.length) }} Kursi</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
            <BookOpen class="w-5 h-5" />
          </div>
          <div class="min-w-0">
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Marhalah / Tingkat</span>
            <span class="text-xs font-bold text-base-content truncate block" :title="selectedKelas.tingkat">{{ selectedKelas.tingkat }}</span>
          </div>
        </div>
      </div>

      <!-- Roster Santri Table Card -->
      <BaseCard
        title="Daftar Santri di Kelas"
        subtitle="Santri aktif yang terdaftar dalam rombel ini."
      >
        <BaseTable
          :columns="rosterColumns"
          :items="classRoster"
          :loading="loadingRoster"
          searchable
          search-placeholder="Cari santri di kelas ini berdasarkan nama, NIS..."
          paginated
          :page-size="10"
          empty-text="Belum ada santri terdaftar di kelas ini. Klik 'Tambah Santri' untuk menambahkan santri dari buku induk."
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

          <!-- Jenis Kelamin -->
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

          <!-- Table Actions: Detail & Keluarkan -->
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
                    @click="removeSantriFromKelas(item)"
                  >
                    <UserMinus class="w-4 h-4 text-error shrink-0" />
                    <span>Keluarkan Santri</span>
                  </button>
                </li>
              </ul>
            </div>
          </template>
        </BaseTable>
      </BaseCard>
    </template>

    <!-- Modal: Pick Santri from Master Data to Enroll in this Class -->
    <BaseModal
      v-model="isAddSantriModalOpen"
      :title="`Pilih Santri dari Master Data untuk Kelas ${selectedKelas?.nama || ''}`"
      max-width="3xl"
      @close="isAddSantriModalOpen = false; selectedSantriIds = []"
    >
      <div class="space-y-4">
        <!-- Search & Filter Controls -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div class="relative flex-1">
            <Search class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="masterSearchQuery"
              type="text"
              aria-label="Cari nama santri, NIS, atau desa"
              placeholder="Cari nama santri, NIS, atau desa..."
              class="input input-sm input-bordered w-full pl-9 rounded-xl text-xs bg-base-100"
            />
          </div>

          <label class="label cursor-pointer justify-start gap-2 self-start sm:self-center">
            <input
              v-model="filterOnlyUnassigned"
              type="checkbox"
              class="checkbox checkbox-primary checkbox-sm"
              aria-label="Sembunyikan santri yang sudah di kelas ini"
            />
            <span class="label-text text-xs font-medium text-base-content/80">
              Sembunyikan yang sudah di kelas ini
            </span>
          </label>
        </div>

        <!-- Master Santri Selection List -->
        <div class="border border-base-200 rounded-xl overflow-hidden max-h-80 overflow-y-auto">
          <div v-if="loadingMasterSantri" class="p-8 text-center">
            <span class="loading loading-spinner text-primary"></span>
            <p class="text-xs text-base-content/60 mt-2">Memuat Master Data Santri...</p>
          </div>

          <div v-else-if="filteredMasterSantri.length === 0" class="p-8 text-center text-xs text-base-content/60">
            Tidak ada data santri yang cocok dengan pencarian.
          </div>

          <table v-else class="table table-xs table-zebra w-full">
            <thead class="bg-base-200 text-xs">
              <tr>
                <th class="w-10 text-center">
                  <input
                    type="checkbox"
                    class="checkbox checkbox-xs checkbox-primary"
                    aria-label="Pilih semua santri"
                    :checked="filteredMasterSantri.length > 0 && selectedSantriIds.length === filteredMasterSantri.length"
                    @change="toggleSelectAll"
                  />
                </th>
                <th>NIS</th>
                <th>Nama Lengkap Santri</th>
                <th>L/P</th>
                <th>Kelas Saat Ini</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="s in filteredMasterSantri"
                :key="s.id"
                class="hover:bg-base-200/60 cursor-pointer"
                @click="toggleSelectSantri(s.id)"
              >
                <td class="text-center" @click.stop>
                  <input
                    type="checkbox"
                    class="checkbox checkbox-xs checkbox-primary"
                    :aria-label="'Pilih santri ' + s.nama_lengkap"
                    :checked="selectedSantriIds.includes(s.id)"
                    @change="toggleSelectSantri(s.id)"
                  />
                </td>
                <td class="font-mono font-bold text-primary">{{ s.nomor_induk }}</td>
                <td class="font-semibold text-base-content">{{ s.nama_lengkap }}</td>
                <td>
                  <BaseBadge
                    variant="ghost"
                    size="sm"
                    class="font-mono"
                  >
                    {{ s.jenis_kelamin === 'L' ? 'L' : 'P' }}
                  </BaseBadge>
                </td>
                <td>
                  <BaseBadge v-if="s.kelas_madin" variant="neutral" size="sm">
                    {{ s.kelas_madin }}
                  </BaseBadge>
                  <span v-else class="text-xs text-base-content/40 italic">
                    Belum ada kelas
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Modal Footer Actions -->
        <div class="flex items-center justify-between pt-3 border-t border-base-200">
          <span class="text-xs text-base-content/70">
            <strong>{{ selectedSantriIds.length }}</strong> santri dipilih dari master data
          </span>

          <div class="flex items-center gap-2">
            <BaseButton
              variant="ghost"
              size="sm"
              @click="isAddSantriModalOpen = false; selectedSantriIds = []"
            >
              Batal
            </BaseButton>

            <BaseButton
              variant="primary"
              size="sm"
              :disabled="selectedSantriIds.length === 0"
              :loading="isAssigningSantri"
              @click="confirmAssignSantri"
            >
              <template #icon-left>
                <UserPlus class="w-4 h-4" />
              </template>
              Tambahkan ke {{ selectedKelas?.nama }}
            </BaseButton>
          </div>
        </div>
      </div>
    </BaseModal>

    <!-- Delete Confirmation Modal (Focused & Clean) -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Kelas Madin"
      max-width="md"
      @close="cancelDelete"
    >
      <div v-if="itemToDelete" class="space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Trash2 class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-base text-base-content">Hapus Kelas Madin?</h4>
            <p class="text-sm text-base-content/70 mt-1">
              Apakah Anda yakin ingin menghapus kelas <strong>{{ itemToDelete.nama }}</strong>?
            </p>
            <p class="text-xs text-error/90 font-medium mt-1">
              Data rombel dan distribusi santri pada kelas ini akan terpengaruh.
            </p>
          </div>
        </div>

        <div class="modal-action border-t border-base-200 pt-3">
          <BaseButton variant="ghost" size="sm" @click="cancelDelete">
            Batal
          </BaseButton>
          <BaseButton variant="error" size="sm" @click="confirmDelete">
            <template #icon-left>
              <Trash2 class="w-4 h-4" />
            </template>
            Ya, Hapus Kelas
          </BaseButton>
        </div>
      </div>
    </BaseModal>

    <!-- Modal Impor Data Kelas Madin (Excel / CSV) -->
    <BaseModal
      v-model="isImportModalOpen"
      title="Impor Master Data Kelas Madin"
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
                Pastikan berkas memuat nama kelas, jenjang madin (Sifir/Ula/Wustho/Ulya), kelompok PA/PI, nama wali kelas, dan kuota standar.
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
              Unduh Template Kelas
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
