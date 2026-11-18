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
  ArrowUpDown,
  Inbox,
} from 'lucide-vue-next'

const viewMode = ref('list') // 'list' | 'form' | 'detail'
const loading = ref(true)
const errorMsg = ref('')
const saving = ref(false)
const notification = ref('')

const kelompokList = ref([])
const mapelList = ref([])
const guruList = ref([])
const allSantri = ref([])

const searchQuery = ref('')
const kategoriFilter = ref('SEMUA')
const sortField = ref('nama')
const sortAsc = ref(true)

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
  kategori: 'Ngaji Subuh',
  waktu_ngaji: 'SUBUH',
  materi: '',
  pengampu: '',
  lokasi: '',
  kuota: 35,
  jumlah_default: 0,
  mapel_aktif: [],
})

const kategoriOptions = [
  { label: 'Semua Kategori Kelompok', value: 'SEMUA' },
  { label: 'Ngaji Subuh', value: 'Ngaji Subuh' },
  { label: 'Ngaji Sore', value: 'Ngaji Sore' },
  { label: 'Kitab Kuning', value: 'Kitab Kuning' },
  { label: 'Tahfidz Al-Qur\'an', value: 'Tahfidz Al-Qur\'an' },
  { label: 'Madrasah Diniyah', value: 'Madrasah Diniyah' },
]

const formKategoriOptions = kategoriOptions.filter((k) => k.value !== 'SEMUA')

const formWaktuOptions = [
  { label: 'Ngaji Subuh (05:00 - 06:00 WIB)', value: 'SUBUH' },
  { label: 'Ngaji Sore (16:00 - 17:00 WIB)', value: 'SORE' },
]

const guruOptions = computed(() =>
  guruList.value.map((g) => ({
    label: `${g.nama} (${g.jenis_kelamin === 'P' ? 'Ustadzah' : 'Ustadz'})`,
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
    const [resKlp, resMapel, resGuru, resSantri] = await Promise.all([
      absensiService.getMasterKelompokBelajar(),
      absensiService.getMasterMapel(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
      absensiService.getSantriBukuInduk({ status: 'AKTIF' }),
    ])
    kelompokList.value = resKlp.data || []
    mapelList.value = resMapel.data || []
    guruList.value = resGuru.data || []
    allSantri.value = resSantri.data || []
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat master kelompok belajar.'
  } finally {
    loading.value = false
  }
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
  const filtered = kelompokList.value.filter((k) => {
    if (kategoriFilter.value !== 'SEMUA' && k.kategori !== kategoriFilter.value) return false
    if (!q) return true
    return (
      k.nama?.toLowerCase().includes(q) ||
      k.kategori?.toLowerCase().includes(q) ||
      k.pengampu?.toLowerCase().includes(q) ||
      (k.mapel_aktif || []).some((m) => m.toLowerCase().includes(q))
    )
  })

  return [...filtered].sort((a, b) => {
    let valA = ''
    let valB = ''
    if (sortField.value === 'jumlah_santri') {
      valA = Number(a.jumlah_santri || a.terisi || 0)
      valB = Number(b.jumlah_santri || b.terisi || 0)
      return sortAsc.value ? valA - valB : valB - valA
    }
    if (sortField.value === 'mapel_aktif') {
      valA = (a.mapel_aktif || []).length
      valB = (b.mapel_aktif || []).length
      return sortAsc.value ? valA - valB : valB - valA
    }
    valA = String(a[sortField.value] || '').toLowerCase()
    valB = String(b[sortField.value] || '').toLowerCase()
    return sortAsc.value ? valA.localeCompare(valB) : valB.localeCompare(valA)
  })
})

const pesertaSelectedKelompok = computed(() => {
  if (!selectedKelompok.value) return []
  return allSantri.value.filter((s) => s.kelompok_belajar === selectedKelompok.value.nama)
})

const getKategoriBadgeVariant = (kategori) => {
  if (kategori === 'Ngaji Subuh') return 'primary'
  if (kategori === 'Ngaji Sore') return 'secondary'
  if (kategori === 'Tahfidz Al-Qur\'an') return 'success'
  if (kategori === 'Kitab Kuning') return 'accent'
  return 'neutral'
}

const handleKategoriChange = (val) => {
  form.value.kategori = val
  if (val === 'Ngaji Subuh') form.value.waktu_ngaji = 'SUBUH'
  if (val === 'Ngaji Sore') form.value.waktu_ngaji = 'SORE'
}

const toggleMapelAktif = (namaMapel) => {
  const idx = form.value.mapel_aktif.indexOf(namaMapel)
  if (idx === -1) {
    form.value.mapel_aktif.push(namaMapel)
  } else {
    form.value.mapel_aktif.splice(idx, 1)
  }
}

const handleOpenCreate = () => {
  form.value = {
    id: '',
    nama: '',
    kategori: 'Ngaji Subuh',
    waktu_ngaji: 'SUBUH',
    materi: '',
    pengampu: guruList.value[0]?.nama || '',
    lokasi: 'Serambi Masjid Jami\' Qomaruddin',
    kuota: 35,
    jumlah_default: 0,
    mapel_aktif: [],
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenEdit = (item) => {
  form.value = {
    id: item.id,
    nama: item.nama,
    kategori: item.kategori || (item.waktu_ngaji === 'SUBUH' ? 'Ngaji Subuh' : 'Ngaji Sore'),
    waktu_ngaji: item.waktu_ngaji || 'SUBUH',
    materi: item.materi || '',
    pengampu: item.pengampu || '',
    lokasi: item.lokasi || '',
    kuota: Number(item.kuota) || 35,
    jumlah_default: Number(item.jumlah_default || 0),
    mapel_aktif: [...(item.mapel_aktif || [])],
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
          <span>Master Kelompok Belajar</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Kelola kelompok belajar santri, kategori kegiatan, jumlah peserta dari Buku Induk, dan mata pelajaran yang aktif.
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
    <BaseCard
      v-if="viewMode === 'detail' && selectedKelompok"
      :title="`Detail Kelompok: ${selectedKelompok.nama}`"
      :subtitle="`Kategori: ${selectedKelompok.kategori} • Pengampu: ${selectedKelompok.pengampu || '-'}`"
    >
      <div class="space-y-5 pt-2">
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-base-200/60 border border-base-300 text-xs">
          <div>
            <span class="text-base-content/65 block">Kategori Kelompok</span>
            <strong class="text-sm text-primary">{{ selectedKelompok.kategori }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Sesi Presensi</span>
            <strong class="text-sm text-base-content">{{ selectedKelompok.waktu_ngaji === 'SUBUH' ? 'Ngaji Subuh' : 'Ngaji Sore' }}</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Jumlah Santri</span>
            <strong class="text-sm text-base-content">{{ pesertaSelectedKelompok.length || selectedKelompok.jumlah_santri || 0 }} Santri</strong>
          </div>
          <div>
            <span class="text-base-content/65 block">Mapel Aktif</span>
            <strong class="text-sm text-base-content">{{ (selectedKelompok.mapel_aktif || []).length }} Mata Pelajaran</strong>
          </div>
        </div>

        <div class="space-y-2">
          <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/70">Mata Pelajaran yang Aktif</h3>
          <div class="flex flex-wrap gap-1.5">
            <BaseBadge
              v-for="mp in selectedKelompok.mapel_aktif"
              :key="mp"
              variant="primary"
              outline
              size="sm"
            >
              {{ mp }}
            </BaseBadge>
            <span v-if="!selectedKelompok.mapel_aktif?.length" class="text-xs text-base-content/60">
              Belum ada mata pelajaran aktif yang ditautkan.
            </span>
          </div>
        </div>

        <div class="flex items-center justify-between pt-2 border-t border-base-200">
          <h3 class="text-sm font-bold text-base-content">Daftar Santri Buku Induk di Kelompok Ini</h3>
          <BaseButton variant="outline" size="sm" @click="openPilihPeserta(selectedKelompok)">
            <template #icon-left>
              <UserPlus class="w-4 h-4 text-primary" aria-hidden="true" />
            </template>
            Pilih Santri Peserta
          </BaseButton>
        </div>

        <div v-if="pesertaSelectedKelompok.length === 0" class="p-6 text-center border border-dashed border-base-300 rounded-xl text-xs text-base-content/70">
          Tercatat {{ selectedKelompok.jumlah_santri || 0 }} santri pada rekap awal. Klik tombol Pilih Santri Peserta untuk menghubungkan santri langsung dari Buku Induk.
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
    <BaseCard
      v-else-if="viewMode === 'form'"
      :title="form.id ? 'Edit Kelompok Belajar' : 'Tambah Kelompok Belajar Baru'"
      subtitle="Atur nama kelompok, kategori kelompok belajar, pengampu, dan mata pelajaran aktif"
    >
      <form class="space-y-5 pt-2" @submit.prevent="handleSave">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="sm:col-span-2">
            <BaseInput
              v-model="form.nama"
              label="Nama Kelompok Belajar"
              placeholder="Contoh: Ngaji Subuh Fathul Qorib Putra"
              required
            />
          </div>
          <BaseSelect
            :model-value="form.kategori"
            label="Kategori Kelompok Belajar"
            :options="formKategoriOptions"
            @update:model-value="handleKategoriChange"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseSelect
            v-model="form.waktu_ngaji"
            label="Sesi Waktu Ngaji"
            :options="formWaktuOptions"
          />
          <BaseSelect
            v-model="form.pengampu"
            label="Ustadz / Ustadzah Pengampu (Buku Induk)"
            :options="guruOptions"
          />
          <BaseInput
            v-model="form.kuota"
            type="number"
            label="Target / Kuota Santri"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput
            v-model="form.materi"
            label="Fokus Materi / Kitab"
            placeholder="Contoh: Kitab Fathul Qorib Al-Mujib"
          />
          <BaseInput
            v-model="form.lokasi"
            label="Tempat / Ruangan"
            placeholder="Contoh: Serambi Utama Masjid Jami'"
          />
        </div>

        <!-- Mapel Aktif Multi-Select -->
        <div class="space-y-2 pt-2 border-t border-base-200">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-base-content">
              Pilih Mapel yang Aktif pada Kelompok Ini ({{ form.mapel_aktif.length }} dipilih)
            </span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-3 border border-base-300 rounded-xl bg-base-200/30">
            <label
              v-for="mp in mapelList"
              :key="mp.id"
              :for="`chk-mp-klp-${mp.id}`"
              class="flex items-center gap-2 p-2 rounded-lg bg-base-100 border border-base-300/70 hover:border-primary text-xs cursor-pointer"
            >
              <input
                :id="`chk-mp-klp-${mp.id}`"
                type="checkbox"
                class="checkbox checkbox-primary checkbox-xs rounded"
                :checked="form.mapel_aktif.includes(mp.nama)"
                @change="toggleMapelAktif(mp.nama)"
              />
              <span class="truncate font-medium text-base-content">[{{ mp.kode }}] {{ mp.nama }}</span>
            </label>
          </div>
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
          label="Cari Kelompok / Mapel"
          placeholder="Ketik nama kelompok, kategori, atau mapel..."
        />
        <BaseSelect
          v-model="kategoriFilter"
          label="Filter Kategori Kelompok"
          :options="kategoriOptions"
        />
      </div>

      <div v-if="errorMsg" class="py-8 text-center space-y-2">
        <AlertCircle class="w-7 h-7 text-error mx-auto" aria-hidden="true" />
        <p class="text-sm font-semibold text-base-content">{{ errorMsg }}</p>
        <BaseButton variant="outline" size="sm" @click="loadData">Muat Ulang</BaseButton>
      </div>

      <!-- Tabel Kelompok Belajar Sesuai Format Referensi -->
      <div v-else class="overflow-x-auto rounded-xl border border-base-300 bg-base-100 shadow-xs">
        <table class="table w-full text-sm">
          <thead class="bg-sky-50/80 dark:bg-base-200/90 text-slate-600 dark:text-base-content/80 text-xs uppercase tracking-wider font-bold border-b border-base-300">
            <tr>
              <th class="py-3.5 px-4 min-w-[230px]">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 uppercase font-bold hover:text-primary transition-colors"
                  @click="toggleSort('nama')"
                >
                  <span>Nama Kelompok</span>
                  <ArrowUpDown class="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4 min-w-[150px]">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 uppercase font-bold hover:text-primary transition-colors"
                  @click="toggleSort('kategori')"
                >
                  <span>Kategori</span>
                  <ArrowUpDown class="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4 min-w-[140px]">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 uppercase font-bold hover:text-primary transition-colors"
                  @click="toggleSort('jumlah_santri')"
                >
                  <span>Jumlah Santri</span>
                  <ArrowUpDown class="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4 min-w-[220px]">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 uppercase font-bold hover:text-primary transition-colors"
                  @click="toggleSort('mapel_aktif')"
                >
                  <span>Mapel Aktif</span>
                  <ArrowUpDown class="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                </button>
              </th>
              <th class="py-3.5 px-4 text-center w-28">Aksi</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-base-200">
            <template v-if="loading">
              <tr v-for="n in 5" :key="`skel-kb-${n}`">
                <td colspan="5" class="py-3.5 px-4">
                  <div class="h-4 bg-base-200 rounded w-full"></div>
                </td>
              </tr>
            </template>

            <tr v-else-if="filteredList.length === 0">
              <td colspan="5" class="py-12 text-center text-base-content/60">
                <Inbox class="w-9 h-9 mx-auto mb-2 opacity-40" aria-hidden="true" />
                <p class="text-sm font-medium">Belum ada kelompok belajar yang sesuai filter.</p>
              </td>
            </tr>

            <tr
              v-else
              v-for="(item, index) in filteredList"
              :key="item.id"
              class="hover:bg-base-200/40 transition-colors"
            >
              <!-- NAMA KELOMPOK -->
              <td class="py-3.5 px-4 align-middle">
                <button
                  type="button"
                  class="text-left font-bold text-base-content hover:text-primary transition-colors block"
                  @click="handleOpenDetail(item)"
                >
                  {{ item.nama }}
                </button>
                <span class="text-[11px] text-base-content/60 block mt-0.5">
                  Pengampu: {{ item.pengampu || '-' }}
                </span>
              </td>

              <!-- KATEGORI -->
              <td class="py-3.5 px-4 align-middle whitespace-nowrap">
                <BaseBadge :variant="getKategoriBadgeVariant(item.kategori)" size="sm">
                  {{ item.kategori }}
                </BaseBadge>
              </td>

              <!-- JUMLAH SANTRI -->
              <td class="py-3.5 px-4 align-middle whitespace-nowrap">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-base-200/80 hover:bg-primary/10 hover:text-primary border border-base-300 transition-colors"
                  title="Klik untuk memilih santri peserta"
                  @click="openPilihPeserta(item)"
                >
                  <Users class="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                  <span>{{ item.jumlah_santri || item.terisi || 0 }} Santri</span>
                </button>
              </td>

              <!-- MAPEL AKTIF -->
              <td class="py-3.5 px-4 align-middle">
                <div v-if="item.mapel_aktif && item.mapel_aktif.length > 0" class="flex flex-wrap items-center gap-1.5">
                  <BaseBadge
                    v-for="mp in item.mapel_aktif"
                    :key="mp"
                    variant="primary"
                    outline
                    size="xs"
                  >
                    {{ mp }}
                  </BaseBadge>
                </div>
                <span v-else class="text-xs text-base-content/50">Belum diatur</span>
              </td>

              <!-- AKSI -->
              <td class="py-3.5 px-4 text-center align-middle whitespace-nowrap">
                <div :class="['dropdown dropdown-end', index >= filteredList.length - 2 && filteredList.length > 3 ? 'dropdown-top' : 'dropdown-bottom']">
                  <button
                    tabindex="0"
                    type="button"
                    class="btn btn-xs sm:btn-sm min-h-[36px] btn-outline border-base-300 rounded-xl gap-1 text-xs"
                  >
                    <span>Aksi</span>
                    <ChevronDown class="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <ul tabindex="0" class="dropdown-content menu z-50 p-1.5 shadow-xl bg-base-100 rounded-2xl w-44 border border-base-300 text-xs space-y-0.5 text-left">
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
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Modal Pilih Santri Ikut -->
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
          Total santri dipilih dari Buku Induk: <strong>{{ selectedSantriIds.length }} santri</strong>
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
