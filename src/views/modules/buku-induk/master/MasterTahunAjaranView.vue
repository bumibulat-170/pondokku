<script setup>
import { ref } from 'vue'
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
  CalendarCheck,
  Plus,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  Edit,
  Trash2,
  ChevronDown,
  ArrowLeft,
  Save,
} from 'lucide-vue-next'

const tahunList = ref([
  { id: 'th-01', tahun: '2026/2027', semester: 'Ganjil', tanggal_mulai: '15 Juli 2026', tanggal_selesai: '20 Desember 2026', status: 'AKTIF' },
  { id: 'th-02', tahun: '2025/2026', semester: 'Genap', tanggal_mulai: '05 Januari 2026', tanggal_selesai: '25 Juni 2026', status: 'SELESAI' },
  { id: 'th-03', tahun: '2025/2026', semester: 'Ganjil', tanggal_mulai: '16 Juli 2025', tanggal_selesai: '22 Desember 2025', status: 'SELESAI' },
  { id: 'th-04', tahun: '2024/2025', semester: 'Genap', tanggal_mulai: '06 Januari 2025', tanggal_selesai: '24 Juni 2025', status: 'SELESAI' },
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

const columns = [
  { key: 'tahun', label: 'Tahun Ajaran', class: 'font-bold whitespace-nowrap min-w-[130px]' },
  { key: 'semester', label: 'Semester', class: 'whitespace-nowrap min-w-[110px]' },
  { key: 'tanggal_mulai', label: 'Mulai', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'tanggal_selesai', label: 'Selesai', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'status', label: 'Status Periode', class: 'whitespace-nowrap min-w-[130px]' },
]

// Form State
const form = ref({
  tahun: '',
  semester: 'Ganjil',
  tanggal_mulai: '',
  tanggal_selesai: '',
  status: 'MENDATANG',
})

const semesterOptions = [
  { label: 'Semester Ganjil (Gasal)', value: 'Ganjil' },
  { label: 'Semester Genap', value: 'Genap' },
]

const statusOptions = [
  { label: 'Sedang Berjalan (Aktif)', value: 'AKTIF' },
  { label: 'Periode Mendatang', value: 'MENDATANG' },
  { label: 'Telah Selesai (Arsip)', value: 'SELESAI' },
]

// Open Add Mode
const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    tahun: '2027/2028',
    semester: 'Ganjil',
    tanggal_mulai: '15 Juli 2027',
    tanggal_selesai: '20 Desember 2027',
    status: 'MENDATANG',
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
    tahun: item.tahun,
    semester: item.semester,
    tanggal_mulai: item.tanggal_mulai,
    tanggal_selesai: item.tanggal_selesai,
    status: item.status,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleCancel = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  viewMode.value = 'list'
  isEdit.value = false
  currentEditId.value = null
}

const isSubmitting = ref(false)
const handleSaveTahun = () => {
  if (!form.value.tahun) return
  isSubmitting.value = true

  setTimeout(() => {
    if (isEdit.value && currentEditId.value) {
      const idx = tahunList.value.findIndex((t) => t.id === currentEditId.value)
      if (idx !== -1) {
        tahunList.value[idx] = {
          ...tahunList.value[idx],
          ...form.value,
        }
        showNotification(`Tahun ajaran "${form.value.tahun}" berhasil diperbarui.`)
      }
    } else {
      tahunList.value.unshift({
        id: `th-${Date.now()}`,
        ...form.value,
      })
      showNotification(`Tahun ajaran "${form.value.tahun}" berhasil ditambahkan.`)
    }
    isSubmitting.value = false
    viewMode.value = 'list'
  }, 250)
}

const setActiveTahun = (item) => {
  tahunList.value.forEach((t) => {
    t.status = t.id === item.id ? 'AKTIF' : 'SELESAI'
  })
  showNotification(`Tahun ajaran "${item.tahun}" ditetapkan sebagai periode aktif berjalan.`)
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
  const deletedYear = itemToDelete.value.tahun
  tahunList.value = tahunList.value.filter((t) => t.id !== itemToDelete.value.id)
  showNotification(`Periode "${deletedYear}" berhasil dihapus.`)
  itemToDelete.value = null
  isDeleteModalOpen.value = false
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
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <CalendarCheck class="w-6 h-6 text-info" />
            Master Tahun Ajaran
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Arsip periode akademik dan tahun ajaran aktif.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
            <template #icon-left>
              <Plus class="w-4 h-4" />
            </template>
            Tambah Tahun Ajaran
          </BaseButton>
        </div>
      </div>

      <!-- Active Banner Card -->
      <div class="p-5 rounded-2xl bg-info/10 border border-info/30 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-info text-info-content flex items-center justify-center font-bold shrink-0">
            <CalendarCheck class="w-6 h-6" />
          </div>
          <div>
            <span class="text-xs text-base-content/60 font-semibold block uppercase tracking-wider">Periode Aktif Saat Ini</span>
            <span class="text-xl sm:text-2xl font-black text-base-content">Tahun Ajaran 2026/2027 (Semester Ganjil)</span>
          </div>
        </div>
        <BaseBadge variant="info" size="sm">SEDANG BERJALAN</BaseBadge>
      </div>

      <!-- Table Card -->
      <BaseCard no-padding>
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="columns"
            :items="tahunList"
          >
            <template #cell-status="{ value }">
              <BaseBadge
                :variant="value === 'AKTIF' ? 'success' : value === 'MENDATANG' ? 'info' : 'neutral'"
                size="sm"
              >
                {{ value }}
              </BaseBadge>
            </template>

            <!-- Actions Slot: Jadikan Aktif, Ubah, Hapus -->
            <template #actions="{ item, index }">
              <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
                <button
                  tabindex="0"
                  type="button"
                  class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                  title="Menu Aksi Periode"
                >
                  <span class="leading-none select-none">Aksi</span>
                  <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                </button>
                <ul
                  tabindex="0"
                  class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-48 border border-base-200 text-xs space-y-0.5 my-1"
                >
                  <li v-if="item.status !== 'AKTIF'">
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-success hover:bg-success/10 rounded-xl transition-colors"
                      @click="setActiveTahun(item)"
                    >
                      <CheckCircle2 class="w-4 h-4 text-success shrink-0" />
                      <span>Set Aktif</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="handleOpenEdit(item)"
                    >
                      <Edit class="w-4 h-4 text-warning shrink-0" />
                      <span>Edit Periode</span>
                    </button>
                  </li>
                  <li v-if="item.status !== 'AKTIF'" class="border-t border-base-200 my-1"></li>
                  <li v-if="item.status !== 'AKTIF'">
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                      @click.stop="promptDelete(item)"
                    >
                      <Trash2 class="w-4 h-4 text-error shrink-0" />
                      <span>Hapus Periode</span>
                    </button>
                  </li>
                </ul>
              </div>
            </template>
          </BaseTable>
        </div>
      </BaseCard>
    </template>

    <!-- ==================== VIEW 2: DEDICATED FORM VIEW MODE (NO POPUP) ==================== -->
    <template v-else-if="viewMode === 'form'">
      <!-- Form Navigation Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><a class="cursor-pointer" @click="handleCancel">Tahun Ajaran</a></li>
              <li class="font-semibold text-primary">
                {{ isEdit ? 'Ubah Periode' : 'Tambah Periode Baru' }}
              </li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <CalendarCheck class="w-6 h-6 text-info" />
            {{ isEdit ? `Ubah Periode: ${form.tahun} (${form.semester})` : 'Tambah Periode Akademik Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Atur rentang semester dan periode akademik aktif.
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

      <!-- Main Form Card (Full-width, Consistent) -->
      <div class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-2xl overflow-hidden">
        <div class="p-6 sm:p-8 space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="font-bold text-base text-base-content flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-primary"></span>
              Jadwal & Penetapan Periode
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Tentukan nama tahun ajaran dan batas awal serta akhir semester.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Tahun Ajaran -->
            <div>
              <BaseInput
                v-model="form.tahun"
                label="Format Tahun Ajaran *"
                placeholder="Contoh: 2027/2028"
                required
              />
            </div>

            <!-- Semester -->
            <div>
              <BaseSelect
                v-model="form.semester"
                label="Semester *"
                :options="semesterOptions"
                required
              />
            </div>

            <!-- Tanggal Mulai -->
            <div>
              <BaseInput
                v-model="form.tanggal_mulai"
                label="Tanggal / Bulan Mulai"
                placeholder="Contoh: 15 Juli 2027"
              />
            </div>

            <!-- Tanggal Selesai -->
            <div>
              <BaseInput
                v-model="form.tanggal_selesai"
                label="Tanggal / Bulan Selesai"
                placeholder="Contoh: 20 Desember 2027"
              />
            </div>

            <!-- Status Periode -->
            <div class="md:col-span-2">
              <BaseSelect
                v-model="form.status"
                label="Status Periode *"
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
              @click="handleSaveTahun"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan' : 'Simpan Tahun Ajaran' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Delete Confirmation Modal (Focused & Clean) -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Tahun Ajaran"
      max-width="md"
      @close="cancelDelete"
    >
      <div v-if="itemToDelete" class="space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Trash2 class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-base text-base-content">Hapus Tahun Ajaran?</h4>
            <p class="text-sm text-base-content/70 mt-1">
              Apakah Anda yakin ingin menghapus periode <strong>{{ itemToDelete.tahun }} ({{ itemToDelete.semester }})</strong>?
            </p>
            <p class="text-xs text-error/90 font-medium mt-1">
              Data kalender akademik periode ini akan dihapus dari sistem.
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
            Ya, Hapus Periode
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>
