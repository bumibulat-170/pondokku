<script setup>
import { ref, computed, onMounted } from 'vue'
import { pembayaranService } from '@/services/pembayaranService'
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
} from 'lucide-vue-next'

const loading = ref(true)
const keringananList = ref([])
const santriMaster = ref([])
const feedbackMsg = ref(null)

// Modal Form
const showFormModal = ref(false)
const isEditMode = ref(false)
const formLoading = ref(false)
const formData = ref({
  id: null,
  santri_id: '',
  jenis_program: 'Beasiswa Yatim / Piatu',
  tipe_potongan: 'PERSEN',
  nilai_potongan: 50,
  berlaku_hingga: '2027-06-30',
  status: 'AKTIF',
  keterangan: '',
})

const showDeleteModal = ref(false)
const itemToDelete = ref(null)

const programOptions = [
  { value: 'Beasiswa Yatim / Piatu', label: 'Beasiswa Yatim / Piatu' },
  { value: 'Beasiswa Tahfidz Al-Qur\'an', label: 'Beasiswa Tahfidz Al-Qur\'an' },
  { value: 'Keringanan Bersaudara (2+ Santri)', label: 'Keringanan Bersaudara (2+ Santri)' },
  { value: 'Beasiswa Prestasi & Khidmah Pondok', label: 'Beasiswa Prestasi & Khidmah Pondok' },
  { value: 'Putra / Putri Dewan Asatidz', label: 'Putra / Putri Dewan Asatidz' },
  { value: 'Keringanan Ekonomi Keluarga', label: 'Keringanan Ekonomi Keluarga' },
]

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
  { key: 'jenis_program', label: 'Program Beasiswa / Keringanan' },
  { key: 'nilai_potongan', label: 'Besaran Potongan', class: 'text-center' },
  { key: 'berlaku_hingga', label: 'Berlaku Hingga', class: 'text-center' },
  { key: 'status', label: 'Status', class: 'text-center' },
]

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

const openAddModal = () => {
  isEditMode.value = false
  formData.value = {
    id: null,
    santri_id: '',
    jenis_program: 'Beasiswa Yatim / Piatu',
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
          Beasiswa &amp; Keringanan Santri
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Kelola daftar santri penerima beasiswa yatim, tahfidz, prestasi, atau keringanan ekonomi yang otomatis memotong tagihan syahriah bulanan.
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

    <!-- Tabel Keringanan -->
    <BaseCard>
      <BaseTable
        :columns="tableColumns"
        :items="keringananList"
        :loading="loading"
        searchable
        search-placeholder="Cari nama santri, NIS, atau program beasiswa..."
        empty-text="Belum ada santri penerima keringanan terdaftar."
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
                ? `Potongan ${item.nilai_potongan}%`
                : `Potongan ${formatRupiah(item.nilai_potongan)}`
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
      :title="isEditMode ? 'Ubah Keringanan Santri' : 'Tambah Penerima Beasiswa / Keringanan'"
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
          v-model="formData.jenis_program"
          label="Program Beasiswa / Keringanan"
          :options="programOptions"
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            v-model="formData.tipe_potongan"
            label="Skema Potongan"
            :options="tipePotonganOptions"
            required
          />
          <BaseInput
            v-model.number="formData.nilai_potongan"
            type="number"
            :label="formData.tipe_potongan === 'PERSEN' ? 'Persentase Potongan (%)' : 'Nominal Potongan (Rp)'"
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
