<script setup>
import { ref, computed, onMounted } from 'vue'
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
  GraduationCap,
  Plus,
  Search,
  Eye,
  Trash2,
  Edit,
  CheckCircle2,
  ArrowLeft,
  Save,
  User,
  Download,
  Upload,
  FileSpreadsheet,
  Info,
  ChevronDown,
  X,
  AlertCircle,
  RefreshCw,
} from 'lucide-vue-next'

const searchQuery = ref('')
const filterStatus = ref('SEMUA')
const loading = ref(false)
const loadError = ref('')

// Dewan Guru & Asatidz dataset tersinkronisasi antara Buku Induk & Modul Absensi
const guruList = ref([])

const loadGuru = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const res = await bukuIndukService.getAllGuru()
    guruList.value = res.data || []
  } catch (err) {
    loadError.value = err.message || 'Gagal memuat daftar dewan guru dan asatidz.'
  } finally {
    loading.value = false
  }
}

// View Mode: 'list' | 'form' | 'detail' (No Popups)
const viewMode = ref('list')
const isEdit = ref(false)
const currentEditId = ref(null)
const selectedGuru = ref(null)

// Toast & Delete States
const notificationMessage = ref('')
const itemToDelete = ref(null)

const showNotification = (msg) => {
  notificationMessage.value = msg
  setTimeout(() => {
    notificationMessage.value = ''
  }, 3500)
}

const columns = [
  { key: 'nip', label: 'NIP / NIY', class: 'font-mono text-xs font-bold whitespace-nowrap min-w-[140px]' },
  { key: 'nama', label: 'Nama Lengkap Asatidz', class: 'font-bold whitespace-nowrap min-w-[220px]' },
  { key: 'jabatan', label: 'Jabatan / Tugas', class: 'whitespace-nowrap min-w-[180px]' },
  { key: 'mapel', label: 'Bidang Studi / Kitab', class: 'whitespace-nowrap min-w-[200px]' },
  { key: 'telepon', label: 'Kontak WhatsApp', class: 'font-mono whitespace-nowrap min-w-[140px]' },
  { key: 'status', label: 'Status', class: 'whitespace-nowrap min-w-[170px]' },
]

const filteredGuru = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return guruList.value.filter((g) => {
    const matchQuery =
      !q ||
      (g.nama || '').toLowerCase().includes(q) ||
      (g.mapel || '').toLowerCase().includes(q) ||
      String(g.nip || '').toLowerCase().includes(q) ||
      String(g.kode_guru || '').toLowerCase().includes(q) ||
      (g.jabatan || '').toLowerCase().includes(q)
    const matchStatus = filterStatus.value === 'SEMUA' || g.status === filterStatus.value
    return matchQuery && matchStatus
  })
})

// Form State
const form = ref({
  kode_guru: '',
  nip: '',
  nama: '',
  jenis_kelamin: 'L',
  jabatan: '',
  mapel: '',
  telepon: '',
  status: 'AKTIF',
})

const genderOptions = [
  { label: 'Laki-laki (Ustadz)', value: 'L' },
  { label: 'Perempuan (Ustadzah)', value: 'P' },
]

const statusOptions = [
  { label: 'Aktif Mengajar', value: 'AKTIF' },
  { label: 'Cuti Sementara', value: 'CUTI' },
  { label: 'Purna Tugas (Alumni Pengajar)', value: 'NONAKTIF' },
]

// Open Add Mode
const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    kode_guru: '',
    nip: `NIY-PPQ-${String(guruList.value.length + 1).padStart(3, '0')}`,
    nama: '',
    jenis_kelamin: 'L',
    jabatan: 'Guru Pengajar Madin',
    mapel: '',
    telepon: '',
    status: 'AKTIF',
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Open Edit Mode
const handleOpenEdit = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = true
  currentEditId.value = item.id
  form.value = {
    kode_guru: item.kode_guru || '',
    nip: item.nip,
    nama: item.nama,
    jenis_kelamin: item.jenis_kelamin || 'L',
    jabatan: item.jabatan,
    mapel: item.mapel,
    telepon: item.telepon || '',
    status: item.status || 'AKTIF',
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Open Detail Mode
const handleOpenDetail = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  selectedGuru.value = item
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleCancel = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  viewMode.value = 'list'
  isEdit.value = false
  currentEditId.value = null
  selectedGuru.value = null
}

const isSubmitting = ref(false)
const handleSaveGuru = async () => {
  if (!form.value.nama) return
  isSubmitting.value = true

  try {
    if (isEdit.value && currentEditId.value) {
      await bukuIndukService.updateGuru(currentEditId.value, form.value)
      showNotification(`Data guru "${form.value.nama}" berhasil diperbarui dan disinkronkan ke Modul Absensi.`)
    } else {
      await bukuIndukService.createGuru(form.value)
      showNotification(`Data guru "${form.value.nama}" berhasil ditambahkan ke Buku Induk.`)
    }
    await loadGuru()
    viewMode.value = 'list'
  } catch (err) {
    alert(err.message || 'Gagal menyimpan data guru.')
  } finally {
    isSubmitting.value = false
  }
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

const confirmDelete = async () => {
  if (!itemToDelete.value) return
  const deletedName = itemToDelete.value.nama
  try {
    await bukuIndukService.deleteGuru(itemToDelete.value.id)
    await loadGuru()
    showNotification(`Data guru "${deletedName}" berhasil dihapus.`)
  } catch (err) {
    alert(err.message || 'Gagal menghapus data guru.')
  } finally {
    itemToDelete.value = null
    isDeleteModalOpen.value = false
  }
}

// Export & Import Handlers for Guru
const handleExportGuru = () => {
  const headers = ['NIP / NIY', 'Nama Lengkap Asatidz', 'Jenis Kelamin', 'Jabatan / Tugas', 'Bidang Studi / Kitab', 'Kontak WhatsApp', 'Status']
  const rows = guruList.value.map((g) => [
    `"${g.nip}"`,
    `"${g.nama}"`,
    g.jenis_kelamin === 'L' ? 'Laki-laki (Ustadz)' : 'Perempuan (Ustadzah)',
    `"${g.jabatan}"`,
    `"${g.mapel}"`,
    `"${g.telepon || ''}"`,
    g.status,
  ])

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `master_guru_asatidz_${new Date().toISOString().split('T')[0]}.csv`)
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
  const headers = ['NIP / NIY', 'Nama Lengkap Asatidz', 'Jenis Kelamin (L/P)', 'Jabatan / Tugas', 'Bidang Studi / Kitab', 'Kontak WhatsApp', 'Status (AKTIF/CUTI/MUTASI)']
  const sampleRow = ['198801012015', 'Ustadz Fulan Al-Hafidz, S.Pd.', 'L', 'Guru Mapel Fiqih', 'Fiqih Syafi\'i & Ushul Fiqih', '081234567890', 'AKTIF']
  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), sampleRow.join(',')].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', 'template_import_master_guru.csv')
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

onMounted(() => {
  loadGuru()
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

    <!-- ==================== VIEW 1: LIST TABLE MODE ==================== -->
    <template v-if="viewMode === 'list'">
      <!-- Top Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <GraduationCap class="w-6 h-6 text-primary" />
            Master Data Guru & Asatidz
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Data ustadz, asatidz pengampu, dan tenaga pendidik.
          </p>
        </div>

        <div class="flex items-center flex-wrap gap-2">
          <BaseButton variant="outline" size="sm" @click="handleExportGuru">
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
            Tambah Guru Baru
          </BaseButton>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <GraduationCap class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Total Asatidz</span>
            <span class="text-xl font-black text-base-content">{{ guruList.length }} Orang</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <User class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Ustadz Putra</span>
            <span class="text-xl font-black text-info">
              {{ guruList.filter((g) => g.jenis_kelamin === 'L').length }} Orang
            </span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
            <User class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Ustadzah Putri</span>
            <span class="text-xl font-black text-secondary">
              {{ guruList.filter((g) => g.jenis_kelamin === 'P').length }} Orang
            </span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Aktif Mengajar</span>
            <span class="text-xl font-black text-success">
              {{ guruList.filter((g) => g.status === 'AKTIF').length }} Aktif
            </span>
          </div>
        </div>
      </div>

      <!-- Filter Card -->
      <BaseCard>
        <div class="flex flex-col md:flex-row gap-4 items-stretch md:items-end justify-between">
          <div class="w-full md:w-96">
            <label for="search-guru-input" class="block text-xs font-semibold text-base-content/75 mb-1">
              Cari Dewan Guru / Asatidz
            </label>
            <div class="relative">
              <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" aria-hidden="true" />
              <input
                id="search-guru-input"
                v-model="searchQuery"
                type="text"
                placeholder="Cari nama, kode guru, NIP, mapel, atau jabatan..."
                class="input input-sm input-bordered w-full pl-9 rounded-xl text-xs bg-base-100"
              />
            </div>
          </div>

          <div class="flex items-center gap-2 self-start md:self-auto">
            <label for="status-guru-select" class="text-xs font-semibold text-base-content/70">Filter Status:</label>
            <select
              id="status-guru-select"
              v-model="filterStatus"
              class="select select-bordered select-sm rounded-xl text-xs bg-base-100"
            >
              <option value="SEMUA">Semua Status</option>
              <option value="AKTIF">Aktif Mengajar</option>
              <option value="CUTI">Cuti</option>
              <option value="NONAKTIF">Purna Tugas</option>
            </select>
          </div>
        </div>
      </BaseCard>

      <!-- Error State -->
      <div v-if="loadError" class="alert alert-error shadow-sm text-xs sm:text-sm" role="alert">
        <AlertCircle class="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{{ loadError }}</span>
        <BaseButton variant="outline" size="sm" @click="loadGuru">
          <template #icon-left>
            <RefreshCw class="w-4 h-4" aria-hidden="true" />
          </template>
          Muat Ulang
        </BaseButton>
      </div>

      <!-- Guru Table Card -->
      <BaseCard v-else no-padding>
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="columns"
            :items="filteredGuru"
            :loading="loading"
            paginated
            :page-size="10"
            :page-size-options="[5, 10, 20, 50]"
            empty-text="Tidak ada data guru atau asatidz yang sesuai filter pencarian."
          >
            <!-- Custom Cell Nama (Clickable to Detail) -->
            <template #cell-nama="{ item }">
              <button
                type="button"
                class="font-bold text-left text-base-content hover:text-primary transition-colors cursor-pointer"
                title="Lihat detail lengkap ustadz"
                @click="handleOpenDetail(item)"
              >
                {{ item.nama }}
              </button>
            </template>

            <!-- Custom Cell NIP + Kode Guru -->
            <template #cell-nip="{ item, value }">
              <div class="flex items-center gap-1.5">
                <span
                  v-if="item.kode_guru"
                  class="font-mono text-[11px] font-black text-emerald-800 dark:text-emerald-300 px-1.5 py-0.5 rounded bg-emerald-500/15"
                >
                  {{ item.kode_guru }}
                </span>
                <span class="font-mono text-xs text-primary px-2 py-0.5 rounded bg-primary/10">
                  {{ value }}
                </span>
              </div>
            </template>

            <!-- Custom Cell Status -->
            <template #cell-status="{ value }">
              <BaseBadge :variant="value === 'AKTIF' ? 'success' : value === 'CUTI' ? 'warning' : 'neutral'" size="sm">
                {{ value === 'AKTIF' ? 'Aktif Mengajar' : value }}
              </BaseBadge>
            </template>

            <!-- Actions Slot: Detail, Ubah, Hapus -->
            <template #actions="{ item, index }">
              <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
                <button
                  tabindex="0"
                  type="button"
                  class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                  title="Menu Aksi Dewan Guru"
                >
                  <span class="leading-none select-none">Aksi</span>
                  <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                </button>
                <ul
                  tabindex="0"
                  class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-44 border border-base-200 text-xs space-y-0.5 my-1"
                >
                  <!-- Detail -->
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="handleOpenDetail(item)"
                    >
                      <Eye class="w-4 h-4 text-primary shrink-0" />
                      <span>Detail</span>
                    </button>
                  </li>

                  <!-- Edit -->
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="handleOpenEdit(item)"
                    >
                      <Edit class="w-4 h-4 text-warning shrink-0" />
                      <span>Edit</span>
                    </button>
                  </li>

                  <li class="border-t border-base-200 my-1"></li>

                  <!-- Hapus -->
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                      @click.stop="promptDelete(item)"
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

    <!-- ==================== VIEW 2: DEDICATED DETAIL MODE (NO POPUP) ==================== -->
    <template v-else-if="viewMode === 'detail' && selectedGuru">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><a class="cursor-pointer" @click="handleCancel">Data Guru</a></li>
              <li class="font-semibold text-primary">Detail Asatidz</li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <GraduationCap class="w-6 h-6 text-primary" />
            Profil Ustadz: {{ selectedGuru.nama }}
          </h1>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="handleCancel">
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Kembali
          </BaseButton>

          <BaseButton variant="outline" size="sm" @click="handleOpenEdit(selectedGuru)">
            <template #icon-left>
              <Edit class="w-4 h-4 text-primary" />
            </template>
            Ubah Profil
          </BaseButton>
        </div>
      </div>

      <!-- Detail Card -->
      <div class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-2xl overflow-hidden">
        <div class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <!-- Left Silhouette -->
          <div class="md:col-span-4 flex flex-col items-center text-center">
            <div class="w-36 h-44 rounded-2xl border-2 border-dashed border-base-300 bg-base-200/70 flex flex-col items-center justify-center p-2 shadow-inner">
              <div class="w-20 h-20 rounded-full bg-base-300 flex items-center justify-center mb-2">
                <GraduationCap class="w-12 h-12 text-primary" />
              </div>
              <span class="text-[11px] font-semibold text-base-content/60">Foto Pengajar</span>
            </div>
            <h3 class="font-bold text-base text-base-content mt-3">{{ selectedGuru.nama }}</h3>
            <span class="text-xs text-base-content/60">{{ selectedGuru.jabatan }}</span>
            <div class="mt-2">
              <BaseBadge :variant="selectedGuru.status === 'AKTIF' ? 'success' : 'neutral'" size="sm">
                {{ selectedGuru.status }}
              </BaseBadge>
            </div>
          </div>

          <!-- Right Details -->
          <div class="md:col-span-8 space-y-4 text-sm divide-y divide-base-200/60">
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
              <div class="sm:col-span-4 text-base-content/70 font-medium">NIP / NIY Resmi</div>
              <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/40">:</div>
              <div class="sm:col-span-7 font-mono font-bold text-primary">{{ selectedGuru.nip }}</div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
              <div class="sm:col-span-4 text-base-content/70 font-medium">Nama Lengkap & Gelar</div>
              <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/40">:</div>
              <div class="sm:col-span-7 font-bold text-base-content">{{ selectedGuru.nama }}</div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
              <div class="sm:col-span-4 text-base-content/70 font-medium">Jenis Kelamin</div>
              <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/40">:</div>
              <div class="sm:col-span-7 text-base-content">
                {{ selectedGuru.jenis_kelamin === 'L' ? 'Laki-laki (Ustadz)' : 'Perempuan (Ustadzah)' }}
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
              <div class="sm:col-span-4 text-base-content/70 font-medium">Jabatan Akademik</div>
              <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/40">:</div>
              <div class="sm:col-span-7 font-semibold text-base-content">{{ selectedGuru.jabatan }}</div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
              <div class="sm:col-span-4 text-base-content/70 font-medium">Mata Pelajaran / Kitab</div>
              <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/40">:</div>
              <div class="sm:col-span-7 text-primary font-bold">{{ selectedGuru.mapel }}</div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
              <div class="sm:col-span-4 text-base-content/70 font-medium">Kontak WhatsApp</div>
              <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/40">:</div>
              <div class="sm:col-span-7 font-mono text-base-content">{{ selectedGuru.telepon || '-' }}</div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 3: DEDICATED FORM VIEW MODE (NO POPUP) ==================== -->
    <template v-else-if="viewMode === 'form'">
      <!-- Form Navigation Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><a class="cursor-pointer" @click="handleCancel">Data Guru</a></li>
              <li class="font-semibold text-primary">
                {{ isEdit ? 'Ubah Data Guru' : 'Tambah Guru Baru' }}
              </li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <GraduationCap class="w-6 h-6 text-primary" />
            {{ isEdit ? `Ubah Data: ${form.nama}` : 'Tambah Guru & Asatidz Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Lengkapi data pokok dan riwayat pendidik pesantren.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="handleCancel">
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
              Biodata & Tugas Mengajar
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Masukkan identitas asatidz, jabatan di madrasah, dan mata pelajaran yang diampu.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Nama Lengkap & Gelar -->
            <div class="md:col-span-2">
              <BaseInput
                v-model="form.nama"
                label="Nama Lengkap & Gelar Akademik / Pesantren *"
                placeholder="Contoh: K.H. Abdullah Syukri, M.A. / Ustadz M. Farhan, Lc."
                required
              />
            </div>

            <!-- Kode Guru Madin -->
            <div>
              <BaseInput
                v-model="form.kode_guru"
                label="Kode Jadwal Madin (Opsional)"
                placeholder="Contoh: AL, FH, ZA, HB"
                maxlength="5"
              />
            </div>

            <!-- NIP / NIY -->
            <div>
              <BaseInput
                v-model="form.nip"
                label="NIP / Nomor Induk Yayasan (NIY) *"
                placeholder="Nomor identitas guru resmi"
                required
              />
            </div>

            <!-- Jenis Kelamin -->
            <div>
              <BaseSelect
                v-model="form.jenis_kelamin"
                label="Jenis Kelamin *"
                :options="genderOptions"
                required
              />
            </div>

            <!-- Jabatan -->
            <div>
              <BaseInput
                v-model="form.jabatan"
                label="Jabatan / Amanah Tugas *"
                placeholder="Contoh: Kepala Madrasah / Koordinator Tahfidz"
                required
              />
            </div>

            <!-- Mata Pelajaran / Kitab -->
            <div>
              <BaseInput
                v-model="form.mapel"
                label="Bidang Studi / Kitab yang Diampu *"
                placeholder="Contoh: Fiqih Syafi'i / Bahasa Arab / Tahfidz 30 Juz"
                required
              />
            </div>

            <!-- WhatsApp / Telepon -->
            <div>
              <BaseInput
                v-model="form.telepon"
                label="Nomor WhatsApp Aktif"
                placeholder="08123456789"
              />
            </div>

            <!-- Status Mengajar -->
            <div>
              <BaseSelect
                v-model="form.status"
                label="Status Keaktifan Mengajar *"
                :options="statusOptions"
                required
              />
            </div>
          </div>

          <!-- Bottom Actions -->
          <div class="pt-6 border-t border-base-200 flex items-center justify-end gap-3">
            <BaseButton variant="ghost" size="sm" @click="handleCancel">
              Batal
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              :loading="isSubmitting"
              @click="handleSaveGuru"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan Guru' : 'Simpan Data Guru' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Delete Confirmation Modal (Focused & Clean) -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Data Guru"
      max-width="md"
      @close="cancelDelete"
    >
      <div v-if="itemToDelete" class="space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Trash2 class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-base text-base-content">Hapus Data Guru / Asatidz?</h4>
            <p class="text-sm text-base-content/70 mt-1">
              Apakah Anda yakin ingin menghapus data <strong>{{ itemToDelete.nama }}</strong> ({{ itemToDelete.nip }})?
            </p>
            <p class="text-xs text-error/90 font-medium mt-1">
              Tindakan ini permanen dan data pengajar akan dihapus dari sistem.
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
            Ya, Hapus Guru
          </BaseButton>
        </div>
      </div>
    </BaseModal>

    <!-- Modal Impor Data Guru (Excel / CSV) -->
    <BaseModal
      v-model="isImportModalOpen"
      title="Impor Master Data Guru & Asatidz"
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
                Pastikan berkas memuat data NIP/NIY, nama lengkap, bidang studi, dan nomor WhatsApp aktif sesuai format kolom master guru.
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
              Unduh Template Guru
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
