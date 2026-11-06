<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { bukuIndukService } from '@/services/bukuIndukService'
import {
  BaseCard,
  BaseButton,
  BaseInput,
  BaseSelect,
  BaseTable,
  BaseBadge,
  BaseModal,
} from '@/components/base'
import {
  ArrowRightLeft,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Search,
  Filter,
  FileText,
  Eye,
  CheckCircle2,
  AlertCircle,
} from 'lucide-vue-next'

// Filter state
const filterJenis = ref('SEMUA')
const loading = ref(false)
const mutasiList = ref([])

// Student options for mutasi form
const studentsList = ref([])

const columns = [
  { key: 'nomor_surat', label: 'No. Surat Mutasi', class: 'font-mono text-xs font-bold' },
  { key: 'tanggal_mutasi', label: 'Tgl. Mutasi', class: 'text-xs' },
  { key: 'nama_santri', label: 'Nama Santri' },
  { key: 'jenis_mutasi', label: 'Jenis Mutasi' },
  { key: 'sekolah_info', label: 'Asal / Tujuan Lembaga' },
  { key: 'alasan', label: 'Alasan Kepindahan' },
]

// Modal State
const isModalOpen = ref(false)
const isSubmitting = ref(false)
const modalError = ref('')
const selectedDetail = ref(null)
const isDetailOpen = ref(false)

const mutasiForm = ref({
  santri_id: '',
  nama_santri: '',
  nomor_induk: '',
  nomor_surat: '',
  jenis_mutasi: 'MUTASI_KELUAR',
  tanggal_mutasi: new Date().toISOString().split('T')[0],
  sekolah_tujuan: '',
  sekolah_asal: '',
  alasan: '',
  keterangan: '',
})

// Summary metrics
const totalMasuk = computed(() => mutasiList.value.filter((m) => m.jenis_mutasi === 'MUTASI_MASUK').length)
const totalKeluar = computed(() => mutasiList.value.filter((m) => m.jenis_mutasi === 'MUTASI_KELUAR').length)

// Student options mapped for BaseSelect
const studentSelectOptions = computed(() => {
  return studentsList.value.map((s) => ({
    label: `${s.nomor_induk} - ${s.nama_lengkap} (${s.kelas_rombel})`,
    value: s.id,
  }))
})

const loadData = async () => {
  loading.value = true
  try {
    const [mutasiRes, studentsRes] = await Promise.all([
      bukuIndukService.getMutasiRecords({ jenis_mutasi: filterJenis.value }),
      bukuIndukService.getAll(),
    ])
    mutasiList.value = mutasiRes.data || []
    studentsList.value = studentsRes.data || []
  } catch (err) {
    console.error('Gagal memuat data mutasi:', err)
  } finally {
    loading.value = false
  }
}

const handleOpenCreateModal = () => {
  mutasiForm.value = {
    santri_id: '',
    nama_santri: '',
    nomor_induk: '',
    nomor_surat: `421.3/${Math.floor(100 + Math.random() * 900)}/PONDOK/2026`,
    jenis_mutasi: 'MUTASI_KELUAR',
    tanggal_mutasi: new Date().toISOString().split('T')[0],
    sekolah_tujuan: '',
    sekolah_asal: '',
    alasan: '',
    keterangan: '',
  }
  modalError.value = ''
  isModalOpen.value = true
}

const handleStudentSelected = (studentId) => {
  const s = studentsList.value.find((item) => item.id === studentId)
  if (s) {
    mutasiForm.value.nama_santri = s.nama_lengkap
    mutasiForm.value.nomor_induk = s.nomor_induk
  }
}

const handleSubmitMutasi = async () => {
  modalError.value = ''

  if (!mutasiForm.value.santri_id && !mutasiForm.value.nama_santri) {
    modalError.value = 'Silakan pilih atau ketik nama santri.'
    return
  }

  if (!mutasiForm.value.nomor_surat || !mutasiForm.value.alasan) {
    modalError.value = 'Nomor surat dan alasan mutasi wajib diisi.'
    return
  }

  isSubmitting.value = true
  try {
    await bukuIndukService.createMutasi(mutasiForm.value)
    isModalOpen.value = false
    await loadData()
  } catch (err) {
    modalError.value = err.message || 'Gagal menyimpan mutasi.'
  } finally {
    isSubmitting.value = false
  }
}

const handleViewDetail = (item) => {
  selectedDetail.value = item
  isDetailOpen.value = true
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Section -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <ArrowRightLeft class="w-6 h-6 text-primary" />
          Riwayat & Mutasi Santri
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Pencatatan resmi mutasi masuk dari lembaga lain dan mutasi keluar santri.
        </p>
      </div>

      <BaseButton
        variant="primary"
        size="sm"
        @click="handleOpenCreateModal"
      >
        <template #icon-left>
          <Plus class="w-4 h-4" />
        </template>
        Catat Mutasi Baru
      </BaseButton>
    </div>

    <!-- 2 Metric Cards: Mutasi Masuk & Keluar -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <BaseCard>
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-info/15 text-info flex items-center justify-center flex-shrink-0">
            <ArrowDownLeft class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs text-base-content/60 font-semibold uppercase tracking-wider">Mutasi Masuk</p>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-0.5">{{ totalMasuk }} Santri</p>
            <p class="text-[11px] text-base-content/60">Pindahan dari madrasah / sekolah luar</p>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-warning/15 text-warning flex items-center justify-center flex-shrink-0">
            <ArrowUpRight class="w-6 h-6" />
          </div>
          <div>
            <p class="text-xs text-base-content/60 font-semibold uppercase tracking-wider">Mutasi Keluar</p>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-0.5">{{ totalKeluar }} Santri</p>
            <p class="text-[11px] text-base-content/60">Surat pindah resmi telah diterbitkan</p>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Filter Card -->
    <BaseCard>
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <Filter class="w-4 h-4 text-primary" />
          <span class="text-sm font-semibold text-base-content">Filter Jenis Mutasi:</span>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton
            :variant="filterJenis === 'SEMUA' ? 'primary' : 'outline'"
            size="xs"
            @click="filterJenis = 'SEMUA'; loadData()"
          >
            Semua ({{ mutasiList.length }})
          </BaseButton>
          <BaseButton
            :variant="filterJenis === 'MUTASI_MASUK' ? 'primary' : 'outline'"
            size="xs"
            @click="filterJenis = 'MUTASI_MASUK'; loadData()"
          >
            Mutasi Masuk
          </BaseButton>
          <BaseButton
            :variant="filterJenis === 'MUTASI_KELUAR' ? 'primary' : 'outline'"
            size="xs"
            @click="filterJenis = 'MUTASI_KELUAR'; loadData()"
          >
            Mutasi Keluar
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- Mutasi Records Table -->
    <BaseCard no-padding>
      <div class="p-5">
        <BaseTable
          :columns="columns"
          :items="mutasiList"
          :loading="loading"
          empty-text="Belum ada riwayat mutasi yang tercatat."
        >
          <!-- Custom Jenis Mutasi Badge -->
          <template #cell-jenis_mutasi="{ value }">
            <BaseBadge
              :variant="value === 'MUTASI_MASUK' ? 'info' : 'warning'"
              size="xs"
            >
              {{ value === 'MUTASI_MASUK' ? 'Mutasi Masuk' : 'Mutasi Keluar' }}
            </BaseBadge>
          </template>

          <!-- Custom Asal / Tujuan -->
          <template #cell-sekolah_info="{ item }">
            <span class="text-xs font-medium">
              {{ item.jenis_mutasi === 'MUTASI_MASUK' ? item.sekolah_asal : item.sekolah_tujuan }}
            </span>
          </template>

          <!-- Actions Slot -->
          <template #actions="{ item }">
            <BaseButton
              variant="ghost"
              size="xs"
              @click="handleViewDetail(item)"
            >
              <template #icon-left>
                <Eye class="w-3.5 h-3.5" />
              </template>
              Detail
            </BaseButton>
          </template>
        </BaseTable>
      </div>
    </BaseCard>

    <!-- Modal Catat Mutasi Baru -->
    <BaseModal
      v-model="isModalOpen"
      title="Formulir Catat Mutasi Santri"
      max-width="2xl"
    >
      <div
        v-if="modalError"
        class="mb-3 p-3 bg-error/10 border border-error/20 text-error text-xs rounded-xl flex items-center gap-2 font-medium"
      >
        <AlertCircle class="w-4 h-4 flex-shrink-0" />
        <span>{{ modalError }}</span>
      </div>

      <div class="space-y-4 py-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseSelect
            v-model="mutasiForm.jenis_mutasi"
            label="Jenis Mutasi"
            :options="[
              { label: 'Mutasi Keluar (Pindah ke Sekolah Lain)', value: 'MUTASI_KELUAR' },
              { label: 'Mutasi Masuk (Pindahan Masuk ke Pondok)', value: 'MUTASI_MASUK' },
            ]"
            required
          />
          <BaseInput
            v-model="mutasiForm.tanggal_mutasi"
            type="date"
            label="Tanggal Surat Mutasi"
            required
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Student Selector from Buku Induk -->
          <BaseSelect
            v-model="mutasiForm.santri_id"
            label="Pilih Santri Terdaftar di Buku Induk"
            :options="studentSelectOptions"
            placeholder="Pilih santri..."
            required
            @change="handleStudentSelected"
          />

          <BaseInput
            v-model="mutasiForm.nomor_surat"
            label="Nomor Surat Resmi"
            placeholder="Contoh: 421.3/088/PONDOK/2026"
            required
          />
        </div>

        <!-- Tujuan atau Asal -->
        <BaseInput
          v-if="mutasiForm.jenis_mutasi === 'MUTASI_KELUAR'"
          v-model="mutasiForm.sekolah_tujuan"
          label="Sekolah / Madrasah Tujuan"
          placeholder="Nama sekolah atau pesantren tujuan"
          required
        />
        <BaseInput
          v-else
          v-model="mutasiForm.sekolah_asal"
          label="Sekolah / Madrasah Asal"
          placeholder="Nama sekolah atau pesantren asal"
          required
        />

        <BaseInput
          v-model="mutasiForm.alasan"
          label="Alasan Mutasi"
          placeholder="Contoh: Mengikuti domisili orang tua"
          required
        />

        <BaseInput
          v-model="mutasiForm.keterangan"
          label="Catatan Tambahan / Status Berkas"
          placeholder="Surat keterangan pindah telah ditandatangani"
        />
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">
          Batal
        </BaseButton>
        <BaseButton
          variant="primary"
          size="sm"
          :loading="isSubmitting"
          @click="handleSubmitMutasi"
        >
          Simpan Catatan Mutasi
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Detail Mutasi Modal -->
    <BaseModal
      v-model="isDetailOpen"
      title="Detail Surat & Riwayat Mutasi"
      max-width="md"
    >
      <div v-if="selectedDetail" class="space-y-4 py-2 text-xs">
        <div class="p-3 bg-base-200 rounded-xl space-y-1">
          <span class="text-base-content/60">Nomor Surat Mutasi:</span>
          <p class="font-mono font-bold text-sm text-primary">{{ selectedDetail.nomor_surat }}</p>
          <div class="pt-1">
            <BaseBadge :variant="selectedDetail.jenis_mutasi === 'MUTASI_MASUK' ? 'info' : 'warning'" size="xs">
              {{ selectedDetail.jenis_mutasi }}
            </BaseBadge>
          </div>
        </div>

        <div class="space-y-2">
          <div>
            <span class="text-base-content/60">Nama Santri:</span>
            <p class="font-bold text-sm text-base-content">{{ selectedDetail.nama_santri }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Tanggal Surat:</span>
            <p class="font-medium text-base-content">{{ selectedDetail.tanggal_mutasi }}</p>
          </div>
          <div>
            <span class="text-base-content/60">{{ selectedDetail.jenis_mutasi === 'MUTASI_MASUK' ? 'Lembaga Asal:' : 'Lembaga Tujuan:' }}</span>
            <p class="font-semibold text-base-content">{{ selectedDetail.jenis_mutasi === 'MUTASI_MASUK' ? selectedDetail.sekolah_asal : selectedDetail.sekolah_tujuan }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Alasan Mutasi:</span>
            <p class="font-medium text-base-content">{{ selectedDetail.alasan }}</p>
          </div>
          <div v-if="selectedDetail.keterangan">
            <span class="text-base-content/60">Keterangan:</span>
            <p class="font-medium text-base-content">{{ selectedDetail.keterangan }}</p>
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="primary" size="sm" @click="isDetailOpen = false">
          Tutup
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
