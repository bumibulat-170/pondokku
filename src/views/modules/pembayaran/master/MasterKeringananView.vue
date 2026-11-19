<script setup>
import { ref, computed, onMounted } from 'vue'
import { pembayaranService, KERINGANAN_KELOMPOK_OPTIONS } from '@/services/pembayaranService'
import { formatRupiah, formatDateID } from '@/utils/formatCurrency'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
  BaseTable,
  BaseModal,
} from '@/components/base'
import {
  Award,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save,
  Users,
  BookOpen,
  UserCheck,
} from 'lucide-vue-next'

const loading = ref(true)
const keringananList = ref([])
const santriMaster = ref([])
const feedbackMsg = ref(null)
const selectedKelompokTab = ref('SEMUA')

// Modal Form
const showFormModal = ref(false)
const isEditMode = ref(false)
const formLoading = ref(false)
const formData = ref({
  id: null,
  santri_id: '',
  kategori_kelompok: 'YATIM_KURANG_MAMPU',
  jenis_program: 'Anak Yatim / Kurang Mampu',
  tipe_potongan: 'PERSEN',
  nilai_potongan: 50,
  berlaku_hingga: '2027-06-30',
  status: 'AKTIF',
  keterangan: '',
})

const showDeleteModal = ref(false)
const itemToDelete = ref(null)

const tipePotonganOptions = [
  { value: 'PERSEN', label: 'Persentase (%)' },
  { value: 'NOMINAL', label: 'Nominal Tetap (Rp)' },
]

const statusOptions = [
  { value: 'AKTIF', label: 'Aktif' },
  { value: 'NONAKTIF', label: 'Nonaktif / Berakhir' },
]

const santriDropdownOptions = computed(() =>
  santriMaster.value.map((s) => ({
    value: s.id,
    label: `${s.nomor_induk} - ${s.nama_lengkap} (${s.kategori_santri} | ${s.kelas_madin})`,
  }))
)

const tableColumns = [
  { key: 'nama_santri', label: 'Santri Penerima' },
  { key: 'jenis_program', label: 'Kelompok Keringanan / Beasiswa' },
  { key: 'nilai_potongan', label: 'Besaran Diskon', class: 'text-center' },
  { key: 'berlaku_hingga', label: 'Berlaku Hingga', class: 'text-center' },
  { key: 'status', label: 'Status', class: 'text-center' },
]

const kelompokStats = computed(() => {
  const count = (key) =>
    keringananList.value.filter((k) => k.kategori_kelompok === key && k.status === 'AKTIF').length
  return [
    { key: 'YATIM_KURANG_MAMPU', label: 'Anak Yatim / Kurang Mampu', count: count('YATIM_KURANG_MAMPU'), icon: Users, color: 'text-info bg-info/15' },
    { key: 'BERPRESTASI', label: 'Santri Berprestasi', count: count('BERPRESTASI'), icon: Award, color: 'text-error bg-error/15' },
    { key: 'TAHFIDZ', label: 'Santri Tahfidz', count: count('TAHFIDZ'), icon: BookOpen, color: 'text-accent bg-accent/15' },
    { key: 'ANAK_GURU', label: 'Putra / Putri Guru', count: count('ANAK_GURU'), icon: UserCheck, color: 'text-success bg-success/15' },
  ]
})

const filteredList = computed(() => {
  if (selectedKelompokTab.value === 'SEMUA') return keringananList.value
  return keringananList.value.filter((k) => k.kategori_kelompok === selectedKelompokTab.value)
})

const showToast = (msg, type = 'success') => {
  feedbackMsg.value = { msg, type }
  setTimeout(() => {
    feedbackMsg.value = null
  }, 4000)
}

const getKategoriBadge = (kat) => {
  if (kat === 'VIP') return 'accent'
  if (kat === 'BIASA') return 'secondary'
  return 'primary'
}

const loadData = async () => {
  loading.value = true
  try {
    const [resKrg, resSantri] = await Promise.all([
      pembayaranService.getKeringananList(),
      pembayaranService.getSantriList(),
    ])
    keringananList.value = resKrg.data || []
    santriMaster.value = resSantri.data || []
  } catch (err) {
    showToast(err?.message || 'Gagal memuat data keringanan.', 'error')
  } finally {
    loading.value = false
  }
}

const syncProgramLabel = (val) => {
  const found = KERINGANAN_KELOMPOK_OPTIONS.find((o) => o.value === val)
  if (found) formData.value.jenis_program = found.label
}

const openAddModal = () => {
  isEditMode.value = false
  const defaultKelompok =
    selectedKelompokTab.value !== 'SEMUA' ? selectedKelompokTab.value : 'YATIM_KURANG_MAMPU'
  const found = KERINGANAN_KELOMPOK_OPTIONS.find((o) => o.value === defaultKelompok)
  formData.value = {
    id: null,
    santri_id: '',
    kategori_kelompok: defaultKelompok,
    jenis_program: found?.label || 'Anak Yatim / Kurang Mampu',
    tipe_potongan: 'PERSEN',
    nilai_potongan: 50,
    berlaku_hingga: '2027-06-30',
    status: 'AKTIF',
    keterangan: '',
  }
  showFormModal.value = true
}

const openEditModal = (item) => {
  isEditMode.value = true
  formData.value = { ...item }
  showFormModal.value = true
}

const handleSave = async () => {
  const santri = santriMaster.value.find((s) => s.id === formData.value.santri_id)
  if (!santri) {
    showToast('Pilih santri penerima keringanan terlebih dahulu.', 'error')
    return
  }

  formLoading.value = true
  try {
    const res = await pembayaranService.saveKeringanan({
      ...formData.value,
      nomor_induk: santri.nomor_induk,
      nama_santri: santri.nama_lengkap,
      kelas_madin: santri.kelas_madin,
      kategori_santri: santri.kategori_santri,
    })
    showToast(res.message, 'success')
    showFormModal.value = false
    await loadData()
  } catch (err) {
    showToast(err?.message || 'Gagal menyimpan data keringanan.', 'error')
  } finally {
    formLoading.value = false
  }
}

const openDelete = (item) => {
  itemToDelete.value = item
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return
  try {
    const res = await pembayaranService.deleteKeringanan(itemToDelete.value.id)
    showToast(res.message, 'success')
    showDeleteModal.value = false
    itemToDelete.value = null
    await loadData()
  } catch (err) {
    showToast(err?.message || 'Gagal menghapus data keringanan.', 'error')
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Halaman -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Keringanan &amp; Beasiswa Santri
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Kelola kelompok santri penerima potongan tagihan (Anak Yatim/Kurang Mampu, Berprestasi, Tahfidz, dan Putra/Putri Guru).
        </p>
      </div>

      <BaseButton variant="primary" size="sm" @click="openAddModal">
        <template #icon-left><Plus class="w-4 h-4" /></template>
        Tambah Penerima Keringanan
      </BaseButton>
    </div>

    <!-- Feedback Toast -->
    <div
      v-if="feedbackMsg"
      :class="[
        'alert rounded-xl text-sm border',
        feedbackMsg.type === 'error' ? 'alert-error border-error/30' : 'alert-success border-success/30',
      ]"
    >
      <CheckCircle2 v-if="feedbackMsg.type === 'success'" class="w-5 h-5 shrink-0" />
      <AlertCircle v-else class="w-5 h-5 shrink-0" />
      <span>{{ feedbackMsg.msg }}</span>
    </div>

    <!-- 4 Kartu Filter Kelompok Penerima (Mengacu Screenshot Master & Dashboard) -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <button
        v-for="item in kelompokStats"
        :key="item.key"
        type="button"
        :class="[
          'p-4 rounded-2xl border text-left transition-all flex items-center gap-3.5',
          selectedKelompokTab === item.key
            ? 'bg-primary/10 border-primary shadow-sm'
            : 'bg-base-100 border-base-300 hover:border-primary/50',
        ]"
        @click="selectedKelompokTab = selectedKelompokTab === item.key ? 'SEMUA' : item.key"
      >
        <div :class="['w-11 h-11 rounded-xl flex items-center justify-center shrink-0', item.color]">
          <component :is="item.icon" class="w-5 h-5" />
        </div>
        <div class="min-w-0">
          <div class="text-[11px] font-semibold text-base-content/65 truncate">{{ item.label }}</div>
          <div class="text-lg font-extrabold text-base-content tabular-nums">{{ item.count }} Santri</div>
        </div>
      </button>
    </div>

    <!-- Tabel Keringanan -->
    <BaseCard>
      <template v-if="selectedKelompokTab !== 'SEMUA'" #header-action>
        <BaseButton variant="ghost" size="xs" @click="selectedKelompokTab = 'SEMUA'">
          Tampilkan Semua Kelompok
        </BaseButton>
      </template>

      <BaseTable
        :columns="tableColumns"
        :items="filteredList"
        :loading="loading"
        searchable
        search-placeholder="Cari nama santri, NIS, atau kelompok keringanan..."
        empty-text="Belum ada santri penerima keringanan pada kelompok ini."
      >
        <template #cell-nama_santri="{ item }">
          <div class="font-bold text-xs text-base-content">{{ item.nama_santri }}</div>
          <div class="text-[11px] text-base-content/60 flex items-center gap-1.5 mt-0.5">
            <span class="font-mono">NIS {{ item.nomor_induk }}</span>
            <span>&bull;</span>
            <span>{{ item.kelas_madin }}</span>
            <BaseBadge :variant="getKategoriBadge(item.kategori_santri)" size="xs">
              {{ item.kategori_santri }}
            </BaseBadge>
          </div>
        </template>

        <template #cell-jenis_program="{ item }">
          <div class="font-bold text-xs text-base-content flex items-center gap-1.5">
            <Award class="w-3.5 h-3.5 text-primary shrink-0" />
            <span>{{ item.jenis_program }}</span>
          </div>
          <div class="text-[11px] text-base-content/60 mt-0.5">{{ item.keterangan || '-' }}</div>
        </template>

        <template #cell-nilai_potongan="{ item }">
          <BaseBadge variant="success" size="sm">
            {{
              item.tipe_potongan === 'PERSEN'
                ? `Diskon ${item.nilai_potongan}%`
                : `Diskon ${formatRupiah(item.nilai_potongan)}`
            }}
          </BaseBadge>
        </template>

        <template #cell-berlaku_hingga="{ item }">
          <span class="text-xs font-medium text-base-content/80">
            {{ formatDateID(item.berlaku_hingga) }}
          </span>
        </template>

        <template #cell-status="{ item }">
          <BaseBadge :variant="item.status === 'AKTIF' ? 'success' : 'neutral'" size="xs">
            {{ item.status === 'AKTIF' ? 'Aktif' : 'Nonaktif' }}
          </BaseBadge>
        </template>

        <template #actions="{ item }">
          <div class="flex items-center gap-1">
            <BaseButton variant="ghost" size="xs" title="Ubah Keringanan" @click="openEditModal(item)">
              <template #icon-left><Edit class="w-3.5 h-3.5 text-primary" /></template>
            </BaseButton>
            <BaseButton variant="ghost" size="xs" title="Hapus" @click="openDelete(item)">
              <template #icon-left><Trash2 class="w-3.5 h-3.5 text-error" /></template>
            </BaseButton>
          </div>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Modal Tambah / Edit Keringanan -->
    <BaseModal
      v-model="showFormModal"
      :title="isEditMode ? 'Ubah Keringanan Santri' : 'Tambah Penerima Keringanan / Beasiswa'"
      max-width="lg"
    >
      <div class="space-y-4">
        <BaseSelect
          v-model="formData.santri_id"
          label="Pilih Santri (Buku Induk)"
          placeholder="Cari nama atau NIS santri..."
          :options="santriDropdownOptions"
          searchable
          :disabled="isEditMode"
          required
        />

        <BaseSelect
          v-model="formData.kategori_kelompok"
          label="Kelompok Keringanan"
          :options="KERINGANAN_KELOMPOK_OPTIONS"
          required
          @change="syncProgramLabel"
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            v-model="formData.tipe_potongan"
            label="Skema Diskon"
            :options="tipePotonganOptions"
            required
          />
          <BaseInput
            v-model.number="formData.nilai_potongan"
            type="number"
            :label="formData.tipe_potongan === 'PERSEN' ? 'Persentase Diskon (%)' : 'Nominal Diskon (Rp)'"
            required
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput
            v-model="formData.berlaku_hingga"
            type="date"
            label="Berlaku Hingga"
            required
          />
          <BaseSelect
            v-model="formData.status"
            label="Status Keringanan"
            :options="statusOptions"
          />
        </div>

        <BaseInput
          v-model="formData.keterangan"
          label="Dasar Persetujuan / Catatan Pengasuh"
          placeholder="Contoh: Disetujui Pengasuh Pondok berdasarkan surat keterangan"
        />
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showFormModal = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" :loading="formLoading" @click="handleSave">
          <template #icon-left><Save class="w-4 h-4" /></template>
          Simpan Keringanan
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Modal Hapus -->
    <BaseModal v-model="showDeleteModal" title="Hapus Data Keringanan" max-width="sm">
      <p v-if="itemToDelete" class="text-xs leading-relaxed text-base-content/80">
        Apakah Anda yakin ingin mencabut program <strong>{{ itemToDelete.jenis_program }}</strong>
        untuk santri <strong>{{ itemToDelete.nama_santri }}</strong>?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showDeleteModal = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
