<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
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
  ArrowRightLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Search,
  Filter,
  FileText,
  Eye,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Printer,
  ArrowLeft,
  Save,
} from 'lucide-vue-next'

// Filter state
const filterJenis = ref('SEMUA')
const loading = ref(false)
const mutasiList = ref([])
const studentsList = ref([])

// View Mode: 'list' | 'form' | 'detail' (No Popups)
const viewMode = ref('list')
const isEdit = ref(false)
const currentEditId = ref(null)
const selectedDetail = ref(null)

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
  { key: 'nomor_surat', label: 'No. Surat Mutasi', class: 'font-mono text-xs font-bold whitespace-nowrap min-w-[170px]' },
  { key: 'tanggal_mutasi', label: 'Tgl. Mutasi', class: 'text-xs whitespace-nowrap min-w-[100px]' },
  { key: 'nama_santri', label: 'Nama Santri', class: 'font-bold whitespace-nowrap min-w-[180px]' },
  { key: 'jenis_mutasi', label: 'Jenis Mutasi', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'sekolah_info', label: 'Asal / Tujuan Lembaga', class: 'whitespace-nowrap min-w-[190px]' },
  { key: 'alasan', label: 'Alasan Kepindahan', class: 'whitespace-nowrap min-w-[190px]' },
]

const mutasiForm = ref({
  santri_id: '',
  nama_santri: '',
  nomor_induk: '',
  nomor_surat: '',
  jenis_mutasi: 'MUTASI_KELUAR',
  tanggal_mutasi: new Date().toISOString().split('T')[0],
  sekolah_tujuan: '',
  sekolah_asal: '',
  alasan: '',
  keterangan: '',
})

// Summary metrics
const totalMasuk = computed(() => mutasiList.value.filter((m) => m.jenis_mutasi === 'MUTASI_MASUK').length)
const totalKeluar = computed(() => mutasiList.value.filter((m) => m.jenis_mutasi === 'MUTASI_KELUAR').length)

// Student options mapped for BaseSelect
const studentSelectOptions = computed(() => {
  return studentsList.value.map((s) => ({
    label: `${s.nomor_induk} - ${s.nama_lengkap} (${s.kelas_rombel})`,
    value: s.id,
  }))
})

const loadData = async () => {
  loading.value = true
  try {
    const [mutasiRes, studentsRes] = await Promise.all([
      bukuIndukService.getMutasiRecords({ jenis_mutasi: filterJenis.value }),
      bukuIndukService.getAll(),
    ])
    mutasiList.value = mutasiRes.data || []
    studentsList.value = studentsRes.data || []
  } catch (err) {
    console.error('Gagal memuat data mutasi:', err)
  } finally {
    loading.value = false
  }
}

const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  mutasiForm.value = {
    santri_id: '',
    nama_santri: '',
    nomor_induk: '',
    nomor_surat: `421.3/${Math.floor(100 + Math.random() * 900)}/PONDOK/2026`,
    jenis_mutasi: 'MUTASI_KELUAR',
    tanggal_mutasi: new Date().toISOString().split('T')[0],
    sekolah_tujuan: '',
    sekolah_asal: '',
    alasan: '',
    keterangan: '',
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenEdit = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = true
  currentEditId.value = item.id
  mutasiForm.value = {
    santri_id: item.santri_id || '',
    nama_santri: item.nama_santri,
    nomor_induk: item.nomor_induk || '',
    nomor_surat: item.nomor_surat,
    jenis_mutasi: item.jenis_mutasi,
    tanggal_mutasi: item.tanggal_mutasi,
    sekolah_tujuan: item.sekolah_tujuan || '',
    sekolah_asal: item.sekolah_asal || '',
    alasan: item.alasan || '',
    keterangan: item.keterangan || '',
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleViewDetail = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  selectedDetail.value = item
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleCancel = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  viewMode.value = 'list'
  isEdit.value = false
  currentEditId.value = null
  selectedDetail.value = null
}

const handleStudentSelected = (studentId) => {
  const s = studentsList.value.find((item) => item.id === studentId)
  if (s) {
    mutasiForm.value.nama_santri = s.nama_lengkap
    mutasiForm.value.nomor_induk = s.nomor_induk
  }
}

const isSubmitting = ref(false)
const formError = ref('')
const handleSubmitMutasi = async () => {
  formError.value = ''

  if (!mutasiForm.value.santri_id && !mutasiForm.value.nama_santri) {
    formError.value = 'Silakan pilih atau ketik nama santri.'
    return
  }

  if (!mutasiForm.value.nomor_surat || !mutasiForm.value.alasan) {
    formError.value = 'Nomor surat dan alasan mutasi wajib diisi.'
    return
  }

  isSubmitting.value = true
  try {
    if (isEdit.value && currentEditId.value) {
      const idx = mutasiList.value.findIndex((m) => m.id === currentEditId.value)
      if (idx !== -1) {
        mutasiList.value[idx] = {
          ...mutasiList.value[idx],
          ...mutasiForm.value,
        }
        showNotification(`Catatan mutasi untuk "${mutasiForm.value.nama_santri}" berhasil diperbarui.`)
      }
    } else {
      await bukuIndukService.createMutasi(mutasiForm.value)
      showNotification(`Catatan mutasi untuk "${mutasiForm.value.nama_santri}" berhasil dicatat.`)
      await loadData()
    }
    viewMode.value = 'list'
  } catch (err) {
    formError.value = err.message || 'Gagal menyimpan mutasi.'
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

const confirmDelete = () => {
  if (!itemToDelete.value) return
  const deletedSurat = itemToDelete.value.nomor_surat
  mutasiList.value = mutasiList.value.filter((m) => m.id !== itemToDelete.value.id)
  showNotification(`Surat mutasi "${deletedSurat}" berhasil dihapus.`)
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}

onMounted(() => {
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

    <!-- ==================== VIEW 1: LIST TABLE MODE ==================== -->
    <template v-if="viewMode === 'list'">
      <!-- Header Section -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <ArrowRightLeft class="w-6 h-6 text-primary" />
            Riwayat & Mutasi Santri
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Pencatatan resmi mutasi masuk dan keluar santri.
          </p>
        </div>

        <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
          <template #icon-left>
            <Plus class="w-4 h-4" />
          </template>
          Catat Mutasi Baru
        </BaseButton>
      </div>

      <!-- 2 Metric Cards: Mutasi Masuk & Keluar -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <BaseCard>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-info/15 text-info border border-info/30 flex items-center justify-center shrink-0">
              <ArrowDownLeft class="w-6 h-6" />
            </div>
            <div>
              <span class="text-xs text-base-content/60 font-semibold block uppercase">Mutasi Masuk (Santri Pindahan)</span>
              <span class="text-2xl sm:text-3xl font-black text-base-content">{{ totalMasuk }} Santri</span>
            </div>
          </div>
        </BaseCard>

        <BaseCard>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-warning/15 text-warning border border-warning/30 flex items-center justify-center shrink-0">
              <ArrowUpRight class="w-6 h-6" />
            </div>
            <div>
              <span class="text-xs text-base-content/60 font-semibold block uppercase">Mutasi Keluar (Pindah Lembaga)</span>
              <span class="text-2xl sm:text-3xl font-black text-base-content">{{ totalKeluar }} Santri</span>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Filter Tabs Card -->
      <BaseCard>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div class="join bg-base-200/60 p-1 rounded-xl self-start border border-base-300">
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', filterJenis === 'SEMUA' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="filterJenis = 'SEMUA'; loadData()"
            >
              Semua Jenis ({{ mutasiList.length }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', filterJenis === 'MUTASI_MASUK' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="filterJenis = 'MUTASI_MASUK'; loadData()"
            >
              Mutasi Masuk ({{ totalMasuk }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', filterJenis === 'MUTASI_KELUAR' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="filterJenis = 'MUTASI_KELUAR'; loadData()"
            >
              Mutasi Keluar ({{ totalKeluar }})
            </button>
          </div>
        </div>
      </BaseCard>

      <!-- Table Card -->
      <BaseCard no-padding>
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="columns"
            :items="mutasiList"
            :loading="loading"
            paginated
            :page-size="10"
            :page-size-options="[5, 10, 20]"
          >
            <!-- Custom Cell Jenis Mutasi -->
            <template #cell-jenis_mutasi="{ value }">
              <BaseBadge
                :variant="value === 'MUTASI_MASUK' ? 'info' : 'warning'"
                size="xs"
              >
                {{ value === 'MUTASI_MASUK' ? 'Mutasi Masuk' : 'Mutasi Keluar' }}
              </BaseBadge>
            </template>

            <!-- Custom Cell Asal / Tujuan -->
            <template #cell-sekolah_info="{ item }">
              <span class="text-xs">
                {{ item.jenis_mutasi === 'MUTASI_MASUK' ? item.sekolah_asal : item.sekolah_tujuan }}
              </span>
            </template>

            <!-- Actions Slot: Detail, Ubah, Hapus -->
            <template #actions="{ item, index }">
              <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
                <button
                  tabindex="0"
                  type="button"
                  class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                  title="Menu Aksi Mutasi"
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
                      @click="handleViewDetail(item)"
                    >
                      <Eye class="w-4 h-4 text-primary shrink-0" />
                      <span>Detail Mutasi</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="handleOpenEdit(item)"
                    >
                      <Edit class="w-4 h-4 text-warning shrink-0" />
                      <span>Edit Mutasi</span>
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
                      <span>Hapus Mutasi</span>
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
    <template v-else-if="viewMode === 'detail' && selectedDetail">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><a class="cursor-pointer" @click="handleCancel">Riwayat Mutasi</a></li>
              <li class="font-semibold text-primary">Detail Surat</li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <FileText class="w-6 h-6 text-primary" />
            Surat Mutasi: {{ selectedDetail.nomor_surat }}
          </h1>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="handleCancel">
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Kembali
          </BaseButton>

          <BaseButton variant="outline" size="sm" @click="handleOpenEdit(selectedDetail)">
            <template #icon-left>
              <Edit class="w-4 h-4 text-primary" />
            </template>
            Ubah Data
          </BaseButton>
        </div>
      </div>

      <!-- Detail Card -->
      <div class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-2xl overflow-hidden">
        <div class="p-6 sm:p-8 space-y-6">
          <div class="p-4 bg-base-200/50 rounded-2xl border border-base-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span class="text-xs text-base-content/60 font-medium block">Nomor Surat Resmi:</span>
              <span class="font-mono font-bold text-base text-primary">{{ selectedDetail.nomor_surat }}</span>
            </div>
            <BaseBadge :variant="selectedDetail.jenis_mutasi === 'MUTASI_MASUK' ? 'info' : 'warning'" size="md">
              {{ selectedDetail.jenis_mutasi === 'MUTASI_MASUK' ? 'Mutasi Masuk ke Pondok' : 'Mutasi Keluar dari Pondok' }}
            </BaseBadge>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <span class="text-xs text-base-content/60 block">Nama Santri:</span>
              <p class="font-bold text-base text-base-content mt-0.5">{{ selectedDetail.nama_santri }}</p>
            </div>

            <div>
              <span class="text-xs text-base-content/60 block">Tanggal Surat Mutasi:</span>
              <p class="font-mono font-semibold text-base-content mt-0.5">{{ selectedDetail.tanggal_mutasi }}</p>
            </div>

            <div class="md:col-span-2">
              <span class="text-xs text-base-content/60 block">
                {{ selectedDetail.jenis_mutasi === 'MUTASI_MASUK' ? 'Sekolah / Madrasah Asal:' : 'Sekolah / Madrasah Tujuan:' }}
              </span>
              <p class="font-semibold text-base-content mt-0.5">
                {{ selectedDetail.jenis_mutasi === 'MUTASI_MASUK' ? selectedDetail.sekolah_asal : selectedDetail.sekolah_tujuan }}
              </p>
            </div>

            <div class="md:col-span-2">
              <span class="text-xs text-base-content/60 block">Alasan Kepindahan / Mutasi:</span>
              <p class="font-medium text-base-content mt-0.5">{{ selectedDetail.alasan }}</p>
            </div>

            <div v-if="selectedDetail.keterangan" class="md:col-span-2 pt-2 border-t border-base-200">
              <span class="text-xs text-base-content/60 block">Catatan Berkas:</span>
              <p class="text-xs text-base-content/75 mt-0.5">{{ selectedDetail.keterangan }}</p>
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
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><a class="cursor-pointer" @click="handleCancel">Riwayat Mutasi</a></li>
              <li class="font-semibold text-primary">
                {{ isEdit ? 'Ubah Surat Mutasi' : 'Pencatatan Mutasi Baru' }}
              </li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <ArrowRightLeft class="w-6 h-6 text-primary" />
            {{ isEdit ? `Ubah Surat Mutasi: ${mutasiForm.nomor_surat}` : 'Catat Surat Mutasi Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Dokumentasi resmi surat perpindahan dan mutasi santri.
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

      <!-- Error Alert -->
      <div v-if="formError" class="alert alert-error shadow-sm text-sm">
        <AlertCircle class="w-5 h-5" />
        <span>{{ formError }}</span>
      </div>

      <!-- Main Form Card (Full-width, Consistent) -->
      <div class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-2xl overflow-hidden">
        <div class="p-6 sm:p-8 space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="font-bold text-base text-base-content flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-primary"></span>
              Informasi Surat & Lembaga Terkait
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Tentukan jenis mutasi, nomor surat resmi, dan santri yang bersangkutan.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Jenis Mutasi -->
            <div>
              <BaseSelect
                v-model="mutasiForm.jenis_mutasi"
                label="Jenis Mutasi *"
                :options="[
                  { label: 'Mutasi Keluar (Pindah ke Sekolah Lain)', value: 'MUTASI_KELUAR' },
                  { label: 'Mutasi Masuk (Pindahan Masuk ke Pondok)', value: 'MUTASI_MASUK' },
                ]"
                required
              />
            </div>

            <!-- Tanggal Mutasi -->
            <div>
              <BaseInput
                v-model="mutasiForm.tanggal_mutasi"
                type="date"
                label="Tanggal Surat Mutasi *"
                required
              />
            </div>

            <!-- Santri Selector -->
            <div>
              <BaseSelect
                v-model="mutasiForm.santri_id"
                label="Pilih Santri Terdaftar di Buku Induk *"
                :options="studentSelectOptions"
                placeholder="Pilih nama santri..."
                @change="handleStudentSelected"
              />
            </div>

            <!-- Nomor Surat -->
            <div>
              <BaseInput
                v-model="mutasiForm.nomor_surat"
                label="Nomor Surat Resmi *"
                placeholder="Contoh: 421.3/088/PONDOK/2026"
                required
              />
            </div>

            <!-- Tujuan / Asal -->
            <div class="md:col-span-2">
              <BaseInput
                v-if="mutasiForm.jenis_mutasi === 'MUTASI_KELUAR'"
                v-model="mutasiForm.sekolah_tujuan"
                label="Sekolah / Madrasah / Pondok Tujuan *"
                placeholder="Nama lembaga pendidikan tujuan"
                required
              />
              <BaseInput
                v-else
                v-model="mutasiForm.sekolah_asal"
                label="Sekolah / Madrasah Asal *"
                placeholder="Nama lembaga pendidikan asal santri"
                required
              />
            </div>

            <!-- Alasan Mutasi -->
            <div class="md:col-span-2">
              <BaseInput
                v-model="mutasiForm.alasan"
                label="Alasan Kepindahan / Mutasi *"
                placeholder="Contoh: Mengikuti domisili orang tua ke luar kota"
                required
              />
            </div>

            <!-- Catatan Berkas -->
            <div class="md:col-span-2">
              <BaseInput
                v-model="mutasiForm.keterangan"
                label="Catatan Berkas Tambahan"
                placeholder="Surat keterangan pindah dan raport telah diserahkan"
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
              @click="handleSubmitMutasi"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan' : 'Simpan Surat Mutasi' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Delete Confirmation Modal (Focused & Clean) -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Surat Mutasi"
      max-width="md"
      @close="cancelDelete"
    >
      <div v-if="itemToDelete" class="space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Trash2 class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-base text-base-content">Hapus Arsip Mutasi?</h4>
            <p class="text-sm text-base-content/70 mt-1">
              Apakah Anda yakin ingin menghapus surat mutasi santri <strong>{{ itemToDelete.nama_santri }}</strong> ({{ itemToDelete.nomor_surat }})?
            </p>
            <p class="text-xs text-error/90 font-medium mt-1">
              Tindakan ini permanen dan catatan surat mutasi ini akan dihapus dari arsip.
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
            Ya, Hapus Arsip
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>
