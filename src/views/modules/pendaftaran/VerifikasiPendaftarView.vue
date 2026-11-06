<script setup>
import { ref, reactive, onMounted } from 'vue'
import { pendaftaranService } from '@/services/pendaftaranService'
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
  FileCheck2,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Eye,
  UserCheck,
  AlertCircle,
  ArrowRight,
} from 'lucide-vue-next'

const filters = reactive({
  search: '',
  status: 'SEMUA',
})

const statusOptions = [
  { label: 'Semua Status', value: 'SEMUA' },
  { label: 'Menunggu Verifikasi', value: 'MENUNGGU' },
  { label: 'Terverifikasi (Disetujui)', value: 'TERVERIFIKASI' },
  { label: 'Ditolak', value: 'DITOLAK' },
]

const loading = ref(false)
const items = ref([])

const columns = [
  { key: 'no_registrasi', label: 'No. Registrasi', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Calon Santri' },
  { key: 'jenis_kelamin', label: 'L/P', class: 'text-center' },
  { key: 'sekolah_asal', label: 'Asal Sekolah' },
  { key: 'telepon_wali', label: 'No. Kontak Wali', class: 'font-mono text-xs' },
  { key: 'status_verifikasi', label: 'Status Verifikasi' },
]

// Modal & Verification state
const isModalOpen = ref(false)
const selectedApplicant = ref(null)
const isProcessing = ref(false)
const notificationMessage = ref('')

const showNotification = (msg) => {
  notificationMessage.value = msg
  setTimeout(() => {
    notificationMessage.value = ''
  }, 4000)
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await pendaftaranService.getAll({
      search: filters.search,
      status: filters.status !== 'SEMUA' ? filters.status : null,
    })
    items.value = res.data || []
  } catch (err) {
    console.error('Gagal memuat data verifikasi:', err)
  } finally {
    loading.value = false
  }
}

const handleOpenDetail = (item) => {
  selectedApplicant.value = item
  isModalOpen.value = true
}

// Approve and Migrate into Buku Induk
const handleApproveAndMigrate = async () => {
  if (!selectedApplicant.value) return

  isProcessing.value = true
  try {
    // 1. Update status in Pendaftaran
    await pendaftaranService.updateStatus(selectedApplicant.value.id, 'TERVERIFIKASI')

    // 2. Automatically create master entry in Buku Induk matching Google Sheet schema!
    await bukuIndukService.create({
      nama_lengkap: selectedApplicant.value.nama_lengkap,
      nisn: selectedApplicant.value.nisn || selectedApplicant.value.nik.substring(0, 10),
      nik: selectedApplicant.value.nik,
      nomor_kk: selectedApplicant.value.nomor_kk || '',
      jenis_kelamin: selectedApplicant.value.jenis_kelamin,
      tempat_lahir: selectedApplicant.value.tempat_lahir || 'Gresik',
      tanggal_lahir: selectedApplicant.value.tanggal_lahir || '2011-05-12',
      anak_ke: selectedApplicant.value.anak_ke || 1,
      riwayat_sakit: selectedApplicant.value.riwayat_sakit || 'Tidak ada',
      foto_santri: selectedApplicant.value.foto_santri || '',
      alamat: selectedApplicant.value.alamat || 'Sesuai berkas pendaftaran',
      rt: selectedApplicant.value.rt || '001',
      rw: selectedApplicant.value.rw || '001',
      dusun: selectedApplicant.value.dusun || '',
      desa: selectedApplicant.value.desa || '',
      kecamatan: selectedApplicant.value.kecamatan || '',
      kabupaten: selectedApplicant.value.kabupaten || 'Gresik',
      provinsi: selectedApplicant.value.provinsi || 'Jawa Timur',
      kode_pos: selectedApplicant.value.kode_pos || '61162',
      sekolah_asal: selectedApplicant.value.sekolah_asal || 'MI Nurul Huda',
      tahun_lulus: selectedApplicant.value.tahun_lulus || '2026',
      sekolah_tujuan: selectedApplicant.value.sekolah_tujuan || 'MTs Assa\'adah',
      nama_ayah: selectedApplicant.value.nama_ayah || selectedApplicant.value.nama_wali,
      nik_ayah: selectedApplicant.value.nik_ayah || '',
      pekerjaan_ayah: selectedApplicant.value.pekerjaan_ayah || 'Swasta',
      nama_ibu: selectedApplicant.value.nama_ibu || '',
      nik_ibu: selectedApplicant.value.nik_ibu || '',
      pekerjaan_ibu: selectedApplicant.value.pekerjaan_ibu || 'Ibu Rumah Tangga',
      nama_wali: selectedApplicant.value.nama_wali,
      telepon_wali: selectedApplicant.value.telepon_wali,
      email_wali: selectedApplicant.value.email_wali || '',
      kelas_rombel: 'VII-A',
      tahun_masuk: '2026',
      status: 'AKTIF',
    })

    showNotification(`Calon santri ${selectedApplicant.value.nama_lengkap} berhasil disetujui & dimigrasikan ke Buku Induk!`)
    isModalOpen.value = false
    await loadData()
  } catch (err) {
    alert(err.message || 'Gagal menyetujui pendaftaran')
  } finally {
    isProcessing.value = false
  }
}

// Reject applicant
const handleReject = async () => {
  if (!selectedApplicant.value) return

  isProcessing.value = true
  try {
    await pendaftaranService.updateStatus(selectedApplicant.value.id, 'DITOLAK')
    showNotification(`Berkas pendaftaran ${selectedApplicant.value.nama_lengkap} telah ditolak.`)
    isModalOpen.value = false
    await loadData()
  } catch (err) {
    alert(err.message || 'Gagal menolak pendaftaran')
  } finally {
    isProcessing.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Notification Banner -->
    <transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="notificationMessage"
        class="p-4 bg-success text-success-content rounded-xl shadow-lg flex items-center justify-between text-sm font-medium"
      >
        <div class="flex items-center gap-2">
          <CheckCircle2 class="w-5 h-5 flex-shrink-0" />
          <span>{{ notificationMessage }}</span>
        </div>
      </div>
    </transition>

    <!-- Header Section -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <FileCheck2 class="w-6 h-6 text-primary" />
          Verifikasi Calon Pendaftar
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Tinjau kelengkapan berkas, validasi data santri, dan masukkan ke Buku Induk resmi.
        </p>
      </div>
    </div>

    <!-- Search & Filter Card -->
    <BaseCard>
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div class="sm:col-span-8">
          <BaseInput
            v-model="filters.search"
            label="Pencarian Calon Santri"
            placeholder="Cari nama, no. registrasi, NIK, atau asal sekolah..."
            @keyup.enter="loadData"
          >
            <template #icon-left>
              <Search class="w-4 h-4" />
            </template>
          </BaseInput>
        </div>

        <div class="sm:col-span-4">
          <BaseSelect
            v-model="filters.status"
            label="Filter Status Verifikasi"
            :options="statusOptions"
            @change="loadData"
          />
        </div>
      </div>
    </BaseCard>

    <!-- Table of Applicants -->
    <BaseCard no-padding>
      <div class="p-5">
        <BaseTable
          :columns="columns"
          :items="items"
          :loading="loading"
          paginated
          :page-size="5"
          :page-size-options="[5, 10, 20]"
          empty-text="Tidak ada data pendaftar yang cocok dengan filter."
        >
          <!-- Gender Cell -->
          <template #cell-jenis_kelamin="{ value }">
            <span class="badge badge-sm badge-ghost font-mono">
              {{ value === 'L' ? 'L' : 'P' }}
            </span>
          </template>

          <!-- Status Cell -->
          <template #cell-status_verifikasi="{ value }">
            <BaseBadge
              :variant="value === 'TERVERIFIKASI' ? 'success' : value === 'DITOLAK' ? 'error' : 'warning'"
              size="xs"
            >
              {{ value }}
            </BaseBadge>
          </template>

          <!-- Action Slot -->
          <template #actions="{ item }">
            <BaseButton
              variant="primary"
              size="xs"
              @click="handleOpenDetail(item)"
            >
              <template #icon-left>
                <Eye class="w-3.5 h-3.5" />
              </template>
              Periksa Berkas
            </BaseButton>
          </template>
        </BaseTable>
      </div>
    </BaseCard>

    <!-- Verification Detail Modal -->
    <BaseModal
      v-model="isModalOpen"
      title="Verifikasi Berkas Calon Santri"
      max-width="2xl"
    >
      <div v-if="selectedApplicant" class="space-y-4 py-2">
        <!-- Top Status Banner -->
        <div class="flex items-center justify-between p-3.5 bg-base-200 rounded-xl">
          <div>
            <span class="text-xs text-base-content/60 block">Nomor Registrasi:</span>
            <span class="font-mono font-bold text-base text-primary">{{ selectedApplicant.no_registrasi }}</span>
          </div>
          <BaseBadge
            :variant="selectedApplicant.status_verifikasi === 'TERVERIFIKASI' ? 'success' : selectedApplicant.status_verifikasi === 'DITOLAK' ? 'error' : 'warning'"
            size="md"
          >
            {{ selectedApplicant.status_verifikasi }}
          </BaseBadge>
        </div>

        <!-- Detail Information Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span class="text-base-content/60">Nama Lengkap Santri:</span>
            <p class="font-bold text-sm text-base-content">{{ selectedApplicant.nama_lengkap }}</p>
          </div>
          <div>
            <span class="text-base-content/60">NIK (Nomor Induk Kependudukan):</span>
            <p class="font-mono font-semibold text-base-content">{{ selectedApplicant.nik }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Jenis Kelamin:</span>
            <p class="font-medium text-base-content">{{ selectedApplicant.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan' }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Tempat, Tanggal Lahir:</span>
            <p class="font-medium text-base-content">{{ selectedApplicant.tempat_lahir || '-' }}, {{ selectedApplicant.tanggal_lahir || '-' }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Asal Sekolah:</span>
            <p class="font-medium text-base-content">{{ selectedApplicant.sekolah_asal || '-' }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Tanggal Mendaftar:</span>
            <p class="font-medium text-base-content">{{ selectedApplicant.tanggal_daftar }}</p>
          </div>
        </div>

        <!-- Parent/Guardian info -->
        <div class="p-3 border border-base-200 rounded-xl text-xs space-y-1">
          <span class="text-base-content/60 font-medium">Informasi Wali:</span>
          <p class="font-semibold text-base-content">{{ selectedApplicant.nama_wali }} (Telp/WA: {{ selectedApplicant.telepon_wali }})</p>
        </div>

        <!-- Status notice -->
        <div
          v-if="selectedApplicant.status_verifikasi === 'TERVERIFIKASI'"
          class="p-3 bg-success/10 text-success rounded-xl text-xs flex items-center gap-2 font-medium"
        >
          <CheckCircle2 class="w-4 h-4 flex-shrink-0" />
          <span>Calon santri ini telah terverifikasi dan tercatat resmi di Modul Buku Induk.</span>
        </div>
      </div>

      <template #footer>
        <div class="flex items-center justify-between w-full">
          <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">
            Tutup
          </BaseButton>

          <div v-if="selectedApplicant && selectedApplicant.status_verifikasi === 'MENUNGGU'" class="flex items-center gap-2">
            <BaseButton
              variant="error"
              size="sm"
              :loading="isProcessing"
              @click="handleReject"
            >
              <template #icon-left>
                <XCircle class="w-4 h-4" />
              </template>
              Tolak Berkas
            </BaseButton>

            <BaseButton
              variant="success"
              size="sm"
              :loading="isProcessing"
              @click="handleApproveAndMigrate"
            >
              <template #icon-left>
                <CheckCircle2 class="w-4 h-4" />
              </template>
              Setujui & Migrasi ke Buku Induk
            </BaseButton>
          </div>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
