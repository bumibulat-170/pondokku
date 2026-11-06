<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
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
  AlertTriangle,
  RefreshCw,
} from 'lucide-vue-next'

// Search & Filter state
const filters = reactive({
  search: '',
  status: 'SEMUA',
  tahun_masuk: 'SEMUA',
})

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
const items = ref([])

const columns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Lengkap' },
  { key: 'jenis_kelamin', label: 'L/P', class: 'text-center' },
  { key: 'tempat_tanggal_lahir', label: 'Tempat, Tgl Lahir' },
  { key: 'kelas_rombel', label: 'Kelas' },
  { key: 'tahun_masuk', label: 'Tahun' },
  { key: 'status', label: 'Status' },
]

// Modal & Form State
const isModalOpen = ref(false)
const modalMode = ref('create') // 'create' | 'edit' | 'detail'
const isSubmitting = ref(false)
const modalError = ref('')
const activeTab = ref('identitas') // 'identitas' | 'wali' | 'akademik'

const emptyForm = () => ({
  id: '',
  nomor_induk: '',
  nisn: '',
  nik: '',
  nama_lengkap: '',
  jenis_kelamin: 'L',
  tempat_lahir: '',
  tanggal_lahir: '',
  alamat: '',
  nama_wali: '',
  telepon_wali: '',
  pekerjaan_wali: '',
  kelas_rombel: 'X-IPA-1',
  tahun_masuk: '2026',
  status: 'AKTIF',
})

const form = ref(emptyForm())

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
  try {
    const res = await bukuIndukService.getAll({
      search: filters.search,
      status: filters.status,
      tahun_masuk: filters.tahun_masuk,
    })
    items.value = res.data || []
  } catch (err) {
    console.error('Gagal memuat data buku induk:', err)
  } finally {
    loading.value = false
  }
}

// Open modal for Create
const handleOpenCreate = () => {
  form.value = emptyForm()
  modalMode.value = 'create'
  activeTab.value = 'identitas'
  modalError.value = ''
  isModalOpen.value = true
}

// Open modal for Detail
const handleOpenDetail = (item) => {
  form.value = { ...item }
  modalMode.value = 'detail'
  activeTab.value = 'identitas'
  modalError.value = ''
  isModalOpen.value = true
}

// Open modal for Edit
const handleOpenEdit = (item) => {
  form.value = { ...item }
  modalMode.value = 'edit'
  activeTab.value = 'identitas'
  modalError.value = ''
  isModalOpen.value = true
}

// Submit Form (Create / Edit)
const handleSubmitForm = async () => {
  modalError.value = ''

  if (!form.value.nama_lengkap) {
    modalError.value = 'Nama lengkap wajib diisi.'
    activeTab.value = 'identitas'
    return
  }

  isSubmitting.value = true
  try {
    if (modalMode.value === 'create') {
      await bukuIndukService.create(form.value)
      showNotification('Data santri baru berhasil ditambahkan ke Buku Induk.')
    } else if (modalMode.value === 'edit') {
      await bukuIndukService.update(form.value.id, form.value)
      showNotification('Pembaruan data santri berhasil disimpan.')
    }
    isModalOpen.value = false
    await loadData()
  } catch (err) {
    modalError.value = err.message || 'Gagal menyimpan data.'
  } finally {
    isSubmitting.value = false
  }
}

// Handle Delete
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

// Export CSV simulation
const handleExportData = () => {
  const headers = ['Nomor Induk', 'NISN', 'Nama Lengkap', 'Jenis Kelamin', 'Kelas', 'Tahun', 'Status']
  const rows = items.value.map((i) => [
    i.nomor_induk,
    i.nisn || '',
    `"${i.nama_lengkap}"`,
    i.jenis_kelamin,
    i.kelas_rombel,
    i.tahun_masuk,
    i.status,
  ])

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `buku_induk_pondok_${new Date().toISOString().split('T')[0]}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const route = useRoute()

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
          Kelola arsip resmi peserta didik, NISN, data orang tua, dan status keaktifan.
        </p>
      </div>

      <div class="flex items-center flex-wrap gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          @click="handleExportData"
        >
          <template #icon-left>
            <Download class="w-4 h-4" />
          </template>
          Ekspor CSV
        </BaseButton>

        <BaseButton
          variant="primary"
          size="sm"
          @click="handleOpenCreate"
        >
          <template #icon-left>
            <Plus class="w-4 h-4" />
          </template>
          Tambah Data Induk
        </BaseButton>
      </div>
    </div>

    <!-- Filter & Search Toolbar Card -->
    <BaseCard>
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <!-- Search Input -->
        <div class="sm:col-span-5">
          <BaseInput
            v-model="filters.search"
            label="Pencarian Cepat"
            placeholder="Cari nama santri, no. induk, atau NISN..."
            @keyup.enter="loadData"
          >
            <template #icon-left>
              <Search class="w-4 h-4" />
            </template>
          </BaseInput>
        </div>

        <!-- Filter Status -->
        <div class="sm:col-span-3">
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

    <!-- Table Card -->
    <BaseCard no-padding>
      <div class="p-5">
        <BaseTable
          :columns="columns"
          :items="items"
          :loading="loading"
          paginated
          :page-size="5"
          :page-size-options="[5, 10, 20]"
          empty-text="Tidak ada data santri yang sesuai kriteria pencarian."
        >
          <!-- Custom Cell Tempat & Tgl Lahir -->
          <template #cell-tempat_tanggal_lahir="{ item }">
            <span class="text-xs">
              {{ item.tempat_lahir || '-' }}, {{ item.tanggal_lahir || '-' }}
            </span>
          </template>

          <!-- Custom Cell Gender -->
          <template #cell-jenis_kelamin="{ value }">
            <span class="badge badge-sm badge-ghost font-mono">
              {{ value === 'L' ? 'L' : 'P' }}
            </span>
          </template>

          <!-- Custom Cell Status Badge -->
          <template #cell-status="{ value }">
            <BaseBadge
              :variant="value === 'AKTIF' ? 'success' : value === 'MUTASI' ? 'warning' : 'neutral'"
              size="xs"
            >
              {{ value }}
            </BaseBadge>
          </template>

          <!-- Actions Column Slot -->
          <template #actions="{ item }">
            <div class="flex items-center justify-end gap-1">
              <!-- Detail Button -->
              <BaseButton
                variant="ghost"
                size="xs"
                title="Lihat Detail Lengkap"
                @click="handleOpenDetail(item)"
              >
                <template #icon-left>
                  <Eye class="w-3.5 h-3.5" />
                </template>
              </BaseButton>

              <!-- Edit Button -->
              <BaseButton
                variant="ghost"
                size="xs"
                title="Ubah Data"
                @click="handleOpenEdit(item)"
              >
                <template #icon-left>
                  <Edit class="w-3.5 h-3.5 text-primary" />
                </template>
              </BaseButton>

              <!-- Delete Button -->
              <BaseButton
                variant="ghost"
                size="xs"
                title="Hapus Data"
                @click="handlePromptDelete(item)"
              >
                <template #icon-left>
                  <Trash2 class="w-3.5 h-3.5 text-error" />
                </template>
              </BaseButton>
            </div>
          </template>
        </BaseTable>
      </div>
    </BaseCard>

    <!-- Modal Form & Detail Santri -->
    <BaseModal
      v-model="isModalOpen"
      :title="modalMode === 'create' ? 'Tambah Data Santri Baru' : modalMode === 'edit' ? 'Ubah Data Santri' : 'Detail Lengkap Santri'"
      max-width="3xl"
    >
      <!-- Navigation Tabs -->
      <div class="tabs tabs-boxed bg-base-200 mb-4 p-1">
        <button
          type="button"
          :class="['tab tab-sm font-medium transition-all', activeTab === 'identitas' ? 'tab-active bg-primary text-primary-content' : '']"
          @click="activeTab = 'identitas'"
        >
          1. Identitas Santri
        </button>
        <button
          type="button"
          :class="['tab tab-sm font-medium transition-all', activeTab === 'wali' ? 'tab-active bg-primary text-primary-content' : '']"
          @click="activeTab = 'wali'"
        >
          2. Orang Tua / Wali
        </button>
        <button
          type="button"
          :class="['tab tab-sm font-medium transition-all', activeTab === 'akademik' ? 'tab-active bg-primary text-primary-content' : '']"
          @click="activeTab = 'akademik'"
        >
          3. Data Akademik & Status
        </button>
      </div>

      <!-- Error Alert -->
      <div
        v-if="modalError"
        class="mb-4 p-3 bg-error/10 border border-error/20 text-error text-xs rounded-xl flex items-center gap-2 font-medium"
      >
        <AlertTriangle class="w-4 h-4 flex-shrink-0" />
        <span>{{ modalError }}</span>
      </div>

      <!-- Tab 1: Identitas Santri -->
      <div v-show="activeTab === 'identitas'" class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="form.nama_lengkap"
            label="Nama Lengkap"
            placeholder="Sesuai akta kelahiran"
            :disabled="modalMode === 'detail'"
            required
          />
          <BaseInput
            v-model="form.nomor_induk"
            label="Nomor Induk Santri (NIS)"
            placeholder="Otomatis jika dikosongkan"
            :disabled="modalMode === 'detail'"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="form.nisn"
            label="NISN (Nomor Induk Siswa Nasional)"
            placeholder="10 digit nomor NISN"
            :disabled="modalMode === 'detail'"
          />
          <BaseSelect
            v-model="form.jenis_kelamin"
            label="Jenis Kelamin"
            :options="[
              { label: 'Laki-laki', value: 'L' },
              { label: 'Perempuan', value: 'P' },
            ]"
            :disabled="modalMode === 'detail'"
            required
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="form.tempat_lahir"
            label="Tempat Lahir"
            placeholder="Kota lahir"
            :disabled="modalMode === 'detail'"
          />
          <BaseInput
            v-model="form.tanggal_lahir"
            type="date"
            label="Tanggal Lahir"
            :disabled="modalMode === 'detail'"
          />
        </div>

        <BaseInput
          v-model="form.alamat"
          label="Alamat Lengkap Domisili"
          placeholder="Jl. ..., RT/RW, Kelurahan, Kecamatan, Kota"
          :disabled="modalMode === 'detail'"
        />
      </div>

      <!-- Tab 2: Orang Tua / Wali -->
      <div v-show="activeTab === 'wali'" class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="form.nama_wali"
            label="Nama Orang Tua / Wali"
            placeholder="Nama lengkap wali"
            :disabled="modalMode === 'detail'"
            required
          />
          <BaseInput
            v-model="form.telepon_wali"
            label="Nomor Telepon / WhatsApp"
            placeholder="081234567890"
            :disabled="modalMode === 'detail'"
            required
          />
        </div>
      </div>

      <!-- Tab 3: Data Akademik & Status -->
      <div v-show="activeTab === 'akademik'" class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <BaseInput
            v-model="form.kelas_rombel"
            label="Kelas / Rombongan Belajar"
            placeholder="Contoh: X-IPA-1"
            :disabled="modalMode === 'detail'"
            required
          />
          <BaseInput
            v-model="form.tahun_masuk"
            label="Tahun Masuk"
            placeholder="2026"
            :disabled="modalMode === 'detail'"
            required
          />
          <BaseSelect
            v-model="form.status"
            label="Status Keaktifan"
            :options="[
              { label: 'Aktif', value: 'AKTIF' },
              { label: 'Mutasi', value: 'MUTASI' },
              { label: 'Lulus', value: 'LULUS' },
            ]"
            :disabled="modalMode === 'detail'"
            required
          />
        </div>
      </div>

      <!-- Modal Footer -->
      <template #footer>
        <div v-if="modalMode === 'detail'" class="flex justify-end">
          <BaseButton variant="primary" size="sm" @click="isModalOpen = false">
            Tutup
          </BaseButton>
        </div>
        <div v-else class="flex items-center justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :loading="isSubmitting"
            @click="handleSubmitForm"
          >
            {{ modalMode === 'create' ? 'Simpan Santri' : 'Simpan Perubahan' }}
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Delete Confirmation Modal -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Penghapusan Data"
      max-width="md"
    >
      <div class="py-2 space-y-3 text-sm">
        <p class="text-base-content/80">
          Apakah Anda yakin ingin menghapus data santri:
        </p>
        <div v-if="itemToDelete" class="p-3 bg-error/10 border border-error/20 rounded-xl text-xs space-y-1">
          <p class="font-bold text-error">{{ itemToDelete.nama_lengkap }}</p>
          <p class="text-base-content/70">Nomor Induk: {{ itemToDelete.nomor_induk }}</p>
        </div>
        <p class="text-xs text-error font-medium">
          Tindakan ini akan menghapus data santri dari Buku Induk.
        </p>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">
          Batal
        </BaseButton>
        <BaseButton
          variant="error"
          size="sm"
          :loading="isDeleting"
          @click="handleConfirmDelete"
        >
          Hapus Permanen
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
