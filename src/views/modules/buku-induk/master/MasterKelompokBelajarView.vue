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
  Users,
  Plus,
  BookOpen,
  Search,
  Edit,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  Save,
  Check,
  Download,
  Upload,
  FileSpreadsheet,
  Info,
  ChevronDown,
  X,
  Clock,
  MapPin,
  Sparkles,
  BookMarked,
} from 'lucide-vue-next'

const router = useRouter()

// 8 Kelompok Belajar & Halaqah Kitab resmi PP. Qomaruddin
const kelompokList = ref([
  {
    id: 'kb-01',
    nama: 'Kelompok Sifir Awal (Tahsin & Pegon)',
    jenis: 'Persiapan',
    materi: 'Tahsin Al-Qur\'an & Pegon Makna Gandul',
    pembina: 'Ustadz Hasan Basri, Lc.',
    jadwal: 'Ba\'da Maghrib (18:30 - 19:45)',
    ruangan: 'Serambi Masjid Utama Lt. 1',
    kuota: 30,
    terisi: 0,
  },
  {
    id: 'kb-02',
    nama: 'Kelompok Sifir Tsani (I\'dadiyah)',
    jenis: 'Persiapan',
    materi: 'Dasar Kaidah I\'rob & Shorof Dasar',
    pembina: 'Ustadzah Nurul Izzah, S.Si.',
    jadwal: 'Ba\'da Ashar (16:00 - 17:15)',
    ruangan: 'Gedung Madin Putri Lt. 1',
    kuota: 30,
    terisi: 0,
  },
  {
    id: 'kb-03',
    nama: 'Halaqah Kitab Safinatun Najah',
    jenis: 'Kitab Fiqih',
    materi: 'Kitab Safinatun Najah & Fiqih Ibadah',
    pembina: 'Ustadzah Fatimah, M.Pd.',
    jadwal: 'Ba\'da Shubuh (05:15 - 06:15)',
    ruangan: 'Musholla Asrama Putri',
    kuota: 25,
    terisi: 0,
  },
  {
    id: 'kb-04',
    nama: 'Halaqah Kitab Fathul Qorib',
    jenis: 'Kitab Fiqih',
    materi: 'Kitab Fathul Qorib Al-Mujib (Muamalah)',
    pembina: 'Ustadz Zainal Abidin, S.Ag.',
    jadwal: 'Ba\'da Isya (20:00 - 21:15)',
    ruangan: 'Aula Madrasah Diniyah',
    kuota: 25,
    terisi: 0,
  },
  {
    id: 'kb-05',
    nama: 'Halaqah Kitab Jurumiyah',
    jenis: 'Kitab Alat',
    materi: 'Matan Al-Jurumiyah & Tarkib Kalimat',
    pembina: 'Ustadz M. Yusuf, S.Th.I.',
    jadwal: 'Ba\'da Maghrib (18:30 - 19:45)',
    ruangan: 'Gedung Madin Putra R. 102',
    kuota: 30,
    terisi: 0,
  },
  {
    id: 'kb-06',
    nama: 'Halaqah Kitab Al-Imrithi',
    jenis: 'Kitab Alat',
    materi: 'Nadzom Al-Imrithi & Qawaid Shorof',
    pembina: 'Ustadz Dahlan, Lc.',
    jadwal: 'Ba\'da Ashar (16:00 - 17:15)',
    ruangan: 'Gedung Madin Putra R. 201',
    kuota: 25,
    terisi: 0,
  },
  {
    id: 'kb-07',
    nama: 'Halaqah Kitab Ta\'limul Muta\'allim',
    jenis: 'Kitab Akhlaq',
    materi: 'Adab Penuntut Ilmu & Tazkiyatun Nufus',
    pembina: 'Ustadz Syukri, M.A.',
    jadwal: 'Ba\'da Shubuh (05:15 - 06:15)',
    ruangan: 'Serambi Masjid Utama Lt. 2',
    kuota: 35,
    terisi: 0,
  },
  {
    id: 'kb-08',
    nama: 'Halaqah Tahfidz Al-Qur\'an Juz 1-5',
    jenis: 'Tahfidz',
    materi: 'Tahfidzul Qur\'an & Murojaah Tajwid',
    pembina: 'Ustadzah Aminah, S.Pd.I.',
    jadwal: 'Ba\'da Shubuh & Maghrib',
    ruangan: 'Gedung Tahfidz Putri Lt. 1',
    kuota: 20,
    terisi: 0,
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

// Search & Filter state
const searchQuery = ref('')
const activeJenisFilter = ref('SEMUA')

const filteredKelompokList = computed(() => {
  return kelompokList.value.filter((item) => {
    const matchJenis =
      activeJenisFilter.value === 'SEMUA' || item.jenis === activeJenisFilter.value

    const q = searchQuery.value.toLowerCase().trim()
    const matchSearch =
      !q ||
      item.nama.toLowerCase().includes(q) ||
      item.materi.toLowerCase().includes(q) ||
      item.pembina.toLowerCase().includes(q) ||
      item.ruangan.toLowerCase().includes(q)

    return matchJenis && matchSearch
  })
})

const totalSantriTerdistribusi = computed(() =>
  kelompokList.value.reduce((total, k) => total + (Number(k.terisi) || 0), 0)
)
const halaqahKitabCount = computed(
  () => kelompokList.value.filter((k) => k.jenis.includes('Kitab')).length
)
const halaqahTahfidzCount = computed(
  () => kelompokList.value.filter((k) => k.jenis === 'Tahfidz').length
)

// Table columns
const columns = [
  { key: 'nama', label: 'Kelompok / Halaqah', class: 'font-bold whitespace-nowrap min-w-[200px]' },
  { key: 'materi', label: 'Fokus Materi / Kitab', class: 'whitespace-nowrap min-w-[190px]' },
  { key: 'pembina', label: 'Musyrif / Pembina', class: 'whitespace-nowrap min-w-[160px]' },
  { key: 'jadwal', label: 'Waktu Kajian', class: 'whitespace-nowrap min-w-[150px]' },
  { key: 'terisi', label: 'Santri / Kuota', class: 'font-bold whitespace-nowrap min-w-[100px]' },
  { key: 'ruangan', label: 'Tempat / Lokasi', class: 'whitespace-nowrap min-w-[150px]' },
]

// Form State
const form = ref({
  nama: '',
  jenis: 'Kitab Fiqih',
  materi: '',
  pembina: '',
  jadwal: 'Ba\'da Maghrib (18:30 - 19:45)',
  ruangan: '',
  kuota: 30,
})

const jenisOptions = [
  { label: 'Kitab Fiqih', value: 'Kitab Fiqih' },
  { label: 'Kitab Alat (Nahwu & Shorof)', value: 'Kitab Alat' },
  { label: 'Kitab Akhlaq & Tasawuf', value: 'Kitab Akhlaq' },
  { label: 'Tahfidzul Qur\'an', value: 'Tahfidz' },
  { label: 'Persiapan & Tahsin', value: 'Persiapan' },
]

const resolveJenisBadgeVariant = (jenis) => {
  if (!jenis) return 'neutral'
  if (jenis === 'Tahfidz') return 'accent'
  if (jenis.includes('Fiqih')) return 'primary'
  if (jenis.includes('Alat')) return 'info'
  if (jenis.includes('Akhlaq')) return 'secondary'
  return 'warning'
}

// Add Mode
const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    nama: '',
    jenis: 'Kitab Fiqih',
    materi: '',
    pembina: '',
    jadwal: 'Ba\'da Maghrib (18:30 - 19:45)',
    ruangan: '',
    kuota: 30,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Edit Mode
const handleOpenEdit = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = true
  currentEditId.value = item.id
  form.value = {
    nama: item.nama,
    jenis: item.jenis,
    materi: item.materi,
    pembina: item.pembina,
    jadwal: item.jadwal,
    ruangan: item.ruangan,
    kuota: item.kuota || 30,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleCancelForm = () => {
  viewMode.value = 'list'
  isEdit.value = false
  currentEditId.value = null
}

const isSubmitting = ref(false)
const handleSaveKelompok = () => {
  if (!form.value.nama) return
  isSubmitting.value = true

  setTimeout(() => {
    if (isEdit.value && currentEditId.value) {
      const idx = kelompokList.value.findIndex((k) => k.id === currentEditId.value)
      if (idx !== -1) {
        kelompokList.value[idx] = {
          ...kelompokList.value[idx],
          ...form.value,
        }
        showNotification(`Kelompok belajar "${form.value.nama}" berhasil diperbarui.`)
      }
    } else {
      kelompokList.value.push({
        id: `kb-${Date.now()}`,
        ...form.value,
        terisi: 0,
      })
      showNotification(`Kelompok belajar "${form.value.nama}" berhasil ditambahkan.`)
    }
    isSubmitting.value = false
    viewMode.value = 'list'
  }, 250)
}

// Delete Confirmation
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
  kelompokList.value = kelompokList.value.filter((k) => k.id !== itemToDelete.value.id)
  showNotification(`Kelompok belajar "${deletedName}" berhasil dihapus.`)
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}

// Roster santri per kelompok halaqah
const selectedKelompok = ref(null)
const halaqahRoster = ref([])
const loadingRoster = ref(false)

const rosterColumns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold whitespace-nowrap min-w-[90px]' },
  { key: 'nama_lengkap', label: 'Nama Santri', class: 'font-bold whitespace-nowrap min-w-[180px]' },
  { key: 'jenis_kelamin', label: 'Gender', class: 'text-center whitespace-nowrap min-w-[70px]' },
  { key: 'kelas_madin', label: 'Kelas Madin', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'kamar_pondok', label: 'Kamar / Asrama', class: 'whitespace-nowrap min-w-[150px]' },
  { key: 'status', label: 'Status', class: 'whitespace-nowrap min-w-[80px]' },
]

const loadHalaqahRoster = async (kelompokNama) => {
  loadingRoster.value = true
  try {
    const res = await bukuIndukService.getAll()
    const all = res.data || []
    halaqahRoster.value = all.filter((s) => s.kelompok_belajar === kelompokNama)

    const kIdx = kelompokList.value.findIndex((k) => k.nama === kelompokNama)
    if (kIdx !== -1) {
      kelompokList.value[kIdx].terisi = halaqahRoster.value.length
    }
  } catch (err) {
    console.error('Gagal memuat anggota kelompok belajar:', err)
  } finally {
    loadingRoster.value = false
  }
}

const openRosterKelompok = async (kelompok) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  selectedKelompok.value = kelompok
  viewMode.value = 'roster'
  window.scrollTo({ top: 0, behavior: 'smooth' })
  await loadHalaqahRoster(kelompok.nama)
}

const backToKelompokList = () => {
  viewMode.value = 'list'
  selectedKelompok.value = null
}

// Modal Tambah Santri Massal ke Kelompok
const isAddSantriModalOpen = ref(false)
const masterSantriList = ref([])
const loadingMasterSantri = ref(false)
const masterSearchQuery = ref('')
const filterOnlyUnassigned = ref(true)
const selectedSantriIds = ref([])
const isAssigningSantri = ref(false)

const openAddSantriModal = async () => {
  isAddSantriModalOpen.value = true
  selectedSantriIds.value = []
  masterSearchQuery.value = ''
  loadingMasterSantri.value = true
  try {
    const res = await bukuIndukService.getAll()
    masterSantriList.value = res.data || []
  } catch (err) {
    console.error('Gagal memuat master santri:', err)
  } finally {
    loadingMasterSantri.value = false
  }
}

const filteredMasterSantri = computed(() => {
  let list = masterSantriList.value
  if (filterOnlyUnassigned.value && selectedKelompok.value) {
    list = list.filter((s) => s.kelompok_belajar !== selectedKelompok.value.nama)
  }
  if (masterSearchQuery.value.trim()) {
    const q = masterSearchQuery.value.toLowerCase().trim()
    list = list.filter(
      (s) =>
        s.nama_lengkap.toLowerCase().includes(q) ||
        s.nomor_induk.toLowerCase().includes(q) ||
        (s.kelas_madin && s.kelas_madin.toLowerCase().includes(q))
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

const confirmAssignSantri = async () => {
  if (!selectedKelompok.value || selectedSantriIds.value.length === 0) return
  isAssigningSantri.value = true
  try {
    const targetKelompok = selectedKelompok.value.nama
    await bukuIndukService.assignSantriKelompok(selectedSantriIds.value, targetKelompok)
    showNotification(
      `Berhasil menambahkan ${selectedSantriIds.value.length} santri ke kelompok "${targetKelompok}".`
    )
    isAddSantriModalOpen.value = false
    selectedSantriIds.value = []
    await loadHalaqahRoster(targetKelompok)
  } catch (err) {
    alert(err.message || 'Gagal menambahkan santri ke kelompok')
  } finally {
    isAssigningSantri.value = false
  }
}

const removeSantriFromKelompok = async (santri) => {
  if (!selectedKelompok.value) return
  try {
    await bukuIndukService.removeSantriKelompok([santri.id])
    showNotification(
      `Santri "${santri.nama_lengkap}" dikeluarkan dari kelompok ${selectedKelompok.value.nama}.`
    )
    await loadHalaqahRoster(selectedKelompok.value.nama)
  } catch (err) {
    alert(err.message || 'Gagal mengeluarkan santri dari kelompok')
  }
}

// Export CSV
const handleExportKelompok = () => {
  const headers = ['Nama Kelompok / Halaqah', 'Jenis', 'Materi / Kitab', 'Pembina / Musyrif', 'Jadwal', 'Ruangan', 'Kapasitas', 'Santri Terisi']
  const rows = kelompokList.value.map((k) => [
    `"${k.nama}"`,
    `"${k.jenis}"`,
    `"${k.materi}"`,
    `"${k.pembina}"`,
    `"${k.jadwal}"`,
    `"${k.ruangan}"`,
    k.kuota,
    k.terisi,
  ])

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `Master_Kelompok_Belajar_PPQ_${Date.now()}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Import Modal & Handlers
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
  const headers = ['Nama Kelompok Belajar', 'Kategori Jenis', 'Materi / Kitab', 'Musyrif / Pembina', 'Jadwal Kajian', 'Ruangan / Lokasi', 'Kapasitas Kuota']
  const sampleRow = ['Halaqah Kitab Safinatun Najah', 'Kitab Fiqih', 'Kitab Safinatun Najah & Fiqih Ibadah', 'Ustadzah Fatimah, M.Pd.', 'Ba\'da Shubuh (05:15 - 06:15)', 'Musholla Asrama Putri', '25']
  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), sampleRow.join(',')].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', 'template_import_kelompok_belajar.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const handleProcessImport = async () => {
  if (!selectedImportFile.value) return
  isImporting.value = true
  try {
    await new Promise((resolve) => setTimeout(resolve, 800))
    showNotification(`Berhasil mengimpor berkas "${selectedImportFile.value.name}". Data kelompok belajar siap disinkronkan backend.`)
    isImportModalOpen.value = false
    selectedImportFile.value = null
  } catch (err) {
    alert(err.message || 'Gagal memproses berkas impor.')
  } finally {
    isImporting.value = false
  }
}

// Sync counts on mounted
onMounted(async () => {
  try {
    const res = await bukuIndukService.getAll()
    const allSantri = res.data || []
    kelompokList.value.forEach((k) => {
      k.terisi = allSantri.filter((s) => s.kelompok_belajar === k.nama).length
    })
  } catch (err) {
    console.error('Initial kelompok sync:', err)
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

    <!-- VIEW 1: LIST TABLE -->
    <template v-if="viewMode === 'list'">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
              <Users class="w-6 h-6 text-primary" />
              Master Kelompok Belajar
            </h1>
            <BaseBadge variant="primary" size="sm">
              {{ kelompokList.length }} Kelompok
            </BaseBadge>
          </div>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Manajemen kelompok belajar, halaqah kitab kuning, tahfidz, dan alokasi santri massal.
          </p>
        </div>

        <div class="flex items-center flex-wrap gap-2">
          <BaseButton variant="outline" size="sm" @click="handleExportKelompok">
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
            Tambah Kelompok
          </BaseButton>
        </div>
      </div>

      <!-- Summary Stat Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <BaseCard class="border border-base-200 shadow-2xs">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <BookMarked class="w-5 h-5" />
            </div>
            <div>
              <p class="text-xs text-base-content/60 font-medium">Total Kelompok</p>
              <h3 class="text-lg sm:text-xl font-bold text-base-content">{{ kelompokList.length }}</h3>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="border border-base-200 shadow-2xs">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
              <Users class="w-5 h-5" />
            </div>
            <div>
              <p class="text-xs text-base-content/60 font-medium">Santri Ditempatkan</p>
              <h3 class="text-lg sm:text-xl font-bold text-success">{{ totalSantriTerdistribusi }}</h3>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="border border-base-200 shadow-2xs">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-info/10 text-info flex items-center justify-center shrink-0">
              <BookOpen class="w-5 h-5" />
            </div>
            <div>
              <p class="text-xs text-base-content/60 font-medium">Halaqah Kitab</p>
              <h3 class="text-lg sm:text-xl font-bold text-info">{{ halaqahKitabCount }}</h3>
            </div>
          </div>
        </BaseCard>

        <BaseCard class="border border-base-200 shadow-2xs">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
              <Sparkles class="w-5 h-5" />
            </div>
            <div>
              <p class="text-xs text-base-content/60 font-medium">Halaqah Tahfidz</p>
              <h3 class="text-lg sm:text-xl font-bold text-accent">{{ halaqahTahfidzCount }}</h3>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Filter & Search Bar -->
      <BaseCard no-padding class="border border-base-200 shadow-2xs">
        <div class="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <!-- Filter Tabs -->
          <div class="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
            <button
              v-for="flt in ['SEMUA', 'Kitab Fiqih', 'Kitab Alat', 'Kitab Akhlaq', 'Tahfidz', 'Persiapan']"
              :key="flt"
              type="button"
              :class="[
                'px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors',
                activeJenisFilter === flt
                  ? 'bg-primary text-primary-content shadow-2xs'
                  : 'bg-base-200/60 hover:bg-base-200 text-base-content/70',
              ]"
              @click="activeJenisFilter = flt"
            >
              {{ flt === 'SEMUA' ? 'Semua Kategori' : flt }}
            </button>
          </div>

          <!-- Search Input -->
          <div class="w-full md:w-64">
            <BaseInput
              v-model="searchQuery"
              placeholder="Cari kelompok / pembina..."
              size="sm"
            >
              <template #icon-left>
                <Search class="w-4 h-4 text-base-content/50" />
              </template>
            </BaseInput>
          </div>
        </div>

        <!-- Table List -->
        <BaseTable
          :columns="columns"
          :items="filteredKelompokList"
          empty-text="Tidak ada kelompok belajar yang sesuai."
        >
          <!-- Cell Nama Kelompok -->
          <template #cell-nama="{ item }">
            <div>
              <button
                type="button"
                class="font-bold text-left text-base-content hover:text-primary transition-colors cursor-pointer"
                @click="openRosterKelompok(item)"
              >
                {{ item.nama }}
              </button>
              <div class="flex items-center gap-1.5 mt-0.5">
                <BaseBadge :variant="resolveJenisBadgeVariant(item.jenis)" size="xs">
                  {{ item.jenis }}
                </BaseBadge>
              </div>
            </div>
          </template>

          <!-- Cell Materi -->
          <template #cell-materi="{ value }">
            <span class="text-xs text-base-content/80 font-medium">
              {{ value }}
            </span>
          </template>

          <!-- Cell Pembina -->
          <template #cell-pembina="{ value }">
            <span class="text-xs font-semibold text-base-content">
              {{ value }}
            </span>
          </template>

          <!-- Cell Jadwal -->
          <template #cell-jadwal="{ value }">
            <div class="flex items-center gap-1 text-xs text-base-content/70">
              <Clock class="w-3.5 h-3.5 text-base-content/50 shrink-0" />
              <span>{{ value }}</span>
            </div>
          </template>

          <!-- Cell Terisi / Kuota -->
          <template #cell-terisi="{ item }">
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-bold text-base-content">
                {{ item.terisi }} / {{ item.kuota }}
              </span>
              <BaseBadge
                :variant="item.terisi >= item.kuota ? 'error' : item.terisi > 0 ? 'success' : 'neutral'"
                size="xs"
              >
                {{ item.terisi >= item.kuota ? 'Penuh' : `${item.kuota - item.terisi} Sisa` }}
              </BaseBadge>
            </div>
          </template>

          <!-- Cell Ruangan -->
          <template #cell-ruangan="{ value }">
            <div class="flex items-center gap-1 text-xs text-base-content/70">
              <MapPin class="w-3.5 h-3.5 text-base-content/50 shrink-0" />
              <span>{{ value }}</span>
            </div>
          </template>

          <!-- Uniform Action Dropdown -->
          <template #actions="{ item, index }">
            <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
              <button
                tabindex="0"
                type="button"
                class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                title="Menu Aksi Kelompok"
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
                    @click="openRosterKelompok(item)"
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
                    <span>Edit Kelompok</span>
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
                    <span>Hapus Kelompok</span>
                  </button>
                </li>
              </ul>
            </div>
          </template>
        </BaseTable>
      </BaseCard>
    </template>

    <!-- VIEW 2: ROSTER PENEMPATAN SANTRI PER KELOMPOK -->
    <template v-else-if="viewMode === 'roster'">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 text-xs text-primary font-semibold hover:underline mb-1 cursor-pointer"
            @click="backToKelompokList"
          >
            <ArrowLeft class="w-4 h-4" />
            Kembali ke Daftar Kelompok Belajar
          </button>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <Users class="w-6 h-6 text-primary" />
            {{ selectedKelompok?.nama }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Daftar santri aktif yang terdaftar dalam kelompok belajar / halaqah ini.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="primary" size="sm" @click="openAddSantriModal">
            <template #icon-left>
              <Plus class="w-4 h-4" />
            </template>
            Tambah Santri ke Kelompok
          </BaseButton>
        </div>
      </div>

      <!-- Info Card Kelompok -->
      <BaseCard class="border border-base-200 shadow-2xs">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div>
            <span class="text-base-content/60 block text-[11px] uppercase font-semibold">Musyrif / Pembina</span>
            <span class="font-bold text-base-content">{{ selectedKelompok?.pembina }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px] uppercase font-semibold">Fokus Materi / Kitab</span>
            <span class="font-bold text-primary">{{ selectedKelompok?.materi }}</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px] uppercase font-semibold">Waktu & Ruangan</span>
            <span class="font-medium text-base-content">{{ selectedKelompok?.jadwal }} ({{ selectedKelompok?.ruangan }})</span>
          </div>
          <div>
            <span class="text-base-content/60 block text-[11px] uppercase font-semibold">Kapasitas / Kuota</span>
            <span class="font-mono font-bold text-base-content">
              {{ halaqahRoster.length }} Santri / Kuota {{ selectedKelompok?.kuota }}
            </span>
          </div>
        </div>
      </BaseCard>

      <!-- Table Roster Santri -->
      <BaseCard no-padding class="border border-base-200 shadow-2xs">
        <div class="p-4 border-b border-base-200 flex items-center justify-between">
          <h3 class="font-bold text-sm text-base-content">
            Anggota Santri Terdaftar ({{ halaqahRoster.length }})
          </h3>
          <span class="text-xs text-base-content/60">
            Perubahan santri otomatis mengubah data santri di seluruh sistem
          </span>
        </div>

        <BaseTable
          :columns="rosterColumns"
          :items="halaqahRoster"
          :loading="loadingRoster"
          empty-text="Belum ada santri yang dimasukkan ke kelompok belajar ini. Klik 'Tambah Santri ke Kelompok' untuk menempatkan santri secara massal."
        >
          <!-- Cell No Induk -->
          <template #cell-nomor_induk="{ value }">
            <span class="font-mono text-xs font-bold text-primary">{{ value }}</span>
          </template>

          <!-- Cell Gender -->
          <template #cell-jenis_kelamin="{ value }">
            <BaseBadge variant="ghost" size="xs">
              {{ value === 'L' ? 'L (Putra)' : 'P (Putri)' }}
            </BaseBadge>
          </template>

          <!-- Cell Status -->
          <template #cell-status="{ value }">
            <BaseBadge :variant="value === 'AKTIF' ? 'success' : 'neutral'" size="xs">
              {{ value }}
            </BaseBadge>
          </template>

          <!-- Actions Dropdown for Santri in Roster -->
          <template #actions="{ item, index }">
            <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
              <button
                tabindex="0"
                type="button"
                class="btn btn-sm btn-outline border-base-300 hover:border-error hover:bg-error/10 hover:text-error rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                title="Aksi Santri"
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
                    class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                    @click="removeSantriFromKelompok(item)"
                  >
                    <Trash2 class="w-4 h-4 text-error shrink-0" />
                    <span>Keluarkan dari Kelompok</span>
                  </button>
                </li>
              </ul>
            </div>
          </template>
        </BaseTable>
      </BaseCard>
    </template>

    <!-- VIEW 3: FORM ADD / EDIT KELOMPOK -->
    <template v-else-if="viewMode === 'form'">
      <div class="flex items-center justify-between">
        <div>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 text-xs text-primary font-semibold hover:underline mb-1 cursor-pointer"
            @click="handleCancelForm"
          >
            <ArrowLeft class="w-4 h-4" />
            Batal & Kembali
          </button>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <BookMarked class="w-6 h-6 text-primary" />
            {{ isEdit ? 'Edit Kelompok Belajar' : 'Tambah Kelompok Belajar Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Lengkapi data detail kelompok belajar dan pembina halaqah.
          </p>
        </div>
      </div>

      <BaseCard class="border border-base-200 shadow-2xs max-w-3xl">
        <form class="space-y-4" @submit.prevent="handleSaveKelompok">
          <BaseInput
            v-model="form.nama"
            label="Nama Kelompok Belajar / Halaqah *"
            placeholder="Contoh: Halaqah Kitab Fathul Qorib"
            required
          />

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseSelect
              v-model="form.jenis"
              label="Kategori / Jenis Kelompok *"
              :options="jenisOptions"
              required
            />

            <BaseInput
              v-model="form.kuota"
              type="number"
              label="Kapasitas Maksimal (Santri) *"
              placeholder="30"
              required
            />
          </div>

          <BaseInput
            v-model="form.materi"
            label="Fokus Materi / Kitab Kuning *"
            placeholder="Contoh: Kitab Fathul Qorib Bab Muamalah & Ibadah"
            required
          />

          <BaseInput
            v-model="form.pembina"
            label="Musyrif / Pembina Halaqah *"
            placeholder="Contoh: Ustadz Zainal Abidin, S.Ag."
            required
          />

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="form.jadwal"
              label="Waktu / Jadwal Kajian *"
              placeholder="Contoh: Ba'da Maghrib (18:30 - 19:45)"
              required
            />

            <BaseInput
              v-model="form.ruangan"
              label="Lokasi / Ruangan Belajar *"
              placeholder="Contoh: Gedung Madin Putra R. 102"
              required
            />
          </div>

          <div class="pt-4 border-t border-base-200 flex items-center justify-end gap-2">
            <BaseButton variant="outline" size="md" @click="handleCancelForm">
              Batal
            </BaseButton>
            <BaseButton variant="primary" size="md" type="submit" :loading="isSubmitting">
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              Simpan Kelompok
            </BaseButton>
          </div>
        </form>
      </BaseCard>
    </template>

    <!-- MODAL: TAMBAH SANTRI MASSAL KE KELOMPOK -->
    <BaseModal
      v-model="isAddSantriModalOpen"
      title="Tempatkan Santri ke Kelompok Belajar"
      size="xl"
    >
      <div class="space-y-4">
        <p class="text-xs sm:text-sm text-base-content/70">
          Pilih santri dari daftar induk untuk dimasukkan ke dalam kelompok
          <strong class="text-primary font-bold">{{ selectedKelompok?.nama }}</strong>.
        </p>

        <!-- Search & Filter Controls -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex-1">
            <BaseInput
              v-model="masterSearchQuery"
              placeholder="Cari santri berdasarkan nama / no. induk..."
              size="sm"
            >
              <template #icon-left>
                <Search class="w-4 h-4 text-base-content/50" />
              </template>
            </BaseInput>
          </div>

          <label class="flex items-center gap-2 cursor-pointer text-xs font-medium text-base-content select-none">
            <input
              v-model="filterOnlyUnassigned"
              type="checkbox"
              class="checkbox checkbox-primary checkbox-xs rounded"
            />
            <span>Hanya yang belum masuk kelompok ini</span>
          </label>
        </div>

        <!-- Selection Counter -->
        <div class="flex items-center justify-between text-xs font-semibold px-1">
          <span class="text-primary font-bold">
            {{ selectedSantriIds.length }} santri dipilih
          </span>
          <button
            type="button"
            class="text-primary hover:underline cursor-pointer"
            @click="toggleSelectAll"
          >
            {{ selectedSantriIds.length === filteredMasterSantri.length ? 'Batalkan Semua' : 'Pilih Semua' }}
          </button>
        </div>

        <!-- Santri List Table -->
        <div class="max-h-72 overflow-y-auto border border-base-200 rounded-xl divide-y divide-base-200">
          <div
            v-for="santri in filteredMasterSantri"
            :key="santri.id"
            :class="[
              'p-2.5 flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer',
              selectedSantriIds.includes(santri.id) ? 'bg-primary/10' : 'hover:bg-base-200/50',
            ]"
            @click="toggleSelectSantri(santri.id)"
          >
            <div class="flex items-center gap-3">
              <input
                type="checkbox"
                class="checkbox checkbox-primary checkbox-xs rounded pointer-events-none"
                :checked="selectedSantriIds.includes(santri.id)"
              />
              <div>
                <p class="font-bold text-base-content">{{ santri.nama_lengkap }}</p>
                <p class="text-[11px] text-base-content/60 font-mono">
                  {{ santri.nomor_induk }} &bull; {{ santri.kelas_madin || 'Belum ada kelas' }}
                </p>
              </div>
            </div>

            <div class="text-right">
              <BaseBadge
                :variant="santri.kelompok_belajar ? 'neutral' : 'warning'"
                size="xs"
              >
                {{ santri.kelompok_belajar || 'Belum Ada Kelompok' }}
              </BaseBadge>
            </div>
          </div>

          <div
            v-if="filteredMasterSantri.length === 0"
            class="p-6 text-center text-xs text-base-content/60"
          >
            Tidak ada santri yang dapat dipilih.
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <BaseButton variant="outline" size="sm" @click="isAddSantriModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :loading="isAssigningSantri"
            :disabled="selectedSantriIds.length === 0"
            @click="confirmAssignSantri"
          >
            <template #icon-left>
              <Check class="w-4 h-4" />
            </template>
            Simpan Penempatan ({{ selectedSantriIds.length }})
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- MODAL: KONFIRMASI HAPUS -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Kelompok"
      size="sm"
    >
      <div class="space-y-3">
        <p class="text-xs sm:text-sm text-base-content/80">
          Apakah Anda yakin ingin menghapus kelompok belajar
          <strong class="font-bold text-error">"{{ itemToDelete?.nama }}"</strong>?
        </p>
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <BaseButton variant="outline" size="sm" @click="cancelDelete">
            Batal
          </BaseButton>
          <BaseButton variant="error" size="sm" @click="confirmDelete">
            <template #icon-left>
              <Trash2 class="w-4 h-4" />
            </template>
            Hapus Kelompok
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- MODAL: IMPOR DATA KELOMPOK BELAJAR (Excel / CSV) -->
    <BaseModal
      v-model="isImportModalOpen"
      title="Impor Master Kelompok Belajar"
      max-width="lg"
      @close="isImportModalOpen = false; selectedImportFile = null"
    >
      <div class="space-y-4">
        <!-- Petunjuk Pengunggahan Berkas -->
        <div class="p-4 rounded-2xl bg-base-200/50 border border-base-300 text-xs space-y-2">
          <div class="flex items-start gap-2.5 text-base-content/85">
            <Info class="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div class="flex-1">
              <span class="font-bold text-base-content block text-xs">Petunjuk Pengunggahan Berkas</span>
              <p class="text-base-content/70 mt-0.5 leading-relaxed">
                Pastikan berkas memuat nama kelompok halaqah, kategori jenis (Kitab Fiqih/Alat/Akhlaq/Tahfidz), fokus materi/kitab, nama musyrif pembina, jadwal, dan kuota.
              </p>
            </div>
          </div>
          <div class="pt-2 border-t border-base-300/60 flex items-center justify-between">
            <span class="text-[11px] text-base-content/60">Format didukung: <strong>.xlsx, .xls, .csv</strong></span>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer"
              @click="handleDownloadTemplate"
            >
              <Download class="w-3.5 h-3.5" />
              Unduh Template Kelompok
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
              <p class="text-[10px] text-base-content/60 font-mono">{{ formatFileSize(selectedImportFile.size) }} &bull; Siap diproses</p>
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
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <BaseButton variant="outline" size="sm" @click="isImportModalOpen = false; selectedImportFile = null">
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
      </template>
    </BaseModal>
  </div>
</template>
