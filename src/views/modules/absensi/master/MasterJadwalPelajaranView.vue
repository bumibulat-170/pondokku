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
  Calendar,
  Plus,
  Eye,
  Edit,
  Trash2,
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
} from 'lucide-vue-next'

const viewMode = ref('list') // 'list' | 'form' | 'detail'
const loading = ref(true)
const errorMsg = ref('')
const saving = ref(false)
const notification = ref('')

const jadwalList = ref([])
const kelasList = ref([])
const mapelList = ref([])
const guruList = ref([])

const searchQuery = ref('')
const hariFilter = ref('SEMUA')

const selectedJadwal = ref(null)
const isDeleteModalOpen = ref(false)
const itemToDelete = ref(null)

const form = ref({
  id: '',
  hari: 'Malam Sabtu',
  jam_ke: 'I',
  waktu: '19:30 - 20:15',
  kelas_madin: 'Sifir Awal A PA',
  kode_mapel: 'F',
  mapel: 'Tajwid',
  kode_guru: 'IZ',
  guru_pengampu: 'Ust. Fadlu Ainul Izzi',
})

const hariFilterOptions = [
  { label: 'Semua Malam (Sabtu - Kamis)', value: 'SEMUA' },
  { label: 'Malam Sabtu', value: 'Malam Sabtu' },
  { label: 'Malam Ahad', value: 'Malam Ahad' },
  { label: 'Malam Senin', value: 'Malam Senin' },
  { label: 'Malam Selasa', value: 'Malam Selasa' },
  { label: 'Malam Rabu', value: 'Malam Rabu' },
  { label: 'Malam Kamis', value: 'Malam Kamis' },
]

const formHariOptions = hariFilterOptions.filter((h) => h.value !== 'SEMUA')

const jamOptions = [
  { label: 'Jam I (19:30 - 20:15 WIB)', value: 'I' },
  { label: 'Jam II (20:15 - 21:00 WIB)', value: 'II' },
]

const kelasOptions = computed(() =>
  kelasList.value.map((k) => ({ label: k.nama, value: k.nama }))
)

const mapelOptions = computed(() =>
  mapelList.value.map((m) => ({ label: `[${m.kode}] ${m.nama}`, value: m.nama }))
)

const guruOptions = computed(() =>
  guruList.value.map((g) => ({ label: `${g.nama} (${g.kode_guru})`, value: g.nama }))
)

const columns = [
  { key: 'hari', label: 'Hari / Malam', class: 'font-bold min-w-[130px]' },
  { key: 'jam_ke', label: 'Jam Ke', class: 'text-center w-24' },
  { key: 'kelas_madin', label: 'Kelas Sifir', class: 'font-bold min-w-[150px]' },
  { key: 'mapel', label: 'Mata Pelajaran', class: 'min-w-[160px]' },
  { key: 'guru_pengampu', label: 'Guru Mengajar (Buku Induk)', class: 'min-w-[210px]' },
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
    const [resJp, resKelas, resMapel, resGuru] = await Promise.all([
      absensiService.getJadwalPelajaran(),
      absensiService.getMasterKelasMadin(),
      absensiService.getMasterMapel(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
    ])
    jadwalList.value = resJp.data || []
    kelasList.value = resKelas.data || []
    mapelList.value = resMapel.data || []
    guruList.value = resGuru.data || []
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat master jadwal pelajaran madin.'
  } finally {
    loading.value = false
  }
}

const filteredList = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return jadwalList.value.filter((j) => {
    if (hariFilter.value !== 'SEMUA' && j.hari !== hariFilter.value) return false
    if (!q) return true
    return (
      j.kelas_madin?.toLowerCase().includes(q) ||
      j.mapel?.toLowerCase().includes(q) ||
      j.guru_pengampu?.toLowerCase().includes(q) ||
      j.kode_guru?.toLowerCase().includes(q)
    )
  })
})

const handleJamChange = (val) => {
  form.value.jam_ke = val
  form.value.waktu = val === 'I' ? '19:30 - 20:15' : '20:15 - 21:00'
}

const handleMapelChange = (val) => {
  form.value.mapel = val
  const found = mapelList.value.find((m) => m.nama === val)
  if (found) form.value.kode_mapel = found.kode
}

const handleGuruChange = (val) => {
  form.value.guru_pengampu = val
  const found = guruList.value.find((g) => g.nama === val)
  if (found) form.value.kode_guru = found.kode_guru
}

const handleOpenCreate = () => {
  form.value = {
    id: '',
    hari: 'Malam Sabtu',
    jam_ke: 'I',
    waktu: '19:30 - 20:15',
    kelas_madin: kelasList.value[0]?.nama || 'Sifir Awal A PA',
    kode_mapel: mapelList.value[0]?.kode || 'A',
    mapel: mapelList.value[0]?.nama || 'Tahaji',
    kode_guru: guruList.value[0]?.kode_guru || 'AL',
    guru_pengampu: guruList.value[0]?.nama || "K.H. Muh. Ala'uddin",
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenEdit = (item) => {
  form.value = { ...item }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenDetail = (item) => {
  selectedJadwal.value = item
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleSave = async () => {
  saving.value = true
  try {
    await absensiService.saveJadwalPelajaran({ ...form.value })
    await loadData()
    viewMode.value = 'list'
    showToast(`Jadwal pelajaran ${form.value.kelas_madin} (${form.value.hari} Jam ${form.value.jam_ke}) berhasil disimpan.`)
  } finally {
    saving.value = false
  }
}

const promptDelete = (item) => {
  itemToDelete.value = item
  isDeleteModalOpen.value = true
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return
  await absensiService.deleteJadwalPelajaran(itemToDelete.value.id)
  isDeleteModalOpen.value = false
  itemToDelete.value = null
  await loadData()
  showToast('Jadwal pelajaran berhasil dihapus.')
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
          <Calendar class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span>Master Jadwal Pelajaran Madin (2025-2026)</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Jadwal tatap muka Malam Sabtu hingga Malam Kamis (Jam I & Jam II) Madrasah Diniyah Takmiliyah Qomaruddin.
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
          Tambah Jadwal Pelajaran
        </BaseButton>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="notification" role="status" class="alert alert-success text-white rounded-xl text-xs sm:text-sm font-medium shadow-sm">
      <CheckCircle2 class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notification }}</span>
    </div>

    <!-- MODE DETAIL -->
    <BaseCard v-if="viewMode === 'detail' && selectedJadwal" title="Rincian Jadwal Pelajaran Madin" :subtitle="`${selectedJadwal.hari} • Jam Ke-${selectedJadwal.jam_ke}`">
      <div class="space-y-4 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-base-200/60 border border-base-300 text-xs">
          <div>
            <span class="text-base-content/65 block">Kelas Sifir</span>
            <strong class="text-sm text-base-content">{{ selectedJadwal.kelas_madin }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Mata Pelajaran</span>
            <strong class="text-sm text-primary">[{{ selectedJadwal.kode_mapel }}] {{ selectedJadwal.mapel }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Waktu Tatap Muka</span>
            <strong class="font-mono text-sm text-base-content">{{ selectedJadwal.waktu }} WIB</strong>
          </div>
        </div>

        <div class="p-4 rounded-xl border border-base-300 bg-base-100 text-xs space-y-1">
          <span class="text-base-content/65 block">Guru Pengajar (Kode Guru: {{ selectedJadwal.kode_guru }})</span>
          <strong class="text-base text-base-content">{{ selectedJadwal.guru_pengampu }}</strong>
        </div>

        <div class="pt-2">
          <BaseButton variant="primary" size="sm" @click="handleOpenEdit(selectedJadwal)">
            <template #icon-left>
              <Edit class="w-4 h-4" aria-hidden="true" />
            </template>
            Edit Jadwal Ini
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- MODE FORM -->
    <BaseCard v-else-if="viewMode === 'form'" :title="form.id ? 'Edit Jadwal Pelajaran' : 'Tambah Jadwal Pelajaran Baru'" subtitle="Jadwal ini otomatis mengisi mata pelajaran dan guru pengampu pada halaman Absen Madin">
      <form class="space-y-4 pt-2" @submit.prevent="handleSave">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseSelect
            v-model="form.hari"
            label="Hari / Malam"
            :options="formHariOptions"
          />
          <BaseSelect
            :model-value="form.jam_ke"
            label="Jam Pelajaran"
            :options="jamOptions"
            @update:model-value="handleJamChange"
          />
          <BaseInput
            v-model="form.waktu"
            label="Rentang Waktu (WIB)"
            placeholder="19:30 - 20:15"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseSelect
            v-model="form.kelas_madin"
            label="Kelas Sifir"
            :options="kelasOptions"
          />
          <BaseSelect
            :model-value="form.mapel"
            label="Mata Pelajaran"
            :options="mapelOptions"
            @update:model-value="handleMapelChange"
          />
          <BaseSelect
            :model-value="form.guru_pengampu"
            label="Guru Pengajar (Buku Induk)"
            :options="guruOptions"
            @update:model-value="handleGuruChange"
          />
        </div>

        <div class="flex items-center justify-end gap-2 pt-4 border-t border-base-200">
          <BaseButton variant="ghost" size="sm" @click="viewMode = 'list'">Batal</BaseButton>
          <BaseButton type="submit" variant="primary" size="sm" :loading="saving">
            <template #icon-left>
              <Save class="w-4 h-4" aria-hidden="true" />
            </template>
            Simpan Jadwal Pelajaran
          </BaseButton>
        </div>
      </form>
    </BaseCard>

    <!-- MODE LIST -->
    <BaseCard v-else>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 max-w-2xl">
        <BaseInput
          v-model="searchQuery"
          type="search"
          label="Cari Kelas / Mapel / Guru"
          placeholder="Ketik Awal A, Nahwu, atau nama ustadz..."
        />
        <BaseSelect
          v-model="hariFilter"
          label="Filter Hari Malam"
          :options="hariFilterOptions"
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
        empty-text="Belum ada jadwal pelajaran yang sesuai filter."
      >
        <template #cell-jam_ke="{ item }">
          <div class="font-mono text-xs font-bold">Jam {{ item.jam_ke }}</div>
          <div class="text-[10px] text-base-content/65 font-mono">{{ item.waktu }}</div>
        </template>

        <template #cell-mapel="{ item }">
          <BaseBadge variant="primary" outline size="xs" class="mr-1.5 font-mono">{{ item.kode_mapel }}</BaseBadge>
          <span class="font-semibold">{{ item.mapel }}</span>
        </template>

        <template #cell-guru_pengampu="{ item }">
          <span class="font-medium">{{ item.guru_pengampu }}</span>
          <span v-if="item.kode_guru" class="ml-1.5 text-[11px] font-mono text-base-content/60">({{ item.kode_guru }})</span>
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
            <ul tabindex="0" class="dropdown-content menu z-50 p-1.5 shadow-xl bg-base-100 rounded-2xl w-40 border border-base-300 text-xs space-y-0.5">
              <li>
                <button type="button" class="flex items-center gap-2 py-2 px-3 rounded-xl" @click="handleOpenDetail(item)">
                  <Eye class="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>Lihat Detail</span>
                </button>
              </li>
              <li>
                <button type="button" class="flex items-center gap-2 py-2 px-3 rounded-xl" @click="handleOpenEdit(item)">
                  <Edit class="w-4 h-4 text-warning" aria-hidden="true" />
                  <span>Edit</span>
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

    <!-- Delete Modal -->
    <BaseModal v-model="isDeleteModalOpen" title="Hapus Jadwal Pelajaran" max-width="md">
      <p v-if="itemToDelete" class="text-sm text-base-content/80">
        Hapus jadwal <strong>{{ itemToDelete.mapel }}</strong> kelas <strong>{{ itemToDelete.kelas_madin }}</strong> ({{ itemToDelete.hari }} Jam {{ itemToDelete.jam_ke }})?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
