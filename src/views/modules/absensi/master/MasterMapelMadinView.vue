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
  BookOpen,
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

const mapelList = ref([])
const guruList = ref([])
const searchQuery = ref('')
const guruSearch = ref('')

const selectedItem = ref(null)
const isDeleteModalOpen = ref(false)
const itemToDelete = ref(null)

const form = ref({
  id: '',
  kode: '',
  nama: '',
  kitab_rujukan: '',
  jenjang: 'Sifir Awal - Tsalis',
  total_jam: 6,
  keterangan: '',
  guru_pengampu: [],
})

const jenjangOptions = [
  { label: 'Sifir Awal', value: 'Sifir Awal' },
  { label: 'Sifir Awal - Tsalis', value: 'Sifir Awal - Tsalis' },
  { label: 'Sifir Awal - Sadis', value: 'Sifir Awal - Sadis' },
  { label: 'Sifir Tsani - Khomis', value: 'Sifir Tsani - Khomis' },
  { label: 'Sifir Tsani - Mahasiswa', value: 'Sifir Tsani - Mahasiswa' },
  { label: 'Sifir Robi\' - Mahasiswa', value: 'Sifir Robi\' - Mahasiswa' },
  { label: 'Sifir Sadis & Mahasiswa', value: 'Sifir Sadis & Mahasiswa' },
  { label: 'Mahasiswa', value: 'Mahasiswa' },
]

const columns = [
  { key: 'kode', label: 'Kode', class: 'font-mono font-bold w-20 text-center' },
  { key: 'nama', label: 'Mata Pelajaran', class: 'font-bold min-w-[160px]' },
  { key: 'kitab_rujukan', label: 'Kitab Rujukan', class: 'min-w-[210px]' },
  { key: 'jenjang', label: 'Jenjang Sifir', class: 'min-w-[150px]' },
  { key: 'guru_pengampu', label: 'Guru Pengampu (Buku Induk)', class: 'min-w-[230px]' },
  { key: 'total_jam', label: 'Total Jam', class: 'text-center font-mono w-24' },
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
    const [resMapel, resGuru] = await Promise.all([
      absensiService.getMasterMapel(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
    ])
    mapelList.value = resMapel.data || []
    guruList.value = resGuru.data || []
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat master mata pelajaran.'
  } finally {
    loading.value = false
  }
}

const filteredList = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  if (!q) return mapelList.value
  return mapelList.value.filter(
    (m) =>
      m.kode?.toLowerCase().includes(q) ||
      m.nama?.toLowerCase().includes(q) ||
      m.kitab_rujukan?.toLowerCase().includes(q) ||
      (m.guru_pengampu || []).some((g) => g.toLowerCase().includes(q))
  )
})

const filteredGuruChoices = computed(() => {
  const q = guruSearch.value.toLowerCase().trim()
  if (!q) return guruList.value
  return guruList.value.filter(
    (g) =>
      g.nama?.toLowerCase().includes(q) ||
      g.kode_guru?.toLowerCase().includes(q) ||
      g.mapel?.toLowerCase().includes(q)
  )
})

const handleOpenCreate = () => {
  form.value = {
    id: '',
    kode: '',
    nama: '',
    kitab_rujukan: '',
    jenjang: 'Sifir Awal - Tsalis',
    total_jam: 4,
    keterangan: '',
    guru_pengampu: [],
  }
  guruSearch.value = ''
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleOpenEdit = (item) => {
  form.value = {
    id: item.id,
    kode: item.kode,
    nama: item.nama,
    kitab_rujukan: item.kitab_rujukan || '',
    jenjang: item.jenjang || 'Sifir Awal - Tsalis',
    total_jam: Number(item.total_jam) || 4,
    keterangan: item.keterangan || '',
    guru_pengampu: [...(item.guru_pengampu || [])],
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

const toggleGuruPengampu = (namaGuru) => {
  const idx = form.value.guru_pengampu.indexOf(namaGuru)
  if (idx === -1) {
    form.value.guru_pengampu.push(namaGuru)
  } else {
    form.value.guru_pengampu.splice(idx, 1)
  }
}

const handleSave = async () => {
  if (!form.value.kode || !form.value.nama) return
  saving.value = true
  try {
    await absensiService.saveMasterMapel({
      ...form.value,
      kode: form.value.kode.toUpperCase().trim(),
    })
    await loadData()
    viewMode.value = 'list'
    showToast(`Mata pelajaran "${form.value.nama}" berhasil disimpan.`)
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
  const targetName = itemToDelete.value.nama
  await absensiService.deleteMasterMapel(itemToDelete.value.id)
  isDeleteModalOpen.value = false
  itemToDelete.value = null
  await loadData()
  showToast(`Mata pelajaran "${targetName}" telah dihapus.`)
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
          <BookOpen class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span>Master Mata Pelajaran Madin</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Daftar mata pelajaran Madrasah Diniyah Takmiliyah Qomaruddin beserta alokasi guru pengampu dari Buku Induk.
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
          Tambah Mata Pelajaran
        </BaseButton>
      </div>
    </div>

    <!-- Toast -->
    <div v-if="notification" role="status" class="alert alert-success text-white rounded-xl text-xs sm:text-sm font-medium shadow-sm">
      <CheckCircle2 class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notification }}</span>
    </div>

    <!-- MODE DETAIL -->
    <BaseCard v-if="viewMode === 'detail' && selectedItem" :title="`Detail Mata Pelajaran: [${selectedItem.kode}] ${selectedItem.nama}`" subtitle="Informasi kitab rujukan dan daftar ustadz/ustadzah pengampu">
      <div class="space-y-5 pt-2 text-sm">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-base-200/60 border border-base-300">
          <div>
            <span class="text-xs text-base-content/65 block">Kode Mapel</span>
            <strong class="font-mono text-base text-primary">{{ selectedItem.kode }}</strong>
          </div>
          <div>
            <span class="text-xs text-base-content/65 block">Jenjang Sifir</span>
            <strong class="text-base text-base-content">{{ selectedItem.jenjang }}</strong>
          </div>
          <div>
            <span class="text-xs text-base-content/65 block">Total Beban Jam</span>
            <strong class="font-mono text-base text-base-content">{{ selectedItem.total_jam }} Jam / Pekan</strong>
          </div>
        </div>

        <div class="space-y-1">
          <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/70">Kitab Rujukan Utama</h3>
          <p class="font-semibold text-base-content">{{ selectedItem.kitab_rujukan || '-' }}</p>
        </div>

        <div class="space-y-1">
          <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/70">Deskripsi Pembelajaran</h3>
          <p class="text-base-content/80 text-xs sm:text-sm leading-relaxed">{{ selectedItem.keterangan || '-' }}</p>
        </div>

        <div class="space-y-2">
          <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/70">
            Dewan Guru Pengampu ({{ (selectedItem.guru_pengampu || []).length }} Asatidz)
          </h3>
          <div class="flex flex-wrap gap-2">
            <BaseBadge
              v-for="guru in selectedItem.guru_pengampu"
              :key="guru"
              variant="primary"
              outline
              size="md"
            >
              {{ guru }}
            </BaseBadge>
            <span v-if="!selectedItem.guru_pengampu?.length" class="text-xs text-base-content/65">
              Belum ada guru pengampu yang ditetapkan.
            </span>
          </div>
        </div>

        <div class="pt-4 border-t border-base-200 flex items-center gap-2">
          <BaseButton variant="primary" size="sm" @click="handleOpenEdit(selectedItem)">
            <template #icon-left>
              <Edit class="w-4 h-4" aria-hidden="true" />
            </template>
            Edit Mata Pelajaran
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- MODE FORM (TAMBAH / EDIT) -->
    <BaseCard v-else-if="viewMode === 'form'" :title="form.id ? 'Edit Mata Pelajaran Madin' : 'Tambah Mata Pelajaran Baru'" subtitle="Tetapkan kode pelajaran, kitab rujukan, dan pilih guru pengampu dari Buku Induk">
      <form class="space-y-5 pt-2" @submit.prevent="handleSave">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <BaseInput
            v-model="form.kode"
            label="Kode Mapel (Contoh: A, B, P)"
            placeholder="Contoh: A"
            required
          />
          <div class="sm:col-span-1 lg:col-span-3">
            <BaseInput
              v-model="form.nama"
              label="Nama Mata Pelajaran"
              placeholder="Contoh: Nahwu / Fiqih / Tafsir"
              required
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="sm:col-span-2">
            <BaseInput
              v-model="form.kitab_rujukan"
              label="Kitab Rujukan"
              placeholder="Contoh: Al-Jurumiyah & Al-Imrithi"
            />
          </div>
          <BaseSelect
            v-model="form.jenjang"
            label="Jenjang Kelas Sifir"
            :options="jenjangOptions"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <BaseInput
            v-model="form.total_jam"
            type="number"
            label="Total Jam Mingguan"
          />
          <div class="sm:col-span-3">
            <BaseInput
              v-model="form.keterangan"
              label="Keterangan Cakupan Materi"
              placeholder="Ringkasan fokus materi mata pelajaran..."
            />
          </div>
        </div>

        <!-- Guru Pengampu Selector (Buku Induk) -->
        <div class="space-y-2 pt-2 border-t border-base-200">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span class="text-xs font-bold text-base-content">
              Pilih Guru Pengampu dari Data Buku Induk ({{ form.guru_pengampu.length }} dipilih)
            </span>
            <div class="relative w-full sm:w-64">
              <Search class="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" aria-hidden="true" />
              <label for="search-guru-mapel" class="sr-only">Cari guru</label>
              <input
                id="search-guru-mapel"
                v-model="guruSearch"
                type="search"
                placeholder="Cari ustadz / ustadzah..."
                class="input input-bordered input-xs w-full pl-8 rounded-lg bg-base-100 text-xs"
              />
            </div>
          </div>

          <div class="max-h-56 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 p-3 border border-base-300 rounded-xl bg-base-200/30">
            <label
              v-for="g in filteredGuruChoices"
              :key="g.id"
              :for="`chk-gr-mp-${g.id}`"
              class="flex items-center gap-2.5 p-2 rounded-lg bg-base-100 border border-base-300/70 hover:border-primary text-xs cursor-pointer"
            >
              <input
                :id="`chk-gr-mp-${g.id}`"
                type="checkbox"
                class="checkbox checkbox-primary checkbox-xs rounded"
                :checked="form.guru_pengampu.includes(g.nama)"
                @change="toggleGuruPengampu(g.nama)"
              />
              <span class="truncate font-medium text-base-content">{{ g.nama }} ({{ g.kode_guru }})</span>
            </label>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-4 border-t border-base-200">
          <BaseButton variant="ghost" size="sm" @click="viewMode = 'list'">Batal</BaseButton>
          <BaseButton type="submit" variant="primary" size="sm" :loading="saving">
            <template #icon-left>
              <Save class="w-4 h-4" aria-hidden="true" />
            </template>
            Simpan Mata Pelajaran
          </BaseButton>
        </div>
      </form>
    </BaseCard>

    <!-- MODE LIST -->
    <BaseCard v-else>
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
        <div class="w-full sm:max-w-sm">
          <BaseInput
            v-model="searchQuery"
            type="search"
            label="Cari Mata Pelajaran / Guru"
            placeholder="Ketik nama mapel, kitab, atau ustadz..."
          />
        </div>
        <div class="text-xs text-base-content/70">
          Total terdaftar: <strong>{{ filteredList.length }} mata pelajaran</strong>
        </div>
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
        empty-text="Belum ada data mata pelajaran yang sesuai pencarian. Klik Tambah Mata Pelajaran untuk membuat baru."
      >
        <template #cell-kode="{ value }">
          <BaseBadge variant="primary" size="sm" class="font-mono font-bold">{{ value }}</BaseBadge>
        </template>

        <template #cell-guru_pengampu="{ value }">
          <div class="flex flex-wrap gap-1">
            <BaseBadge
              v-for="g in (value || []).slice(0, 2)"
              :key="g"
              variant="neutral"
              outline
              size="xs"
            >
              {{ g }}
            </BaseBadge>
            <BaseBadge v-if="(value || []).length > 2" variant="primary" size="xs">
              +{{ value.length - 2 }} lainnya
            </BaseBadge>
          </div>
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

    <!-- Delete Confirmation Modal -->
    <BaseModal v-model="isDeleteModalOpen" title="Hapus Mata Pelajaran" max-width="md">
      <p v-if="itemToDelete" class="text-sm text-base-content/80">
        Apakah Anda yakin ingin menghapus mata pelajaran <strong>[{{ itemToDelete.kode }}] {{ itemToDelete.nama }}</strong>?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
