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
  Clock,
  Plus,
  Eye,
  Edit,
  Trash2,
  ArrowLeft,
  Save,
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

const jadwalList = ref([])
const guruList = ref([])
const guruSearch = ref('')

const selectedItem = ref(null)
const isDeleteModalOpen = ref(false)
const itemToDelete = ref(null)

const form = ref({
  id: '',
  kode: 'SUBUH',
  nama: 'Sholat Subuh Berjamaah',
  jam_buka_scan: '04:05',
  batas_tepat_waktu: '04:30',
  jam_tutup_scan: '05:00',
  lokasi_pos: 'Pos QR Pintu Utama Masjid Jami\' & Musholla Putri',
  pengurus_pemantau: [],
  metode: 'Scan QR Code KTS',
})

const kodeSholatOptions = [
  { label: 'SUBUH (Sholat Subuh)', value: 'SUBUH' },
  { label: 'MAGHRIB (Sholat Maghrib)', value: 'MAGHRIB' },
  { label: 'ISYA (Sholat Isya\')', value: 'ISYA' },
]

const columns = [
  { key: 'nama', label: 'Waktu Sholat Wajib', class: 'font-bold min-w-[180px]' },
  { key: 'rentang_scan', label: 'Jam Scan QR KTS', class: 'font-mono min-w-[160px]' },
  { key: 'batas_tepat_waktu', label: 'Batas Tepat Waktu', class: 'font-mono text-center w-36' },
  { key: 'pengurus_pemantau', label: 'Pengurus Pondok Pemantau', class: 'min-w-[220px]' },
  { key: 'lokasi_pos', label: 'Lokasi Pos Kamera', class: 'min-w-[190px]' },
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
    const [resJs, resGuru] = await Promise.all([
      absensiService.getJadwalSholat(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
    ])
    jadwalList.value = resJs.data || []
    guruList.value = resGuru.data || []
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat master jadwal waktu sholat.'
  } finally {
    loading.value = false
  }
}

const filteredGuruChoices = computed(() => {
  const q = guruSearch.value.toLowerCase().trim()
  if (!q) return guruList.value
  return guruList.value.filter(
    (g) => g.nama?.toLowerCase().includes(q) || g.kode_guru?.toLowerCase().includes(q)
  )
})

const togglePengurus = (nama) => {
  const idx = form.value.pengurus_pemantau.indexOf(nama)
  if (idx === -1) form.value.pengurus_pemantau.push(nama)
  else form.value.pengurus_pemantau.splice(idx, 1)
}

const handleOpenCreate = () => {
  form.value = {
    id: '',
    kode: 'SUBUH',
    nama: 'Sholat Subuh Berjamaah',
    jam_buka_scan: '04:05',
    batas_tepat_waktu: '04:30',
    jam_tutup_scan: '05:00',
    lokasi_pos: 'Pos QR Masjid Jami\' & Musholla Putri',
    pengurus_pemantau: [],
    metode: 'Scan QR Code KTS',
  }
  guruSearch.value = ''
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenEdit = (item) => {
  form.value = {
    ...item,
    pengurus_pemantau: [...(item.pengurus_pemantau || [])],
  }
  guruSearch.value = ''
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenDetail = (item) => {
  selectedItem.value = item
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleSave = async () => {
  if (!form.value.nama) return
  saving.value = true
  try {
    await absensiService.saveJadwalSholat({ ...form.value })
    await loadData()
    viewMode.value = 'list'
    showToast(`Jadwal waktu sholat "${form.value.nama}" berhasil disimpan.`)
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
  await absensiService.deleteJadwalSholat(itemToDelete.value.id)
  isDeleteModalOpen.value = false
  itemToDelete.value = null
  await loadData()
  showToast('Jadwal waktu sholat berhasil dihapus.')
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
          <Clock class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span>Master Jadwal Waktu Sholat (QR KTS)</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Pengaturan jam pemindaian QR Code Kartu Tanda Santri (KTS) khusus <strong>Sholat Subuh, Maghrib, dan Isya'</strong> beserta pengurus pemantau.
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
          Tambah Jadwal Sholat
        </BaseButton>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="notification" role="status" class="alert alert-success text-white rounded-xl text-xs sm:text-sm font-medium shadow-sm">
      <CheckCircle2 class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notification }}</span>
    </div>

    <!-- MODE DETAIL -->
    <BaseCard v-if="viewMode === 'detail' && selectedItem" :title="`Detail Waktu Sholat: ${selectedItem.nama}`" :subtitle="`Metode: ${selectedItem.metode}`">
      <div class="space-y-5 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-base-200/60 border border-base-300 text-xs">
          <div>
            <span class="text-base-content/65 block">Jam Buka Kamera Scan</span>
            <strong class="font-mono text-base text-base-content">{{ selectedItem.jam_buka_scan }} WIB</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Batas Tepat Waktu (Iqomah)</span>
            <strong class="font-mono text-base text-primary">{{ selectedItem.batas_tepat_waktu }} WIB</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Jam Tutup Scan</span>
            <strong class="font-mono text-base text-base-content">{{ selectedItem.jam_tutup_scan }} WIB</strong>
          </div>
        </div>

        <div class="space-y-1 text-xs sm:text-sm">
          <span class="font-bold text-base-content/70 uppercase tracking-wider text-xs block">Lokasi Pos Perangkat Kamera</span>
          <p class="font-semibold text-base-content">{{ selectedItem.lokasi_pos }}</p>
        </div>

        <div class="space-y-2">
          <span class="font-bold text-base-content/70 uppercase tracking-wider text-xs block">Pengurus Pondok Pemantau</span>
          <div class="flex flex-wrap gap-2">
            <BaseBadge
              v-for="p in selectedItem.pengurus_pemantau"
              :key="p"
              variant="primary"
              outline
              size="md"
            >
              {{ p }}
            </BaseBadge>
          </div>
        </div>

        <div>
          <BaseButton variant="primary" size="sm" @click="handleOpenEdit(selectedItem)">
            <template #icon-left>
              <Edit class="w-4 h-4" aria-hidden="true" />
            </template>
            Edit Jadwal Sholat
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- MODE FORM -->
    <BaseCard v-else-if="viewMode === 'form'" :title="form.id ? 'Edit Jadwal Waktu Sholat' : 'Tambah Jadwal Waktu Sholat'" subtitle="Tentukan jam buka scan QR KTS, batas masbuq, dan pengurus pondok yang bertugas">
      <form class="space-y-4 pt-2" @submit.prevent="handleSave">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseSelect
            v-model="form.kode"
            label="Kode Sesi Sholat"
            :options="kodeSholatOptions"
          />
          <div class="sm:col-span-2">
            <BaseInput
              v-model="form.nama"
              label="Nama Sesi Sholat"
              placeholder="Contoh: Sholat Subuh Berjamaah"
              required
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseInput
            v-model="form.jam_buka_scan"
            type="time"
            label="Jam Buka Kamera Scan"
          />
          <BaseInput
            v-model="form.batas_tepat_waktu"
            type="time"
            label="Batas Tepat Waktu (Sebelum Masbuq)"
          />
          <BaseInput
            v-model="form.jam_tutup_scan"
            type="time"
            label="Jam Tutup Kamera Scan"
          />
        </div>

        <BaseInput
          v-model="form.lokasi_pos"
          label="Lokasi Pos Perangkat Kamera (HP / Laptop)"
          placeholder="Contoh: Pos QR Pintu Utama Masjid Jami' & Musholla Putri"
        />

        <!-- Pilih Pengurus Pemantau dari Buku Induk -->
        <div class="space-y-2 pt-2 border-t border-base-200">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span class="text-xs font-bold text-base-content">
              Pilih Pengurus Pondok Pemantau ({{ form.pengurus_pemantau.length }} dipilih)
            </span>
            <div class="relative w-full sm:w-64">
              <Search class="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" aria-hidden="true" />
              <label for="search-pengurus-sholat" class="sr-only">Cari pengurus</label>
              <input
                id="search-pengurus-sholat"
                v-model="guruSearch"
                type="search"
                placeholder="Cari pengurus / ustadz..."
                class="input input-bordered input-xs w-full pl-8 rounded-lg bg-base-100 text-xs"
              />
            </div>
          </div>

          <div class="max-h-52 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 p-3 border border-base-300 rounded-xl bg-base-200/30">
            <label
              v-for="g in filteredGuruChoices"
              :key="g.id"
              :for="`chk-pgr-${g.id}`"
              class="flex items-center gap-2.5 p-2 rounded-lg bg-base-100 border border-base-300/70 hover:border-primary text-xs cursor-pointer"
            >
              <input
                :id="`chk-pgr-${g.id}`"
                type="checkbox"
                class="checkbox checkbox-primary checkbox-xs rounded"
                :checked="form.pengurus_pemantau.includes(g.nama)"
                @change="togglePengurus(g.nama)"
              />
              <span class="truncate font-medium text-base-content">{{ g.nama }}</span>
            </label>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-4 border-t border-base-200">
          <BaseButton variant="ghost" size="sm" @click="viewMode = 'list'">Batal</BaseButton>
          <BaseButton type="submit" variant="primary" size="sm" :loading="saving">
            <template #icon-left>
              <Save class="w-4 h-4" aria-hidden="true" />
            </template>
            Simpan Jadwal Sholat
          </BaseButton>
        </div>
      </form>
    </BaseCard>

    <!-- MODE LIST -->
    <BaseCard v-else>
      <div v-if="errorMsg" class="py-8 text-center space-y-2">
        <AlertCircle class="w-7 h-7 text-error mx-auto" aria-hidden="true" />
        <p class="text-sm font-semibold text-base-content">{{ errorMsg }}</p>
        <BaseButton variant="outline" size="sm" @click="loadData">Muat Ulang</BaseButton>
      </div>

      <BaseTable
        v-else
        :columns="columns"
        :items="jadwalList"
        :loading="loading"
        empty-text="Belum ada jadwal waktu sholat yang diatur."
      >
        <template #cell-rentang_scan="{ item }">
          <span class="font-mono font-bold text-xs">{{ item.jam_buka_scan }} - {{ item.jam_tutup_scan }} WIB</span>
        </template>

        <template #cell-batas_tepat_waktu="{ value }">
          <BaseBadge variant="success" outline size="xs" class="font-mono font-bold">{{ value }} WIB</BaseBadge>
        </template>

        <template #cell-pengurus_pemantau="{ value }">
          <div class="flex flex-wrap gap-1">
            <BaseBadge
              v-for="p in value || []"
              :key="p"
              variant="neutral"
              outline
              size="xs"
            >
              {{ p }}
            </BaseBadge>
          </div>
        </template>

        <template #actions="{ item }">
          <div class="dropdown dropdown-end">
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
    <BaseModal v-model="isDeleteModalOpen" title="Hapus Jadwal Waktu Sholat" max-width="md">
      <p v-if="itemToDelete" class="text-sm text-base-content/80">
        Hapus jadwal pemantauan <strong>{{ itemToDelete.nama }}</strong>?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
