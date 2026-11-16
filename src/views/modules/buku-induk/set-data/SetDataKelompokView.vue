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
  Search,
  Eye,
  UserCheck,
  UserX,
  AlertCircle,
  Inbox,
  Building,
  ChevronDown,
} from 'lucide-vue-next'
import { bukuIndukService } from '@/services/bukuIndukService'

const router = useRouter()

const kelompokList = ref([
  { id: 'kp-01', tipe: 'ASRAMA', nama_kelompok: 'Komplek Al-Fattah / Kamar A.01', gedung: 'Asrama Putra Al-Fattah Lt. 1', pembina: 'Ustadz Zainal Abidin, S.Ag.', kapasitas: 12, terisi: 2 },
  { id: 'kp-02', tipe: 'ASRAMA', nama_kelompok: 'Komplek Al-Fattah / Kamar A.02', gedung: 'Asrama Putra Al-Fattah Lt. 1', pembina: 'Ustadz Zainal Abidin, S.Ag.', kapasitas: 12, terisi: 1 },
  { id: 'kp-03', tipe: 'ASRAMA', nama_kelompok: 'Komplek Al-Ghazali / Kamar B.01', gedung: 'Asrama Putra Al-Ghazali Lt. 1', pembina: 'Ustadz Hasan Basri, Lc.', kapasitas: 12, terisi: 2 },
  { id: 'kp-04', tipe: 'ASRAMA', nama_kelompok: 'Komplek Al-Ghazali / Kamar B.02', gedung: 'Asrama Putra Al-Ghazali Lt. 2', pembina: 'Ustadz Hasan Basri, Lc.', kapasitas: 12, terisi: 2 },
  { id: 'kp-05', tipe: 'ASRAMA', nama_kelompok: 'Komplek Khadijah / Kamar D.01', gedung: 'Asrama Putri Khadijah Lt. 1', pembina: 'Ustadzah Fatimah, M.Pd.', kapasitas: 12, terisi: 2 },
  { id: 'kp-06', tipe: 'ASRAMA', nama_kelompok: 'Komplek Khadijah / Kamar D.02', gedung: 'Asrama Putri Khadijah Lt. 2', pembina: 'Ustadzah Fatimah, M.Pd.', kapasitas: 12, terisi: 2 },
  { id: 'kp-07', tipe: 'ASRAMA', nama_kelompok: 'Komplek Aisyah / Kamar E.01', gedung: 'Asrama Putri Aisyah Lt. 1', pembina: 'Ustadzah Aminah, S.Pd.I.', kapasitas: 12, terisi: 1 },
  { id: 'kp-08', tipe: 'ASRAMA', nama_kelompok: 'Komplek Aisyah / Kamar E.02', gedung: 'Asrama Putri Aisyah Lt. 2', pembina: 'Ustadzah Aminah, S.Pd.I.', kapasitas: 12, terisi: 1 },
])

// View Mode: 'list' | 'form' | 'roster'
const viewMode = ref('list')
const isEdit = ref(false)
const currentEditId = ref(null)

// Toast & Delete States
const notificationMessage = ref('')
const itemToDelete = ref(null)
const isDeleteModalOpen = ref(false)

const showNotification = (msg) => {
  notificationMessage.value = msg
  setTimeout(() => {
    notificationMessage.value = ''
  }, 3500)
}

const columns = [
  { key: 'nama_kelompok', label: 'Nama Kamar / Gedung', class: 'font-bold whitespace-nowrap min-w-[170px]' },
  { key: 'tipe', label: 'Jenis Alokasi', class: 'whitespace-nowrap min-w-[110px]' },
  { key: 'pembina', label: 'Musyrif / Pembina', class: 'whitespace-nowrap min-w-[150px]' },
  { key: 'terisi', label: 'Penghuni', class: 'whitespace-nowrap min-w-[100px]' },
  { key: 'status', label: 'Status Kuota', class: 'whitespace-nowrap min-w-[90px]' },
]

// Form State
const form = ref({
  tipe: 'ASRAMA',
  nama_kelompok: '',
  pembina: '',
  kapasitas: 12,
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
    kapasitas: 12,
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
        showNotification(`Kelompok kamar "${form.value.nama_kelompok}" berhasil diperbarui.`)
      }
    } else {
      kelompokList.value.push({
        id: `kp-${Date.now()}`,
        ...form.value,
        terisi: 0,
      })
      showNotification(`Kelompok kamar "${form.value.nama_kelompok}" berhasil ditambahkan.`)
    }
    isSubmitting.value = false
    viewMode.value = 'list'
  }, 250)
}

// Delete Confirmation Modal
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
  showNotification(`Kelompok kamar "${deletedName}" berhasil dihapus.`)
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}

// Roster santri kamar integration
const selectedKelompok = ref(null)
const kelompokRoster = ref([])
const loadingRoster = ref(false)

const rosterColumns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold whitespace-nowrap min-w-[90px]' },
  { key: 'nama_lengkap', label: 'Nama Santri', class: 'font-bold whitespace-nowrap min-w-[170px]' },
  { key: 'jenis_kelamin', label: 'Gender', class: 'whitespace-nowrap min-w-[70px]' },
  { key: 'kelas_madin', label: 'Kelas Madin', class: 'whitespace-nowrap min-w-[110px]' },
  { key: 'desa', label: 'Asal Daerah', class: 'whitespace-nowrap min-w-[120px]' },
  { key: 'status', label: 'Status', class: 'whitespace-nowrap min-w-[80px]' },
]

// Load enrolled santri for selected kelompok/kamar
const loadKelompokRoster = async (kelompokNama) => {
  loadingRoster.value = true
  try {
    const res = await bukuIndukService.getAll()
    const all = res.data || []
    kelompokRoster.value = all.filter(
      (s) =>
        s.kamar_pondok === kelompokNama ||
        (s.kelompok_belajar && s.kelompok_belajar === kelompokNama)
    )
    // Synchronize local count
    const idx = kelompokList.value.findIndex((k) => k.nama_kelompok === kelompokNama)
    if (idx !== -1) {
      kelompokList.value[idx].terisi = kelompokRoster.value.length
    }
  } catch (err) {
    console.error('Gagal memuat roster kelompok kamar:', err)
  } finally {
    loadingRoster.value = false
  }
}

const openRosterKelompok = async (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  selectedKelompok.value = item
  viewMode.value = 'roster'
  window.scrollTo({ top: 0, behavior: 'smooth' })
  await loadKelompokRoster(item.nama_kelompok)
}

const backToKelompokList = () => {
  viewMode.value = 'list'
  selectedKelompok.value = null
}

// Modal: Tambah Santri dari Master Data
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
  if (!selectedKelompok.value) return list

  if (filterOnlyUnassigned.value) {
    list = list.filter((s) => s.kamar_pondok !== selectedKelompok.value.nama_kelompok)
  }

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

// Save enrollment to room in Master Data
const handleSaveSantriToKelompok = async () => {
  if (!selectedKelompok.value || selectedSantriIds.value.length === 0) return
  isSavingEnrollment.value = true

  try {
    for (const santriId of selectedSantriIds.value) {
      await bukuIndukService.update(santriId, {
        kamar_pondok: selectedKelompok.value.nama_kelompok,
        status_mondok: 'Mondok (Santri Mukim)',
      })
    }

    showNotification(
      `${selectedSantriIds.value.length} santri berhasil dialokasikan ke "${selectedKelompok.value.nama_kelompok}".`
    )
    isAddSantriModalOpen.value = false
    selectedSantriIds.value = []
    await loadKelompokRoster(selectedKelompok.value.nama_kelompok)
  } catch (err) {
    console.error('Gagal menambahkan santri ke kamar:', err)
  } finally {
    isSavingEnrollment.value = false
  }
}

// Remove santri from this room
const removeSantriFromKelompok = async (santri) => {
  if (!selectedKelompok.value) return
  try {
    await bukuIndukService.update(santri.id, {
      kamar_pondok: '- (Santri Kalong)',
      status_mondok: 'Non-Mukim (Santri Kalong)',
    })
    showNotification(`Santri "${santri.nama_lengkap}" berhasil dilepas dari "${selectedKelompok.value.nama_kelompok}".`)
    await loadKelompokRoster(selectedKelompok.value.nama_kelompok)
  } catch (err) {
    console.error('Gagal melepas santri dari kamar:', err)
  }
}

// Initial count sync
onMounted(async () => {
  try {
    const res = await bukuIndukService.getAll()
    const allSantri = res.data || []
    kelompokList.value.forEach((k) => {
      const count = allSantri.filter((s) => s.kamar_pondok === k.nama_kelompok).length
      if (count > 0) {
        k.terisi = count
      }
    })
  } catch (err) {
    console.error('Initial sync:', err)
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

    <!-- ==================== VIEW 1: LIST TABLE MODE ==================== -->
    <template v-if="viewMode === 'list'">
      <!-- Top Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <Home class="w-6 h-6 text-primary" />
            Set Data - Kelompok Kamar
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Alokasi kamar dan kapasitas hunian asrama santri.
          </p>
        </div>

        <div class="flex items-center flex-wrap gap-2">
          <router-link to="/modules/buku-induk/master/kamar-asrama">
            <BaseButton variant="outline" size="sm">
              <template #icon-left>
                <Building class="w-4 h-4" />
              </template>
              Kelola Master Kamar Asrama
            </BaseButton>
          </router-link>

          <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
            <template #icon-left>
              <Plus class="w-4 h-4" />
            </template>
            Tambah Kelompok Kamar
          </BaseButton>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm">
          <span class="text-xs text-base-content/60">Santri Mukim di Asrama</span>
          <p class="text-2xl font-black text-primary mt-1">{{ kelompokList.reduce((acc, k) => acc + (k.terisi || 0), 0) }} Santri</p>
        </div>
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm">
          <span class="text-xs text-base-content/60">Total Unit Kamar Asrama</span>
          <p class="text-2xl font-black text-base-content mt-1">{{ kelompokList.length }} Unit Kamar</p>
        </div>
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm">
          <span class="text-xs text-base-content/60">Komplek Gedung</span>
          <p class="text-2xl font-black text-secondary mt-1">4 Komplek Asrama</p>
        </div>
      </div>

      <!-- Table of Groups -->
      <BaseCard
        title="Daftar Kelompok & Kamar Asrama"
        subtitle="Penempatan kamar santri dan ketersediaan ranjang."
      >
        <BaseTable
          :columns="columns"
          :items="kelompokList"
          paginated
          :page-size="10"
          :page-size-options="[5, 10, 20]"
        >
          <!-- Custom Cell Nama Kelompok (Clickable to Roster) -->
          <template #cell-nama_kelompok="{ value, item }">
            <button
              type="button"
              class="font-bold text-left text-base-content hover:text-primary transition-colors cursor-pointer"
              title="Klik untuk melihat & mengelola santri di kamar ini"
              @click="openRosterKelompok(item)"
            >
              {{ value }}
            </button>
          </template>

          <template #cell-tipe="{ value }">
            <BaseBadge :variant="value === 'ASRAMA' ? 'primary' : value === 'HALAQAH' ? 'secondary' : 'info'" size="sm">
              {{ value === 'ASRAMA' ? 'Kamar Asrama' : value === 'HALAQAH' ? 'Halaqah Tahfidz' : 'Kelompok Belajar' }}
            </BaseBadge>
          </template>

          <template #cell-terisi="{ value, item }">
            <span class="font-bold text-base-content">{{ value }}</span>
            <span class="text-xs text-base-content/60"> / {{ item.kapasitas }} santri</span>
          </template>

          <template #cell-status="{ item }">
            <BaseBadge
              :variant="item.terisi >= item.kapasitas ? 'error' : 'success'"
              size="sm"
            >
              {{ item.terisi >= item.kapasitas ? 'Penuh' : 'Tersedia' }}
            </BaseBadge>
          </template>

          <!-- Actions Slot: Kelola Santri, Ubah, Hapus -->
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
              <li><a class="cursor-pointer" @click="handleCancel">Kelompok Kamar</a></li>
              <li class="font-semibold text-primary">{{ isEdit ? 'Ubah Kamar' : 'Tambah Kamar' }}</li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content mt-1 flex items-center gap-2">
            <Home class="w-6 h-6 text-primary" />
            {{ isEdit ? 'Ubah Kelompok Kamar' : 'Tambah Kelompok Kamar Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65">
            Pengaturan kelompok kamar dan kapasitas hunian asrama santri.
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

      <!-- Main Form Card -->
      <div class="card bg-base-100 border border-base-300 shadow-sm">
        <div class="card-body p-6 space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="text-base font-bold text-base-content">Informasi Kamar & Pembina</h3>
            <p class="text-xs text-base-content/60">Lengkapi isian data kamar santri mukim.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseSelect
              v-model="form.tipe"
              label="Jenis Alokasi *"
              :options="tipeOptions"
              required
            />

            <BaseInput
              v-model="form.nama_kelompok"
              label="Nama Kamar / Identitas Asrama *"
              placeholder="Contoh: Komplek Al-Fattah / Kamar A.03"
              required
            />

            <BaseInput
              v-model="form.pembina"
              label="Ustadz Pembina / Musyrif Kamar *"
              placeholder="Contoh: Ustadz Zainal Abidin, S.Ag."
              required
            />

            <BaseInput
              v-model="form.kapasitas"
              type="number"
              label="Kapasitas Maksimal Ranjang *"
              placeholder="12"
              required
            />
          </div>

          <!-- Bottom Actions inside card (Single Save Button Standard) -->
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
              {{ isEdit ? 'Simpan Perubahan' : 'Simpan Data Kamar' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 3: DEDICATED ROSTER SANTRI IN KAMAR ==================== -->
    <template v-else-if="viewMode === 'roster' && selectedKelompok">
      <!-- Navigation Header -->
      <div class="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-3 border-b border-base-200">
        <div class="min-w-0 flex-1 space-y-1">
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60 py-0">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Set Data</span></li>
              <li><a class="cursor-pointer hover:underline" @click="backToKelompokList">Kelompok Kamar</a></li>
              <li class="font-semibold text-primary truncate max-w-[200px] sm:max-w-xs">{{ selectedKelompok.nama_kelompok }}</li>
            </ul>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-0.5">
            <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
              <Home class="w-6 h-6 text-primary shrink-0" />
              <span>{{ selectedKelompok.nama_kelompok }}</span>
            </h1>
            <BaseBadge variant="primary" size="sm" class="shrink-0">
              {{ selectedKelompok.tipe === 'ASRAMA' ? 'Kamar Asrama' : 'Kelompok' }}
            </BaseBadge>
          </div>
          <p class="text-xs sm:text-sm text-base-content/65">
            Musyrif: <strong>{{ selectedKelompok.pembina }}</strong> • Kapasitas: <strong>{{ selectedKelompok.kapasitas }} Santri</strong>
          </p>
        </div>

        <div class="flex items-center gap-2 flex-wrap shrink-0">
          <BaseButton variant="ghost" size="sm" @click="backToKelompokList">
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

      <!-- Quick Metrics -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Santri Menempati</span>
            <span class="text-xl font-black text-primary">{{ kelompokRoster.length }} Santri</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <Home class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Kapasitas Maksimal</span>
            <span class="text-xl font-black text-info">{{ selectedKelompok.kapasitas }} Ranjang</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Sisa Ranjang Kosong</span>
            <span class="text-xl font-black text-success">{{ Math.max(0, selectedKelompok.kapasitas - kelompokRoster.length) }} Ranjang</span>
          </div>
        </div>
      </div>

      <!-- Roster Santri Table Card -->
      <BaseCard
        title="Daftar Santri Penghuni"
        subtitle="Daftar santri mukim yang menempati unit kamar ini."
      >
        <BaseTable
          :columns="rosterColumns"
          :items="kelompokRoster"
          :loading="loadingRoster"
          searchable
          search-placeholder="Cari santri di kamar ini..."
          paginated
          :page-size="10"
          empty-text="Belum ada santri terdaftar di kelompok kamar ini. Klik 'Tambah Santri dari Master' untuk menambahkan santri."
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
                    @click="removeSantriFromKelompok(item)"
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
      :title="`Tambah Santri ke ${selectedKelompok?.nama_kelompok || 'Kamar'}`"
      max-width="2xl"
    >
      <div class="space-y-4">
        <p class="text-xs text-base-content/70">
          Pilih santri dari <strong>Master Data Buku Induk</strong> yang akan ditempatkan di kamar ini.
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
            (Kapasitas sisa: <strong>{{ Math.max(0, (selectedKelompok?.kapasitas || 12) - (kelompokRoster.length || 0)) }}</strong>)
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
            @click="handleSaveSantriToKelompok"
          >
            <template #icon-left>
              <UserCheck class="w-4 h-4" />
            </template>
            Tempatkan {{ selectedSantriIds.length }} Santri ke Kamar
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL: HAPUS KELOMPOK ==================== -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Kelompok Kamar"
      max-width="md"
    >
      <div class="space-y-3">
        <p class="text-sm text-base-content/80">
          Apakah Anda yakin ingin menghapus kelompok kamar <strong>"{{ itemToDelete?.nama_kelompok }}"</strong>?
        </p>
        <p class="text-xs text-error font-medium flex items-center gap-1.5">
          <AlertCircle class="w-4 h-4 shrink-0" />
          Tindakan ini akan menghapus kelompok kamar dari sistem.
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
            Ya, Hapus Kelompok
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
