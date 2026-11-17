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
  Users,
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

const kelompokList = ref([])
const guruList = ref([])
const allSantri = ref([])

const searchQuery = ref('')
const waktuFilter = ref('SEMUA')

const selectedKelompok = ref(null)
const isDeleteModalOpen = ref(false)
const itemToDelete = ref(null)

// Modal Pilih Santri yang Ikut dari Buku Induk
const isPesertaModalOpen = ref(false)
const santriSearch = ref('')
const selectedSantriIds = ref([])
const savingPeserta = ref(false)

const form = ref({
  id: '',
  nama: '',
  waktu_ngaji: 'SUBUH',
  materi: '',
  pengampu: '',
  lokasi: '',
  kuota: 35,
})

const waktuFilterOptions = [
  { label: 'Semua Sesi (Subuh & Sore)', value: 'SEMUA' },
  { label: 'Ngaji Subuh', value: 'SUBUH' },
  { label: 'Ngaji Sore', value: 'SORE' },
]

const formWaktuOptions = [
  { label: 'Ngaji Subuh (05:00 - 06:00 WIB)', value: 'SUBUH' },
  { label: 'Ngaji Sore (16:00 - 17:00 WIB)', value: 'SORE' },
]

const guruOptions = computed(() =>
  guruList.value.map((g) => ({
    label: `${g.nama} (${g.jenis_kelamin === 'P' ? 'Ustadzah' : 'Ustadz'} - ${g.mapel})`,
    value: g.nama,
  }))
)

const columns = [
  { key: 'nama', label: 'Nama Kelompok / Halaqah', class: 'font-bold min-w-[200px]' },
  { key: 'waktu_ngaji', label: 'Waktu Ngaji', class: 'text-center w-28' },
  { key: 'materi', label: 'Kitab / Materi', class: 'min-w-[200px]' },
  { key: 'pengampu', label: 'Ustadz / Ustadzah Pengampu', class: 'min-w-[190px]' },
  { key: 'lokasi', label: 'Tempat', class: 'min-w-[170px]' },
  { key: 'peserta', label: 'Santri Ikut', class: 'text-center w-28' },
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
    const [resKlp, resGuru, resSantri] = await Promise.all([
      absensiService.getMasterKelompokBelajar(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
      absensiService.getSantriBukuInduk({ status: 'AKTIF' }),
    ])
    kelompokList.value = resKlp.data || []
    guruList.value = resGuru.data || []
    allSantri.value = resSantri.data || []
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat master kelompok belajar.'
  } finally {
    loading.value = false
  }
}

const filteredList = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return kelompokList.value.filter((k) => {
    if (waktuFilter.value !== 'SEMUA' && k.waktu_ngaji !== waktuFilter.value) return false
    if (!q) return true
    return (
      k.nama?.toLowerCase().includes(q) ||
      k.materi?.toLowerCase().includes(q) ||
      k.pengampu?.toLowerCase().includes(q) ||
      k.lokasi?.toLowerCase().includes(q)
    )
  })
})

const pesertaSelectedKelompok = computed(() => {
  if (!selectedKelompok.value) return []
  return allSantri.value.filter((s) => s.kelompok_belajar === selectedKelompok.value.nama)
})

const handleOpenCreate = () => {
  form.value = {
    id: '',
    nama: '',
    waktu_ngaji: 'SUBUH',
    materi: '',
    pengampu: guruList.value[0]?.nama || '',
    lokasi: 'Serambi Masjid Jami\' Qomaruddin',
    kuota: 35,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenEdit = (item) => {
  form.value = {
    id: item.id,
    nama: item.nama,
    waktu_ngaji: item.waktu_ngaji || 'SUBUH',
    materi: item.materi || '',
    pengampu: item.pengampu || '',
    lokasi: item.lokasi || '',
    kuota: Number(item.kuota) || 35,
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenDetail = (item) => {
  selectedKelompok.value = item
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleSave = async () => {
  if (!form.value.nama) return
  saving.value = true
  try {
    await absensiService.saveMasterKelompokBelajar({
      ...form.value,
      kuota: Number(form.value.kuota) || 35,
    })
    await loadData()
    viewMode.value = 'list'
    showToast(`Kelompok belajar "${form.value.nama}" berhasil disimpan.`)
  } finally {
    saving.value = false
  }
}

const openPilihPeserta = (item) => {
  selectedKelompok.value = item
  santriSearch.value = ''
  selectedSantriIds.value = allSantri.value
    .filter((s) => s.kelompok_belajar === item.nama)
    .map((s) => s.id)
  isPesertaModalOpen.value = true
}

const filteredModalSantri = computed(() => {
  const q = santriSearch.value.toLowerCase().trim()
  const namaKlp = (selectedKelompok.value?.nama || '').toLowerCase()
  const isPutri = namaKlp.includes('putri')
  const isPutra = namaKlp.includes('putra')

  return allSantri.value.filter((s) => {
    if (isPutri && s.jenis_kelamin !== 'P') return false
    if (isPutra && s.jenis_kelamin !== 'L') return false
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

const savePesertaKelompok = async () => {
  if (!selectedKelompok.value) return
  savingPeserta.value = true
  try {
    const prevIds = allSantri.value
      .filter((s) => s.kelompok_belajar === selectedKelompok.value.nama)
      .map((s) => s.id)
    const removed = prevIds.filter((id) => !selectedSantriIds.value.includes(id))
    if (removed.length > 0) await absensiService.removeSantriFromKelompok(removed)
    if (selectedSantriIds.value.length > 0) {
      await absensiService.assignSantriToKelompok(selectedSantriIds.value, selectedKelompok.value.nama)
    }
    isPesertaModalOpen.value = false
    await loadData()
    showToast(`Daftar santri peserta ${selectedKelompok.value.nama} berhasil diperbarui.`)
  } finally {
    savingPeserta.value = false
  }
}

const promptDelete = (item) => {
  itemToDelete.value = item
  isDeleteModalOpen.value = true
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return
  const targetName = itemToDelete.value.nama
  await absensiService.deleteMasterKelompokBelajar(itemToDelete.value.id)
  isDeleteModalOpen.value = false
  itemToDelete.value = null
  await loadData()
  showToast(`Kelompok "${targetName}" berhasil dihapus.`)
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
          <Users class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span>Master Kelompok Belajar & Halaqah Ngaji</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Atur kelompok <strong>Ngaji Subuh</strong> dan <strong>Ngaji Sore</strong>, tetapkan ustadz/ustadzah pengampu, dan pilih siapa saja santri yang mengikuti.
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
          Tambah Kelompok Belajar
        </BaseButton>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="notification" role="status" class="alert alert-success text-white rounded-xl text-xs sm:text-sm font-medium shadow-sm">
      <CheckCircle2 class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notification }}</span>
    </div>

    <!-- MODE DETAIL -->
    <BaseCard v-if="viewMode === 'detail' && selectedKelompok" :title="`Detail Kelompok: ${selectedKelompok.nama}`" :subtitle="`Pengampu: ${selectedKelompok.pengampu} • Lokasi: ${selectedKelompok.lokasi}`">
      <div class="space-y-5 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-base-200/60 border border-base-300 text-xs">
          <div>
            <span class="text-base-content/65 block">Waktu Ngaji</span>
            <strong class="text-sm text-primary">{{ selectedKelompok.waktu_ngaji === 'SUBUH' ? 'Ngaji Subuh' : 'Ngaji Sore' }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Kitab / Materi</span>
            <strong class="text-sm text-base-content">{{ selectedKelompok.materi }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Jumlah Peserta</span>
            <strong class="text-sm text-base-content">{{ pesertaSelectedKelompok.length }} / {{ selectedKelompok.kuota }} Santri</strong>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-base-content">Daftar Santri yang Mengikuti Kelompok Ini</h3>
          <BaseButton variant="outline" size="sm" @click="openPilihPeserta(selectedKelompok)">
            <template #icon-left>
              <UserPlus class="w-4 h-4 text-primary" aria-hidden="true" />
            </template>
            Pilih Santri Peserta (Buku Induk)
          </BaseButton>
        </div>

        <div v-if="pesertaSelectedKelompok.length === 0" class="p-6 text-center border border-dashed border-base-300 rounded-xl text-xs text-base-content/70">
          Belum ada santri yang dipilih untuk kelompok ngaji ini.
        </div>

        <div v-else class="overflow-x-auto border border-base-300 rounded-xl">
          <table class="table table-zebra w-full text-xs">
            <thead class="bg-base-200/80">
              <tr>
                <th class="w-12">No</th>
                <th>NIS</th>
                <th>Nama Santri</th>
                <th>Kelas Madin</th>
                <th>Asrama / Kamar</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(s, idx) in pesertaSelectedKelompok" :key="s.id">
                <td class="font-mono">{{ idx + 1 }}</td>
                <td class="font-mono font-bold">{{ s.nomor_induk }}</td>
                <td class="font-bold">{{ s.nama_lengkap }}</td>
                <td>{{ s.kelas_madin }}</td>
                <td>{{ s.kamar_pondok || '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </BaseCard>

    <!-- MODE FORM -->
    <BaseCard v-else-if="viewMode === 'form'" :title="form.id ? 'Edit Kelompok Belajar' : 'Tambah Kelompok Belajar Baru'" subtitle="Pilih waktu ngaji (Subuh/Sore) dan ustadz/ustadzah pengampu dari Buku Induk">
      <form class="space-y-4 pt-2" @submit.prevent="handleSave">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="sm:col-span-2">
            <BaseInput
              v-model="form.nama"
              label="Nama Kelompok Belajar / Halaqah"
              placeholder="Contoh: Ngaji Subuh Fathul Qorib Putra"
              required
            />
          </div>
          <BaseSelect
            v-model="form.waktu_ngaji"
            label="Waktu Pelaksanaan"
            :options="formWaktuOptions"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput
            v-model="form.materi"
            label="Kitab / Fokus Kajian"
            placeholder="Contoh: Kitab Fathul Qorib Al-Mujib"
            required
          />
          <BaseSelect
            v-model="form.pengampu"
            label="Ustadz / Ustadzah Pengampu (Buku Induk)"
            :options="guruOptions"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="sm:col-span-2">
            <BaseInput
              v-model="form.lokasi"
              label="Tempat / Majelis Pengajian"
              placeholder="Contoh: Serambi Utama Masjid Jami'"
            />
          </div>
          <BaseInput
            v-model="form.kuota"
            type="number"
            label="Kuota Maksimal Peserta"
          />
        </div>

        <div class="flex items-center justify-end gap-2 pt-4 border-t border-base-200">
          <BaseButton variant="ghost" size="sm" @click="viewMode = 'list'">Batal</BaseButton>
          <BaseButton type="submit" variant="primary" size="sm" :loading="saving">
            <template #icon-left>
              <Save class="w-4 h-4" aria-hidden="true" />
            </template>
            Simpan Kelompok Belajar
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
          label="Cari Kelompok / Kitab / Pengampu"
          placeholder="Ketik nama kelompok, kitab, atau ustadz..."
        />
        <BaseSelect
          v-model="waktuFilter"
          label="Filter Sesi Ngaji"
          :options="waktuFilterOptions"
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
        empty-text="Belum ada kelompok belajar yang sesuai pencarian."
      >
        <template #cell-waktu_ngaji="{ value }">
          <BaseBadge :variant="value === 'SUBUH' ? 'primary' : 'secondary'" size="xs">
            {{ value === 'SUBUH' ? 'Subuh' : 'Sore' }}
          </BaseBadge>
        </template>

        <template #cell-peserta="{ item }">
          <span class="font-mono text-xs font-bold">{{ item.terisi || 0 }} / {{ item.kuota }}</span>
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
                <button type="button" class="flex items-center gap-2 py-2 px-3 rounded-xl" @click="openPilihPeserta(item)">
                  <UserPlus class="w-4 h-4 text-secondary" aria-hidden="true" />
                  <span>Pilih Santri Ikut</span>
                </button>
              </li>
              <li>
                <button type="button" class="flex items-center gap-2 py-2 px-3 rounded-xl" @click="handleOpenEdit(item)">
                  <Edit class="w-4 h-4 text-warning" aria-hidden="true" />
                  <span>Edit Kelompok</span>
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

    <!-- Modal Pilih Santri Ikut Ngaji -->
    <BaseModal
      v-model="isPesertaModalOpen"
      :title="`Pilih Santri Peserta: ${selectedKelompok?.nama || ''}`"
      max-width="2xl"
    >
      <div class="space-y-4">
        <div class="relative">
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" aria-hidden="true" />
          <label for="search-peserta-klp" class="sr-only">Cari santri</label>
          <input
            id="search-peserta-klp"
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
            :for="`chk-klp-m-${s.id}`"
            class="flex items-center justify-between gap-3 p-3 hover:bg-base-200/50 cursor-pointer text-xs"
          >
            <div class="flex items-center gap-3 min-w-0">
              <input
                :id="`chk-klp-m-${s.id}`"
                type="checkbox"
                class="checkbox checkbox-primary checkbox-sm rounded"
                :checked="selectedSantriIds.includes(s.id)"
                @change="toggleSantri(s.id)"
              />
              <div class="min-w-0">
                <div class="font-bold text-base-content truncate">{{ s.nama_lengkap }}</div>
                <div class="text-[11px] text-base-content/70 font-mono">
                  NIS {{ s.nomor_induk }} • {{ s.kelas_madin }}
                </div>
              </div>
            </div>
            <BaseBadge :variant="selectedSantriIds.includes(s.id) ? 'primary' : 'neutral'" size="xs">
              {{ selectedSantriIds.includes(s.id) ? 'Ikut' : s.jenis_kelamin }}
            </BaseBadge>
          </label>
        </div>

        <div class="text-xs text-base-content/75">
          Total santri dipilih: <strong>{{ selectedSantriIds.length }} santri</strong>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isPesertaModalOpen = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" :loading="savingPeserta" @click="savePesertaKelompok">
          Simpan Peserta
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Delete Modal -->
    <BaseModal v-model="isDeleteModalOpen" title="Hapus Kelompok Belajar" max-width="md">
      <p v-if="itemToDelete" class="text-sm text-base-content/80">
        Apakah Anda yakin ingin menghapus kelompok belajar <strong>{{ itemToDelete.nama }}</strong>?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
