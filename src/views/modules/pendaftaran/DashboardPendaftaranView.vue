<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { pendaftaranService } from '@/services/pendaftaranService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
} from '@/components/base'
import {
  UserPlus,
  Clock,
  CheckCircle2,
  XCircle,
  FileCheck2,
  Globe,
  ArrowRight,
  Eye,
  PenSquare,
} from 'lucide-vue-next'

const router = useRouter()

const loadingStats = ref(true)
const stats = ref({
  total_pendaftar: 0,
  menunggu_verifikasi: 0,
  terverifikasi: 0,
  ditolak: 0,
  periode_aktif: 'Tahun Ajaran 2026/2027',
})

const recentPendaftar = ref([])
const loadingList = ref(true)

const columns = [
  { key: 'no_registrasi', label: 'No. Registrasi', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Calon Santri' },
  { key: 'sekolah_asal', label: 'Asal Sekolah' },
  { key: 'status_verifikasi', label: 'Status' },
  { key: 'tanggal_daftar', label: 'Tgl. Daftar', class: 'text-xs text-base-content/60' },
]

const loadData = async () => {
  loadingStats.value = true
  loadingList.value = true

  try {
    const [statsRes, listRes] = await Promise.all([
      pendaftaranService.getStatistics(),
      pendaftaranService.getAll(),
    ])
    stats.value = statsRes.data
    recentPendaftar.value = (listRes.data || []).slice(0, 5)
  } catch (err) {
    console.error('Gagal memuat data dashboard pendaftaran:', err)
  } finally {
    loadingStats.value = false
    loadingList.value = false
  }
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
          <UserPlus class="w-6 h-6 text-primary" />
          Dashboard Pendaftaran Santri Baru
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Monitoring penerimaan calon santri, seleksi berkas, dan sinkronisasi ke Buku Induk.
        </p>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <BaseButton
          variant="outline"
          size="sm"
          @click="router.push('/modules/pendaftaran/cms')"
        >
          <template #icon-left>
            <PenSquare class="w-4 h-4 text-primary" />
          </template>
          Pengaturan Web (CMS)
        </BaseButton>

        <BaseButton
          variant="outline"
          size="sm"
          @click="router.push('/pendaftaran')"
        >
          <template #icon-left>
            <Globe class="w-4 h-4" />
          </template>
          Buka Landing Page
        </BaseButton>

        <BaseButton
          variant="primary"
          size="sm"
          @click="router.push('/modules/pendaftaran/verifikasi')"
        >
          <template #icon-left>
            <FileCheck2 class="w-4 h-4" />
          </template>
          Verifikasi Calon Santri
        </BaseButton>
      </div>
    </div>

    <!-- 4 Statistic Highlight Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Total Calon Pendaftar -->
      <BaseCard>
        <div class="flex items-start justify-between">
          <div>
            <span class="text-xs text-base-content/60 font-medium">Total Pendaftar</span>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1">
              {{ loadingStats ? '...' : stats.total_pendaftar }}
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center flex-shrink-0">
            <UserPlus class="w-5 h-5" />
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-base-200 text-[11px] text-base-content/60">
          Gelombang {{ stats.periode_aktif }}
        </div>
      </BaseCard>

      <!-- Menunggu Verifikasi -->
      <BaseCard>
        <div class="flex items-start justify-between">
          <div>
            <span class="text-xs text-base-content/60 font-medium">Menunggu Verifikasi</span>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1">
              {{ loadingStats ? '...' : stats.menunggu_verifikasi }}
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center flex-shrink-0">
            <Clock class="w-5 h-5" />
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-base-200 text-[11px] text-base-content/60">
          Perlu peninjauan panitia
        </div>
      </BaseCard>

      <!-- Berkas Terverifikasi -->
      <BaseCard>
        <div class="flex items-start justify-between">
          <div>
            <span class="text-xs text-base-content/60 font-medium">Terverifikasi</span>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1">
              {{ loadingStats ? '...' : stats.terverifikasi }}
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center flex-shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-base-200 text-[11px] text-base-content/60">
          Siap migrasi ke Buku Induk
        </div>
      </BaseCard>

      <!-- Ditolak / Tidak Lolos -->
      <BaseCard>
        <div class="flex items-start justify-between">
          <div>
            <span class="text-xs text-base-content/60 font-medium">Berkas Ditolak</span>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1">
              {{ loadingStats ? '...' : stats.ditolak }}
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-error/15 text-error flex items-center justify-center flex-shrink-0">
            <XCircle class="w-5 h-5" />
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-base-200 text-[11px] text-base-content/60">
          Tidak memenuhi syarat
        </div>
      </BaseCard>
    </div>

    <!-- Recent Applicants Table -->
    <BaseCard
      title="Pendaftaran Masuk Terbaru"
      subtitle="5 calon santri yang baru saja mendaftar melalui formulir online"
    >
      <BaseTable
        :columns="columns"
        :items="recentPendaftar"
        :loading="loadingList"
      >
        <!-- Custom Status Badge -->
        <template #cell-status_verifikasi="{ value }">
          <BaseBadge
            :variant="value === 'TERVERIFIKASI' ? 'success' : value === 'DITOLAK' ? 'error' : 'warning'"
            size="sm"
          >
            {{ value }}
          </BaseBadge>
        </template>

        <template #actions>
          <BaseButton
            variant="ghost"
            size="xs"
            class="border border-base-300 bg-base-100 hover:bg-base-200 shadow-2xs"
            @click="router.push('/modules/pendaftaran/verifikasi')"
          >
            <template #icon-right>
              <ArrowRight class="w-3.5 h-3.5" />
            </template>
            Kelola
          </BaseButton>
        </template>
      </BaseTable>
    </BaseCard>
  </div>
</template>
