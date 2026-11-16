<script setup>
import { ref } from 'vue'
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
  UserCheck,
  UserX,
  GraduationCap,
  ArrowRightLeft,
  Plus,
  ArrowRight,
  Filter,
  CheckCircle2,
  Edit,
  Trash2,
  ChevronDown,
  ArrowLeft,
  Save,
} from 'lucide-vue-next'

const router = useRouter()

// Status Summary Dataset (Matches 301 Aktif, 196 Lulus, 37 Keluar)
const statusSummary = [
  { status: 'AKTIF', label: 'Santri Aktif Mukim', count: 301, badge: 'success', icon: UserCheck, desc: 'Santri aktif belajar dan menetap di asrama pondok' },
  { status: 'LULUS', label: 'Alumni Lulus', count: 196, badge: 'info', icon: GraduationCap, desc: 'Santri yang telah tamat pendidikan tingkat MTs & MA' },
  { status: 'MUTASI_KELUAR', label: 'Santri Keluar (Mutasi)', count: 37, badge: 'neutral', icon: UserX, desc: 'Santri pindah sekolah keluar dengan surat resmi' },
]

// Status records
const statusRecords = ref([
  { id: 'st-01', nis: '2026001', nama: 'Ahmad Fauzan Pratama', rombel: 'X-IPA', status_awal: 'MENUNGGU', status_sekarang: 'AKTIF', tanggal: '15 Juli 2026', nomor_sk: 'SK-DIR/081/2026' },
  { id: 'st-02', nis: '2024089', nama: 'Dimas Aditya Nugroho', rombel: 'XI-IPS', status_awal: 'AKTIF', status_sekarang: 'MUTASI_KELUAR', tanggal: '15 Jan 2026', nomor_sk: '421.3/088/PONDOK/2026' },
  { id: 'st-03', nis: '2023012', nama: 'Zulfikar Ali Murtadha', rombel: 'XII-IPA', status_awal: 'AKTIF', status_sekarang: 'LULUS', tanggal: '20 Juni 2026', nomor_sk: 'SK-LULUS/099/2026' },
  { id: 'st-04', nis: '2026002', nama: 'Siti Nabila Azzahra', rombel: 'X-IPA', status_awal: 'MENUNGGU', status_sekarang: 'AKTIF', tanggal: '15 Juli 2026', nomor_sk: 'SK-DIR/082/2026' },
  { id: 'st-05', nis: '2024045', nama: 'Rian Syahputra', rombel: 'XI-IPA', status_awal: 'AKTIF', status_sekarang: 'MUTASI_KELUAR', tanggal: '10 Feb 2026', nomor_sk: '421.3/014/PONDOK/2026' },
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
  { key: 'nis', label: 'No. Induk (NIS)', class: 'font-mono font-bold whitespace-nowrap min-w-[120px]' },
  { key: 'nama', label: 'Nama Santri', class: 'font-bold whitespace-nowrap min-w-[180px]' },
  { key: 'rombel', label: 'Kelas / Jenjang', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'status_awal', label: 'Status Awal', class: 'whitespace-nowrap min-w-[110px]' },
  { key: 'status_sekarang', label: 'Status Sekarang', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'tanggal', label: 'Tanggal SK / Mutasi', class: 'whitespace-nowrap min-w-[140px]' },
  { key: 'nomor_sk', label: 'No. Surat Keputusan', class: 'font-mono whitespace-nowrap min-w-[160px]' },
]

// Form State
const form = ref({
  nis: '',
  nama: '',
  rombel: 'Sifir Awal A PA',
  status_awal: 'AKTIF',
  status_sekarang: 'MUTASI_KELUAR',
  nomor_sk: '',
  tanggal: 'Hari ini',
})

const statusOptions = [
  { label: 'Aktif Belajar di Pondok', value: 'AKTIF' },
  { label: 'Mutasi Keluar (Pindah Lembaga)', value: 'MUTASI_KELUAR' },
  { label: 'Alumni Lulus / Tamat', value: 'LULUS' },
]

const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    nis: '',
    nama: '',
    rombel: 'Sifir Awal A PA',
    status_awal: 'AKTIF',
    status_sekarang: 'MUTASI_KELUAR',
    nomor_sk: '',
    tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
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
    nis: item.nis,
    nama: item.nama,
    rombel: item.rombel,
    status_awal: item.status_awal,
    status_sekarang: item.status_sekarang,
    nomor_sk: item.nomor_sk,
    tanggal: item.tanggal,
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
const handleSaveStatus = () => {
  if (!form.value.nama) return
  isSubmitting.value = true

  setTimeout(() => {
    if (isEdit.value && currentEditId.value) {
      const idx = statusRecords.value.findIndex((s) => s.id === currentEditId.value)
      if (idx !== -1) {
        statusRecords.value[idx] = {
          ...statusRecords.value[idx],
          ...form.value,
        }
        showNotification(`Penetapan status untuk "${form.value.nama}" berhasil diperbarui.`)
      }
    } else {
      statusRecords.value.unshift({
        id: `st-${Date.now()}`,
        ...form.value,
      })
      showNotification(`Penetapan status untuk "${form.value.nama}" berhasil dicatat.`)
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
  statusRecords.value = statusRecords.value.filter((s) => s.id !== itemToDelete.value.id)
  showNotification(`Data penetapan status "${deletedName}" berhasil dihapus.`)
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
            <ArrowRightLeft class="w-6 h-6 text-primary" />
            Set Data - Status Santri
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Penetapan status santri aktif, mutasi, dan alumni.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton
            variant="outline"
            size="sm"
            @click="router.push('/modules/buku-induk/data-pokok/mutasi')"
          >
            Riwayat Mutasi Lengkap
          </BaseButton>

          <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
            <template #icon-left>
              <Plus class="w-4 h-4" />
            </template>
            Ubah Status Santri
          </BaseButton>
        </div>
      </div>

      <!-- 3 Core Status Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          v-for="item in statusSummary"
          :key="item.status"
          class="rounded-2xl p-5 bg-base-100 border border-base-300 shadow-sm flex items-center justify-between cursor-pointer hover:border-primary/50 hover:shadow-md hover:-translate-y-0.5 transition-all"
          @click="router.push({ path: '/modules/buku-induk/data-pokok/list', query: { status: item.status } })"
        >
          <div class="space-y-1">
            <span class="text-xs text-base-content/60 font-medium block uppercase tracking-wider">{{ item.label }}</span>
            <span class="text-3xl font-black text-base-content">{{ item.count }} Santri</span>
            <p class="text-[11px] text-base-content/60 pt-1">{{ item.desc }}</p>
          </div>
          <div class="w-12 h-12 rounded-2xl bg-base-200/80 flex items-center justify-center flex-shrink-0 text-primary">
            <component :is="item.icon" class="w-6 h-6" />
          </div>
        </div>
      </div>

      <!-- Table of Status Updates -->
      <BaseCard
        title="Riwayat Status Santri"
        subtitle="Riwayat penetapan status dan mutasi santri."
      >
        <BaseTable
          :columns="columns"
          :items="statusRecords"
          paginated
          :page-size="10"
          :page-size-options="[5, 10, 20]"
        >
            <template #cell-status_sekarang="{ value }">
              <BaseBadge
                :variant="value === 'AKTIF' ? 'success' : value === 'LULUS' ? 'info' : 'warning'"
                size="xs"
              >
                {{ value }}
              </BaseBadge>
            </template>

            <!-- Actions Slot: Ubah, Hapus -->
            <template #actions="{ item, index }">
              <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
                <button
                  tabindex="0"
                  type="button"
                  class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                  title="Menu Aksi Status"
                >
                  <span class="leading-none select-none">Aksi</span>
                  <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                </button>
                <ul
                  tabindex="0"
                  class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-44 border border-base-200 text-xs space-y-0.5 my-1"
                >
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="handleOpenEdit(item)"
                    >
                      <Edit class="w-4 h-4 text-warning shrink-0" />
                      <span>Edit Status</span>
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
                      <span>Hapus Status</span>
                    </button>
                  </li>
                </ul>
              </div>
            </template>
          </BaseTable>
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
              <li><a class="cursor-pointer" @click="handleCancel">Status Santri</a></li>
              <li class="font-semibold text-primary">
                {{ isEdit ? 'Ubah Status Santri' : 'Penetapan Status Santri' }}
              </li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <ArrowRightLeft class="w-6 h-6 text-primary" />
            {{ isEdit ? `Ubah Rekam Status: ${form.nama}` : 'Penetapan Status Baru Santri' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Pencatatan surat keputusan status dan mutasi santri.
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
              Identitas & Surat Ketetapan
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Pilih santri yang mengalami perubahan status keaktifan di pondok.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Nama Santri -->
            <div>
              <BaseInput
                v-model="form.nama"
                label="Nama Lengkap Santri *"
                placeholder="Contoh: Ahmad Fauzan Pratama"
                required
              />
            </div>

            <!-- NIS -->
            <div>
              <BaseInput
                v-model="form.nis"
                label="Nomor Induk Santri (NIS)"
                placeholder="Contoh: 2026001"
              />
            </div>

            <!-- Status Baru -->
            <div>
              <BaseSelect
                v-model="form.status_sekarang"
                label="Status Baru yang Ditetapkan *"
                :options="statusOptions"
                required
              />
            </div>

            <!-- Kelas / Jenjang -->
            <div>
              <BaseInput
                v-model="form.rombel"
                label="Kelas Madin / Jenjang"
                placeholder="Contoh: Sifir Awal A PA"
              />
            </div>

            <!-- Nomor SK -->
            <div>
              <BaseInput
                v-model="form.nomor_sk"
                label="Nomor SK / Surat Pindah"
                placeholder="Contoh: SK-DIR/081/2026"
              />
            </div>

            <!-- Tanggal SK -->
            <div>
              <BaseInput
                v-model="form.tanggal"
                label="Tanggal Penetapan SK"
                placeholder="Contoh: 15 Juli 2026"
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
              @click="handleSaveStatus"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan' : 'Simpan Status Baru' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Delete Confirmation Modal (Focused & Clean) -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Rekam Status"
      max-width="md"
      @close="cancelDelete"
    >
      <div v-if="itemToDelete" class="space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Trash2 class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-base text-base-content">Hapus Rekam Status?</h4>
            <p class="text-sm text-base-content/70 mt-1">
              Apakah Anda yakin ingin menghapus data rekam status santri <strong>{{ itemToDelete.nama }}</strong>?
            </p>
            <p class="text-xs text-error/90 font-medium mt-1">
              Data riwayat perubahan status ini akan dihapus dari arsip buku induk.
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
            Ya, Hapus Rekam
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>
