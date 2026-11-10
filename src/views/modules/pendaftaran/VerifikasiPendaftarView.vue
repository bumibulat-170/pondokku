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
  ArrowLeft,
  User,
  GraduationCap,
  Calendar,
  Phone,
} from 'lucide-vue-next'

const filters = reactive({
  search: '',
  status: 'SEMUA',
})

const statusOptions = [
  { label: 'Semua Status Pendaftar', value: 'SEMUA' },
  { label: 'Menunggu Verifikasi', value: 'MENUNGGU' },
  { label: 'Terverifikasi (Disetujui)', value: 'TERVERIFIKASI' },
  { label: 'Ditolak', value: 'DITOLAK' },
]

const loading = ref(false)
const items = ref([])

// View Mode: 'list' | 'detail' (No Popups)
const viewMode = ref('list')
const selectedApplicant = ref(null)
const isProcessing = ref(false)
const actionNotification = ref('')

const showNotification = (msg) => {
  actionNotification.value = msg
  setTimeout(() => {
    actionNotification.value = ''
  }, 3500)
}

const columns = [
  { key: 'no_registrasi', label: 'No. Registrasi', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Calon Santri', class: 'font-bold' },
  { key: 'jenis_kelamin', label: 'L/P', class: 'text-center' },
  { key: 'sekolah_asal', label: 'Asal Sekolah' },
  { key: 'telepon_wali', label: 'No. Kontak Wali', class: 'font-mono text-xs' },
  { key: 'status_verifikasi', label: 'Status Verifikasi' },
]

const loadApplicants = async () => {
  loading.value = true
  try {
    const res = await pendaftaranService.getAll({
      status: filters.status,
      search: filters.search,
    })
    items.value = res.data || []
  } catch (err) {
    console.error('Gagal memuat data pendaftar:', err)
  } finally {
    loading.value = false
  }
}

const handleOpenDetail = (applicant) => {
  selectedApplicant.value = applicant
  viewMode.value = 'detail'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleBackToList = () => {
  viewMode.value = 'list'
  selectedApplicant.value = null
}

const handleApproveAndMigrate = async () => {
  if (!selectedApplicant.value) return

  isProcessing.value = true
  try {
    await pendaftaranService.verifyApplicant(selectedApplicant.value.id, 'TERVERIFIKASI')

    await bukuIndukService.create({
      nomor_induk: `2026${String(Math.floor(100 + Math.random() * 900))}`,
      nisn: selectedApplicant.value.nisn || `00${Math.floor(10000000 + Math.random() * 90000000)}`,
      nik: selectedApplicant.value.nik,
      nama_lengkap: selectedApplicant.value.nama_lengkap,
      jenis_kelamin: selectedApplicant.value.jenis_kelamin,
      tempat_lahir: selectedApplicant.value.tempat_lahir || 'Lamongan',
      tanggal_lahir: selectedApplicant.value.tanggal_lahir || '2012-05-10',
      alamat: selectedApplicant.value.alamat || 'Jl. Raya Pondok Pesantren',
      desa: selectedApplicant.value.desa || 'Drajat',
      kecamatan: selectedApplicant.value.kecamatan || 'Paciran',
      kabupaten: selectedApplicant.value.kabupaten || 'Lamongan',
      provinsi: selectedApplicant.value.provinsi || 'Jawa Timur',
      nama_wali: selectedApplicant.value.nama_wali,
      telepon_wali: selectedApplicant.value.telepon_wali,
      kelas_rombel: 'Sifir Awal A PA',
      kelas_madin: 'Sifir Awal A PA',
      status: 'AKTIF',
      tahun_masuk: 2026,
    })

    showNotification(`Calon santri ${selectedApplicant.value.nama_lengkap} BERHASIL diverifikasi dan dimigrasikan ke Buku Induk Santri.`)
    viewMode.value = 'list'
    await loadApplicants()
  } catch (err) {
    alert(err.message || 'Gagal memverifikasi calon santri')
  } finally {
    isProcessing.value = false
  }
}

const handleReject = async () => {
  if (!selectedApplicant.value) return

  isProcessing.value = true
  try {
    await pendaftaranService.verifyApplicant(selectedApplicant.value.id, 'DITOLAK')
    showNotification(`Berkas ${selectedApplicant.value.nama_lengkap} telah ditandai DITOLAK.`)
    viewMode.value = 'list'
    await loadApplicants()
  } catch (err) {
    alert(err.message || 'Gagal menolak berkas')
  } finally {
    isProcessing.value = false
  }
}

onMounted(() => {
  loadApplicants()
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
        v-if="actionNotification"
        class="p-4 bg-success text-success-content rounded-xl shadow-lg flex items-center justify-between text-sm font-medium"
      >
        <div class="flex items-center gap-2">
          <CheckCircle2 class="w-5 h-5 flex-shrink-0" />
          <span>{{ actionNotification }}</span>
        </div>
      </div>
    </transition>

    <!-- ==================== VIEW 1: LIST MODE ==================== -->
    <template v-if="viewMode === 'list'">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <FileCheck2 class="w-6 h-6 text-primary" />
            Verifikasi Pendaftaran & Seleksi Berkas
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Tinjau kelengkapan dokumen pendaftar PSB sebelum disetujui masuk Buku Induk Santri.
          </p>
        </div>
      </div>

      <!-- Quick Metrics Summary -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
          <span class="text-xs text-base-content/60 font-semibold block uppercase">Total Pendaftar Masuk</span>
          <span class="text-2xl font-black text-base-content mt-1">{{ items.length }} Berkas</span>
        </div>
        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
          <span class="text-xs text-base-content/60 font-semibold block uppercase">Menunggu Verifikasi</span>
          <span class="text-2xl font-black text-warning mt-1">
            {{ items.filter((i) => i.status_verifikasi === 'MENUNGGU').length }} Santri
          </span>
        </div>
        <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
          <span class="text-xs text-base-content/60 font-semibold block uppercase">Telah Dimigrasi ke Buku Induk</span>
          <span class="text-2xl font-black text-success mt-1">
            {{ items.filter((i) => i.status_verifikasi === 'TERVERIFIKASI').length }} Santri
          </span>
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
              @keyup.enter="loadApplicants"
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
              @change="loadApplicants"
            />
          </div>
        </div>
      </BaseCard>

      <!-- Table Card -->
      <BaseCard no-padding>
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="columns"
            :items="items"
            :loading="loading"
            paginated
            :page-size="10"
            :page-size-options="[5, 10, 20]"
          >
            <!-- Custom Cell Status -->
            <template #cell-status_verifikasi="{ value }">
              <BaseBadge
                :variant="value === 'TERVERIFIKASI' ? 'success' : value === 'DITOLAK' ? 'error' : 'warning'"
                size="sm"
              >
                {{ value === 'TERVERIFIKASI' ? 'Terverifikasi' : value === 'DITOLAK' ? 'Ditolak' : 'Menunggu' }}
              </BaseBadge>
            </template>

            <!-- Custom Cell Gender -->
            <template #cell-jenis_kelamin="{ value }">
              <BaseBadge variant="ghost" size="sm" class="font-mono">
                {{ value }}
              </BaseBadge>
            </template>

            <!-- Actions Slot -->
            <template #actions="{ item }">
              <BaseButton
                variant="ghost"
                size="xs"
                class="border border-base-300 bg-base-100 hover:bg-base-200 shadow-2xs"
                title="Buka Lembar Verifikasi Berkas"
                @click="handleOpenDetail(item)"
              >
                <template #icon-left>
                  <Eye class="w-3.5 h-3.5 text-primary" />
                </template>
                Verifikasi
              </BaseButton>
            </template>
          </BaseTable>
        </div>
      </BaseCard>
    </template>

    <!-- ==================== VIEW 2: DEDICATED DETAIL VERIFIKASI MODE (NO POPUP) ==================== -->
    <template v-else-if="viewMode === 'detail' && selectedApplicant">
      <!-- Top Toolbar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><a class="cursor-pointer" @click="handleBackToList">Verifikasi Berkas</a></li>
              <li class="font-semibold text-primary">Detail Calon Santri</li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <FileCheck2 class="w-6 h-6 text-primary" />
            Lembar Verifikasi: {{ selectedApplicant?.nama_lengkap || '-' }}
          </h1>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="handleBackToList">
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Kembali ke Daftar
          </BaseButton>

          <!-- Action Buttons for Pending State -->
          <template v-if="selectedApplicant?.status_verifikasi === 'MENUNGGU'">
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
          </template>
        </div>
      </div>

      <!-- Main Verification Card -->
      <div class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-2xl overflow-hidden">
        <div class="p-6 sm:p-8 space-y-6">
          <!-- Top Registration & Status Header -->
          <div class="p-4 bg-base-200/50 rounded-2xl border border-base-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span class="text-xs text-base-content/60 font-medium block">Nomor Registrasi PSB:</span>
              <span class="font-mono font-bold text-base text-primary">{{ selectedApplicant?.no_registrasi || '-' }}</span>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-xs text-base-content/60">Status Verifikasi:</span>
              <BaseBadge
                :variant="selectedApplicant?.status_verifikasi === 'TERVERIFIKASI' ? 'success' : selectedApplicant?.status_verifikasi === 'DITOLAK' ? 'error' : 'warning'"
                size="md"
              >
                {{ selectedApplicant?.status_verifikasi || 'MENUNGGU' }}
              </BaseBadge>
            </div>
          </div>

          <!-- Applicant Information Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <span class="text-xs text-base-content/60 block">Nama Lengkap Santri:</span>
              <p class="font-bold text-base text-base-content mt-0.5">{{ selectedApplicant?.nama_lengkap || '-' }}</p>
            </div>

            <div>
              <span class="text-xs text-base-content/60 block">NIK (Nomor Induk Kependudukan):</span>
              <p class="font-mono font-semibold text-base-content mt-0.5">{{ selectedApplicant?.nik || '-' }}</p>
            </div>

            <div>
              <span class="text-xs text-base-content/60 block">Jenis Kelamin:</span>
              <p class="font-medium text-base-content mt-0.5">
                {{ selectedApplicant?.jenis_kelamin === 'L' ? 'Laki-laki (Putra)' : 'Perempuan (Putri)' }}
              </p>
            </div>

            <div>
              <span class="text-xs text-base-content/60 block">Tempat, Tanggal Lahir:</span>
              <p class="font-medium text-base-content mt-0.5">
                {{ selectedApplicant?.tempat_lahir || '-' }}, {{ selectedApplicant?.tanggal_lahir || '-' }}
              </p>
            </div>

            <div>
              <span class="text-xs text-base-content/60 block">Asal Sekolah:</span>
              <p class="font-medium text-base-content mt-0.5">{{ selectedApplicant?.sekolah_asal || '-' }}</p>
            </div>

            <div>
              <span class="text-xs text-base-content/60 block">Tanggal Mendaftar:</span>
              <p class="font-mono text-base-content mt-0.5">{{ selectedApplicant?.tanggal_daftar || '-' }}</p>
            </div>

            <div class="md:col-span-2 pt-2 border-t border-base-200">
              <span class="text-xs text-base-content/60 block">Informasi Orang Tua / Wali:</span>
              <p class="font-semibold text-base-content mt-0.5">
                {{ selectedApplicant?.nama_wali || '-' }} (Telp/WA: {{ selectedApplicant?.telepon_wali || '-' }})
              </p>
            </div>
          </div>

          <!-- Success Alert when verified -->
          <div
            v-if="selectedApplicant?.status_verifikasi === 'TERVERIFIKASI'"
            class="p-4 bg-success/10 border border-success/30 text-success rounded-xl text-xs flex items-center gap-2 font-medium"
          >
            <CheckCircle2 class="w-5 h-5 flex-shrink-0" />
            <span>Calon santri ini telah terverifikasi resmi dan terdaftar di Modul Buku Induk Santri Pondok.</span>
          </div>

          <!-- Bottom Action Buttons if still pending -->
          <div v-if="selectedApplicant?.status_verifikasi === 'MENUNGGU'" class="pt-6 border-t border-base-200 flex items-center justify-end gap-3">
            <BaseButton
              variant="error"
              size="sm"
              :loading="isProcessing"
              @click="handleReject"
            >
              <template #icon-left>
                <XCircle class="w-4 h-4" />
              </template>
              Tolak Berkas Pendaftar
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
      </div>
    </template>
  </div>
</template>
