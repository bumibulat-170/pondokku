<script setup>
import { ref, computed, onMounted } from 'vue'
import { pembayaranService } from '@/services/pembayaranService'
import { formatRupiah } from '@/utils/formatCurrency'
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
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sliders,
  Save,
} from 'lucide-vue-next'

const loading = ref(true)
const tarifList = ref([])
const paketRingkasan = ref([])
const feedbackMsg = ref(null)

// Filter
const filterKategori = ref('SEMUA')
const filterFrekuensi = ref('SEMUA')

// Modal Form
const showFormModal = ref(false)
const isEditMode = ref(false)
const formLoading = ref(false)
const formData = ref({
  id: null,
  kode: '',
  nama: '',
  kategori_santri: 'REGULER',
  frekuensi: 'BULANAN',
  nominal: 0,
  keterangan: '',
  aktif: true,
})

// Modal Hapus
const showDeleteModal = ref(false)
const itemToDelete = ref(null)

const kategoriFilterOptions = [
  { value: 'SEMUA', label: 'Semua Kategori' },
  { value: 'VIP', label: 'Santri VIP' },
  { value: 'REGULER', label: 'Santri Reguler' },
  { value: 'BIASA', label: 'Santri Biasa / Non-Mukim' },
]

const kategoriFormOptions = [
  { value: 'VIP', label: 'Santri VIP (Kamar AC & Katering Khusus)' },
  { value: 'REGULER', label: 'Santri Reguler (Asrama Mukim Standar)' },
  { value: 'BIASA', label: 'Santri Biasa / Non-Mukim (Kalong)' },
  { value: 'SEMUA', label: 'Berlaku Untuk Semua Kategori' },
]

const frekuensiOptions = [
  { value: 'BULANAN', label: 'Rutin Bulanan' },
  { value: 'SEMESTERAN', label: 'Semesteran' },
  { value: 'TAHUNAN', label: 'Tahunan' },
  { value: 'INSIDENTAL', label: 'Insidental / Sekali Bayar' },
]

const frekuensiFilterOptions = [
  { value: 'SEMUA', label: 'Semua Frekuensi' },
  ...frekuensiOptions,
]

const statusFormOptions = [
  { value: 'true', label: 'Aktif (Digunakan dalam Tagihan)' },
  { value: 'false', label: 'Nonaktif' },
]

const tableColumns = [
  { key: 'kode', label: 'Kode Pos' },
  { key: 'nama', label: 'Nama Komponen Biaya' },
  { key: 'kategori_santri', label: 'Kategori', class: 'text-center' },
  { key: 'frekuensi', label: 'Frekuensi', class: 'text-center' },
  { key: 'nominal', label: 'Tarif Nominal', class: 'text-right' },
  { key: 'aktif', label: 'Status', class: 'text-center' },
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
  if (kat === 'SEMUA') return 'neutral'
  return 'primary'
}

const getKategoriDesc = (kat) => {
  if (kat === 'VIP') return 'Kamar ber-AC, katering khusus 3x, laundry terpadu, dan madin reguler.'
  if (kat === 'REGULER') return 'Asrama mukim standar, dapur makan 3x, listrik, dan madin.'
  return 'Santri non-mukim / kalong: fokus syahriah madin, kitab, dan infaq pengembangan.'
}

const filteredTarif = computed(() => {
  return tarifList.value.filter((t) => {
    if (filterKategori.value !== 'SEMUA' && t.kategori_santri !== filterKategori.value) {
      return false
    }
    if (filterFrekuensi.value !== 'SEMUA' && t.frekuensi !== filterFrekuensi.value) {
      return false
    }
    return true
  })
})

const loadTarif = async () => {
  loading.value = true
  try {
    const res = await pembayaranService.getTarifList()
    tarifList.value = res.data?.items || []
    paketRingkasan.value = res.data?.paket_ringkasan || []
  } catch (err) {
    showToast(err?.message || 'Gagal memuat master tarif.', 'error')
  } finally {
    loading.value = false
  }
}

const openAddModal = () => {
  isEditMode.value = false
  formData.value = {
    id: null,
    kode: '',
    nama: '',
    kategori_santri: 'REGULER',
    frekuensi: 'BULANAN',
    nominal: 100000,
    keterangan: '',
    aktif: 'true',
  }
  showFormModal.value = true
}

const openEditModal = (item) => {
  isEditMode.value = true
  formData.value = {
    ...item,
    aktif: String(item.aktif !== false),
  }
  showFormModal.value = true
}

const handleSaveTarif = async () => {
  formLoading.value = true
  try {
    const res = await pembayaranService.saveTarif({
      ...formData.value,
      aktif: formData.value.aktif === 'true' || formData.value.aktif === true,
    })
    showToast(res.message, 'success')
    showFormModal.value = false
    await loadTarif()
  } catch (err) {
    showToast(err?.message || 'Gagal menyimpan pos tarif.', 'error')
  } finally {
    formLoading.value = false
  }
}

const openDeleteModal = (item) => {
  itemToDelete.value = item
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return
  try {
    const res = await pembayaranService.deleteTarif(itemToDelete.value.id)
    showToast(res.message, 'success')
    showDeleteModal.value = false
    itemToDelete.value = null
    await loadTarif()
  } catch (err) {
    showToast(err?.message || 'Gagal menghapus pos tarif.', 'error')
  }
}

onMounted(() => {
  loadTarif()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Halaman -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Master Tarif &amp; Pos Pembayaran
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Pengaturan komponen biaya bulanan berdasarkan Kategori Santri (VIP, Reguler, Biasa) serta pos biaya insidental pondok.
        </p>
      </div>

      <BaseButton variant="primary" size="sm" @click="openAddModal">
        <template #icon-left><Plus class="w-4 h-4" /></template>
        Tambah Pos Pembayaran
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

    <!-- 3 Kartu Ringkasan Paket Syahriah Bulanan per Kategori -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <BaseCard
        v-for="paket in paketRingkasan"
        :key="paket.kategori"
        class="h-full"
      >
        <div class="space-y-4">
          <div class="flex items-start justify-between gap-2">
            <div>
              <BaseBadge :variant="getKategoriBadge(paket.kategori)" size="md">
                Kategori {{ paket.kategori }}
              </BaseBadge>
              <p class="text-xs text-base-content/65 mt-2 leading-relaxed">
                {{ getKategoriDesc(paket.kategori) }}
              </p>
            </div>
          </div>

          <div class="p-3.5 rounded-xl bg-base-200/70 border border-base-300">
            <div class="text-[11px] text-base-content/60 uppercase font-semibold">
              Total Syahriah Bulanan Aktif
            </div>
            <div class="text-2xl font-extrabold font-mono text-primary tabular-nums mt-0.5">
              {{ formatRupiah(paket.total_bulanan) }}
              <span class="text-xs font-sans font-normal text-base-content/60">/ bulan</span>
            </div>
          </div>

          <div class="space-y-1.5 text-xs">
            <div
              v-for="komp in paket.komponen"
              :key="komp.id"
              class="flex items-center justify-between gap-2 py-1 border-b border-base-200 last:border-0"
            >
              <span class="text-base-content/80 truncate">{{ komp.nama }}</span>
              <span class="font-mono font-bold text-base-content shrink-0 tabular-nums">
                {{ formatRupiah(komp.nominal) }}
              </span>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Tabel Rincian Semua Pos Pembayaran -->
    <BaseCard
      title="Daftar Seluruh Komponen & Pos Pembayaran"
      subtitle="Perubahan tarif akan otomatis diterapkan pada penerbitan tagihan periode berikutnya"
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <BaseSelect v-model="filterKategori" size="sm" :options="kategoriFilterOptions" />
        <BaseSelect v-model="filterFrekuensi" size="sm" :options="frekuensiFilterOptions" />
      </div>

      <BaseTable
        :columns="tableColumns"
        :items="filteredTarif"
        :loading="loading"
        searchable
        search-placeholder="Cari kode atau nama pos pembayaran..."
      >
        <template #cell-kode="{ item }">
          <span class="font-mono font-bold text-xs text-primary">{{ item.kode }}</span>
        </template>

        <template #cell-nama="{ item }">
          <div class="font-bold text-xs text-base-content">{{ item.nama }}</div>
          <div class="text-[11px] text-base-content/60">{{ item.keterangan || '-' }}</div>
        </template>

        <template #cell-kategori_santri="{ item }">
          <BaseBadge :variant="getKategoriBadge(item.kategori_santri)" size="xs">
            {{ item.kategori_santri }}
          </BaseBadge>
        </template>

        <template #cell-frekuensi="{ item }">
          <span class="text-xs font-semibold text-base-content/75">{{ item.frekuensi }}</span>
        </template>

        <template #cell-nominal="{ item }">
          <span class="font-mono font-extrabold text-xs text-base-content tabular-nums">
            {{ formatRupiah(item.nominal) }}
          </span>
        </template>

        <template #cell-aktif="{ item }">
          <BaseBadge :variant="item.aktif ? 'success' : 'neutral'" size="xs">
            {{ item.aktif ? 'Aktif' : 'Nonaktif' }}
          </BaseBadge>
        </template>

        <template #actions="{ item }">
          <div class="flex items-center gap-1">
            <BaseButton variant="ghost" size="xs" title="Ubah Tarif" @click="openEditModal(item)">
              <template #icon-left><Edit class="w-3.5 h-3.5 text-primary" /></template>
            </BaseButton>
            <BaseButton variant="ghost" size="xs" title="Hapus Pos" @click="openDeleteModal(item)">
              <template #icon-left><Trash2 class="w-3.5 h-3.5 text-error" /></template>
            </BaseButton>
          </div>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Modal Tambah / Edit Pos Tarif -->
    <BaseModal
      v-model="showFormModal"
      :title="isEditMode ? 'Ubah Pos Pembayaran' : 'Tambah Pos Pembayaran Baru'"
      max-width="lg"
    >
      <div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput
            v-model="formData.kode"
            label="Kode Pos"
            placeholder="Contoh: SYH-VIP"
            required
          />
          <BaseSelect
            v-model="formData.kategori_santri"
            label="Berlaku untuk Kategori"
            :options="kategoriFormOptions"
            required
          />
        </div>

        <BaseInput
          v-model="formData.nama"
          label="Nama Pos Pembayaran"
          placeholder="Contoh: Katering & Konsumsi Harian"
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            v-model="formData.frekuensi"
            label="Frekuensi Penagihan"
            :options="frekuensiOptions"
            required
          />
          <BaseInput
            v-model.number="formData.nominal"
            type="number"
            label="Besaran Tarif (Rp)"
            placeholder="0"
            required
          />
        </div>

        <BaseSelect
          v-model="formData.aktif"
          label="Status Pos Tarif"
          :options="statusFormOptions"
        />

        <BaseInput
          v-model="formData.keterangan"
          label="Keterangan / Cakupan Fasilitas"
          placeholder="Jelaskan fasilitas atau peruntukan biaya ini"
        />
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showFormModal = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" :loading="formLoading" @click="handleSaveTarif">
          <template #icon-left><Save class="w-4 h-4" /></template>
          Simpan Pos Tarif
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Modal Konfirmasi Hapus -->
    <BaseModal v-model="showDeleteModal" title="Hapus Pos Pembayaran" max-width="sm">
      <p v-if="itemToDelete" class="text-xs leading-relaxed text-base-content/80">
        Yakin ingin menghapus komponen tarif <strong>{{ itemToDelete.nama }}</strong>
        ({{ formatRupiah(itemToDelete.nominal) }})? Tagihan lama yang sudah terbit tidak akan berubah.
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showDeleteModal = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
