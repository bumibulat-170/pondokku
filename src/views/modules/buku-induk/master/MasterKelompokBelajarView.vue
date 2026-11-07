<script setup>
import { ref, computed } from 'vue'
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
  BookOpen,
  Plus,
  Users,
  Search,
  Eye,
  Edit,
  Trash2,
  School,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Save,
  RotateCcw,
} from 'lucide-vue-next'

const router = useRouter()

// 12 Kelas Madin resmi PP. Qomaruddin (Total: 301 Santri Terdistribusi) - No 'kode'
const kelasMadinList = ref([
  {
    id: 'km-01',
    nama: 'Sifir Awal A PA',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Hasan Basri, Lc.',
    kuota: 30,
    terisi: 26,
    ruangan: 'Gedung Madin Putra Lt. 1',
  },
  {
    id: 'km-02',
    nama: 'Sifir Awal B PI',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Nurul Izzah, S.Si.',
    kuota: 30,
    terisi: 25,
    ruangan: 'Gedung Madin Putri Lt. 1',
  },
  {
    id: 'km-03',
    nama: 'Sifir Tsani PA',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Nur Hidayat, S.Pd.',
    kuota: 30,
    terisi: 24,
    ruangan: 'Gedung Madin Putra Lt. 1',
  },
  {
    id: 'km-04',
    nama: 'Sifir Tsani PI',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Fatimah, M.Pd.',
    kuota: 30,
    terisi: 25,
    ruangan: 'Gedung Madin Putri Lt. 1',
  },
  {
    id: 'km-05',
    nama: '1 Ula A PA',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Zainal Abidin, S.Ag.',
    kuota: 30,
    terisi: 28,
    ruangan: 'Gedung Madin Putra Lt. 2',
  },
  {
    id: 'km-06',
    nama: '1 Ula B PI',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Aminah, S.Pd.I.',
    kuota: 30,
    terisi: 24,
    ruangan: 'Gedung Madin Putri Lt. 2',
  },
  {
    id: 'km-07',
    nama: '2 Ula PA',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz M. Yusuf, S.Th.I.',
    kuota: 30,
    terisi: 25,
    ruangan: 'Gedung Madin Putra Lt. 2',
  },
  {
    id: 'km-08',
    nama: '2 Ula PI',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Halimah, M.Ag.',
    kuota: 30,
    terisi: 24,
    ruangan: 'Gedung Madin Putri Lt. 2',
  },
  {
    id: 'km-09',
    nama: '1 Wustho PA',
    tingkat: 'Wustho (Tsanawiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Dahlan, Lc.',
    kuota: 30,
    terisi: 26,
    ruangan: 'Gedung Madin Putra Lt. 3',
  },
  {
    id: 'km-10',
    nama: '1 Wustho PI',
    tingkat: 'Wustho (Tsanawiyah)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Siti Maryam, M.Pd.',
    kuota: 30,
    terisi: 25,
    ruangan: 'Gedung Madin Putri Lt. 3',
  },
  {
    id: 'km-11',
    nama: '2 Wustho PA',
    tingkat: 'Wustho (Tsanawiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Syukri, M.A.',
    kuota: 30,
    terisi: 27,
    ruangan: 'Gedung Madin Putra Lt. 3',
  },
  {
    id: 'km-12',
    nama: '1 Ulya (Aliyah)',
    tingkat: 'Ulya (Aliyah)',
    gender_group: 'Campur',
    wali_kelas: 'Ustadz Bilal, M.Pd.',
    kuota: 30,
    terisi: 22,
    ruangan: 'Gedung Madin Utama Lt. 1',
  },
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

// Filter Gender Tab
const activeGenderTab = ref('SEMUA') // 'SEMUA' | 'PA' | 'PI'
const searchQuery = ref('')

const filteredKelasList = computed(() => {
  return kelasMadinList.value.filter((item) => {
    const matchGender =
      activeGenderTab.value === 'SEMUA' ||
      item.gender_group === activeGenderTab.value ||
      (activeGenderTab.value === 'PA' && item.gender_group === 'Campur') ||
      (activeGenderTab.value === 'PI' && item.gender_group === 'Campur')

    const q = searchQuery.value.toLowerCase().trim()
    const matchSearch =
      !q ||
      item.nama.toLowerCase().includes(q) ||
      item.wali_kelas.toLowerCase().includes(q) ||
      item.tingkat.toLowerCase().includes(q) ||
      item.ruangan.toLowerCase().includes(q)

    return matchGender && matchSearch
  })
})

const paCount = computed(() => kelasMadinList.value.filter((k) => k.gender_group === 'PA' || k.gender_group === 'Campur').length)
const piCount = computed(() => kelasMadinList.value.filter((k) => k.gender_group === 'PI' || k.gender_group === 'Campur').length)

// Columns (No 'kode' column as requested)
const columns = [
  { key: 'nama', label: 'Nama Kelas Madin', class: 'font-bold' },
  { key: 'tingkat', label: 'Tingkat / Marhalah' },
  { key: 'gender_group', label: 'Kelompok Santri' },
  { key: 'wali_kelas', label: 'Wali Kelas / Ustadz' },
  { key: 'terisi', label: 'Jumlah Santri', class: 'font-bold' },
  { key: 'ruangan', label: 'Ruang Belajar' },
]

// Form State (No 'kode' field)
const form = ref({
  nama: '',
  tingkat: 'Sifir (Persiapan)',
  gender_group: 'PA',
  wali_kelas: '',
  ruangan: '',
  kuota: 30,
})

const tingkatOptions = [
  { label: 'Sifir (I\'dadiyah / Persiapan)', value: 'Sifir (Persiapan)' },
  { label: 'Ula (Madrasah Ibtidaiyah)', value: 'Ula (Ibtidaiyah)' },
  { label: 'Wustho (Madrasah Tsanawiyah)', value: 'Wustho (Tsanawiyah)' },
  { label: 'Ulya (Madrasah Aliyah)', value: 'Ulya (Aliyah)' },
]

const genderOptions = [
  { label: '👦 Putra (PA)', value: 'PA' },
  { label: '👧 Putri (PI)', value: 'PI' },
  { label: '👥 Campur (PA & PI)', value: 'Campur' },
]

// Switch to Add Form Mode
const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    nama: '',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PA',
    wali_kelas: '',
    ruangan: '',
    kuota: 30,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Switch to Edit Form Mode
const handleOpenEdit = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = true
  currentEditId.value = item.id
  form.value = {
    nama: item.nama,
    tingkat: item.tingkat,
    gender_group: item.gender_group,
    wali_kelas: item.wali_kelas,
    ruangan: item.ruangan,
    kuota: item.kuota || 30,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Cancel Form
const handleCancelForm = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  viewMode.value = 'list'
  isEdit.value = false
  currentEditId.value = null
}

// Save Kelas (Create / Update)
const isSubmitting = ref(false)
const handleSaveKelas = () => {
  if (!form.value.nama) return
  isSubmitting.value = true

  setTimeout(() => {
    if (isEdit.value && currentEditId.value) {
      const idx = kelasMadinList.value.findIndex((k) => k.id === currentEditId.value)
      if (idx !== -1) {
        kelasMadinList.value[idx] = {
          ...kelasMadinList.value[idx],
          ...form.value,
        }
        showNotification(`Kelas Madin "${form.value.nama}" berhasil diperbarui.`)
      }
    } else {
      kelasMadinList.value.push({
        id: `km-${Date.now()}`,
        ...form.value,
        terisi: 0,
      })
      showNotification(`Kelas Madin "${form.value.nama}" berhasil ditambahkan.`)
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
  kelasMadinList.value = kelasMadinList.value.filter((k) => k.id !== itemToDelete.value.id)
  showNotification(`Kelas Madin "${deletedName}" berhasil dihapus.`)
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}

// Quick filter santri by kelas in Data Pokok
const viewSantriInKelas = (kelasName) => {
  router.push({
    path: '/modules/buku-induk/data-pokok/list',
    query: { q: kelasName },
  })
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
          <div class="flex items-center gap-2">
            <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
              <BookOpen class="w-6 h-6 text-primary" />
              Master Kelas Madin
            </h1>
            <span class="badge badge-primary badge-sm font-semibold">{{ kelasMadinList.length }} Kelas</span>
          </div>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Struktur jenjang Madrasah Diniyah (Sifir, Ula, Wustho, Ulya), pembagian kelompok santri (PA/PI), dan ustadz pengampu.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
            <template #icon-left>
              <Plus class="w-4 h-4" />
            </template>
            Tambah Kelas Baru
          </BaseButton>
        </div>
      </div>

      <!-- Quick Distribution Summary Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <School class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Total Kelas</span>
            <span class="text-xl font-black text-base-content">{{ kelasMadinList.length }} Kelas</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Kelas Putra (PA)</span>
            <span class="text-xl font-black text-info">{{ paCount }} Kelas</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Kelas Putri (PI)</span>
            <span class="text-xl font-black text-secondary">{{ piCount }} Kelas</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300 shadow-xs flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Total Santri</span>
            <span class="text-xl font-black text-success">301 Santri</span>
          </div>
        </div>
      </div>

      <!-- Filter Tabs & Search Bar -->
      <BaseCard>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <!-- Gender Category Tabs -->
          <div class="join bg-base-200/60 p-1 rounded-xl self-start border border-base-300">
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'SEMUA' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'SEMUA'"
            >
              Semua ({{ kelasMadinList.length }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'PA' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'PA'"
            >
              👦 Putra PA ({{ paCount }})
            </button>
            <button
              type="button"
              :class="['btn btn-xs rounded-lg px-3 font-semibold transition-all', activeGenderTab === 'PI' ? 'btn-primary shadow-xs' : 'btn-ghost text-base-content/70']"
              @click="activeGenderTab = 'PI'"
            >
              👧 Putri PI ({{ piCount }})
            </button>
          </div>

          <!-- Search Input -->
          <div class="relative w-full sm:w-72">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari kelas, wali kelas, marhalah..."
              class="input input-sm input-bordered w-full pl-9 rounded-xl text-xs bg-base-100"
            />
          </div>
        </div>
      </BaseCard>

      <!-- Main Kelas Table Card -->
      <BaseCard no-padding>
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="columns"
            :items="filteredKelasList"
            paginated
            :page-size="10"
            :page-size-options="[5, 10, 20]"
          >
            <!-- Custom Cell Nama (Clickable to Data Pokok) -->
            <template #cell-nama="{ value }">
              <button
                type="button"
                class="font-bold text-left text-base-content hover:text-primary transition-colors cursor-pointer"
                title="Klik untuk melihat daftar santri di kelas ini"
                @click="viewSantriInKelas(value)"
              >
                {{ value }}
              </button>
            </template>

            <!-- Custom Tingkat Badge -->
            <template #cell-tingkat="{ value }">
              <BaseBadge
                :variant="value.includes('Sifir') ? 'warning' : value.includes('Ula') ? 'primary' : value.includes('Wustho') ? 'info' : 'secondary'"
                size="xs"
              >
                {{ value }}
              </BaseBadge>
            </template>

            <!-- Custom Gender Group -->
            <template #cell-gender_group="{ value }">
              <span
                :class="[
                  'badge badge-sm font-bold text-xs',
                  value === 'PA'
                    ? 'badge-info text-info-content'
                    : value === 'PI'
                    ? 'badge-secondary text-secondary-content'
                    : 'badge-accent'
                ]"
              >
                {{ value === 'PA' ? '👦 Putra (PA)' : value === 'PI' ? '👧 Putri (PI)' : '👥 Campur' }}
              </span>
            </template>

            <!-- Custom Terisi -->
            <template #cell-terisi="{ value, item }">
              <div class="flex items-center gap-1.5">
                <span class="font-bold text-base-content">{{ value }}</span>
                <span class="text-xs text-base-content/60">/ {{ item.kuota }} santri</span>
              </div>
            </template>

            <!-- Actions Slot: Detail Santri, Ubah, Hapus -->
            <template #actions="{ item }">
              <div class="flex items-center justify-end gap-1">
                <!-- View Santri In Class -->
                <BaseButton
                  variant="ghost"
                  size="xs"
                  title="Lihat Daftar Santri di Kelas Ini"
                  @click="viewSantriInKelas(item.nama)"
                >
                  <template #icon-left>
                    <Eye class="w-3.5 h-3.5 text-primary" />
                  </template>
                  Santri
                </BaseButton>

                <!-- Edit Button -->
                <BaseButton
                  variant="ghost"
                  size="xs"
                  title="Ubah Data Kelas"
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
                  title="Hapus Kelas Ini"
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
              <li><span>Master</span></li>
              <li><a class="cursor-pointer" @click="handleCancelForm">Kelas Madin</a></li>
              <li class="font-semibold text-primary">
                {{ isEdit ? 'Ubah Data Kelas' : 'Tambah Kelas Baru' }}
              </li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <BookOpen class="w-6 h-6 text-primary" />
            {{ isEdit ? `Ubah Data: ${form.nama}` : 'Tambah Kelas Madin Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Formulir resmi struktur kelas Madrasah Diniyah tanpa kode kelas rumit.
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

      <!-- Main Form Card (Full-width, Beautiful, Consistent) -->
      <div class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-2xl overflow-hidden">
        <div class="p-6 sm:p-8 space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="font-bold text-base text-base-content flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-primary"></span>
              Informasi Utama Kelas Madin
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Masukkan nama kelas, marhalah tingkatan, dan pembagian gender santri.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Nama Kelas -->
            <div class="md:col-span-2">
              <BaseInput
                v-model="form.nama"
                label="Nama Kelas Madin *"
                placeholder="Contoh: Sifir Awal A PA / 1 Ula B PI / 1 Wustho PA"
                required
              />
            </div>

            <!-- Tingkat / Marhalah -->
            <div>
              <BaseSelect
                v-model="form.tingkat"
                label="Tingkat / Marhalah Madin *"
                :options="tingkatOptions"
                required
              />
            </div>

            <!-- Kelompok Santri -->
            <div>
              <BaseSelect
                v-model="form.gender_group"
                label="Kelompok Santri & Gender *"
                :options="genderOptions"
                required
              />
            </div>

            <!-- Wali Kelas / Ustadz Pengampu -->
            <div>
              <BaseInput
                v-model="form.wali_kelas"
                label="Wali Kelas / Ustadz Pengampu"
                placeholder="Contoh: Ustadz Hasan Basri, Lc."
              />
            </div>

            <!-- Ruang Belajar -->
            <div>
              <BaseInput
                v-model="form.ruangan"
                label="Ruang Belajar / Gedung"
                placeholder="Contoh: Gedung Madin Putra Lt. 1"
              />
            </div>

            <!-- Kuota Santri -->
            <div>
              <BaseInput
                v-model="form.kuota"
                type="number"
                label="Kapasitas / Kuota Maksimal Santri"
                placeholder="30"
              />
            </div>
          </div>

          <!-- Bottom Actions inside card -->
          <div class="pt-6 border-t border-base-200 flex items-center justify-end gap-3">
            <BaseButton variant="ghost" size="sm" @click="handleCancelForm">
              Batal
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              :loading="isSubmitting"
              @click="handleSaveKelas"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan Kelas' : 'Simpan Data Kelas' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Delete Confirmation Modal (Focused & Clean) -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Kelas Madin"
      max-width="md"
      @close="cancelDelete"
    >
      <div v-if="itemToDelete" class="space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Trash2 class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-base text-base-content">Hapus Kelas Madin?</h4>
            <p class="text-sm text-base-content/70 mt-1">
              Apakah Anda yakin ingin menghapus kelas <strong>{{ itemToDelete.nama }}</strong>?
            </p>
            <p class="text-xs text-error/90 font-medium mt-1">
              Data rombel dan distribusi santri pada kelas ini akan terpengaruh.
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
            Ya, Hapus Kelas
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>
