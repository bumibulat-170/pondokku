<script setup>
import { ref, computed, onMounted } from 'vue'
import { absensiService } from '@/services/absensiService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
  BaseInput,
  BaseSelect,
  BaseModal,
  BaseActionMenu,
} from '@/components/base'
import {
  School,
  Plus,
  Eye,
  Edit,
  Trash2,
  ArrowLeft,
  Save,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Search,
  Check,
  X,
  Users,
  SearchX,
  CheckSquare,
  Square,
} from 'lucide-vue-next'

// View Mode: 'list' | 'form' | 'detail' | 'alokasi' (Bebas dari popup modal)
const viewMode = ref('list')
const loading = ref(true)
const errorMsg = ref('')
const saving = ref(false)
const notification = ref('')

const kelasList = ref([])
const guruList = ref([])
const allSantri = ref([])

const searchQuery = ref('')
const genderFilter = ref('SEMUA')
const tingkatFilter = ref('SEMUA')

const selectedKelas = ref(null)
const isDeleteModalOpen = ref(false)
const itemToDelete = ref(null)

// State Alokasi Santri (Buku Induk)
const santriSearch = ref('')
const activeAlokasiTab = ref('semua') // 'semua' | 'terpilih' | 'belum_kelas'
const selectedSantriIds = ref([])
const savingRoster = ref(false)

const form = ref({
  id: '',
  nama: '',
  tingkat: 'Sifir Awal',
  gender: 'PA',
  wali_kelas: '',
  ampu_mapel: true,
  no_wa: '',
  kuota: 32,
  jumlah_excel: 0,
})

const genderOptions = [
  { label: 'Semua Rombel', value: 'SEMUA' },
  { label: 'Putra (PA)', value: 'PA' },
  { label: 'Putri (PI)', value: 'PI' },
]

const tingkatOptions = [
  { label: 'Semua Tingkat', value: 'SEMUA' },
  { label: 'Sifir Awal', value: 'Sifir Awal' },
  { label: 'Sifir Tsani', value: 'Sifir Tsani' },
  { label: 'Sifir Tsalis', value: 'Sifir Tsalis' },
  { label: 'Sifir Robi', value: 'Sifir Robi' },
  { label: 'Sifir Khomis', value: 'Sifir Khomis' },
  { label: 'Sifir Sadis', value: 'Sifir Sadis' },
  { label: 'Mahasiswa', value: 'Mahasiswa' },
]

const formGenderOptions = [
  { label: 'Putra (PA)', value: 'PA' },
  { label: 'Putri (PI)', value: 'PI' },
]

const formTingkatOptions = [
  { label: 'Sifir Awal', value: 'Sifir Awal' },
  { label: 'Sifir Tsani', value: 'Sifir Tsani' },
  { label: 'Sifir Tsalis', value: 'Sifir Tsalis' },
  { label: 'Sifir Robi', value: 'Sifir Robi' },
  { label: 'Sifir Khomis', value: 'Sifir Khomis' },
  { label: 'Sifir Sadis', value: 'Sifir Sadis' },
  { label: 'Mahasiswa', value: 'Mahasiswa' },
]

const guruOptions = computed(() =>
  guruList.value.map((g) => ({
    label: `${g.nama}${g.kode_guru ? ` (${g.kode_guru})` : ''}`,
    value: g.nama,
  }))
)

const tableColumns = [
  { key: 'nama', label: 'Nama Kelas Madin', class: 'font-bold' },
  { key: 'tingkat', label: 'Tingkat Sifir' },
  { key: 'gender', label: 'Rombel' },
  { key: 'wali_kelas', label: 'Wali Kelas' },
  { key: 'no_wa', label: 'Kontak WA' },
  { key: 'jumlah', label: 'Santri Terisi' },
]

const showToast = (msg) => {
  notification.value = msg
  setTimeout(() => {
    notification.value = ''
  }, 3500)
}

const loadData = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const [resKelas, resGuru, resSantri] = await Promise.all([
      absensiService.getMasterKelasMadin(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
      absensiService.getSantriBukuInduk({ status: 'AKTIF' }),
    ])
    kelasList.value = resKelas.data || []
    guruList.value = resGuru.data || []
    allSantri.value = resSantri.data || []
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat master kelas madin.'
  } finally {
    loading.value = false
  }
}

const filteredList = computed(() => {
  return kelasList.value.filter((k) => {
    if (genderFilter.value !== 'SEMUA' && k.gender !== genderFilter.value) return false
    if (tingkatFilter.value !== 'SEMUA' && k.tingkat !== tingkatFilter.value) return false
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase().trim()
      const matchNama = k.nama?.toLowerCase().includes(q)
      const matchWali = k.wali_kelas?.toLowerCase().includes(q)
      if (!matchNama && !matchWali) return false
    }
    return true
  })
})

const santriInSelectedKelas = computed(() => {
  if (!selectedKelas.value) return []
  return allSantri.value.filter((s) => s.kelas_madin === selectedKelas.value.nama)
})

const handleOpenCreate = () => {
  form.value = {
    id: '',
    nama: '',
    tingkat: 'Sifir Awal',
    gender: 'PA',
    wali_kelas: guruList.value[0]?.nama || '',
    ampu_mapel: true,
    no_wa: '',
    kuota: 32,
    jumlah_excel: 0,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenEdit = (item) => {
  form.value = {
    id: item.id,
    nama: item.nama,
    tingkat: item.tingkat,
    gender: item.gender,
    wali_kelas: item.wali_kelas,
    ampu_mapel: item.ampu_mapel ? 'YA' : 'TIDAK',
    no_wa: item.no_wa || '',
    kuota: Number(item.kuota) || 32,
    jumlah_excel: Number(item.jumlah_excel) || 0,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenDetail = (item) => {
  selectedKelas.value = item
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleSave = async () => {
  if (!form.value.nama) return
  saving.value = true
  try {
    await absensiService.saveMasterKelasMadin({
      ...form.value,
      ampu_mapel: form.value.ampu_mapel === 'YA' || form.value.ampu_mapel === true,
      kuota: Number(form.value.kuota) || 32,
    })
    await loadData()
    viewMode.value = 'list'
    showToast(`Data kelas "${form.value.nama}" berhasil disimpan.`)
  } finally {
    saving.value = false
  }
}

// Buka Alokasi Santri (Tampilan Halaman Kerja Bebas Popup)
const openAlokasiSantri = (item) => {
  selectedKelas.value = item
  santriSearch.value = ''
  activeAlokasiTab.value = 'semua'
  selectedSantriIds.value = allSantri.value
    .filter((s) => s.kelas_madin === item.nama)
    .map((s) => s.id)
  viewMode.value = 'alokasi'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Statistik Pool Santri untuk Alokasi
const alokasiCounts = computed(() => {
  if (!selectedKelas.value) return { total: 0, terpilih: 0, belum_kelas: 0 }
  const targetGender = selectedKelas.value.gender === 'PI' ? 'P' : 'L'
  const pool = allSantri.value.filter((s) => s.jenis_kelamin === targetGender)
  const terpilih = selectedSantriIds.value.length
  const belum_kelas = pool.filter((s) => !s.kelas_madin || s.kelas_madin === '-').length
  return {
    total: pool.length,
    terpilih,
    belum_kelas,
  }
})

// Opsi Santri Terfilter Berdasarkan Pencarian & Tab
const filteredAlokasiSantri = computed(() => {
  if (!selectedKelas.value) return []
  const q = santriSearch.value.toLowerCase().trim()
  const targetGender = selectedKelas.value.gender === 'PI' ? 'P' : 'L'

  return allSantri.value.filter((s) => {
    if (s.jenis_kelamin !== targetGender) return false

    // Tab Filter
    if (activeAlokasiTab.value === 'terpilih') {
      if (!selectedSantriIds.value.includes(s.id)) return false
    } else if (activeAlokasiTab.value === 'belum_kelas') {
      if (Boolean(s.kelas_madin && s.kelas_madin !== '-')) return false
    }

    if (!q) return true
    return (
      s.nama_lengkap?.toLowerCase().includes(q) ||
      s.nomor_induk?.toLowerCase().includes(q) ||
      s.kelas_madin?.toLowerCase().includes(q) ||
      s.kamar_pondok?.toLowerCase().includes(q)
    )
  })
})

const toggleSantri = (id) => {
  const idx = selectedSantriIds.value.indexOf(id)
  if (idx === -1) selectedSantriIds.value.push(id)
  else selectedSantriIds.value.splice(idx, 1)
}

const selectAllFiltered = () => {
  filteredAlokasiSantri.value.forEach((s) => {
    if (!selectedSantriIds.value.includes(s.id)) {
      selectedSantriIds.value.push(s.id)
    }
  })
}

const deselectAllFiltered = () => {
  const idsToRemove = filteredAlokasiSantri.value.map((s) => s.id)
  selectedSantriIds.value = selectedSantriIds.value.filter((id) => !idsToRemove.includes(id))
}

const saveAlokasiSantri = async () => {
  if (!selectedKelas.value) return
  savingRoster.value = true
  try {
    const prevIds = allSantri.value
      .filter((s) => s.kelas_madin === selectedKelas.value.nama)
      .map((s) => s.id)
    const removed = prevIds.filter((id) => !selectedSantriIds.value.includes(id))
    if (removed.length > 0) await absensiService.removeSantriFromKelas(removed)
    if (selectedSantriIds.value.length > 0) {
      await absensiService.assignSantriToKelas(selectedSantriIds.value, selectedKelas.value.nama)
    }
    viewMode.value = 'list'
    await loadData()
    showToast(`Alokasi ${selectedSantriIds.value.length} santri ke kelas "${selectedKelas.value.nama}" berhasil disinkronkan ke Buku Induk.`)
  } finally {
    savingRoster.value = false
  }
}

const promptDelete = (item) => {
  itemToDelete.value = item
  isDeleteModalOpen.value = true
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return
  const targetName = itemToDelete.value.nama
  await absensiService.deleteMasterKelasMadin(itemToDelete.value.id)
  isDeleteModalOpen.value = false
  itemToDelete.value = null
  await loadData()
  showToast(`Kelas "${targetName}" berhasil dihapus.`)
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-4 sm:space-y-5">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <School class="w-6 h-6 text-primary" aria-hidden="true" />
          <span>Master Data Kelas Madin</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
          Kelola rombongan belajar kelas Sifir dan penempatan santri Madrasah Diniyah Qomaruddin yang terintegrasi dengan Buku Induk.
        </p>
      </div>

      <div v-if="viewMode === 'list'" class="flex items-center gap-2">
        <BaseButton variant="primary" size="sm" class="gap-1.5 shadow-sm" @click="handleOpenCreate">
          <template #icon-left>
            <Plus class="w-4 h-4" aria-hidden="true" />
          </template>
          Tambah Kelas Madin
        </BaseButton>
      </div>
    </div>

    <!-- Toast Notification -->
    <div v-if="notification" role="status" class="alert alert-success text-white rounded-xl text-xs sm:text-sm font-medium shadow-sm flex items-center gap-2">
      <CheckCircle2 class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notification }}</span>
    </div>

    <!-- ========================================== -->
    <!-- MODE 1: DETAIL KELAS MADIN                 -->
    <!-- ========================================== -->
    <BaseCard v-if="viewMode === 'detail' && selectedKelas" :title="`Detail Kelas: ${selectedKelas.nama}`" :subtitle="`Tingkat ${selectedKelas.tingkat}`">
      <div class="space-y-5 pt-2">
        <div class="flex items-center justify-between -mt-2 mb-2">
          <BaseButton variant="ghost" size="sm" class="gap-1.5 -ml-2 text-xs" @click="viewMode = 'list'">
            <ArrowLeft class="w-4 h-4" />
            <span>Kembali ke Daftar Kelas</span>
          </BaseButton>
          <BaseButton variant="primary" size="sm" class="gap-1.5" @click="openAlokasiSantri(selectedKelas)">
            <UserPlus class="w-4 h-4" />
            <span>Kelola Alokasi Santri</span>
          </BaseButton>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-base-200/60 border border-base-300 text-xs">
          <div>
            <span class="text-base-content/65 block">Rombel</span>
            <strong class="text-sm text-base-content">{{ selectedKelas.gender === 'PA' ? 'Putra (PA)' : 'Putri (PI)' }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Tingkat Sifir</span>
            <strong class="text-sm text-base-content">{{ selectedKelas.tingkat }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Wali Kelas</span>
            <strong class="text-sm text-base-content">{{ selectedKelas.wali_kelas || '-' }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Kapasitas Santri</span>
            <strong class="text-sm text-primary">{{ santriInSelectedKelas.length || selectedKelas.jumlah_excel || 0 }} / {{ selectedKelas.kuota }} Santri</strong>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-base-content">Daftar Santri Buku Induk di Kelas {{ selectedKelas.nama }}</h3>
          <span class="text-xs text-base-content/60 font-medium">Total: {{ santriInSelectedKelas.length }} Santri Aktif</span>
        </div>

        <div v-if="santriInSelectedKelas.length === 0" class="p-8 text-center border border-dashed border-base-300 rounded-xl text-xs text-base-content/70 space-y-2">
          <Users class="w-8 h-8 mx-auto text-base-content/40" />
          <p class="font-semibold text-sm">Belum Ada Santri Dialokasikan</p>
          <p class="text-xs text-base-content/60">Klik tombol "Kelola Alokasi Santri" di atas untuk memasukkan santri dari Buku Induk.</p>
          <BaseButton variant="outline" size="sm" class="mt-2" @click="openAlokasiSantri(selectedKelas)">
            Alokasikan Santri Sekarang
          </BaseButton>
        </div>

        <div v-else class="overflow-x-auto border border-base-300 rounded-xl">
          <table class="table table-zebra w-full text-xs">
            <thead class="bg-base-200/80">
              <tr>
                <th class="w-12">No</th>
                <th>NIS</th>
                <th>Nama Santri</th>
                <th>Jenis Kelamin</th>
                <th>Asrama / Kamar</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(s, idx) in santriInSelectedKelas" :key="s.id">
                <td class="font-mono">{{ idx + 1 }}</td>
                <td class="font-mono font-bold">{{ s.nomor_induk }}</td>
                <td class="font-bold">{{ s.nama_lengkap }}</td>
                <td>{{ s.jenis_kelamin === 'P' ? 'Putri' : 'Putra' }}</td>
                <td>{{ s.kamar_pondok || '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </BaseCard>

    <!-- ========================================== -->
    <!-- MODE 2: FORM TAMBAH / EDIT KELAS MADIN    -->
    <!-- ========================================== -->
    <BaseCard v-else-if="viewMode === 'form'" :title="form.id ? 'Edit Kelas Madin' : 'Tambah Kelas Madin Baru'" subtitle="Atur nama kelas Sifir, kategori rombel, dan kuota santri">
      <form class="space-y-4 pt-2" @submit.prevent="handleSave">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput
            v-model="form.nama"
            label="Nama Kelas Sifir"
            placeholder="Contoh: Sifir Awal A PA"
            required
          />
          <BaseSelect
            v-model="form.wali_kelas"
            label="Wali Kelas (Buku Induk)"
            :options="guruOptions"
            searchable
            search-placeholder="Cari nama ustadz / wali kelas..."
          />
          <BaseSelect
            v-model="form.tingkat"
            label="Tingkat Sifir"
            :options="formTingkatOptions"
          />
          <BaseSelect
            v-model="form.gender"
            label="Kategori Rombel"
            :options="formGenderOptions"
          />
          <BaseInput
            v-model="form.kuota"
            type="number"
            label="Kapasitas Kuota Kelas"
          />
        </div>

        <div class="flex items-center justify-end gap-2 pt-4 border-t border-base-200">
          <BaseButton variant="ghost" size="sm" @click="viewMode = 'list'">Batal</BaseButton>
          <BaseButton type="submit" variant="primary" size="sm" :loading="saving">
            <template #icon-left>
              <Save class="w-4 h-4" aria-hidden="true" />
            </template>
            Simpan Kelas Madin
          </BaseButton>
        </div>
      </form>
    </BaseCard>

    <!-- ========================================== -->
    <!-- MODE 3: ALOKASI SANTRI (HALAMAN KERJA PENUH - NON-POPUP) -->
    <!-- ========================================== -->
    <template v-else-if="viewMode === 'alokasi' && selectedKelas">
      <!-- Navigasi & Action Bar Atas -->
      <div class="flex items-center justify-between gap-3">
        <BaseButton
          variant="ghost"
          size="sm"
          class="gap-1.5 -ml-2 text-xs text-base-content/70 hover:text-base-content"
          @click="viewMode = 'list'"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Kembali ke Daftar Kelas</span>
        </BaseButton>

        <div class="flex items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="viewMode = 'list'">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            class="gap-1.5 shadow-sm"
            :loading="savingRoster"
            @click="saveAlokasiSantri"
          >
            <Save class="w-4 h-4" />
            <span>Simpan Alokasi Santri</span>
          </BaseButton>
        </div>
      </div>

      <!-- Main Allocation Card -->
      <BaseCard class="p-4 sm:p-6 border border-base-200 shadow-sm space-y-5">
        <!-- Header Rincian Kelas -->
        <div class="border-b border-base-200 pb-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center">
                <Users class="w-5 h-5" />
              </div>
              <div>
                <h2 class="text-base sm:text-lg font-bold text-base-content">
                  Alokasi Santri: {{ selectedKelas.nama }}
                </h2>
                <p class="text-xs text-base-content/65 mt-0.5">
                  Centang santri dari data Buku Induk yang dialokasikan ke dalam rombel kelas ini.
                </p>
              </div>
            </div>

            <!-- Badges Ringkasan -->
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="px-3 py-1.5 rounded-xl bg-base-200/80 font-medium">
                Tingkat: <strong>{{ selectedKelas.tingkat }}</strong>
              </span>
              <span
                class="px-3 py-1.5 rounded-xl font-bold"
                :class="selectedKelas.gender === 'PI' ? 'bg-pink-100 text-pink-700 dark:bg-pink-950/40' : 'bg-blue-100 text-blue-700 dark:bg-blue-950/40'"
              >
                {{ selectedKelas.gender === 'PI' ? 'Putri (PI)' : 'Putra (PA)' }}
              </span>
              <span
                class="px-3 py-1.5 rounded-xl font-bold border"
                :class="selectedSantriIds.length > selectedKelas.kuota ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'"
              >
                Terpilih: {{ selectedSantriIds.length }} / {{ selectedKelas.kuota }} Kuota
              </span>
            </div>
          </div>
        </div>

        <!-- Filter & Search Toolbar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-base-200/40 p-3 rounded-2xl border border-base-200">
          <!-- Search Input -->
          <div class="relative w-full sm:w-80">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/45" aria-hidden="true" />
            <input
              v-model="santriSearch"
              type="text"
              placeholder="Cari nama santri, NIS, atau kamar..."
              class="input input-sm input-bordered w-full pl-9 pr-7 rounded-xl text-xs bg-base-100 focus:border-primary"
            />
            <button
              v-if="santriSearch"
              type="button"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content p-0.5"
              @click="santriSearch = ''"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Filter Tabs & Bulk Actions -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- Tabs -->
            <div class="join border border-base-300 rounded-xl bg-base-100 p-0.5 text-xs">
              <button
                type="button"
                class="join-item btn btn-xs border-0"
                :class="activeAlokasiTab === 'semua' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
                @click="activeAlokasiTab = 'semua'"
              >
                Semua ({{ alokasiCounts.total }})
              </button>
              <button
                type="button"
                class="join-item btn btn-xs border-0"
                :class="activeAlokasiTab === 'terpilih' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
                @click="activeAlokasiTab = 'terpilih'"
              >
                Terpilih ({{ selectedSantriIds.length }})
              </button>
              <button
                type="button"
                class="join-item btn btn-xs border-0"
                :class="activeAlokasiTab === 'belum_kelas' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
                @click="activeAlokasiTab = 'belum_kelas'"
              >
                Belum Kelas ({{ alokasiCounts.belum_kelas }})
              </button>
            </div>

            <!-- Bulk Select Buttons -->
            <button
              type="button"
              class="btn btn-xs btn-outline rounded-xl gap-1"
              title="Pilih semua santri yang tampil saat ini"
              @click="selectAllFiltered"
            >
              <CheckSquare class="w-3.5 h-3.5" />
              <span>Pilih Semua</span>
            </button>

            <button
              type="button"
              class="btn btn-xs btn-ghost text-base-content/70 rounded-xl gap-1"
              title="Batalkan centang santri yang tampil"
              @click="deselectAllFiltered"
            >
              <Square class="w-3.5 h-3.5" />
              <span>Batal Centang</span>
            </button>
          </div>
        </div>

        <!-- Daftar Santri (Grid / List Lega Bebas Scroll Sempit) -->
        <div v-if="filteredAlokasiSantri.length === 0" class="py-12 text-center border border-dashed border-base-300 rounded-2xl space-y-2">
          <SearchX class="w-9 h-9 mx-auto text-base-content/30" />
          <p class="font-bold text-sm text-base-content/80">Tidak ada santri yang sesuai filter</p>
          <p class="text-xs text-base-content/60">Coba ubah kata kunci pencarian atau tab filter di atas.</p>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <div
            v-for="s in filteredAlokasiSantri"
            :key="s.id"
            class="p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-xs"
            :class="[
              selectedSantriIds.includes(s.id)
                ? 'bg-primary/10 border-primary/40 shadow-2xs'
                : 'bg-base-100 hover:bg-base-200/50 border-base-200',
            ]"
            @click="toggleSantri(s.id)"
          >
            <!-- Checkbox & Detail -->
            <div class="flex items-center gap-3 min-w-0">
              <input
                type="checkbox"
                class="checkbox checkbox-primary checkbox-sm rounded-lg shrink-0 pointer-events-none"
                :checked="selectedSantriIds.includes(s.id)"
              />

              <!-- Avatar Initial -->
              <div
                class="w-8 h-8 rounded-xl font-bold flex items-center justify-center shrink-0 text-xs"
                :class="s.jenis_kelamin === 'P' ? 'bg-pink-100 text-pink-700 dark:bg-pink-950/50' : 'bg-blue-100 text-blue-700 dark:bg-blue-950/50'"
              >
                {{ s.nama_lengkap.charAt(0) }}
              </div>

              <!-- Nama & Info -->
              <div class="min-w-0">
                <div class="font-bold text-base-content truncate">{{ s.nama_lengkap }}</div>
                <div class="text-[11px] text-base-content/65 font-mono flex items-center gap-2 mt-0.5">
                  <span>NIS: {{ s.nomor_induk }}</span>
                  <span>•</span>
                  <span>{{ s.kamar_pondok || 'Asrama' }}</span>
                </div>
              </div>
            </div>

            <!-- Status Rombel Saat Ini & Terpilih Badge -->
            <div class="flex items-center gap-1.5 shrink-0">
              <span
                v-if="s.kelas_madin === selectedKelas.nama"
                class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 text-[10px] font-semibold"
              >
                Kelas Ini
              </span>
              <span
                v-else-if="s.kelas_madin"
                class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950/40 text-[10px] font-semibold truncate max-w-[110px]"
                :title="s.kelas_madin"
              >
                {{ s.kelas_madin }}
              </span>
              <span
                v-else
                class="px-2 py-0.5 rounded-md bg-base-200 text-base-content/60 text-[10px]"
              >
                Belum Ada
              </span>

              <span
                class="px-2 py-1 rounded-lg text-[10px] font-bold"
                :class="selectedSantriIds.includes(s.id) ? 'bg-primary text-white' : 'bg-base-200 text-base-content/60'"
              >
                {{ selectedSantriIds.includes(s.id) ? 'Terpilih' : 'Pilih' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Sticky Bottom Summary Bar -->
        <div class="pt-4 border-t border-base-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="text-xs text-base-content/75">
            Total <strong>{{ selectedSantriIds.length }}</strong> santri terpilih untuk kelas <strong>{{ selectedKelas.nama }}</strong> (Kapasitas: {{ selectedKelas.kuota }} Santri).
          </div>

          <div class="flex items-center gap-2 self-end sm:self-auto">
            <BaseButton variant="ghost" size="sm" @click="viewMode = 'list'">
              Batalkan
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              class="gap-1.5"
              :loading="savingRoster"
              @click="saveAlokasiSantri"
            >
              <Save class="w-4 h-4" />
              <span>Simpan Alokasi Santri</span>
            </BaseButton>
          </div>
        </div>
      </BaseCard>
    </template>

    <!-- ========================================== -->
    <!-- MODE 4: DAFTAR KELAS MADIN UTAMA (TABEL)   -->
    <!-- ========================================== -->
    <BaseCard v-else>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <BaseInput
          v-model="searchQuery"
          type="search"
          label="Cari Kelas Madin"
          placeholder="Ketik Sifir Awal A, Tsani, Tsalis..."
        />
        <BaseSelect
          v-model="tingkatFilter"
          label="Filter Tingkat Sifir"
          :options="tingkatOptions"
        />
        <BaseSelect
          v-model="genderFilter"
          label="Filter Putra / Putri"
          :options="genderOptions"
        />
      </div>

      <div v-if="errorMsg" class="alert alert-error text-white text-xs py-2 mb-4">
        <span>{{ errorMsg }}</span>
      </div>

      <BaseTable
        :columns="tableColumns"
        :items="filteredList"
        :loading="loading"
        empty-text="Tidak ada data kelas madin yang sesuai filter."
      >
        <template #cell-gender="{ value }">
          <BaseBadge :variant="value === 'PA' ? 'primary' : 'secondary'" size="xs">
            {{ value === 'PA' ? 'Putra (PA)' : 'Putri (PI)' }}
          </BaseBadge>
        </template>

        <template #cell-jumlah="{ item }">
          <span class="font-mono text-xs font-bold">
            {{ item.terisi_buku_induk || item.jumlah_excel || 0 }} / {{ item.kuota }} Santri
          </span>
        </template>

        <template #actions="{ item }">
          <BaseActionMenu label="Aksi">
            <template #header>
              <div class="font-bold text-sm text-base-content">{{ item.nama }}</div>
              <div class="text-[11px] text-base-content/60 font-mono">{{ item.jenjang || 'Madin' }} • Kuota: {{ item.kuota }}</div>
            </template>
            <template #default="{ close }">
              <button type="button" class="w-full flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-base-200 text-left text-xs" @click="handleOpenDetail(item); close()">
                <Eye class="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>Lihat Detail</span>
              </button>
              <button type="button" class="w-full flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-base-200 text-left text-xs" @click="openAlokasiSantri(item); close()">
                <UserPlus class="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                <span>Alokasi Santri (Buku Induk)</span>
              </button>
              <button type="button" class="w-full flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-base-200 text-left text-xs" @click="handleOpenEdit(item); close()">
                <Edit class="w-4 h-4 text-warning shrink-0" aria-hidden="true" />
                <span>Edit Kelas</span>
              </button>
              <div class="divider my-0.5"></div>
              <button type="button" class="w-full flex items-center gap-2 py-2 px-3 text-error hover:bg-error/10 rounded-xl text-left text-xs" @click="promptDelete(item); close()">
                <Trash2 class="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </template>
          </BaseActionMenu>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Delete Modal Konfirmasi Sederhana -->
    <BaseModal v-model="isDeleteModalOpen" title="Hapus Kelas Madin" max-width="md">
      <p v-if="itemToDelete" class="text-sm text-base-content/80">
        Apakah Anda yakin ingin menghapus kelas <strong>{{ itemToDelete.nama }}</strong>?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
