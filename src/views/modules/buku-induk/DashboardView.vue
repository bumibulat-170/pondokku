<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { bukuIndukService } from '@/services/bukuIndukService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
  BaseModal,
} from '@/components/base'
import {
  Users,
  UserCheck,
  UserX,
  GraduationCap,
  FileCheck,
  Plus,
  Printer,
  ArrowRightLeft,
  Eye,
  Sparkles,
  Calendar,
  Clock,
} from 'lucide-vue-next'

const router = useRouter()

// Dashboard States
const loadingStats = ref(true)
const stats = ref({
  total_santri: 0,
  total_aktif: 0,
  total_mutasi: 0,
  total_lulus: 0,
  kelengkapan_berkas_persen: 94,
})

const recentActivities = ref([])
const loadingActivities = ref(true)

// Detail Modal state
const selectedSantri = ref(null)
const isDetailModalOpen = ref(false)

const columns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Lengkap' },
  { key: 'kelas_rombel', label: 'Kelas' },
  { key: 'status', label: 'Status' },
  { key: 'waktu', label: 'Waktu Update', class: 'text-xs text-base-content/60' },
]

const loadDashboardData = async () => {
  loadingStats.value = true
  loadingActivities.value = true

  try {
    const [statsRes, activitiesRes] = await Promise.all([
      bukuIndukService.getStatistics(),
      bukuIndukService.getRecentActivities(),
    ])
    stats.value = statsRes.data
    recentActivities.value = activitiesRes.data
  } catch (err) {
    console.error('Gagal memuat data dashboard:', err)
  } finally {
    loadingStats.value = false
    loadingActivities.value = false
  }
}

const handleOpenDetail = (item) => {
  selectedSantri.value = item
  isDetailModalOpen.value = true
}

onMounted(() => {
  loadDashboardData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Top Welcome Header & Quick Action Buttons -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <Users class="w-6 h-6 text-primary" />
          Dashboard Modul Buku Induk
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Ringkasan data pokok peserta didik, mutasi, kelulusan, dan arsip induk.
        </p>
      </div>

      <!-- Quick Action Buttons -->
      <div class="flex items-center flex-wrap gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          @click="router.push('/modules/buku-induk/cetak')"
        >
          <template #icon-left>
            <Printer class="w-4 h-4" />
          </template>
          Cetak Arsip
        </BaseButton>

        <BaseButton
          variant="primary"
          size="sm"
          @click="router.push('/modules/buku-induk/data-pokok/list')"
        >
          <template #icon-left>
            <Plus class="w-4 h-4" />
          </template>
          Buka Data Pokok
        </BaseButton>
      </div>
    </div>

    <!-- 4 Statistic Highlight Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Total Santri Aktif -->
      <BaseCard>
        <div class="flex items-start justify-between">
          <div>
            <span class="text-xs text-base-content/60 font-medium">Santri Aktif</span>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1">
              {{ loadingStats ? '...' : stats.total_aktif }}
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center flex-shrink-0">
            <UserCheck class="w-5 h-5" />
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-base-200 text-[11px] text-base-content/60 flex items-center gap-1">
          <span class="text-success font-semibold">Aktif belajar</span> di pesantren
        </div>
      </BaseCard>

      <!-- Total Lulus / Alumni -->
      <BaseCard>
        <div class="flex items-start justify-between">
          <div>
            <span class="text-xs text-base-content/60 font-medium">Lulus / Alumni</span>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1">
              {{ loadingStats ? '...' : stats.total_lulus }}
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center flex-shrink-0">
            <GraduationCap class="w-5 h-5" />
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-base-200 text-[11px] text-base-content/60 flex items-center gap-1">
          <span class="text-primary font-semibold">Tamat belajar</span> & alumni
        </div>
      </BaseCard>

      <!-- Total Mutasi -->
      <BaseCard>
        <div class="flex items-start justify-between">
          <div>
            <span class="text-xs text-base-content/60 font-medium">Riwayat Mutasi</span>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1">
              {{ loadingStats ? '...' : stats.total_mutasi }}
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center flex-shrink-0">
            <ArrowRightLeft class="w-5 h-5" />
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-base-200 text-[11px] text-base-content/60 flex items-center gap-1">
          <span class="text-warning font-semibold">Pindah masuk / keluar</span>
        </div>
      </BaseCard>

      <!-- Kelengkapan Arsip -->
      <BaseCard>
        <div class="flex items-start justify-between">
          <div>
            <span class="text-xs text-base-content/60 font-medium">Kelengkapan Arsip</span>
            <p class="text-2xl sm:text-3xl font-extrabold text-base-content mt-1">
              {{ stats.kelengkapan_berkas_persen }}%
            </p>
          </div>
          <div class="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center flex-shrink-0">
            <FileCheck class="w-5 h-5" />
          </div>
        </div>
        <div class="mt-3 pt-2 border-t border-base-200 text-[11px] text-base-content/60 flex items-center gap-1">
          <span class="text-secondary font-semibold">Dokumen fisik & digital</span>
        </div>
      </BaseCard>
    </div>

    <!-- Quick Navigation Shortcuts Card -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <BaseCard
        title="Daftar Data Pokok Induk"
        subtitle="Kelola arsip santri, biodata, dan orang tua"
        hoverable
        @click="router.push('/modules/buku-induk/data-pokok/list')"
      >
        <template #header-action>
          <BaseBadge variant="primary" size="xs">Data Pokok</BaseBadge>
        </template>
        <p class="text-xs text-base-content/75">
          Pencarian menyeluruh, filter rombel, dan formulir pendataan santri lengkap.
        </p>
      </BaseCard>

      <BaseCard
        title="Riwayat Mutasi Santri"
        subtitle="Dokumentasi mutasi masuk & keluar resmi"
        hoverable
        @click="router.push('/modules/buku-induk/data-pokok/mutasi')"
      >
        <template #header-action>
          <BaseBadge variant="warning" size="xs">Mutasi</BaseBadge>
        </template>
        <p class="text-xs text-base-content/75">
          Catat nomor surat pindah, asal/tujuan lembaga, dan alasan kepindahan santri.
        </p>
      </BaseCard>

      <BaseCard
        title="Cetak & Ekspor Lembar Arsip"
        subtitle="Format siap cetak standar buku induk"
        hoverable
        @click="router.push('/modules/buku-induk/cetak')"
      >
        <template #header-action>
          <BaseBadge variant="secondary" size="xs">Cetak</BaseBadge>
        </template>
        <p class="text-xs text-base-content/75">
          Cetak lembar buku induk resmi per individu atau ekspor rekapitulasi data.
        </p>
      </BaseCard>
    </div>

    <!-- Recent Update Table Section -->
    <BaseCard
      title="Aktivitas Pembaruan Terakhir Buku Induk"
      subtitle="5 data santri yang baru diperbarui oleh staf akademik"
    >
      <BaseTable
        :columns="columns"
        :items="recentActivities"
        :loading="loadingActivities"
      >
        <!-- Custom Status Badge -->
        <template #cell-status="{ value }">
          <BaseBadge
            :variant="value === 'AKTIF' ? 'success' : value === 'MUTASI' ? 'warning' : 'neutral'"
            size="xs"
          >
            {{ value }}
          </BaseBadge>
        </template>

        <!-- Actions -->
        <template #actions="{ item }">
          <BaseButton
            variant="ghost"
            size="xs"
            @click="handleOpenDetail(item)"
          >
            <template #icon-left>
              <Eye class="w-3.5 h-3.5" />
            </template>
            Detail
          </BaseButton>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Detail Santri Modal -->
    <BaseModal
      v-model="isDetailModalOpen"
      title="Detail Data Santri Buku Induk"
      max-width="lg"
    >
      <div v-if="selectedSantri" class="space-y-4 py-2">
        <div class="flex items-center justify-between p-3 bg-base-200 rounded-xl">
          <div>
            <span class="text-xs text-base-content/60 block">Nomor Induk Santri (NIS):</span>
            <span class="font-mono font-bold text-base text-primary">{{ selectedSantri.nomor_induk }}</span>
          </div>
          <BaseBadge
            :variant="selectedSantri.status === 'AKTIF' ? 'success' : selectedSantri.status === 'MUTASI' ? 'warning' : 'neutral'"
            size="md"
          >
            {{ selectedSantri.status }}
          </BaseBadge>
        </div>

        <div class="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span class="text-base-content/60">Nama Lengkap:</span>
            <p class="font-bold text-sm text-base-content">{{ selectedSantri.nama_lengkap }}</p>
          </div>
          <div>
            <span class="text-base-content/60">NISN:</span>
            <p class="font-mono font-semibold text-base-content">{{ selectedSantri.nisn || '-' }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Jenis Kelamin:</span>
            <p class="font-medium text-base-content">{{ selectedSantri.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan' }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Kelas / Rombel:</span>
            <p class="font-medium text-base-content">{{ selectedSantri.kelas_rombel }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Tahun Masuk:</span>
            <p class="font-medium text-base-content">{{ selectedSantri.tahun_masuk }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Tempat, Tanggal Lahir:</span>
            <p class="font-medium text-base-content">{{ selectedSantri.tempat_lahir }}, {{ selectedSantri.tanggal_lahir }}</p>
          </div>
        </div>

        <div class="pt-3 border-t border-base-200 text-xs space-y-1">
          <span class="text-base-content/60">Nama Orang Tua / Wali:</span>
          <p class="font-medium text-base-content">{{ selectedSantri.nama_wali }} ({{ selectedSantri.telepon_wali }})</p>
          <span class="text-base-content/60 block pt-1">Alamat Tempat Tinggal:</span>
          <p class="font-medium text-base-content">{{ selectedSantri.alamat }}</p>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="primary" size="sm" @click="isDetailModalOpen = false">
          Tutup
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
