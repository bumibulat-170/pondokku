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
  ChevronDown,
  Search,
} from 'lucide-vue-next'

const viewMode = ref('list') // 'list' | 'form' | 'detail'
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

// Modal Alokasi Santri dari Buku Induk
const isSantriModalOpen = ref(false)
const santriSearch = ref('')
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
  jumlah_excel: 30,
})

const genderOptions = [
  { label: 'Semua Rombel (PA & PI)', value: 'SEMUA' },
  { label: 'Putra (PA)', value: 'PA' },
  { label: 'Putri (PI)', value: 'PI' },
]

const tingkatOptions = [
  { label: 'Semua Tingkat Sifir', value: 'SEMUA' },
  { label: 'Sifir Awal', value: 'Sifir Awal' },
  { label: 'Sifir Tsani', value: 'Sifir Tsani' },
  { label: 'Sifir Tsalis', value: 'Sifir Tsalis' },
  { label: 'Sifir Robi\'', value: 'Sifir Robi\'' },
  { label: 'Sifir Khomis', value: 'Sifir Khomis' },
  { label: 'Sifir Sadis', value: 'Sifir Sadis' },
  { label: 'Takmiliyah Mahasiswa', value: 'Takmiliyah Mahasiswa' },
]

const formTingkatOptions = tingkatOptions.filter((t) => t.value !== 'SEMUA')
const formGenderOptions = [
  { label: 'Putra (PA)', value: 'PA' },
  { label: 'Putri (PI)', value: 'PI' },
]

const ampuOptions = [
  { label: 'Mengampu Pelajaran (V)', value: 'YA' },
  { label: 'Tidak Mengampu Mapel (X)', value: 'TIDAK' },
]

const guruOptions = computed(() =>
  guruList.value.map((g) => ({
    label: `${g.nama}${g.telepon ? ` (${g.telepon})` : ''}`,
    value: g.nama,
  }))
)

const columns = [
  { key: 'nama', label: 'Kelas Sifir', class: 'font-bold min-w-[160px]' },
  { key: 'tingkat', label: 'Tingkat', class: 'min-w-[130px]' },
  { key: 'gender', label: 'PA/PI', class: 'text-center w-20' },
  { key: 'wali_kelas', label: 'Wali Kelas (Buku Induk)', class: 'min-w-[200px]' },
  { key: 'ampu_mapel', label: 'Ampu Mapel', class: 'text-center w-32' },
  { key: 'no_wa', label: 'Nomor WA', class: 'font-mono min-w-[140px]' },
  { key: 'jumlah', label: 'Santri', class: 'text-center min-w-[110px]' },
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
  const q = searchQuery.value.toLowerCase().trim()
  return kelasList.value.filter((k) => {
    if (genderFilter.value !== 'SEMUA' && k.gender !== genderFilter.value) return false
    if (tingkatFilter.value !== 'SEMUA' && k.tingkat !== tingkatFilter.value) return false
    if (!q) return true
    return (
      k.nama?.toLowerCase().includes(q) ||
      k.wali_kelas?.toLowerCase().includes(q) ||
      k.no_wa?.toLowerCase().includes(q)
    )
  })
})

const santriInSelectedKelas = computed(() => {
  if (!selectedKelas.value) return []
  return allSantri.value.filter((s) => s.kelas_madin === selectedKelas.value.nama)
})

const handleWaliChange = (namaWali) => {
  form.value.wali_kelas = namaWali
  const found = guruList.value.find((g) => g.nama === namaWali)
  if (found?.telepon && !form.value.no_wa) {
    form.value.no_wa = found.telepon
  }
}

const handleOpenCreate = () => {
  form.value = {
    id: '',
    nama: '',
    tingkat: 'Sifir Awal',
    gender: 'PA',
    wali_kelas: guruList.value[0]?.nama || '',
    ampu_mapel: 'YA',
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

const openAlokasiSantri = (item) => {
  selectedKelas.value = item
  santriSearch.value = ''
  selectedSantriIds.value = allSantri.value
    .filter((s) => s.kelas_madin === item.nama)
    .map((s) => s.id)
  isSantriModalOpen.value = true
}

const filteredModalSantri = computed(() => {
  if (!selectedKelas.value) return []
  const q = santriSearch.value.toLowerCase().trim()
  const targetGender = selectedKelas.value.gender === 'PI' ? 'P' : 'L'
  return allSantri.value.filter((s) => {
    if (s.jenis_kelamin !== targetGender) return false
    if (!q) return true
    return (
      s.nama_lengkap?.toLowerCase().includes(q) ||
      s.nomor_induk?.toLowerCase().includes(q) ||
      s.kelas_madin?.toLowerCase().includes(q)
    )
  })
})

const toggleSantri = (id) => {
  const idx = selectedSantriIds.value.indexOf(id)
  if (idx === -1) selectedSantriIds.value.push(id)
  else selectedSantriIds.value.splice(idx, 1)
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
    isSantriModalOpen.value = false
    await loadData()
    showToast(`Alokasi santri kelas ${selectedKelas.value.nama} berhasil disinkronkan ke Buku Induk.`)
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
  <div class="space-y-5">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2.5">
          <School class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span>Master Kelas Madin (Sifir 2025-2026)</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Daftar wali kelas, status ampu pelajaran, dan penempatan santri Madrasah Diniyah Qomaruddin yang terintegrasi dengan Buku Induk.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <BaseButton
          v-if="viewMode !== 'list'"
          variant="outline"
          size="sm"
          class="min-h-[44px] sm:min-h-9"
          @click="viewMode = 'list'"
        >
          <template #icon-left>
            <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          </template>
          Kembali ke Daftar
        </BaseButton>

        <BaseButton
          v-else
          variant="primary"
          size="sm"
          class="min-h-[44px] sm:min-h-9"
          @click="handleOpenCreate"
        >
          <template #icon-left>
            <Plus class="w-4 h-4" aria-hidden="true" />
          </template>
          Tambah Kelas Madin
        </BaseButton>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="notification" role="status" class="alert alert-success text-white rounded-xl text-xs sm:text-sm font-medium shadow-sm">
      <CheckCircle2 class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notification }}</span>
    </div>

    <!-- MODE DETAIL -->
    <BaseCard v-if="viewMode === 'detail' && selectedKelas" :title="`Detail Kelas: ${selectedKelas.nama}`" :subtitle="`Tingkat ${selectedKelas.tingkat} • Wali Kelas: ${selectedKelas.wali_kelas}`">
      <div class="space-y-5 pt-2">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-base-200/60 border border-base-300 text-xs">
          <div>
            <span class="text-base-content/65 block">Rombel</span>
            <strong class="text-sm text-base-content">{{ selectedKelas.gender === 'PA' ? 'Putra (PA)' : 'Putri (PI)' }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Status Ampu Mapel</span>
            <strong class="text-sm text-base-content">{{ selectedKelas.ampu_mapel ? 'Mengampu Mapel (V)' : 'Wali Non-Mapel (X)' }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Kontak WA Wali</span>
            <strong class="font-mono text-sm text-base-content">{{ selectedKelas.no_wa || '-' }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Santri Terhubung BI</span>
            <strong class="text-sm text-primary">{{ santriInSelectedKelas.length }} Santri (Rekap: {{ selectedKelas.jumlah_excel }})</strong>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-base-content">Daftar Santri Buku Induk di Kelas {{ selectedKelas.nama }}</h3>
          <BaseButton variant="outline" size="sm" @click="openAlokasiSantri(selectedKelas)">
            <template #icon-left>
              <UserPlus class="w-4 h-4 text-primary" aria-hidden="true" />
            </template>
            Kelola Peserta Kelas
          </BaseButton>
        </div>

        <div v-if="santriInSelectedKelas.length === 0" class="p-6 text-center border border-dashed border-base-300 rounded-xl text-xs text-base-content/70">
          Belum ada santri Buku Induk yang dialokasikan pada kelas ini. Klik Kelola Peserta Kelas untuk memilih santri.
        </div>

        <div v-else class="overflow-x-auto border border-base-300 rounded-xl">
          <table class="table table-zebra w-full text-xs">
            <thead class="bg-base-200/80">
              <tr>
                <th class="w-12">No</th>
                <th>NIS</th>
                <th>Nama Santri</th>
                <th>Sekolah Formal</th>
                <th>Asrama / Kamar</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(s, idx) in santriInSelectedKelas" :key="s.id">
                <td class="font-mono">{{ idx + 1 }}</td>
                <td class="font-mono font-bold">{{ s.nomor_induk }}</td>
                <td class="font-bold">{{ s.nama_lengkap }}</td>
                <td>{{ s.sekolah_tujuan || '-' }}</td>
                <td>{{ s.kamar_pondok || '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </BaseCard>

    <!-- MODE FORM -->
    <BaseCard v-else-if="viewMode === 'form'" :title="form.id ? 'Edit Kelas Madin' : 'Tambah Kelas Madin Baru'" subtitle="Pilih wali kelas langsung dari data dewan guru Buku Induk">
      <form class="space-y-4 pt-2" @submit.prevent="handleSave">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseInput
            v-model="form.nama"
            label="Nama Kelas Sifir"
            placeholder="Contoh: Sifir Awal A PA"
            required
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
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseSelect
            :model-value="form.wali_kelas"
            label="Wali Kelas (Guru Buku Induk)"
            :options="guruOptions"
            @update:model-value="handleWaliChange"
          />
          <BaseSelect
            v-model="form.ampu_mapel"
            label="Keterangan Mengampu Mapel"
            :options="ampuOptions"
          />
          <BaseInput
            v-model="form.no_wa"
            label="Nomor WhatsApp Wali Kelas"
            placeholder="Contoh: 0856-4531-2755"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput
            v-model="form.kuota"
            type="number"
            label="Kapasitas Kuota Kelas"
          />
          <BaseInput
            v-model="form.jumlah_excel"
            type="number"
            label="Jumlah Rombel Terdata (Rekap Madin)"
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

    <!-- MODE LIST -->
    <BaseCard v-else>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <BaseInput
          v-model="searchQuery"
          type="search"
          label="Cari Kelas / Wali Kelas"
          placeholder="Ketik Awal A, Tsani, atau nama ustadz..."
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

      <div v-if="errorMsg" class="py-8 text-center space-y-2">
        <AlertCircle class="w-7 h-7 text-error mx-auto" aria-hidden="true" />
        <p class="text-sm font-semibold text-base-content">{{ errorMsg }}</p>
        <BaseButton variant="outline" size="sm" @click="loadData">Muat Ulang</BaseButton>
      </div>

      <BaseTable
        v-else
        :columns="columns"
        :items="filteredList"
        :loading="loading"
        empty-text="Tidak ada kelas madin yang cocok dengan filter."
      >
        <template #cell-gender="{ value }">
          <BaseBadge :variant="value === 'PA' ? 'primary' : 'secondary'" size="xs">
            {{ value }}
          </BaseBadge>
        </template>

        <template #cell-ampu_mapel="{ value }">
          <BaseBadge :variant="value ? 'success' : 'neutral'" outline size="xs">
            {{ value ? 'V (Ampu)' : 'X (Non-Mapel)' }}
          </BaseBadge>
        </template>

        <template #cell-jumlah="{ item }">
          <span class="font-mono text-xs font-bold">
            {{ item.terisi_buku_induk || 0 }} BI / {{ item.jumlah_excel || item.kuota }}
          </span>
        </template>

        <template #actions="{ item, index }">
          <div :class="['dropdown dropdown-end', index >= filteredList.length - 2 && filteredList.length > 3 ? 'dropdown-top' : 'dropdown-bottom']">
            <button
              tabindex="0"
              type="button"
              class="btn btn-xs sm:btn-sm min-h-[36px] btn-outline border-base-300 rounded-xl gap-1 text-xs"
            >
              <span>Aksi</span>
              <ChevronDown class="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <ul tabindex="0" class="dropdown-content menu z-50 p-1.5 shadow-xl bg-base-100 rounded-2xl w-44 border border-base-300 text-xs space-y-0.5">
              <li>
                <button type="button" class="flex items-center gap-2 py-2 px-3 rounded-xl" @click="handleOpenDetail(item)">
                  <Eye class="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>Lihat Detail</span>
                </button>
              </li>
              <li>
                <button type="button" class="flex items-center gap-2 py-2 px-3 rounded-xl" @click="openAlokasiSantri(item)">
                  <UserPlus class="w-4 h-4 text-secondary" aria-hidden="true" />
                  <span>Pilih Santri BI</span>
                </button>
              </li>
              <li>
                <button type="button" class="flex items-center gap-2 py-2 px-3 rounded-xl" @click="handleOpenEdit(item)">
                  <Edit class="w-4 h-4 text-warning" aria-hidden="true" />
                  <span>Edit Kelas</span>
                </button>
              </li>
              <li class="border-t border-base-200 my-0.5"></li>
              <li>
                <button type="button" class="flex items-center gap-2 py-2 px-3 text-error hover:bg-error/10 rounded-xl" @click="promptDelete(item)">
                  <Trash2 class="w-4 h-4" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </li>
            </ul>
          </div>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Modal Pilih Santri Buku Induk -->
    <BaseModal
      v-model="isSantriModalOpen"
      :title="`Alokasi Santri Kelas ${selectedKelas?.nama || ''}`"
      max-width="2xl"
    >
      <div class="space-y-4">
        <div class="relative">
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" aria-hidden="true" />
          <label for="search-alokasi-kelas" class="sr-only">Cari santri</label>
          <input
            id="search-alokasi-kelas"
            v-model="santriSearch"
            type="search"
            placeholder="Cari nama santri atau NIS..."
            class="input input-bordered input-sm w-full pl-9 rounded-xl text-xs bg-base-100"
          />
        </div>

        <div class="max-h-80 overflow-y-auto divide-y divide-base-200 border border-base-300 rounded-xl">
          <label
            v-for="s in filteredModalSantri"
            :key="s.id"
            :for="`chk-kls-${s.id}`"
            class="flex items-center justify-between gap-3 p-3 hover:bg-base-200/50 cursor-pointer text-xs"
          >
            <div class="flex items-center gap-3 min-w-0">
              <input
                :id="`chk-kls-${s.id}`"
                type="checkbox"
                class="checkbox checkbox-primary checkbox-sm rounded"
                :checked="selectedSantriIds.includes(s.id)"
                @change="toggleSantri(s.id)"
              />
              <div class="min-w-0">
                <div class="font-bold text-base-content truncate">{{ s.nama_lengkap }}</div>
                <div class="text-[11px] text-base-content/70 font-mono">
                  NIS {{ s.nomor_induk }} • Kelas saat ini: {{ s.kelas_madin || '-' }}
                </div>
              </div>
            </div>
            <BaseBadge :variant="selectedSantriIds.includes(s.id) ? 'primary' : 'neutral'" size="xs">
              {{ selectedSantriIds.includes(s.id) ? 'Terpilih' : s.jenis_kelamin }}
            </BaseBadge>
          </label>
        </div>

        <div class="text-xs text-base-content/75">
          Total santri dipilih: <strong>{{ selectedSantriIds.length }} santri</strong>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isSantriModalOpen = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" :loading="savingRoster" @click="saveAlokasiSantri">
          Simpan Alokasi Santri
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Delete Modal -->
    <BaseModal v-model="isDeleteModalOpen" title="Hapus Kelas Madin" max-width="md">
      <p v-if="itemToDelete" class="text-sm text-base-content/80">
        Apakah Anda yakin ingin menghapus kelas <strong>{{ itemToDelete.nama }}</strong> (Wali: {{ itemToDelete.wali_kelas }})?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
