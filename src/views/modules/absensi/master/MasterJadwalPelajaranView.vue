<script setup>
import { ref, computed, onMounted } from 'vue'
import { absensiService } from '@/services/absensiService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
  BaseModal,
  BaseActionMenu,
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
  ArrowUpDown,
  Clock,
  Inbox,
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
const statusFilter = ref('SEMUA')
const sortField = ref('kode_mapel')
const sortAsc = ref(true)

const selectedJadwal = ref(null)
const isDeleteModalOpen = ref(false)
const itemToDelete = ref(null)

const form = ref({
  id: '',
  kode_mapel: 'A',
  mapel: 'Tahaji',
  mapel_2: '',
  kelompok_jenjang: 'Sifir Awal (PA & PI)',
  guru_pa: '',
  guru_pi: '',
  status: 'AKTIF',
  susunan_kbm: [],
})

const statusFilterOptions = [
  { label: 'Semua Status Jadwal', value: 'SEMUA' },
  { label: 'Status Aktif', value: 'AKTIF' },
  { label: 'Status Nonaktif', value: 'NONAKTIF' },
]

const formStatusOptions = [
  { label: 'Aktif (Berjalan)', value: 'AKTIF' },
  { label: 'Nonaktif (Ditangguhkan)', value: 'NONAKTIF' },
]

const hariOptions = [
  'Malam Sabtu',
  'Malam Ahad',
  'Malam Senin',
  'Malam Selasa',
  'Malam Rabu',
  'Malam Kamis',
]

const kelasOptions = computed(() =>
  kelasList.value.map((k) => k.nama)
)

const mapelOptions = computed(() =>
  mapelList.value.map((m) => ({ label: `[${m.kode}] ${m.nama}`, value: m.nama }))
)

const mapelKeduaOptions = computed(() => [
  { label: 'Tidak ada (Hanya 1 Mapel)', value: '' },
  ...mapelList.value
    .filter((m) => m.nama !== form.value.mapel)
    .map((m) => ({ label: `[${m.kode}] ${m.nama}`, value: m.nama })),
])

const guruOptions = computed(() =>
  guruList.value.map((g) => ({
    label: `${g.nama}${g.kode_guru ? ` (${g.kode_guru})` : ''}`,
    value: g.nama,
  }))
)

const guruPaOptions = computed(() =>
  guruList.value.map((g) => ({
    label: `${g.nama}${g.kode_guru ? ` (${g.kode_guru})` : ''} ${g.jenis_kelamin === 'L' ? '[Ustadz PA]' : '[Ustd. PI]'}`,
    value: g.nama,
  }))
)

const guruPiOptions = computed(() =>
  guruList.value.map((g) => ({
    label: `${g.nama}${g.kode_guru ? ` (${g.kode_guru})` : ''} ${g.jenis_kelamin === 'P' ? '[Ustadzah PI]' : '[Ustd. Khusus]'}`,
    value: g.nama,
  }))
)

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
    errorMsg.value = err?.message || 'Gagal memuat master jadwal pelajaran.'
  } finally {
    loading.value = false
  }
}

const getSusunanArray = (item) => {
  if (Array.isArray(item.susunan_kbm) && item.susunan_kbm.length > 0) {
    return item.susunan_kbm
  }
  if (item.hari && item.kelas_madin) {
    return [
      {
        hari: item.hari,
        jam_ke: item.jam_ke || 'I',
        waktu: item.waktu || '19:30 - 20:15',
        kelas_madin: item.kelas_madin,
      },
    ]
  }
  return []
}

const toggleSort = (field) => {
  if (sortField.value === field) {
    sortAsc.value = !sortAsc.value
  } else {
    sortField.value = field
    sortAsc.value = true
  }
}

const filteredList = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  const filtered = jadwalList.value.filter((j) => {
    const st = j.status || 'AKTIF'
    if (statusFilter.value !== 'SEMUA' && st !== statusFilter.value) return false
    if (!q) return true
    const susunanText = getSusunanArray(j)
      .map((s) => `${s.hari} ${s.kelas_madin}`)
      .join(' ')
      .toLowerCase()
    return (
      j.mapel?.toLowerCase().includes(q) ||
      j.kode_mapel?.toLowerCase().includes(q) ||
      j.guru_pa?.toLowerCase().includes(q) ||
      j.guru_pi?.toLowerCase().includes(q) ||
      j.guru_pengampu?.toLowerCase().includes(q) ||
      susunanText.includes(q)
    )
  })

  return [...filtered].sort((a, b) => {
    if (sortField.value === 'susunan_kbm') {
      const lenA = getSusunanArray(a).length
      const lenB = getSusunanArray(b).length
      return sortAsc.value ? lenA - lenB : lenB - lenA
    }
    if (sortField.value === 'guru_pa') {
      const ga = String(a.guru_pa || a.guru_pengampu || '').toLowerCase()
      const gb = String(b.guru_pa || b.guru_pengampu || '').toLowerCase()
      return sortAsc.value ? ga.localeCompare(gb) : gb.localeCompare(ga)
    }
    const va = String(a[sortField.value] || '').toLowerCase()
    const vb = String(b[sortField.value] || '').toLowerCase()
    return sortAsc.value ? va.localeCompare(vb) : vb.localeCompare(va)
  })
})

const handleMapelChange = (val) => {
  form.value.mapel = val
  const found = mapelList.value.find((m) => m.nama === val)
  if (found) {
    form.value.kode_mapel = found.kode
    if (!form.value.kelompok_jenjang && found.jenjang) {
      form.value.kelompok_jenjang = found.jenjang
    }
  }
}

const addSesiRow = () => {
  form.value.susunan_kbm.push({
    hari: 'Malam Sabtu',
    jam_ke: 'I',
    waktu: '19:30 - 20:15',
    kelas_madin: kelasOptions.value[0] || 'Sifir Awal A PA',
  })
}

const removeSesiRow = (idx) => {
  form.value.susunan_kbm.splice(idx, 1)
}

const handleRowJamChange = (row) => {
  row.waktu = row.jam_ke === 'I' ? '19:30 - 20:15' : '20:15 - 21:00'
}

const handleOpenCreate = () => {
  const firstMapel = mapelList.value[0]
  form.value = {
    id: '',
    kode_mapel: firstMapel?.kode || 'A',
    mapel: firstMapel?.nama || 'Tahaji',
    mapel_2: '',
    kelompok_jenjang: 'Sifir Awal (PA & PI)',
    guru_pa: guruList.value[0]?.nama || "K.H. Muh. Ala'uddin",
    guru_pi: guruList.value[1]?.nama || "Ustd. Siti Maf'udah",
    status: 'AKTIF',
    susunan_kbm: [
      {
        hari: 'Malam Sabtu',
        jam_ke: 'I',
        waktu: '19:30 - 20:15',
        kelas_madin: kelasOptions.value[0] || 'Sifir Awal A PA',
      },
    ],
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenEdit = (item) => {
  form.value = {
    id: item.id,
    kode_mapel: item.kode_mapel || 'A',
    mapel: item.mapel || '',
    mapel_2: item.mapel_2 || '',
    kelompok_jenjang: item.kelompok_jenjang || 'Sifir Awal - Sadis',
    guru_pa: item.guru_pa || item.guru_pengampu || '',
    guru_pi: item.guru_pi || item.guru_pengampu || '',
    status: item.status || 'AKTIF',
    susunan_kbm: JSON.parse(JSON.stringify(getSusunanArray(item))),
  }
  if (form.value.susunan_kbm.length === 0) {
    addSesiRow()
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenDetail = (item) => {
  selectedJadwal.value = item
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleToggleStatus = async (item) => {
  const nextStatus = (item.status || 'AKTIF') === 'AKTIF' ? 'NONAKTIF' : 'AKTIF'
  await absensiService.saveJadwalPelajaran({
    ...item,
    status: nextStatus,
  })
  await loadData()
  showToast(`Status jadwal [${item.kode_mapel}] ${item.mapel} diubah menjadi ${nextStatus}.`)
}

const handleSave = async () => {
  if (!form.value.mapel) return
  saving.value = true
  try {
    await absensiService.saveJadwalPelajaran({
      ...form.value,
      susunan_kbm: form.value.susunan_kbm.filter((s) => s.hari && s.kelas_madin),
    })
    await loadData()
    viewMode.value = 'list'
    showToast(`Jadwal KBM mata pelajaran "${form.value.mapel}" berhasil disimpan.`)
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
  const namaMapel = itemToDelete.value.mapel
  await absensiService.deleteJadwalPelajaran(itemToDelete.value.id)
  isDeleteModalOpen.value = false
  itemToDelete.value = null
  await loadData()
  showToast(`Jadwal pelajaran "${namaMapel}" berhasil dihapus.`)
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
          <span>Master Jadwal Pelajaran Madin</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Pengaturan mata pelajaran, guru pengampu putra & putri dari Buku Induk, serta susunan jadwal KBM harian.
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
          Tambah Jadwal KBM
        </BaseButton>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="notification" role="status" class="alert alert-success text-white rounded-xl text-xs sm:text-sm font-medium shadow-sm">
      <CheckCircle2 class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notification }}</span>
    </div>

    <!-- MODE DETAIL -->
    <BaseCard
      v-if="viewMode === 'detail' && selectedJadwal"
      :title="`Detail Jadwal KBM: [${selectedJadwal.kode_mapel}] ${selectedJadwal.mapel}`"
      :subtitle="selectedJadwal.kelompok_jenjang || 'Madrasah Diniyah Qomaruddin'"
    >
      <div class="space-y-5 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-base-200/60 border border-base-300 text-xs">
          <div>
            <span class="text-base-content/65 block">Guru Pengampu Putra (PA)</span>
            <strong class="text-sm text-base-content">{{ selectedJadwal.guru_pa || selectedJadwal.guru_pengampu || '-' }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Guru Pengampu Putri (PI)</span>
            <strong class="text-sm text-base-content">{{ selectedJadwal.guru_pi || selectedJadwal.guru_pengampu || '-' }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Status Jadwal</span>
            <BaseBadge :variant="(selectedJadwal.status || 'AKTIF') === 'AKTIF' ? 'success' : 'neutral'" size="sm" class="mt-0.5">
              {{ selectedJadwal.status || 'AKTIF' }}
            </BaseBadge>
          </div>
        </div>

        <div class="space-y-2">
          <h3 class="text-sm font-bold text-base-content">Susunan Jadwal KBM</h3>
          <div class="overflow-x-auto border border-base-300 rounded-xl">
            <table class="table table-zebra w-full text-xs">
              <thead class="bg-base-200/80">
                <tr>
                  <th class="w-12">No</th>
                  <th>Hari / Malam</th>
                  <th>Jam Ke</th>
                  <th>Rentang Waktu</th>
                  <th>Kelas Sifir</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(slot, idx) in getSusunanArray(selectedJadwal)" :key="idx">
                  <td class="font-mono">{{ idx + 1 }}</td>
                  <td class="font-bold">{{ slot.hari }}</td>
                  <td class="font-mono">Jam {{ slot.jam_ke }}</td>
                  <td class="font-mono">{{ slot.waktu }} WIB</td>
                  <td class="font-semibold text-primary">{{ slot.kelas_madin }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="pt-2">
          <BaseButton variant="primary" size="sm" @click="handleOpenEdit(selectedJadwal)">
            <template #icon-left>
              <Edit class="w-4 h-4" aria-hidden="true" />
            </template>
            Edit Susunan Jadwal
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- MODE FORM -->
    <BaseCard
      v-else-if="viewMode === 'form'"
      :title="form.id ? 'Edit Jadwal Pelajaran KBM' : 'Tambah Jadwal Pelajaran KBM'"
      subtitle="Pilih mata pelajaran, guru pengampu putra & putri, dan susunan jam KBM"
    >
      <form class="space-y-5 pt-2" @submit.prevent="handleSave">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <BaseSelect
            :model-value="form.mapel"
            label="Mata Pelajaran Utama"
            :options="mapelOptions"
            searchable
            search-placeholder="Cari mata pelajaran..."
            @update:model-value="handleMapelChange"
          />
          <BaseSelect
            v-model="form.mapel_2"
            label="Mata Pelajaran Kedua (Opsional)"
            :options="mapelKeduaOptions"
            searchable
            search-placeholder="1 guru bisa ampu 2 mapel..."
          />
          <BaseInput
            v-model="form.kelompok_jenjang"
            label="Cakupan Kelas / Jenjang"
            placeholder="Contoh: Sifir Awal (PA & PI)"
          />
          <BaseSelect
            v-model="form.status"
            label="Status Jadwal KBM"
            :options="formStatusOptions"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            v-model="form.guru_pa"
            label="Guru Pengampu Putra (PA) - Ustadz"
            :options="guruPaOptions"
            searchable
            search-placeholder="Ketik nama atau kode ustadz (PA)..."
          />
          <BaseSelect
            v-model="form.guru_pi"
            label="Guru Pengampu Putri (PI) - Ustadzah / Ustadz Khusus"
            :options="guruPiOptions"
            searchable
            search-placeholder="Ketik nama atau kode ustadzah (PI)..."
          />
        </div>

        <!-- Susunan Jadwal KBM Builder -->
        <div class="space-y-3 pt-3 border-t border-base-200">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 class="text-sm font-bold text-base-content">Susunan Jadwal KBM</h3>
              <p class="text-xs text-base-content/65">Tambahkan hari malam, jam pelajaran, dan kelas Sifir yang terjadwal.</p>
            </div>
            <BaseButton type="button" variant="outline" size="xs" @click="addSesiRow">
              <template #icon-left>
                <Plus class="w-3.5 h-3.5" aria-hidden="true" />
              </template>
              Tambah Sesi KBM
            </BaseButton>
          </div>

          <div class="space-y-2">
            <div
              v-for="(slot, idx) in form.susunan_kbm"
              :key="idx"
              class="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 rounded-xl bg-base-200/50 border border-base-300 items-end text-xs"
            >
              <div class="sm:col-span-3">
                <label :for="`kbm-hari-${idx}`" class="block font-semibold text-base-content/75 mb-1">Hari / Malam</label>
                <select
                  :id="`kbm-hari-${idx}`"
                  v-model="slot.hari"
                  class="select select-bordered select-sm w-full bg-base-100 rounded-lg text-xs"
                >
                  <option v-for="h in hariOptions" :key="h" :value="h">{{ h }}</option>
                </select>
              </div>

              <div class="sm:col-span-2">
                <label :for="`kbm-jam-${idx}`" class="block font-semibold text-base-content/75 mb-1">Jam Ke</label>
                <select
                  :id="`kbm-jam-${idx}`"
                  v-model="slot.jam_ke"
                  class="select select-bordered select-sm w-full bg-base-100 rounded-lg text-xs"
                  @change="handleRowJamChange(slot)"
                >
                  <option value="I">Jam I</option>
                  <option value="II">Jam II</option>
                </select>
              </div>

              <div class="sm:col-span-3">
                <label :for="`kbm-waktu-${idx}`" class="block font-semibold text-base-content/75 mb-1">Waktu (WIB)</label>
                <input
                  :id="`kbm-waktu-${idx}`"
                  v-model="slot.waktu"
                  type="text"
                  class="input input-bordered input-sm w-full bg-base-100 rounded-lg text-xs font-mono"
                  placeholder="19:30 - 20:15"
                />
              </div>

              <div class="sm:col-span-3">
                <BaseSelect
                  v-model="slot.kelas_madin"
                  label="Kelas Sifir"
                  :options="kelasOptions"
                  size="sm"
                  searchable
                  search-placeholder="Cari kelas Sifir..."
                />
              </div>

              <div class="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  class="btn btn-ghost btn-sm btn-square text-error hover:bg-error/10"
                  aria-label="Hapus baris sesi KBM"
                  :disabled="form.susunan_kbm.length <= 1"
                  @click="removeSesiRow(idx)"
                >
                  <Trash2 class="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-4 border-t border-base-200">
          <BaseButton variant="ghost" size="sm" @click="viewMode = 'list'">Batal</BaseButton>
          <BaseButton type="submit" variant="primary" size="sm" :loading="saving">
            <template #icon-left>
              <Save class="w-4 h-4" aria-hidden="true" />
            </template>
            Simpan Jadwal KBM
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
          label="Cari Mapel / Guru / Jadwal"
          placeholder="Ketik Nahwu, Fiqih, atau nama ustadz..."
        />
        <BaseSelect
          v-model="statusFilter"
          label="Filter Status"
          :options="statusFilterOptions"
        />
      </div>

      <div v-if="errorMsg" class="py-8 text-center space-y-2">
        <AlertCircle class="w-7 h-7 text-error mx-auto" aria-hidden="true" />
        <p class="text-sm font-semibold text-base-content">{{ errorMsg }}</p>
        <BaseButton variant="outline" size="sm" @click="loadData">Muat Ulang</BaseButton>
      </div>

      <!-- Tabel Jadwal Pelajaran Sesuai Format Referensi -->
      <div v-else class="overflow-x-auto rounded-xl border border-base-300 bg-base-100 shadow-xs">
        <table class="table w-full text-sm">
          <thead class="bg-sky-50/80 dark:bg-base-200/90 text-slate-600 dark:text-base-content/80 text-xs uppercase tracking-wider font-bold border-b border-base-300">
            <tr>
              <th class="py-3.5 px-4 min-w-[180px]">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 uppercase font-bold hover:text-primary transition-colors text-left"
                  @click="toggleSort('mapel')"
                >
                  <span>Mata Pelajaran</span>
                  <ArrowUpDown class="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4 min-w-[230px]">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 uppercase font-bold hover:text-primary transition-colors text-left"
                  @click="toggleSort('guru_pa')"
                >
                  <span>Guru Pengampu (PA &amp; PI)</span>
                  <ArrowUpDown class="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4 min-w-[290px]">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 uppercase font-bold hover:text-primary transition-colors text-left"
                  @click="toggleSort('susunan_kbm')"
                >
                  <span>Susunan Jadwal KBM</span>
                  <ArrowUpDown class="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4 text-center min-w-[110px]">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 uppercase font-bold hover:text-primary transition-colors"
                  @click="toggleSort('status')"
                >
                  <span>Status</span>
                  <ArrowUpDown class="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4 text-center w-28">Aksi</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-base-200">
            <template v-if="loading">
              <tr v-for="n in 5" :key="`skel-jp-${n}`">
                <td colspan="5" class="py-3.5 px-4">
                  <div class="h-4 bg-base-200 rounded w-full"></div>
                </td>
              </tr>
            </template>

            <tr v-else-if="filteredList.length === 0">
              <td colspan="5" class="py-12 text-center text-base-content/60">
                <Inbox class="w-9 h-9 mx-auto mb-2 opacity-40" aria-hidden="true" />
                <p class="text-sm font-medium">Belum ada jadwal pelajaran yang sesuai filter.</p>
              </td>
            </tr>

            <tr
              v-else
              v-for="(item, index) in filteredList"
              :key="item.id"
              class="hover:bg-base-200/40 transition-colors"
            >
              <!-- MATA PELAJARAN -->
              <td class="py-3.5 px-4 align-top">
                <button
                  type="button"
                  class="text-left font-bold text-base-content hover:text-primary transition-colors flex items-center gap-2"
                  @click="handleOpenDetail(item)"
                >
                  <BaseBadge variant="primary" size="xs" class="font-mono font-bold">{{ item.kode_mapel }}</BaseBadge>
                  <span>{{ item.mapel }}</span>
                </button>
                <span v-if="item.mapel_2" class="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 text-[10px] font-semibold border border-emerald-200/60">
                  + {{ item.mapel_2 }} (2 Mapel)
                </span>
                <span class="text-[11px] text-base-content/60 block mt-1">
                  {{ item.kelompok_jenjang || 'Madrasah Diniyah' }}
                </span>
              </td>

              <!-- GURU PENGAMPU (PA & PI) -->
              <td class="py-3.5 px-4 align-top space-y-1.5 text-xs">
                <div class="flex items-center gap-1.5">
                  <span class="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono font-bold text-[10px] shrink-0">PA</span>
                  <span class="font-medium text-base-content">{{ item.guru_pa || item.guru_pengampu || '-' }}</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="px-1.5 py-0.5 rounded bg-secondary/10 text-secondary font-mono font-bold text-[10px] shrink-0">PI</span>
                  <span class="font-medium text-base-content">{{ item.guru_pi || item.guru_pengampu || '-' }}</span>
                </div>
              </td>

              <!-- SUSUNAN JADWAL KBM -->
              <td class="py-3.5 px-4 align-top">
                <div class="space-y-1.5">
                  <div
                    v-for="(slot, sIdx) in getSusunanArray(item)"
                    :key="sIdx"
                    class="flex flex-wrap items-center gap-1.5 text-xs bg-base-200/60 border border-base-300/70 rounded-lg px-2.5 py-1"
                  >
                    <Clock class="w-3 h-3 text-primary shrink-0" aria-hidden="true" />
                    <span class="font-semibold text-base-content">{{ slot.hari }}</span>
                    <span class="text-base-content/40">•</span>
                    <span class="font-mono text-[11px] text-base-content/80">Jam {{ slot.jam_ke }} ({{ slot.waktu }})</span>
                    <span class="text-base-content/40">•</span>
                    <span class="font-semibold text-primary text-[11px]">{{ slot.kelas_madin }}</span>
                  </div>
                </div>
              </td>

              <!-- STATUS -->
              <td class="py-3.5 px-4 text-center align-middle whitespace-nowrap">
                <BaseBadge
                  :variant="(item.status || 'AKTIF') === 'AKTIF' ? 'success' : 'neutral'"
                  size="sm"
                >
                  {{ (item.status || 'AKTIF') === 'AKTIF' ? 'Aktif' : 'Nonaktif' }}
                </BaseBadge>
              </td>

              <!-- AKSI -->
              <td class="py-3.5 px-4 text-center align-middle whitespace-nowrap">
                <BaseActionMenu label="Aksi">
                  <template #header>
                    <div class="font-bold text-sm text-base-content">{{ item.mapel }}</div>
                    <div class="text-[11px] text-base-content/60 font-mono">{{ item.hari }} • {{ item.jam_mulai }} - {{ item.jam_selesai }}</div>
                  </template>
                  <template #default="{ close }">
                    <button type="button" class="w-full flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-base-200 text-left text-xs" @click="handleOpenDetail(item); close()">
                      <Eye class="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                      <span>Lihat Detail</span>
                    </button>
                    <button type="button" class="w-full flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-base-200 text-left text-xs" @click="handleOpenEdit(item); close()">
                      <Edit class="w-4 h-4 text-warning shrink-0" aria-hidden="true" />
                      <span>Edit Jadwal</span>
                    </button>
                    <button type="button" class="w-full flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-base-200 text-left text-xs" @click="handleToggleStatus(item); close()">
                      <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>{{ (item.status || 'AKTIF') === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan' }}</span>
                    </button>
                    <div class="divider my-0.5"></div>
                    <button type="button" class="w-full flex items-center gap-2 py-2 px-3 text-error hover:bg-error/10 rounded-xl text-left text-xs" @click="promptDelete(item); close()">
                      <Trash2 class="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Hapus</span>
                    </button>
                  </template>
                </BaseActionMenu>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Delete Modal -->
    <BaseModal v-model="isDeleteModalOpen" title="Hapus Jadwal Pelajaran" max-width="md">
      <p v-if="itemToDelete" class="text-sm text-base-content/80">
        Apakah Anda yakin ingin menghapus jadwal KBM mata pelajaran <strong>[{{ itemToDelete.kode_mapel }}] {{ itemToDelete.mapel }}</strong>?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
