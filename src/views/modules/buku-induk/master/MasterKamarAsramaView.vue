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
  Home,
  Plus,
  Search,
  Users,
  Edit,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  Save,
  Building,
  Eye,
  UserCheck,
  UserX,
  AlertCircle,
  Inbox,
} from 'lucide-vue-next'
import { bukuIndukService } from '@/services/bukuIndukService'

const router = useRouter()

// 12 Master Kamar Asrama Dataset
const kamarList = ref([
  {
    id: 'kmr-01',
    nama_kamar: 'Komplek Al-Fattah / Kamar A.01',
    gedung: 'Gedung Asrama Putra Al-Fattah Lt. 1',
    gender_group: 'PA',
    musyrif: 'Ustadz Zainal Abidin, S.Ag.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-02',
    nama_kamar: 'Komplek Al-Fattah / Kamar A.02',
    gedung: 'Gedung Asrama Putra Al-Fattah Lt. 1',
    gender_group: 'PA',
    musyrif: 'Ustadz Zainal Abidin, S.Ag.',
    kuota: 12,
    terisi: 1,
  },
  {
    id: 'kmr-03',
    nama_kamar: 'Komplek Al-Ghazali / Kamar B.01',
    gedung: 'Gedung Asrama Putra Al-Ghazali Lt. 1',
    gender_group: 'PA',
    musyrif: 'Ustadz Hasan Basri, Lc.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-04',
    nama_kamar: 'Komplek Al-Ghazali / Kamar B.02',
    gedung: 'Gedung Asrama Putra Al-Ghazali Lt. 2',
    gender_group: 'PA',
    musyrif: 'Ustadz Hasan Basri, Lc.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-05',
    nama_kamar: 'Komplek Ibnu Rusyd / Kamar C.01',
    gedung: 'Gedung Asrama Putra Ibnu Rusyd Lt. 1',
    gender_group: 'PA',
    musyrif: 'Ustadz Nur Hidayat, S.Pd.',
    kuota: 12,
    terisi: 1,
  },
  {
    id: 'kmr-06',
    nama_kamar: 'Komplek Ibnu Sina / Kamar C.02',
    gedung: 'Gedung Asrama Putra Ibnu Sina Lt. 2',
    gender_group: 'PA',
    musyrif: 'Ustadz Nur Hidayat, S.Pd.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-07',
    nama_kamar: 'Komplek Khadijah / Kamar D.01',
    gedung: 'Gedung Asrama Putri Khadijah Lt. 1',
    gender_group: 'PI',
    musyrif: 'Ustadzah Fatimah, M.Pd.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-08',
    nama_kamar: 'Komplek Khadijah / Kamar D.02',
    gedung: 'Gedung Asrama Putri Khadijah Lt. 2',
    gender_group: 'PI',
    musyrif: 'Ustadzah Fatimah, M.Pd.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-09',
    nama_kamar: 'Komplek Aisyah / Kamar E.01',
    gedung: 'Gedung Asrama Putri Aisyah Lt. 1',
    gender_group: 'PI',
    musyrif: 'Ustadzah Aminah, S.Pd.I.',
    kuota: 12,
    terisi: 1,
  },
  {
    id: 'kmr-10',
    nama_kamar: 'Komplek Aisyah / Kamar E.02',
    gedung: 'Gedung Asrama Putri Aisyah Lt. 2',
    gender_group: 'PI',
    musyrif: 'Ustadzah Aminah, S.Pd.I.',
    kuota: 12,
    terisi: 1,
  },
  {
    id: 'kmr-11',
    nama_kamar: 'Komplek Fatimah / Kamar F.01',
    gedung: 'Gedung Asrama Putri Fatimah Lt. 1',
    gender_group: 'PI',
    musyrif: 'Ustadzah Nurul Izzah, S.Si.',
    kuota: 12,
    terisi: 2,
  },
  {
    id: 'kmr-12',
    nama_kamar: 'Komplek Maryam / Kamar F.02',
    gedung: 'Gedung Asrama Putri Maryam Lt. 2',
    gender_group: 'PI',
    musyrif: 'Ustadzah Nurul Izzah, S.Si.',
    kuota: 12,
    terisi: 2,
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

// Search & Filter Tabs
const searchQuery = ref('')
const activeGenderTab = ref('SEMUA') // 'SEMUA' | 'PA' | 'PI'

const paKamarCount = computed(() => kamarList.value.filter((k) => k.gender_group === 'PA').length)
const piKamarCount = computed(() => kamarList.value.filter((k) => k.gender_group === 'PI').length)
const totalSantriMukim = computed(() => kamarList.value.reduce((acc, k) => acc + (k.terisi || 0), 0))

const filteredKamarList = computed(() => {
  return kamarList.value.filter((k) => {
    const matchGender = activeGenderTab.value === 'SEMUA' || k.gender_group === activeGenderTab.value
    const q = searchQuery.value.toLowerCase().trim()
    const matchSearch =
      !q ||
      k.nama_kamar.toLowerCase().includes(q) ||
      k.gedung.toLowerCase().includes(q) ||
      k.musyrif.toLowerCase().includes(q)
    return matchGender && matchSearch
  })
})

// Table Columns for Master Kamar
const columns = [
  { key: 'nama_kamar', label: 'Nama Kamar / Asrama', class: 'font-bold whitespace-nowrap min-w-[220px]' },
  { key: 'gedung', label: 'Komplek & Gedung', class: 'whitespace-nowrap min-w-[240px]' },
  { key: 'gender_group', label: 'Kelompok Santri', class: 'whitespace-nowrap min-w-[140px]' },
  { key: 'musyrif', label: 'Musyrif / Pembina Kamar', class: 'whitespace-nowrap min-w-[200px]' },
  { key: 'terisi', label: 'Penghuni / Kuota', class: 'font-bold whitespace-nowrap min-w-[150px]' },
  { key: 'kondisi', label: 'Kondisi Kamar', class: 'whitespace-nowrap min-w-[130px]' },
]

// Form State for CRUD Kamar
const form = ref({
  nama_kamar: '',
  gedung: '',
  gender_group: 'PA',
  musyrif: '',
  kuota: 12,
})

const genderOptions = [
  { label: '👦 Asrama Putra (PA)', value: 'PA' },
  { label: '👧 Asrama Putri (PI)', value: 'PI' },
]

const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    nama_kamar: '',
    gedung: '',
    gender_group: 'PA',
    musyrif: '',
    kuota: 12,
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
    nama_kamar: item.nama_kamar,
    gedung: item.gedung,
    gender_group: item.gender_group,
    musyrif: item.musyrif,
    kuota: item.kuota,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleCancelForm = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  viewMode.value = 'list'
  isEdit.value = false
  currentEditId.value = null
}

const isSubmitting = ref(false)
const handleSaveKamar = () => {
  if (!form.value.nama_kamar) return
  isSubmitting.value = true

  setTimeout(() => {
    if (isEdit.value && currentEditId.value) {
      const idx = kamarList.value.findIndex((k) => k.id === currentEditId.value)
      if (idx !== -1) {
        kamarList.value[idx] = {
          ...kamarList.value[idx],
          ...form.value,
        }
        showNotification(`Data kamar "${form.value.nama_kamar}" berhasil diperbarui.`)
      }
    } else {
      kamarList.value.push({
        id: `kmr-${Date.now()}`,
        ...form.value,
        terisi: 0,
      })
      showNotification(`Kamar "${form.value.nama_kamar}" berhasil ditambahkan ke master asrama.`)
    }
    isSubmitting.value = false
    viewMode.value = 'list'
  }, 250)
}

// Delete Kamar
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
  const deletedName = itemToDelete.value.nama_kamar
  kamarList.value = kamarList.value.filter((k) => k.id !== itemToDelete.value.id)
  showNotification(`Kamar "${deletedName}" berhasil dihapus dari master asrama.`)
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}

// ==================== ROSTER SANTRI IN KAMAR INTEGRATION ====================
const selectedKamar = ref(null)
const kamarRoster = ref([])
const loadingRoster = ref(false)

const rosterColumns = [
  { key: 'nomor_induk', label: 'NIS / No. Induk', class: 'font-mono text-xs font-bold whitespace-nowrap min-w-[120px]' },
  { key: 'nama_lengkap', label: 'Nama Lengkap Santri', class: 'font-bold whitespace-nowrap min-w-[220px]' },
  { key: 'jenis_kelamin', label: 'Gender', class: 'whitespace-nowrap min-w-[90px]' },
  { key: 'kelas_madin', label: 'Kelas Madin', class: 'whitespace-nowrap min-w-[150px]' },
  { key: 'desa', label: 'Asal Daerah', class: 'whitespace-nowrap min-w-[160px]' },
  { key: 'status', label: 'Status Santri', class: 'whitespace-nowrap min-w-[110px]' },
]

// Load enrolled santri for this kamar from Master Data Buku Induk
const loadKamarRoster = async (kamarNama) => {
  loadingRoster.value = true
  try {
    const res = await bukuIndukService.getAll()
    const all = res.data || []
    kamarRoster.value = all.filter(
      (s) => s.kamar_pondok === kamarNama || (s.asrama && s.asrama.includes(kamarNama))
    )
    // Synchronize local count with actual count in master data
    const idx = kamarList.value.findIndex((k) => k.nama_kamar === kamarNama)
    if (idx !== -1) {
      kamarList.value[idx].terisi = kamarRoster.value.length
    }
  } catch (err) {
    console.error('Gagal memuat roster kamar:', err)
  } finally {
    loadingRoster.value = false
  }
}

const openRosterKamar = async (kamar) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  selectedKamar.value = kamar
  viewMode.value = 'roster'
  window.scrollTo({ top: 0, behavior: 'smooth' })
  await loadKamarRoster(kamar.nama_kamar)
}

const backToKamarList = () => {
  viewMode.value = 'list'
  selectedKamar.value = null
}

// Modal: Tambah Santri dari Master Data ke Kamar Ini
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
  if (!selectedKamar.value) return list

  // Match gender (PA with L, PI with P)
  if (selectedKamar.value.gender_group === 'PA') {
    list = list.filter((s) => s.jenis_kelamin === 'L')
  } else if (selectedKamar.value.gender_group === 'PI') {
    list = list.filter((s) => s.jenis_kelamin === 'P')
  }

  // Filter students who are not yet in this room
  if (filterOnlyUnassigned.value) {
    list = list.filter((s) => s.kamar_pondok !== selectedKamar.value.nama_kamar)
  }

  // Search filter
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

// Enroll Selected Santri into this room in Master Data
const handleSaveSantriToKamar = async () => {
  if (!selectedKamar.value || selectedSantriIds.value.length === 0) return
  isSavingEnrollment.value = true

  try {
    for (const santriId of selectedSantriIds.value) {
      await bukuIndukService.update(santriId, {
        kamar_pondok: selectedKamar.value.nama_kamar,
        status_mondok: 'Mondok (Santri Mukim)',
      })
    }

    showNotification(
      `${selectedSantriIds.value.length} santri berhasil dialokasikan ke "${selectedKamar.value.nama_kamar}".`
    )
    isAddSantriModalOpen.value = false
    selectedSantriIds.value = []
    await loadKamarRoster(selectedKamar.value.nama_kamar)
  } catch (err) {
    console.error('Gagal menambahkan santri ke kamar:', err)
    showNotification('Terjadi kendala saat memperbarui kamar santri di master data.')
  } finally {
    isSavingEnrollment.value = false
  }
}

// Remove santri from this room in Master Data
const removeSantriFromKamar = async (santri) => {
  if (!selectedKamar.value) return
  try {
    await bukuIndukService.update(santri.id, {
      kamar_pondok: '- (Santri Kalong)',
      status_mondok: 'Non-Mukim (Santri Kalong)',
    })
    showNotification(`Santri "${santri.nama_lengkap}" berhasil dilepas dari "${selectedKamar.value.nama_kamar}".`)
    await loadKamarRoster(selectedKamar.value.nama_kamar)
  } catch (err) {
    console.error('Gagal melepas santri dari kamar:', err)
  }
}

// Synchronize initial room counts on component mount
onMounted(async () => {
  try {
    const res = await bukuIndukService.getAll()
    const allSantri = res.data || []
    kamarList.value.forEach((k) => {
      const count = allSantri.filter((s) => s.kamar_pondok === k.nama_kamar).length
      if (count > 0) {
        k.terisi = count
      }
    })
  } catch (err) {
    console.error('Initial room count sync:', err)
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
          <div class="flex items-center gap-2">
            <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
              <Home class="w-6 h-6 text-primary" />
              Master Kamar Asrama
            </h1>
            <span class="badge badge-primary badge-sm font-semibold">{{ kamarList.length }} Kamar</span>
          </div>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Manajemen master data kamar asrama pondok, kapasitas hunian, musyrif pendamping, dan alokasi penghuni santri.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
            <template #icon-left>
              <Plus class="w-4 h-4" />
            </template>
            Tambah Kamar Baru
          </BaseButton>
        </div>
      </div>

      <!-- Quick Metrics Summary Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Home class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Total Kamar</span>
            <span class="text-xl font-black text-primary">{{ kamarList.length }} Kamar</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <Building class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Asrama Putra (PA)</span>
            <span class="text-xl font-black text-info">{{ paKamarCount }} Kamar</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
            <Building class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Asrama Putri (PI)</span>
            <span class="text-xl font-black text-secondary">{{ piKamarCount }} Kamar</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Santri Terisi</span>
            <span class="text-xl font-black text-success">{{ totalSantriMukim }} Santri</span>
          </div>
        </div>
      </div>

      <!-- Filter Toolbar Card -->
      <BaseCard>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <!-- Gender Tab Buttons -->
          <div class="join bg-base-200/60 p-1 rounded-xl self-start border border-base-300">
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'SEMUA' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'SEMUA'"
            >
              Semua ({{ kamarList.length }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'PA' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'PA'"
            >
              👦 Putra PA ({{ paKamarCount }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'PI' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'PI'"
            >
              👧 Putri PI ({{ piKamarCount }})
            </button>
          </div>

          <!-- Search Input -->
          <div class="relative w-full sm:w-72">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari kamar, gedung, musyrif..."
              class="input input-sm input-bordered w-full pl-9 rounded-xl text-xs bg-base-100"
            />
          </div>
        </div>
      </BaseCard>

      <!-- Main Kamar Table Card -->
      <BaseCard no-padding>
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="columns"
            :items="filteredKamarList"
            paginated
            :page-size="10"
            :page-size-options="[5, 10, 20]"
          >
            <!-- Custom Cell Nama Kamar (Clickable to Roster) -->
            <template #cell-nama_kamar="{ value, item }">
              <button
                type="button"
                class="font-bold text-left text-base-content hover:text-primary transition-colors cursor-pointer"
                title="Klik untuk melihat & mengelola santri di kamar ini"
                @click="openRosterKamar(item)"
              >
                {{ value }}
              </button>
            </template>

            <!-- Custom Gender Group -->
            <template #cell-gender_group="{ value }">
              <span
                :class="[
                  'badge badge-sm font-bold text-xs',
                  value === 'PA'
                    ? 'badge-info text-info-content'
                    : 'badge-secondary text-secondary-content'
                ]"
              >
                {{ value === 'PA' ? '👦 Putra (PA)' : '👧 Putri (PI)' }}
              </span>
            </template>

            <!-- Custom Terisi -->
            <template #cell-terisi="{ value, item }">
              <div class="flex items-center gap-1.5">
                <span class="font-bold text-base-content">{{ value }}</span>
                <span class="text-xs text-base-content/60">/ {{ item.kuota }} santri</span>
              </div>
            </template>

            <!-- Custom Kondisi Kuota -->
            <template #cell-kondisi="{ item }">
              <BaseBadge
                :variant="item.terisi >= item.kuota ? 'error' : 'success'"
                size="xs"
              >
                {{ item.terisi >= item.kuota ? 'Penuh' : 'Tersedia' }}
              </BaseBadge>
            </template>

            <!-- Actions Slot: Kelola Santri, Ubah, Hapus -->
            <template #actions="{ item }">
              <div class="flex items-center justify-end gap-1.5 whitespace-nowrap">
                <!-- View & Manage Santri in Room -->
                <BaseButton
                  variant="ghost"
                  size="xs"
                  title="Kelola & Tambah Santri di Kamar Ini"
                  @click="openRosterKamar(item)"
                >
                  <template #icon-left>
                    <Users class="w-3.5 h-3.5 text-primary" />
                  </template>
                  Santri
                </BaseButton>

                <!-- Edit Button -->
                <BaseButton
                  variant="ghost"
                  size="xs"
                  title="Ubah Data Kamar"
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
                  title="Hapus Kamar Ini"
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

    <!-- ==================== VIEW 2: FORM TAMBAH / UBAH KAMAR ==================== -->
    <template v-else-if="viewMode === 'form'">
      <!-- Navigation Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-base-200">
        <div>
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><a class="cursor-pointer" @click="handleCancelForm">Kamar Asrama</a></li>
              <li class="font-semibold text-primary">{{ isEdit ? 'Ubah Kamar' : 'Tambah Kamar Baru' }}</li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content mt-1 flex items-center gap-2">
            <Home class="w-6 h-6 text-primary" />
            {{ isEdit ? 'Ubah Data Kamar Asrama' : 'Tambah Kamar Asrama Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65">
            {{ isEdit ? 'Perbarui informasi gedung, kapasitas, dan musyrif pendamping.' : 'Daftarkan unit kamar santri baru ke dalam master database pondok.' }}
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

      <!-- Form Card -->
      <div class="card bg-base-100 border border-base-300 shadow-sm">
        <div class="card-body p-6 space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="text-base font-bold text-base-content">Informasi Unit Kamar & Kapasitas</h3>
            <p class="text-xs text-base-content/60">Lengkapi data kamar asrama pondok berikut.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Nama Kamar -->
            <div class="md:col-span-2">
              <BaseInput
                v-model="form.nama_kamar"
                label="Nama Kamar / Identitas Asrama *"
                placeholder="Contoh: Komplek Al-Fattah / Kamar A.03"
                required
              />
            </div>

            <!-- Komplek / Gedung -->
            <div>
              <BaseInput
                v-model="form.gedung"
                label="Gedung & Lokasi Lantai *"
                placeholder="Contoh: Gedung Asrama Putra Al-Fattah Lt. 2"
                required
              />
            </div>

            <!-- Kelompok Gender -->
            <div>
              <BaseSelect
                v-model="form.gender_group"
                label="Kelompok Santri & Gender *"
                :options="genderOptions"
                required
              />
            </div>

            <!-- Musyrif / Pembina -->
            <div>
              <BaseInput
                v-model="form.musyrif"
                label="Musyrif / Pembina Kamar"
                placeholder="Contoh: Ustadz Zainal Abidin, S.Ag."
              />
            </div>

            <!-- Kuota Santri -->
            <div>
              <BaseInput
                v-model="form.kuota"
                type="number"
                label="Kapasitas Maksimal Ranjang / Santri"
                placeholder="12"
              />
            </div>
          </div>

          <!-- Bottom Actions inside card (Single Save Button Standard) -->
          <div class="pt-6 border-t border-base-200 flex items-center justify-end gap-3">
            <BaseButton variant="ghost" size="sm" @click="handleCancelForm">
              Batal
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              :loading="isSubmitting"
              @click="handleSaveKamar"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan Kamar' : 'Simpan Data Kamar' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== VIEW 3: DEDICATED ROSTER SANTRI IN KAMAR ==================== -->
    <template v-else-if="viewMode === 'roster' && selectedKamar">
      <!-- Navigation Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-base-200">
        <div>
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><a class="cursor-pointer" @click="backToKamarList">Kamar Asrama</a></li>
              <li class="font-semibold text-primary">Roster {{ selectedKamar.nama_kamar }}</li>
            </ul>
          </div>
          <div class="flex items-center gap-2 mt-1">
            <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
              <Home class="w-6 h-6 text-primary" />
              Daftar Santri Penghuni: {{ selectedKamar.nama_kamar }}
            </h1>
            <BaseBadge :variant="selectedKamar.gender_group === 'PA' ? 'info' : 'secondary'" size="sm">
              {{ selectedKamar.gender_group === 'PA' ? '👦 Putra' : '👧 Putri' }}
            </BaseBadge>
          </div>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Musyrif Pendamping: <strong>{{ selectedKamar.musyrif || '-' }}</strong> • Lokasi: <strong>{{ selectedKamar.gedung }}</strong>
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="backToKamarList">
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Kembali ke Daftar Kamar
          </BaseButton>

          <BaseButton variant="primary" size="sm" @click="openAddSantriModal">
            <template #icon-left>
              <UserCheck class="w-4 h-4" />
            </template>
            + Tambah Santri dari Master
          </BaseButton>
        </div>
      </div>

      <!-- Quick Metrics Cards for this Room -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Santri Menempati</span>
            <span class="text-xl font-black text-primary">{{ kamarRoster.length }} Santri</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <Home class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Kapasitas Maksimal</span>
            <span class="text-xl font-black text-info">{{ selectedKamar.kuota }} Ranjang</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Sisa Ranjang Kosong</span>
            <span class="text-xl font-black text-success">{{ Math.max(0, selectedKamar.kuota - kamarRoster.length) }} Ranjang</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
            <Building class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Komplek Gedung</span>
            <span class="text-xs font-bold text-base-content truncate block">{{ selectedKamar.gedung }}</span>
          </div>
        </div>
      </div>

      <!-- Roster Santri Table Card -->
      <BaseCard no-padding>
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="rosterColumns"
            :items="kamarRoster"
            :loading="loadingRoster"
            searchable
            search-placeholder="Cari santri di kamar ini..."
            paginated
            :page-size="10"
            empty-text="Belum ada santri terdaftar di kamar ini. Klik 'Tambah Santri dari Master' untuk mengalokasikan santri."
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
              <span
                :class="[
                  'badge badge-xs font-bold',
                  value === 'L' ? 'badge-info text-info-content' : 'badge-secondary text-secondary-content'
                ]"
              >
                {{ value === 'L' ? 'L (PA)' : 'P (PI)' }}
              </span>
            </template>

            <!-- Status Cell -->
            <template #cell-status="{ value }">
              <BaseBadge :variant="value === 'AKTIF' ? 'success' : 'neutral'" size="xs">
                {{ value || 'AKTIF' }}
              </BaseBadge>
            </template>

            <!-- Table Actions: Detail & Lepas dari Kamar -->
            <template #actions="{ item }">
              <div class="flex items-center justify-end gap-1.5 whitespace-nowrap">
                <BaseButton
                  variant="ghost"
                  size="xs"
                  title="Lihat Detail Profil Santri"
                  @click="router.push(`/modules/buku-induk/data-pokok/detail/${item.id}`)"
                >
                  <template #icon-left>
                    <Eye class="w-3.5 h-3.5 text-primary" />
                  </template>
                  Detail
                </BaseButton>

                <BaseButton
                  variant="ghost"
                  size="xs"
                  title="Keluarkan dari Kamar Ini"
                  class="text-error hover:bg-error/15"
                  @click="removeSantriFromKamar(item)"
                >
                  <template #icon-left>
                    <UserX class="w-3.5 h-3.5" />
                  </template>
                  Keluarkan
                </BaseButton>
              </div>
            </template>
          </BaseTable>
        </div>
      </BaseCard>
    </template>

    <!-- ==================== MODAL: TAMBAH SANTRI DARI MASTER DATA ==================== -->
    <BaseModal
      v-model="isAddSantriModalOpen"
      :title="`Tambah Santri ke ${selectedKamar?.nama_kamar || 'Kamar'}`"
      max-width="2xl"
    >
      <div class="space-y-4">
        <p class="text-xs text-base-content/70">
          Pilih santri dari <strong>Master Data Buku Induk</strong> yang akan ditempatkan di kamar ini. Santri terpilih akan otomatis diperbarui kamar pondoknya.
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
            (Kapasitas sisa: <strong>{{ Math.max(0, (selectedKamar?.kuota || 12) - (kamarRoster.length || 0)) }}</strong>)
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
              <span class="badge badge-xs" :class="santri.jenis_kelamin === 'L' ? 'badge-info' : 'badge-secondary'">
                {{ santri.jenis_kelamin === 'L' ? 'PA' : 'PI' }}
              </span>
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
            @click="handleSaveSantriToKamar"
          >
            <template #icon-left>
              <UserCheck class="w-4 h-4" />
            </template>
            Tempatkan {{ selectedSantriIds.length }} Santri ke Kamar
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL: HAPUS KAMAR ==================== -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Kamar Asrama"
      max-width="md"
    >
      <div class="space-y-3">
        <p class="text-sm text-base-content/80">
          Apakah Anda yakin ingin menghapus kamar <strong>"{{ itemToDelete?.nama_kamar }}"</strong>?
        </p>
        <p class="text-xs text-error font-medium flex items-center gap-1.5">
          <AlertCircle class="w-4 h-4 shrink-0" />
          Tindakan ini akan menghapus data kamar dari master asrama pondok.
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
            Ya, Hapus Kamar
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

