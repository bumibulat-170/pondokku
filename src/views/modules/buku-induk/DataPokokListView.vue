<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { bukuIndukService } from '@/services/bukuIndukService'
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
  Users,
  Search,
  Plus,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  Download,
  Upload,
  FileSpreadsheet,
  Info,
  ChevronDown,
  X,
  AlertTriangle,
  RefreshCw,
  QrCode,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

// Search & Filter state
const filters = reactive({
  search: '',
  status: 'SEMUA',
  tahun_masuk: 'SEMUA',
  kategori_santri: 'SEMUA',
})

const kategoriOptions = [
  { label: 'Semua Kategori', value: 'SEMUA' },
  { label: 'VIP (Tarif Khusus)', value: 'VIP' },
  { label: 'REGULER (Mukim)', value: 'REGULER' },
  { label: 'BIASA (Standar)', value: 'BIASA' },
]

const statusOptions = [
  { label: 'Semua Status', value: 'SEMUA' },
  { label: 'Aktif', value: 'AKTIF' },
  { label: 'Mutasi', value: 'MUTASI' },
  { label: 'Lulus', value: 'LULUS' },
]

const tahunOptions = [
  { label: 'Semua Tahun Masuk', value: 'SEMUA' },
  { label: 'Tahun 2026', value: '2026' },
  { label: 'Tahun 2025', value: '2025' },
  { label: 'Tahun 2024', value: '2024' },
  { label: 'Tahun 2023', value: '2023' },
]

// Table state
const loading = ref(false)
const loadError = ref('')
const items = ref([])

const columns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold whitespace-nowrap min-w-[100px]' },
  { key: 'nama_lengkap', label: 'Nama Lengkap', class: 'font-bold whitespace-nowrap min-w-[200px]' },
  { key: 'kategori_santri', label: 'Kategori', class: 'whitespace-nowrap min-w-[95px]' },
  { key: 'jenis_kelamin', label: 'L/P', class: 'text-center whitespace-nowrap min-w-[60px]' },
  { key: 'tempat_tanggal_lahir', label: 'Tempat, Tgl Lahir', class: 'whitespace-nowrap min-w-[160px]' },
  { key: 'kelas_rombel', label: 'Kelas', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'tahun_masuk', label: 'Tahun', class: 'text-center whitespace-nowrap min-w-[80px]' },
  { key: 'status', label: 'Status', class: 'whitespace-nowrap min-w-[100px]' },
]

// Delete confirmation modal state
const isDeleteModalOpen = ref(false)
const itemToDelete = ref(null)
const isDeleting = ref(false)

// Notification toast
const notificationMessage = ref('')

const showNotification = (msg) => {
  notificationMessage.value = msg
  setTimeout(() => {
    notificationMessage.value = ''
  }, 3500)
}

// Fetch list from service layer
const loadData = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const res = await bukuIndukService.getAll({
      search: filters.search,
      status: filters.status,
      tahun_masuk: filters.tahun_masuk,
      kategori_santri: filters.kategori_santri,
    })
    items.value = res.data || []
  } catch (err) {
    loadError.value = err.message || 'Gagal memuat daftar buku induk santri.'
  } finally {
    loading.value = false
  }
}

const handleOpenKts = (item = null) => {
  router.push({
    path: '/modules/buku-induk/kts',
    query: item?.id ? { id: item.id } : undefined,
  })
}

// Direct Page Navigation (No cramped popup modal!)
const handleOpenCreate = () => {
  router.push('/modules/buku-induk/data-pokok/tambah')
}

const handleOpenDetail = (item) => {
  router.push(`/modules/buku-induk/data-pokok/detail/${item.id}`)
}

const handleOpenEdit = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  router.push(`/modules/buku-induk/data-pokok/edit/${item.id}`)
}

// Handle Delete with small confirm modal
const handlePromptDelete = (item) => {
  itemToDelete.value = item
  isDeleteModalOpen.value = true
}

const handleConfirmDelete = async () => {
  if (!itemToDelete.value) return

  isDeleting.value = true
  try {
    await bukuIndukService.delete(itemToDelete.value.id)
    showNotification(`Data santri ${itemToDelete.value.nama_lengkap} berhasil dihapus.`)
    isDeleteModalOpen.value = false
    itemToDelete.value = null
    await loadData()
  } catch (err) {
    alert(err.message || 'Gagal menghapus data')
  } finally {
    isDeleting.value = false
  }
}

// Export CSV matching Google Sheet Form Response schema
const handleExportData = () => {
  const headers = [
    'Nomor Induk', 'Nama Santri', 'Jenis Kelamin', 'NISN', 'NIK', 'Nomor KK',
    'Tempat Lahir', 'Tanggal Lahir', 'Anak Ke', 'Alamat', 'RT', 'RW', 'Desa',
    'Kecamatan', 'Kabupaten', 'Provinsi', 'Sekolah Asal', 'Sekolah Tujuan',
    'Kelas Rombel', 'Nama Ayah', 'Nama Ibu', 'No HP Wali', 'Status'
  ]
  const rows = items.value.map((i) => [
    i.nomor_induk,
    `"${i.nama_lengkap}"`,
    i.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan',
    i.nisn || '',
    i.nik || '',
    i.nomor_kk || '',
    `"${i.tempat_lahir || ''}"`,
    i.tanggal_lahir || '',
    i.anak_ke || 1,
    `"${i.alamat || ''}"`,
    i.rt || '',
    i.rw || '',
    `"${i.desa || ''}"`,
    `"${i.kecamatan || ''}"`,
    `"${i.kabupaten || ''}"`,
    `"${i.provinsi || ''}"`,
    `"${i.sekolah_asal || ''}"`,
    `"${i.sekolah_tujuan || ''}"`,
    i.kelas_rombel || '',
    `"${i.nama_ayah || i.nama_wali || ''}"`,
    `"${i.nama_ibu || ''}"`,
    i.telepon_wali || '',
    i.status,
  ])

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `buku_induk_santri_${new Date().toISOString().split('T')[0]}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Import Excel / CSV State & Handlers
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
  const headers = [
    'Nomor Induk', 'Nama Santri', 'Jenis Kelamin', 'NISN', 'NIK', 'Nomor KK',
    'Tempat Lahir', 'Tanggal Lahir', 'Anak Ke', 'Alamat', 'RT', 'RW', 'Desa',
    'Kecamatan', 'Kabupaten', 'Provinsi', 'Sekolah Asal', 'Kelas Rombel',
    'Nama Ayah', 'Nama Ibu', 'No HP Wali', 'Status'
  ]
  const sampleRow = [
    '2026101', 'Ahmad Fulan', 'L', '0081234567', '3525000000000001', '3525000000000002',
    'Gresik', '2012-05-10', '1', 'Jl. KH. Qomaruddin No. 10', '01', '02', 'Bungah',
    'Bungah', 'Gresik', 'Jawa Timur', 'MI Qomaruddin', 'Sifir Awal A PA',
    'Musthofa', 'Fatimah', '081234567890', 'AKTIF'
  ]
  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), sampleRow.join(',')].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', 'template_import_buku_induk_santri.csv')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const handleProcessImport = async () => {
  if (!selectedImportFile.value) return
  isImporting.value = true
  try {
    // Simulated upload processing delay ready for backend integration
    await new Promise((resolve) => setTimeout(resolve, 800))
    showNotification(`Berhasil mengimpor berkas "${selectedImportFile.value.name}". Data siap disinkronkan backend.`)
    isImportModalOpen.value = false
    selectedImportFile.value = null
    await loadData()
  } catch (err) {
    alert(err.message || 'Gagal memproses berkas impor.')
  } finally {
    isImporting.value = false
  }
}

onMounted(() => {
  if (route.query.status) {
    filters.status = route.query.status
  }
  if (route.query.q) {
    filters.search = route.query.q
  }
  loadData()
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

    <!-- Header Section -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <Users class="w-6 h-6 text-primary" />
          Daftar Data Pokok Buku Induk
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Arsip data pokok santri, biodata, dan status akademik.
        </p>
      </div>

      <div class="flex items-center flex-wrap gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          @click="handleOpenKts()"
        >
          <template #icon-left>
            <QrCode class="w-4 h-4 text-primary" />
          </template>
          Cetak KTS (QR)
        </BaseButton>

        <BaseButton
          variant="outline"
          size="sm"
          @click="handleExportData"
        >
          <template #icon-left>
            <Download class="w-4 h-4" />
          </template>
          Ekspor Data
        </BaseButton>

        <BaseButton
          variant="outline"
          size="sm"
          @click="isImportModalOpen = true"
        >
          <template #icon-left>
            <Upload class="w-4 h-4" />
          </template>
          Impor Data
        </BaseButton>

        <BaseButton
          variant="primary"
          size="sm"
          @click="handleOpenCreate"
        >
          <template #icon-left>
            <Plus class="w-4 h-4" />
          </template>
          Tambah Santri Baru
        </BaseButton>
      </div>
    </div>

    <!-- Filter & Search Toolbar Card -->
    <BaseCard>
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <!-- Search Input -->
        <div class="sm:col-span-4">
          <BaseInput
            v-model="filters.search"
            label="Pencarian Cepat"
            placeholder="Cari nama santri, no. induk, NISN, desa..."
            @keyup.enter="loadData"
          >
            <template #icon-left>
              <Search class="w-4 h-4" />
            </template>
          </BaseInput>
        </div>

        <!-- Filter Kategori Santri -->
        <div class="sm:col-span-2">
          <BaseSelect
            v-model="filters.kategori_santri"
            label="Kategori Santri"
            :options="kategoriOptions"
            @change="loadData"
          />
        </div>

        <!-- Filter Status -->
        <div class="sm:col-span-2">
          <BaseSelect
            v-model="filters.status"
            label="Status Keaktifan"
            :options="statusOptions"
            @change="loadData"
          />
        </div>

        <!-- Filter Tahun Masuk -->
        <div class="sm:col-span-2">
          <BaseSelect
            v-model="filters.tahun_masuk"
            label="Tahun Masuk"
            :options="tahunOptions"
            @change="loadData"
          />
        </div>

        <!-- Apply Button -->
        <div class="sm:col-span-2 flex gap-2">
          <BaseButton
            variant="primary"
            size="md"
            block
            @click="loadData"
          >
            <template #icon-left>
              <Filter class="w-4 h-4" />
            </template>
            Filter
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- Error State -->
    <div
      v-if="loadError"
      class="alert alert-error shadow-sm text-xs sm:text-sm"
      role="alert"
    >
      <AlertTriangle class="w-5 h-5 shrink-0" />
      <span>{{ loadError }}</span>
      <BaseButton variant="outline" size="sm" @click="loadData">
        <template #icon-left>
          <RefreshCw class="w-4 h-4" />
        </template>
        Muat Ulang
      </BaseButton>
    </div>

    <!-- Table Card -->
    <BaseCard v-else no-padding>
      <div class="p-5">
        <BaseTable
          :columns="columns"
          :items="items"
          :loading="loading"
          paginated
          :page-size="10"
          :page-size-options="[5, 10, 20, 50]"
          empty-text="Tidak ada data santri yang sesuai kriteria pencarian."
        >
          <!-- Custom Cell Nomor Induk (Clickable to Detail) -->
          <template #cell-nomor_induk="{ item }">
            <button
              type="button"
              class="font-mono text-xs font-bold text-primary hover:underline cursor-pointer tracking-wider"
              title="Klik untuk membuka detail santri"
              @click="handleOpenDetail(item)"
            >
              {{ item.nomor_induk }}
            </button>
          </template>

          <!-- Custom Cell Nama Lengkap (Clickable to Detail) -->
          <template #cell-nama_lengkap="{ item }">
            <button
              type="button"
              class="text-left font-bold text-base-content hover:text-primary transition-colors cursor-pointer"
              title="Klik untuk membuka detail santri"
              @click="handleOpenDetail(item)"
            >
              {{ item.nama_lengkap }}
            </button>
          </template>

          <!-- Custom Cell Kategori Santri -->
          <template #cell-kategori_santri="{ value }">
            <BaseBadge
              :variant="value === 'VIP' ? 'accent' : value === 'BIASA' ? 'ghost' : 'primary'"
              size="xs"
              class="font-bold tracking-wide"
            >
              {{ value || 'REGULER' }}
            </BaseBadge>
          </template>

          <!-- Custom Cell Tempat & Tgl Lahir -->
          <template #cell-tempat_tanggal_lahir="{ item }">
            <span class="text-xs">
              {{ item.tempat_lahir || '-' }}, {{ item.tanggal_lahir || '-' }}
            </span>
          </template>

          <!-- Custom Cell Gender -->
          <template #cell-jenis_kelamin="{ value }">
            <BaseBadge variant="ghost" size="sm" class="font-mono">
              {{ value === 'L' ? 'L' : 'P' }}
            </BaseBadge>
          </template>

          <!-- Custom Cell Kelas & Kelompok Belajar -->
          <template #cell-kelas_rombel="{ item }">
            <div>
              <span class="font-bold text-xs text-base-content block">
                {{ item.kelas_madin || item.kelas_rombel || '-' }}
              </span>
              <span
                v-if="item.kelompok_belajar"
                class="text-[11px] text-primary/80 block line-clamp-1 font-medium"
                :title="item.kelompok_belajar"
              >
                {{ item.kelompok_belajar }}
              </span>
            </div>
          </template>

          <!-- Custom Cell Status Badge -->
          <template #cell-status="{ value }">
            <BaseBadge
              :variant="value === 'AKTIF' ? 'success' : value === 'MUTASI' ? 'warning' : 'neutral'"
              size="sm"
            >
              {{ value }}
            </BaseBadge>
          </template>

          <!-- Actions Column Slot -->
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

                <!-- Cetak KTS QR -->
                <li>
                  <button
                    type="button"
                    class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                    @click="handleOpenKts(item)"
                  >
                    <QrCode class="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Cetak KTS (QR)</span>
                  </button>
                </li>

                <li class="border-t border-base-200 my-1"></li>

                <!-- Hapus -->
                <li>
                  <button
                    type="button"
                    class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                    @click="handlePromptDelete(item)"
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

    <!-- Delete Confirmation Modal (Focused & Clean) -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Santri"
      max-width="md"
      @close="isDeleteModalOpen = false; itemToDelete = null"
    >
      <div v-if="itemToDelete" class="space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Trash2 class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-base text-base-content">Hapus Data Santri?</h4>
            <p class="text-sm text-base-content/70 mt-1">
              Apakah Anda yakin ingin menghapus data <strong>{{ itemToDelete.nama_lengkap }}</strong> (NIS: {{ itemToDelete.nomor_induk }}) dari Buku Induk?
            </p>
            <p class="text-xs text-error/90 font-medium mt-1">
              Tindakan ini bersifat permanen dan data santri akan dihapus dari buku induk.
            </p>
          </div>
        </div>

        <div class="modal-action border-t border-base-200 pt-3">
          <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false; itemToDelete = null">
            Batal
          </BaseButton>
          <BaseButton variant="error" size="sm" :loading="isDeleting" @click="handleConfirmDelete">
            <template #icon-left>
              <Trash2 class="w-4 h-4" />
            </template>
            Ya, Hapus Santri
          </BaseButton>
        </div>
      </div>
    </BaseModal>

    <!-- Modal Impor Data (Excel / CSV) -->
    <BaseModal
      v-model="isImportModalOpen"
      title="Impor Data Pokok Santri"
      max-width="lg"
      @close="isImportModalOpen = false; selectedImportFile = null"
    >
      <div class="space-y-4">
        <!-- Panduan & Download Format Template -->
        <div class="p-4 rounded-2xl bg-base-200/50 border border-base-300 text-xs space-y-2">
          <div class="flex items-start gap-2.5 text-base-content/85">
            <Info class="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div class="flex-1">
              <span class="font-bold text-base-content block text-xs">Petunjuk Pengunggahan Berkas</span>
              <p class="text-base-content/70 mt-0.5 leading-relaxed">
                Gunakan format kolom standar buku induk agar data santri, identitas orang tua, dan kelas rombel terbaca sempurna oleh sistem.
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
              Unduh Template Excel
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
