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
  Layers,
  Users,
  Home,
  School,
  CheckCircle2,
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  Save,
} from 'lucide-vue-next'

const kelompokList = ref([
  { id: 'kp-01', tipe: 'ASRAMA', nama_kelompok: 'Komplek Putra Al-Fattah (Kamar A.01 - A.06)', pembina: 'Ustadz Zainal Abidin, S.Ag.', kapasitas: 80, terisi: 75 },
  { id: 'kp-02', tipe: 'ASRAMA', nama_kelompok: 'Komplek Putra Al-Ghazali (Kamar B.01 - B.06)', pembina: 'Ustadz Hasan Basri, Lc.', kapasitas: 80, terisi: 76 },
  { id: 'kp-03', tipe: 'ASRAMA', nama_kelompok: 'Komplek Putri Khadijah (Kamar D.01 - D.06)', pembina: 'Ustadzah Fatimah, M.Pd.', kapasitas: 80, terisi: 74 },
  { id: 'kp-04', tipe: 'ASRAMA', nama_kelompok: 'Komplek Putri Aisyah (Kamar E.01 - E.06)', pembina: 'Ustadzah Aminah, S.Pd.I.', kapasitas: 80, terisi: 76 },
  { id: 'kp-05', tipe: 'KELOMPOK_BELAJAR', nama_kelompok: 'Kelompok Sifir Awal (Tahsin & Pegon)', pembina: 'Ustadz Nur Hidayat, S.Pd.', kapasitas: 30, terisi: 28 },
  { id: 'kp-06', tipe: 'HALAQAH', nama_kelompok: 'Halaqah Kitab Fathul Qorib & Jurumiyah', pembina: 'Ustadz Ahmad Dahlan, Lc.', kapasitas: 30, terisi: 26 },
  { id: 'kp-07', tipe: 'HALAQAH', nama_kelompok: 'Halaqah Tahfidzul Qur\'an Juz 1 - 10', pembina: 'Ustadz Muhammad Yusuf, S.Th.I.', kapasitas: 30, terisi: 24 },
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
  { key: 'nama_kelompok', label: 'Nama Kelompok / Asrama', class: 'font-bold whitespace-nowrap min-w-[200px]' },
  { key: 'tipe', label: 'Jenis Kelompok', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'pembina', label: 'Ustadz Pembina / Musyrif', class: 'whitespace-nowrap min-w-[180px]' },
  { key: 'terisi', label: 'Jumlah Santri Terdaftar', class: 'whitespace-nowrap min-w-[150px]' },
  { key: 'status', label: 'Kondisi Kuota', class: 'whitespace-nowrap min-w-[130px]' },
]

// Form State
const form = ref({
  tipe: 'ASRAMA',
  nama_kelompok: '',
  pembina: '',
  kapasitas: 40,
})

const tipeOptions = [
  { label: 'Asrama Pondok / Kamar Santri Mukim', value: 'ASRAMA' },
  { label: 'Halaqah Kitab / Tahfidzul Qur\'an', value: 'HALAQAH' },
  { label: 'Kelompok Bimbingan Belajar', value: 'KELOMPOK_BELAJAR' },
]

// Open Add Mode
const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    tipe: 'ASRAMA',
    nama_kelompok: '',
    pembina: '',
    kapasitas: 40,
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
    tipe: item.tipe,
    nama_kelompok: item.nama_kelompok,
    pembina: item.pembina,
    kapasitas: item.kapasitas,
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
const handleSaveKelompok = () => {
  if (!form.value.nama_kelompok) return
  isSubmitting.value = true

  setTimeout(() => {
    if (isEdit.value && currentEditId.value) {
      const idx = kelompokList.value.findIndex((k) => k.id === currentEditId.value)
      if (idx !== -1) {
        kelompokList.value[idx] = {
          ...kelompokList.value[idx],
          ...form.value,
        }
        showNotification(`Kelompok "${form.value.nama_kelompok}" berhasil diperbarui.`)
      }
    } else {
      kelompokList.value.push({
        id: `kp-${Date.now()}`,
        ...form.value,
        terisi: 0,
      })
      showNotification(`Kelompok "${form.value.nama_kelompok}" berhasil ditambahkan.`)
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
  const deletedName = itemToDelete.value.nama_kelompok
  kelompokList.value = kelompokList.value.filter((k) => k.id !== itemToDelete.value.id)
  showNotification(`Kelompok "${deletedName}" berhasil dihapus.`)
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
            <Layers class="w-6 h-6 text-primary" />
            Set Data - Kelompok Santri
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Penetapan asrama santri mukim, kamar santri, dan kelompok halaqah tahfidz. Total: <strong>301 Santri</strong>.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
            <template #icon-left>
              <Plus class="w-4 h-4" />
            </template>
            Tambah Kelompok Santri
          </BaseButton>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
          <span class="text-xs text-base-content/60">Santri Mukim di Asrama</span>
          <p class="text-2xl font-black text-primary mt-1">301 Santri (100%)</p>
        </div>
        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
          <span class="text-xs text-base-content/60">Gedung Asrama Putra & Putri</span>
          <p class="text-2xl font-black text-base-content mt-1">4 Komplek Asrama</p>
        </div>
        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
          <span class="text-xs text-base-content/60">Kelompok Halaqah</span>
          <p class="text-2xl font-black text-secondary mt-1">12 Kelompok</p>
        </div>
      </div>

      <!-- Table of Groups -->
      <BaseCard
        title="Daftar Pembagian Kelompok & Asrama Santri"
        subtitle="Data penempatan kamar santri dan halaqah tahfidz aktif"
        no-padding
      >
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="columns"
            :items="kelompokList"
            paginated
            :page-size="10"
            :page-size-options="[5, 10, 20]"
          >
            <template #cell-tipe="{ value }">
              <BaseBadge :variant="value === 'ASRAMA' ? 'primary' : value === 'HALAQAH' ? 'secondary' : 'info'" size="xs">
                {{ value === 'ASRAMA' ? 'Asrama / Kamar' : value === 'HALAQAH' ? 'Halaqah Tahfidz' : 'Kelompok Belajar' }}
              </BaseBadge>
            </template>

            <template #cell-terisi="{ value, item }">
              <span class="font-bold text-base-content">{{ value }}</span>
              <span class="text-xs text-base-content/60"> / {{ item.kapasitas }} santri</span>
            </template>

            <template #cell-status="{ item }">
              <BaseBadge
                :variant="item.terisi >= item.kapasitas ? 'error' : 'success'"
                size="xs"
              >
                {{ item.terisi >= item.kapasitas ? 'Penuh' : 'Tersedia' }}
              </BaseBadge>
            </template>

            <!-- Actions Slot: Ubah, Hapus -->
            <template #actions="{ item }">
              <div class="flex items-center justify-end gap-1">
                <!-- Edit Button -->
                <BaseButton
                  variant="ghost"
                  size="xs"
                  title="Ubah Kelompok"
                  @click="handleOpenEdit(item)"
                >
                  <template #icon-left>
                    <Edit class="w-3.5 h-3.5 text-warning" />
                  </template>
                  Ubah
                </BaseButton>

                <!-- Delete Button -->
                <BaseButton
                  variant="ghost"
                  size="xs"
                  title="Hapus Kelompok Ini"
                  class="text-error hover:bg-error/15"
                  @click.stop="promptDelete(item)"
                >
                  <template #icon-left>
                    <Trash2 class="w-3.5 h-3.5" />
                  </template>
                  Hapus
                </BaseButton>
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
              <li><span>Set Data</span></li>
              <li><a class="cursor-pointer" @click="handleCancel">Kelompok Santri</a></li>
              <li class="font-semibold text-primary">
                {{ isEdit ? 'Ubah Kelompok Santri' : 'Tambah Kelompok Baru' }}
              </li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <Layers class="w-6 h-6 text-primary" />
            {{ isEdit ? `Ubah: ${form.nama_kelompok}` : 'Tambah Kelompok / Kamar Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Tentukan pembagian kamar asrama atau halaqah kitab/tahfidz santri.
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
              Detail Kelompok Santri
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Tentukan jenis kelompok, nama komplek kamar, dan ustadz pembina.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Tipe Kelompok -->
            <div>
              <BaseSelect
                v-model="form.tipe"
                label="Jenis / Tipe Kelompok *"
                :options="tipeOptions"
                required
              />
            </div>

            <!-- Kapasitas -->
            <div>
              <BaseInput
                v-model="form.kapasitas"
                type="number"
                label="Kapasitas Maksimal Santri *"
                placeholder="40"
                required
              />
            </div>

            <!-- Nama Kelompok / Kamar -->
            <div class="md:col-span-2">
              <BaseInput
                v-model="form.nama_kelompok"
                label="Nama Kelompok / Kamar Asrama *"
                placeholder="Contoh: Komplek Putra Al-Kindi (Kamar A.01 - A.06) / Halaqah Tahfidz Juz 1-5"
                required
              />
            </div>

            <!-- Pembina / Musyrif -->
            <div class="md:col-span-2">
              <BaseInput
                v-model="form.pembina"
                label="Ustadz Pembina / Musyrif Pendamping"
                placeholder="Contoh: Ustadz Zainal Abidin, S.Ag."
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
              @click="handleSaveKelompok"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan' : 'Simpan Kelompok' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Delete Confirmation Modal (Focused & Clean) -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Kelompok / Asrama"
      max-width="md"
      @close="cancelDelete"
    >
      <div v-if="itemToDelete" class="space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Trash2 class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-base text-base-content">Hapus Kelompok / Asrama?</h4>
            <p class="text-sm text-base-content/70 mt-1">
              Apakah Anda yakin ingin menghapus <strong>{{ itemToDelete.nama_kelompok }}</strong>?
            </p>
            <p class="text-xs text-error/90 font-medium mt-1">
              Data penetapan kamar/kelompok santri pada unit ini akan dicabut.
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
            Ya, Hapus Kelompok
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>
