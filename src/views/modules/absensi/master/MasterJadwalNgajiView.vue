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
  CalendarCheck,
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
const kelompokList = ref([])
const guruList = ref([])

const searchQuery = ref('')
const sesiFilter = ref('SEMUA')

const selectedItem = ref(null)
const isDeleteModalOpen = ref(false)
const itemToDelete = ref(null)

const form = ref({
  id: '',
  waktu_sesi: 'SUBUH',
  hari_aktif: 'Sabtu - Kamis',
  jam_mulai: '05:00',
  jam_selesai: '06:00',
  kelompok_belajar: '',
  kitab_materi: '',
  pengampu: '',
  lokasi: '',
})

const sesiFilterOptions = [
  { label: 'Semua Sesi (Subuh & Sore)', value: 'SEMUA' },
  { label: 'Ngaji Subuh', value: 'SUBUH' },
  { label: 'Ngaji Sore', value: 'SORE' },
]

const formSesiOptions = [
  { label: 'Ngaji Subuh', value: 'SUBUH' },
  { label: 'Ngaji Sore', value: 'SORE' },
]

const kelompokOptions = computed(() =>
  kelompokList.value.map((k) => ({ label: `${k.nama} (${k.waktu_ngaji})`, value: k.nama }))
)

const guruOptions = computed(() =>
  guruList.value.map((g) => ({ label: `${g.nama} (${g.mapel})`, value: g.nama }))
)

const columns = [
  { key: 'waktu_sesi', label: 'Sesi Ngaji', class: 'w-28 text-center' },
  { key: 'jam', label: 'Jam Pelaksanaan', class: 'font-mono min-w-[140px]' },
  { key: 'kelompok_belajar', label: 'Kelompok Belajar', class: 'font-bold min-w-[200px]' },
  { key: 'kitab_materi', label: 'Kitab / Materi', class: 'min-w-[190px]' },
  { key: 'pengampu', label: 'Ustadz / Ustadzah Pengampu', class: 'min-w-[190px]' },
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
    const [resJn, resKlp, resGuru] = await Promise.all([
      absensiService.getJadwalNgaji(),
      absensiService.getMasterKelompokBelajar(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
    ])
    jadwalList.value = resJn.data || []
    kelompokList.value = resKlp.data || []
    guruList.value = resGuru.data || []
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat jadwal pengajian.'
  } finally {
    loading.value = false
  }
}

const filteredList = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return jadwalList.value.filter((j) => {
    if (sesiFilter.value !== 'SEMUA' && j.waktu_sesi !== sesiFilter.value) return false
    if (!q) return true
    return (
      j.kelompok_belajar?.toLowerCase().includes(q) ||
      j.kitab_materi?.toLowerCase().includes(q) ||
      j.pengampu?.toLowerCase().includes(q)
    )
  })
})

const handleKelompokSelect = (namaKlp) => {
  form.value.kelompok_belajar = namaKlp
  const klp = kelompokList.value.find((k) => k.nama === namaKlp)
  if (klp) {
    form.value.waktu_sesi = klp.waktu_ngaji || form.value.waktu_sesi
    form.value.kitab_materi = klp.materi || form.value.kitab_materi
    form.value.pengampu = klp.pengampu || form.value.pengampu
    form.value.lokasi = klp.lokasi || form.value.lokasi
    form.value.jam_mulai = klp.waktu_ngaji === 'SORE' ? '16:00' : '05:00'
    form.value.jam_selesai = klp.waktu_ngaji === 'SORE' ? '17:00' : '06:00'
  }
}

const handleOpenCreate = () => {
  const firstKlp = kelompokList.value[0]
  form.value = {
    id: '',
    waktu_sesi: firstKlp?.waktu_ngaji || 'SUBUH',
    hari_aktif: 'Sabtu - Kamis',
    jam_mulai: '05:00',
    jam_selesai: '06:00',
    kelompok_belajar: firstKlp?.nama || '',
    kitab_materi: firstKlp?.materi || '',
    pengampu: firstKlp?.pengampu || guruList.value[0]?.nama || '',
    lokasi: firstKlp?.lokasi || 'Serambi Masjid Jami\'',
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
  selectedItem.value = item
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleSave = async () => {
  if (!form.value.kelompok_belajar) return
  saving.value = true
  try {
    await absensiService.saveJadwalNgaji({ ...form.value })
    await loadData()
    viewMode.value = 'list'
    showToast(`Jadwal ngaji "${form.value.kelompok_belajar}" berhasil disimpan.`)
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
  await absensiService.deleteJadwalNgaji(itemToDelete.value.id)
  isDeleteModalOpen.value = false
  itemToDelete.value = null
  await loadData()
  showToast('Jadwal ngaji berhasil dihapus.')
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
          <CalendarCheck class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span>Master Jadwal Ngaji (Subuh & Sore)</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Pengaturan jam pelaksanaan pengajian rutin Subuh dan Sore beserta ustadz/ustadzah pengampu kelompok.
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
          Tambah Jadwal Ngaji
        </BaseButton>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="notification" role="status" class="alert alert-success text-white rounded-xl text-xs sm:text-sm font-medium shadow-sm">
      <CheckCircle2 class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notification }}</span>
    </div>

    <!-- MODE DETAIL -->
    <BaseCard v-if="viewMode === 'detail' && selectedItem" :title="`Detail Jadwal: ${selectedItem.kelompok_belajar}`" :subtitle="`Sesi ${selectedItem.waktu_sesi === 'SUBUH' ? 'Ngaji Subuh' : 'Ngaji Sore'} (${selectedItem.hari_aktif})`">
      <div class="space-y-4 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-base-200/60 border border-base-300 text-xs">
          <div>
            <span class="text-base-content/65 block">Jam Pelaksanaan</span>
            <strong class="font-mono text-sm text-base-content">{{ selectedItem.jam_mulai }} - {{ selectedItem.jam_selesai }} WIB</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Ustadz / Ustadzah Pengampu</span>
            <strong class="text-sm text-primary">{{ selectedItem.pengampu }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Lokasi Majelis</span>
            <strong class="text-sm text-base-content">{{ selectedItem.lokasi }}</strong>
          </div>
        </div>

        <div class="p-4 rounded-xl border border-base-300 bg-base-100 text-xs space-y-1">
          <span class="text-base-content/65 block">Kitab & Materi Kajian</span>
          <strong class="text-sm text-base-content">{{ selectedItem.kitab_materi }}</strong>
        </div>

        <div>
          <BaseButton variant="primary" size="sm" @click="handleOpenEdit(selectedItem)">
            <template #icon-left>
              <Edit class="w-4 h-4" aria-hidden="true" />
            </template>
            Edit Jadwal Ngaji
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- MODE FORM -->
    <BaseCard v-else-if="viewMode === 'form'" :title="form.id ? 'Edit Jadwal Ngaji' : 'Tambah Jadwal Ngaji'" subtitle="Tautkan kelompok belajar dengan waktu ngaji Subuh atau Sore">
      <form class="space-y-4 pt-2" @submit.prevent="handleSave">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            :model-value="form.kelompok_belajar"
            label="Pilih Kelompok Belajar"
            :options="kelompokOptions"
            @update:model-value="handleKelompokSelect"
          />
          <BaseSelect
            v-model="form.waktu_sesi"
            label="Sesi Ngaji"
            :options="formSesiOptions"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseInput
            v-model="form.hari_aktif"
            label="Hari Aktif"
            placeholder="Contoh: Sabtu - Kamis"
          />
          <BaseInput
            v-model="form.jam_mulai"
            type="time"
            label="Jam Mulai"
          />
          <BaseInput
            v-model="form.jam_selesai"
            type="time"
            label="Jam Selesai"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseInput
            v-model="form.kitab_materi"
            label="Kitab / Materi"
            placeholder="Nama kitab atau fokus tahfidz"
          />
          <BaseSelect
            v-model="form.pengampu"
            label="Pengampu (Buku Induk)"
            :options="guruOptions"
          />
          <BaseInput
            v-model="form.lokasi"
            label="Tempat Mengaji"
            placeholder="Serambi Masjid / Musholla Putri"
          />
        </div>

        <div class="flex items-center justify-end gap-2 pt-4 border-t border-base-200">
          <BaseButton variant="ghost" size="sm" @click="viewMode = 'list'">Batal</BaseButton>
          <BaseButton type="submit" variant="primary" size="sm" :loading="saving">
            <template #icon-left>
              <Save class="w-4 h-4" aria-hidden="true" />
            </template>
            Simpan Jadwal Ngaji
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
          label="Cari Jadwal / Kelompok / Pengampu"
          placeholder="Ketik nama kelompok, kitab, atau ustadz..."
        />
        <BaseSelect
          v-model="sesiFilter"
          label="Filter Sesi"
          :options="sesiFilterOptions"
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
        empty-text="Belum ada jadwal ngaji yang sesuai pencarian."
      >
        <template #cell-waktu_sesi="{ value }">
          <BaseBadge :variant="value === 'SUBUH' ? 'primary' : 'secondary'" size="xs">
            {{ value === 'SUBUH' ? 'Subuh' : 'Sore' }}
          </BaseBadge>
        </template>

        <template #cell-jam="{ item }">
          <div class="font-mono text-xs font-bold">{{ item.jam_mulai }} - {{ item.jam_selesai }}</div>
          <div class="text-[10px] text-base-content/65">{{ item.hari_aktif }}</div>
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
    <BaseModal v-model="isDeleteModalOpen" title="Hapus Jadwal Ngaji" max-width="md">
      <p v-if="itemToDelete" class="text-sm text-base-content/80">
        Hapus jadwal <strong>{{ itemToDelete.kelompok_belajar }}</strong> ({{ itemToDelete.jam_mulai }} - {{ itemToDelete.jam_selesai }})?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
