<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { absensiService } from '@/services/absensiService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
} from '@/components/base'
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileCheck2,
  XCircle,
  ChevronRight,
  ArrowUpRight,
  Bell,
  MapPin,
  User,
  ShieldAlert,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const summary = ref({
  totalSantri: 345,
  hadirCount: 335,
  sakitCount: 4,
  izinCount: 4,
  alphaCount: 2,
  attendanceRate: 97,
  pendingIzin: 1,
  activeIzin: 3,
  kegiatanHariIni: [],
})

const activeExceptions = ref([
  {
    id: '1',
    nama: 'Dewi Sartika Putri',
    induk: '2026004',
    kelas: 'Sifir Tsani PI',
    status: 'SAKIT',
    keterangan: 'Istirahat di Poskestren (demam)',
    waktu: '15:40 WIB',
  },
  {
    id: '2',
    nama: 'Dimas Aditya Nugroho',
    induk: '2024089',
    kelas: '1 Wustho PA',
    status: 'IZIN',
    keterangan: 'Surat No. SIP/PPQ/2026/088 (Pernikahan Saudara)',
    waktu: '08:15 WIB',
  },
  {
    id: '3',
    nama: 'Muhammad Rizky Maulana',
    induk: '2026005',
    kelas: '2 Ula PA',
    status: 'IZIN',
    keterangan: 'Surat No. SIP/PPQ/2026/089 (Periksa THT RS Semen)',
    waktu: '09:00 WIB',
  },
  {
    id: '4',
    nama: 'Fauzan Azhim',
    induk: '2026007',
    kelas: 'Sifir Tsani PA',
    status: 'ALPHA',
    keterangan: 'Belum ada konfirmasi kehadiran',
    waktu: '16:15 WIB',
  },
])

const exceptionColumns = [
  { key: 'santri', label: 'Santri' },
  { key: 'kelas', label: 'Kelas Madin' },
  { key: 'status', label: 'Status' },
  { key: 'keterangan', label: 'Keterangan & Waktu' },
]

const loadDashboard = async () => {
  loading.value = true
  try {
    const res = await absensiService.getDashboardSummary()
    if (res?.data) {
      summary.value = res.data
    }
  } catch (err) {
    console.error('Gagal memuat ringkasan absensi:', err)
  } finally {
    loading.value = false
  }
}

const getKegiatanBadgeVariant = (status) => {
  switch (status) {
    case 'SELESAI':
      return 'success'
    case 'BERLANGSUNG':
      return 'primary'
    case 'MENUNGGU':
    default:
      return 'neutral'
  }
}

const getStatusBadgeVariant = (status) => {
  switch (status) {
    case 'HADIR':
      return 'success'
    case 'SAKIT':
      return 'info'
    case 'IZIN':
      return 'warning'
    case 'ALPHA':
      return 'error'
    default:
      return 'neutral'
  }
}

const navigateToPresensi = (kegiatanId) => {
  router.push({
    path: '/modules/absensi/harian',
    query: kegiatanId ? { kegiatan: kegiatanId } : {},
  })
}

onMounted(() => {
  loadDashboard()
})
</script>

<template>
  <div class="space-y-5">
    <!-- Top Greeting Banner & Controls -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>Modul Presensi & Kedisiplinan</span>
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            Realtime
          </span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
          Pusat pemantauan presensi sholat, madrasah diniyah, halaqah, dan perizinan santri.
        </p>
      </div>

      <!-- Quick Actions -->
      <div class="flex items-center flex-wrap gap-2.5">
        <BaseButton
          variant="outline"
          size="sm"
          class="gap-1.5"
          @click="router.push('/modules/absensi/perizinan')"
        >
          <FileCheck2 class="w-4 h-4" />
          <span>Surat Izin Santri</span>
          <span v-if="summary.pendingIzin > 0" class="badge badge-warning badge-xs">
            {{ summary.pendingIzin }}
          </span>
        </BaseButton>

        <BaseButton
          variant="primary"
          size="sm"
          class="gap-1.5"
          @click="navigateToPresensi()"
        >
          <CalendarCheck class="w-4 h-4" />
          <span>Catat Presensi Harian</span>
        </BaseButton>
      </div>
    </div>

    <!-- Stat Metric Cards (5 Cards) -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
      <!-- Tingkat Kehadiran -->
      <BaseCard class="p-4 border border-base-200">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-base-content/70">Persentase Hadir</span>
          <div class="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600">
            <CalendarCheck class="w-4 h-4" />
          </div>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {{ summary.attendanceRate }}%
          </span>
          <span class="text-[11px] font-medium text-emerald-600">Sangat Baik</span>
        </div>
        <p class="text-[11px] text-base-content/60 mt-1">
          Rata-rata 345 santri
        </p>
      </BaseCard>

      <!-- Hadir Hari Ini -->
      <BaseCard class="p-4 border border-base-200">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-base-content/70">Hadir Hari Ini</span>
          <div class="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600">
            <CheckCircle2 class="w-4 h-4" />
          </div>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-black text-base-content">
            {{ summary.hadirCount }}
          </span>
          <span class="text-xs text-base-content/60">Santri</span>
        </div>
        <p class="text-[11px] text-base-content/60 mt-1">
          Mengikuti kegiatan aktif
        </p>
      </BaseCard>

      <!-- Sakit -->
      <BaseCard class="p-4 border border-base-200">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-base-content/70">Sakit / Poskestren</span>
          <div class="w-7 h-7 rounded-lg bg-sky-50 dark:bg-sky-950/40 flex items-center justify-center text-sky-600">
            <AlertCircle class="w-4 h-4" />
          </div>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-black text-sky-600 dark:text-sky-400">
            {{ summary.sakitCount }}
          </span>
          <span class="text-xs text-base-content/60">Santri</span>
        </div>
        <p class="text-[11px] text-base-content/60 mt-1">
          Dalam rawatan asrama
        </p>
      </BaseCard>

      <!-- Izin Pulang -->
      <BaseCard class="p-4 border border-base-200">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-base-content/70">Izin Resmi</span>
          <div class="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-600">
            <FileCheck2 class="w-4 h-4" />
          </div>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-black text-amber-600 dark:text-amber-400">
            {{ summary.izinCount }}
          </span>
          <span class="text-xs text-base-content/60">Santri</span>
        </div>
        <p class="text-[11px] text-base-content/60 mt-1">
          Surat izin terbit
        </p>
      </BaseCard>

      <!-- Alpha / Belum Tercatat -->
      <BaseCard class="p-4 border border-base-200 col-span-2 lg:col-span-1">
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-base-content/70">Alpha / Ghoib</span>
          <div class="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center text-rose-600">
            <XCircle class="w-4 h-4" />
          </div>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-black text-rose-600 dark:text-rose-400">
            {{ summary.alphaCount }}
          </span>
          <span class="text-xs text-base-content/60">Santri</span>
        </div>
        <p class="text-[11px] text-rose-600 font-medium mt-1">
          Perlu konfirmasi musyriq
        </p>
      </BaseCard>
    </div>

    <!-- 2 Column Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <!-- Left Column: Jadwal Kegiatan & Daftar Ketidakhadiran (2 Cols) -->
      <div class="lg:col-span-2 space-y-5">
        <!-- Jadwal Kegiatan Presensi Wajib Hari Ini -->
        <BaseCard class="p-5 border border-base-200">
          <div class="flex items-center justify-between mb-4 pb-3 border-b border-base-200">
            <div>
              <h2 class="text-base font-bold text-base-content flex items-center gap-2">
                <Clock class="w-4 h-4 text-primary" />
                <span>Jadwal Kegiatan & Presensi Wajib Hari Ini</span>
              </h2>
              <p class="text-xs text-base-content/65 mt-0.5">
                4 Sesi kegiatan harian terpadu Pondok Pesantren Qomaruddin
              </p>
            </div>
            <BaseButton
              variant="ghost"
              size="xs"
              class="gap-1 text-primary"
              @click="router.push('/modules/absensi/pengaturan')"
            >
              <span>Atur Jadwal</span>
              <ChevronRight class="w-3.5 h-3.5" />
            </BaseButton>
          </div>

          <div class="space-y-3">
            <div
              v-for="kegiatan in summary.kegiatanHariIni"
              :key="kegiatan.id"
              class="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border border-base-200 bg-base-100 hover:bg-base-200/50 transition-colors gap-3"
            >
              <div class="space-y-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-bold text-sm text-base-content">
                    {{ kegiatan.nama }}
                  </span>
                  <BaseBadge
                    :variant="getKegiatanBadgeVariant(kegiatan.status_hari_ini)"
                    size="sm"
                  >
                    {{ kegiatan.status_hari_ini }}
                  </BaseBadge>
                </div>
                <div class="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-base-content/70">
                  <span class="flex items-center gap-1 font-mono text-primary font-medium">
                    <Clock class="w-3.5 h-3.5" />
                    {{ kegiatan.waktu }}
                  </span>
                  <span class="flex items-center gap-1">
                    <MapPin class="w-3.5 h-3.5" />
                    {{ kegiatan.lokasi }}
                  </span>
                  <span class="flex items-center gap-1">
                    <User class="w-3.5 h-3.5" />
                    {{ kegiatan.pengawas }}
                  </span>
                </div>
              </div>

              <div class="flex items-center gap-2 self-end sm:self-center">
                <BaseButton
                  :variant="kegiatan.status_hari_ini === 'BERLANGSUNG' ? 'primary' : 'outline'"
                  size="sm"
                  class="gap-1 text-xs"
                  @click="navigateToPresensi(kegiatan.id)"
                >
                  <CalendarCheck class="w-3.5 h-3.5" />
                  <span>{{ kegiatan.status_hari_ini === 'SELESAI' ? 'Lihat Rekap' : 'Buka Presensi' }}</span>
                </BaseButton>
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Daftar Santri Tidak Hadir / Dalam Penanganan -->
        <BaseCard class="p-5 border border-base-200">
          <div class="flex items-center justify-between mb-4 pb-3 border-b border-base-200">
            <div>
              <h2 class="text-base font-bold text-base-content flex items-center gap-2">
                <ShieldAlert class="w-4 h-4 text-amber-500" />
                <span>Santri Tidak Hadir & Penanganan Khusus</span>
              </h2>
              <p class="text-xs text-base-content/65 mt-0.5">
                Daftar santri sakit di poskestren, izin resmi, atau tidak hadir tanpa keterangan
              </p>
            </div>
            <BaseButton
              variant="ghost"
              size="xs"
              class="gap-1 text-primary"
              @click="router.push('/modules/absensi/harian')"
            >
              <span>Semua Data</span>
              <ChevronRight class="w-3.5 h-3.5" />
            </BaseButton>
          </div>

          <BaseTable
            :columns="exceptionColumns"
            :data="activeExceptions"
            class="text-xs"
          >
            <template #cell-santri="{ row }">
              <div class="font-medium text-base-content">{{ row.nama }}</div>
              <div class="text-[11px] text-base-content/60 font-mono">{{ row.induk }}</div>
            </template>

            <template #cell-kelas="{ row }">
              <span class="text-xs text-base-content/80">{{ row.kelas }}</span>
            </template>

            <template #cell-status="{ row }">
              <BaseBadge :variant="getStatusBadgeVariant(row.status)" size="sm">
                {{ row.status }}
              </BaseBadge>
            </template>

            <template #cell-keterangan="{ row }">
              <div class="text-xs text-base-content/85">{{ row.keterangan }}</div>
              <div class="text-[10px] text-base-content/50">{{ row.waktu }}</div>
            </template>
          </BaseTable>
        </BaseCard>
      </div>

      <!-- Right Column: Quick Status & Info (1 Col) -->
      <div class="space-y-5">
        <!-- Status Perizinan Santri -->
        <BaseCard class="p-5 border border-base-200">
          <div class="flex items-center justify-between mb-3 pb-2 border-b border-base-200">
            <h3 class="font-bold text-sm text-base-content flex items-center gap-1.5">
              <FileCheck2 class="w-4 h-4 text-primary" />
              <span>Status Perizinan Santri</span>
            </h3>
            <span class="text-[11px] text-base-content/60">Bulan Ini</span>
          </div>

          <div class="space-y-3">
            <div class="flex items-center justify-between p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40">
              <div>
                <div class="text-xs font-semibold text-amber-900 dark:text-amber-200">
                  Menunggu Persetujuan
                </div>
                <div class="text-[11px] text-amber-700/80 dark:text-amber-300/80">
                  Perlu verifikasi pengurus
                </div>
              </div>
              <span class="text-xl font-black text-amber-600 dark:text-amber-400">
                {{ summary.pendingIzin }}
              </span>
            </div>

            <div class="flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40">
              <div>
                <div class="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  Sedang Pulang / Izin Aktif
                </div>
                <div class="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                  Berada di luar pesantren
                </div>
              </div>
              <span class="text-xl font-black text-emerald-600 dark:text-emerald-400">
                {{ summary.activeIzin }}
              </span>
            </div>

            <BaseButton
              variant="outline"
              size="sm"
              class="w-full justify-center gap-1.5 mt-2"
              @click="router.push('/modules/absensi/perizinan')"
            >
              <span>Kelola Surat Izin</span>
              <ArrowUpRight class="w-3.5 h-3.5" />
            </BaseButton>
          </div>
        </BaseCard>

        <!-- Standar Kedisiplinan & Aturan -->
        <BaseCard class="p-5 border border-base-200 bg-gradient-to-br from-base-100 to-base-200/50">
          <div class="flex items-center gap-2 text-primary font-bold text-sm mb-2">
            <Bell class="w-4 h-4" />
            <span>Pedoman Presensi Pesantren</span>
          </div>
          <ul class="space-y-2 text-xs text-base-content/75">
            <li class="flex items-start gap-1.5">
              <span class="text-primary font-bold">•</span>
              <span>Presensi harian dibuka 30 menit sebelum sesi dimulai.</span>
            </li>
            <li class="flex items-start gap-1.5">
              <span class="text-primary font-bold">•</span>
              <span>Toleransi keterlambatan maksimal 15 menit dari jadwal adzan/masuk.</span>
            </li>
            <li class="flex items-start gap-1.5">
              <span class="text-primary font-bold">•</span>
              <span>Santri yang tidak hadir 3x berturut-turut otomatis memicu notifikasi peringatan.</span>
            </li>
            <li class="flex items-start gap-1.5">
              <span class="text-primary font-bold">•</span>
              <span>Surat izin keluar pondok wajib divalidasi bagian keamanan.</span>
            </li>
          </ul>

          <div class="mt-4 pt-3 border-t border-base-200/70 flex justify-end">
            <button
              class="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
              @click="router.push('/modules/absensi/rekapitulasi')"
            >
              <span>Buka Rekapitulasi Lengkap</span>
              <ChevronRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
