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
  GraduationCap,
  BookOpen,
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
  madinStats: { hadir: 338, sakit: 3, izin: 3, alpha: 1, rate: 98 },
  sholatStats: { hadir: 332, sakit: 4, izin: 4, alpha: 5, rate: 96 },
  ngajiStats: { hadir: 335, sakit: 3, izin: 4, alpha: 3, rate: 97 },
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

const navigateToPresensi = (kegiatan) => {
  if (kegiatan?.kategori === 'SHOLAT') {
    router.push('/modules/absensi/sholat')
  } else if (kegiatan?.kategori === 'NGAJI') {
    router.push('/modules/absensi/ngaji')
  } else {
    router.push('/modules/absensi/madin')
  }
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
          Monitoring 3 presensi utama santri: <strong>Absen Madin</strong>, <strong>Absen Sholat</strong>, dan <strong>Absen Ngaji</strong>.
        </p>
      </div>

      <!-- Quick Actions for 3 Absensi Types -->
      <div class="flex items-center flex-wrap gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          class="gap-1.5"
          @click="router.push('/modules/absensi/madin')"
        >
          <GraduationCap class="w-4 h-4 text-primary" />
          <span>Absen Madin</span>
        </BaseButton>

        <BaseButton
          variant="outline"
          size="sm"
          class="gap-1.5"
          @click="router.push('/modules/absensi/sholat')"
        >
          <Clock class="w-4 h-4 text-accent" />
          <span>Absen Sholat</span>
        </BaseButton>

        <BaseButton
          variant="outline"
          size="sm"
          class="gap-1.5"
          @click="router.push('/modules/absensi/ngaji')"
        >
          <BookOpen class="w-4 h-4 text-secondary" />
          <span>Absen Ngaji</span>
        </BaseButton>

        <BaseButton
          variant="primary"
          size="sm"
          class="gap-1.5"
          @click="router.push('/modules/absensi/perizinan')"
        >
          <FileCheck2 class="w-4 h-4" />
          <span>Surat Izin</span>
          <span v-if="summary.pendingIzin > 0" class="badge badge-warning badge-xs">
            {{ summary.pendingIzin }}
          </span>
        </BaseButton>
      </div>
    </div>

    <!-- 3 Utama Absensi Cards (Madin, Sholat, Ngaji) -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- 1. Absen Madin Card -->
      <BaseCard class="p-4 border-2 border-primary/20 hover:border-primary/50 transition-all bg-base-100">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <div class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <GraduationCap class="w-5 h-5" />
            </div>
            <div>
              <h3 class="font-bold text-sm text-base-content">Absen Madin</h3>
              <p class="text-[11px] text-base-content/60">Madrasah Diniyah Santri</p>
            </div>
          </div>
          <span class="badge badge-primary badge-sm font-bold">
            {{ summary.madinStats?.rate || 98 }}% Hadir
          </span>
        </div>
        <div class="grid grid-cols-4 gap-1.5 text-center text-xs py-2 bg-base-200/50 rounded-xl mb-3 font-mono">
          <div>
            <div class="text-[10px] text-emerald-600 font-bold">Hadir</div>
            <div class="font-black text-sm text-base-content">{{ summary.madinStats?.hadir || 338 }}</div>
          </div>
          <div>
            <div class="text-[10px] text-sky-600 font-bold">Sakit</div>
            <div class="font-black text-sm text-base-content">{{ summary.madinStats?.sakit || 3 }}</div>
          </div>
          <div>
            <div class="text-[10px] text-amber-600 font-bold">Izin</div>
            <div class="font-black text-sm text-base-content">{{ summary.madinStats?.izin || 3 }}</div>
          </div>
          <div>
            <div class="text-[10px] text-rose-600 font-bold">Alpha</div>
            <div class="font-black text-sm text-base-content">{{ summary.madinStats?.alpha || 1 }}</div>
          </div>
        </div>
        <BaseButton
          variant="primary"
          size="sm"
          block
          class="gap-1.5 text-xs"
          @click="router.push('/modules/absensi/madin')"
        >
          <GraduationCap class="w-4 h-4" />
          <span>Buka Absen Madin</span>
        </BaseButton>
      </BaseCard>

      <!-- 2. Absen Sholat Card -->
      <BaseCard class="p-4 border-2 border-accent/20 hover:border-accent/50 transition-all bg-base-100">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <div class="w-9 h-9 rounded-xl bg-accent/10 text-accent flex items-center justify-center font-bold">
              <Clock class="w-5 h-5" />
            </div>
            <div>
              <h3 class="font-bold text-sm text-base-content">Absen Sholat</h3>
              <p class="text-[11px] text-base-content/60">Sholat Berjamaah 5 Waktu</p>
            </div>
          </div>
          <span class="badge badge-accent badge-sm font-bold">
            {{ summary.sholatStats?.rate || 96 }}% Hadir
          </span>
        </div>
        <div class="grid grid-cols-4 gap-1.5 text-center text-xs py-2 bg-base-200/50 rounded-xl mb-3 font-mono">
          <div>
            <div class="text-[10px] text-emerald-600 font-bold">Saf</div>
            <div class="font-black text-sm text-base-content">{{ summary.sholatStats?.hadir || 332 }}</div>
          </div>
          <div>
            <div class="text-[10px] text-sky-600 font-bold">Sakit</div>
            <div class="font-black text-sm text-base-content">{{ summary.sholatStats?.sakit || 4 }}</div>
          </div>
          <div>
            <div class="text-[10px] text-amber-600 font-bold">Izin</div>
            <div class="font-black text-sm text-base-content">{{ summary.sholatStats?.izin || 4 }}</div>
          </div>
          <div>
            <div class="text-[10px] text-rose-600 font-bold">Masbuq</div>
            <div class="font-black text-sm text-base-content">{{ summary.sholatStats?.alpha || 5 }}</div>
          </div>
        </div>
        <BaseButton
          variant="outline"
          size="sm"
          block
          class="gap-1.5 text-xs text-accent border-accent hover:bg-accent hover:text-white"
          @click="router.push('/modules/absensi/sholat')"
        >
          <Clock class="w-4 h-4" />
          <span>Buka Absen Sholat</span>
        </BaseButton>
      </BaseCard>

      <!-- 3. Absen Ngaji Card -->
      <BaseCard class="p-4 border-2 border-secondary/20 hover:border-secondary/50 transition-all bg-base-100">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <div class="w-9 h-9 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center font-bold">
              <BookOpen class="w-5 h-5" />
            </div>
            <div>
              <h3 class="font-bold text-sm text-base-content">Absen Ngaji</h3>
              <p class="text-[11px] text-base-content/60">Kitab Kuning & Tahfidz</p>
            </div>
          </div>
          <span class="badge badge-secondary badge-sm font-bold">
            {{ summary.ngajiStats?.rate || 97 }}% Hadir
          </span>
        </div>
        <div class="grid grid-cols-4 gap-1.5 text-center text-xs py-2 bg-base-200/50 rounded-xl mb-3 font-mono">
          <div>
            <div class="text-[10px] text-emerald-600 font-bold">Halaqah</div>
            <div class="font-black text-sm text-base-content">{{ summary.ngajiStats?.hadir || 335 }}</div>
          </div>
          <div>
            <div class="text-[10px] text-sky-600 font-bold">Sakit</div>
            <div class="font-black text-sm text-base-content">{{ summary.ngajiStats?.sakit || 3 }}</div>
          </div>
          <div>
            <div class="text-[10px] text-amber-600 font-bold">Izin</div>
            <div class="font-black text-sm text-base-content">{{ summary.ngajiStats?.izin || 4 }}</div>
          </div>
          <div>
            <div class="text-[10px] text-rose-600 font-bold">Alpha</div>
            <div class="font-black text-sm text-base-content">{{ summary.ngajiStats?.alpha || 3 }}</div>
          </div>
        </div>
        <BaseButton
          variant="outline"
          size="sm"
          block
          class="gap-1.5 text-xs text-secondary border-secondary hover:bg-secondary hover:text-white"
          @click="router.push('/modules/absensi/ngaji')"
        >
          <BookOpen class="w-4 h-4" />
          <span>Buka Absen Ngaji</span>
        </BaseButton>
      </BaseCard>
    </div>

    <!-- 2 Column Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <!-- Left Column: Jadwal Kegiatan & Ketidakhadiran (2 Cols) -->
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
                Sesi Madin, Sholat Berjamaah, dan Halaqah Ngaji terintegrasi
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
                  <span
                    class="badge badge-xs font-bold"
                    :class="
                      kegiatan.kategori === 'MADIN'
                        ? 'badge-primary text-white'
                        : kegiatan.kategori === 'SHOLAT'
                          ? 'badge-accent text-white'
                          : 'badge-secondary text-white'
                    "
                  >
                    {{ kegiatan.kategori || 'UMUM' }}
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
                  @click="navigateToPresensi(kegiatan)"
                >
                  <CalendarCheck class="w-3.5 h-3.5" />
                  <span>{{ kegiatan.status_hari_ini === 'SELESAI' ? 'Lihat Absen' : 'Catat Absen' }}</span>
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
              @click="router.push('/modules/absensi/madin')"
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

        <!-- Standar Kedisiplinan 3 Absen -->
        <BaseCard class="p-5 border border-base-200 bg-gradient-to-br from-base-100 to-base-200/50">
          <div class="flex items-center gap-2 text-primary font-bold text-sm mb-2">
            <Bell class="w-4 h-4" />
            <span>Pedoman 3 Absensi Pesantren</span>
          </div>
          <ul class="space-y-2 text-xs text-base-content/75">
            <li class="flex items-start gap-1.5">
              <span class="text-primary font-bold">•</span>
              <span><strong>Absen Madin:</strong> Dicatat oleh asatidz per kelas madin sebelum materi dimulai.</span>
            </li>
            <li class="flex items-start gap-1.5">
              <span class="text-accent font-bold">•</span>
              <span><strong>Absen Sholat:</strong> Dicatat saat sholat berjamaah di masjid dan apel malam santri.</span>
            </li>
            <li class="flex items-start gap-1.5">
              <span class="text-secondary font-bold">•</span>
              <span><strong>Absen Ngaji:</strong> Dicatat oleh musyrif halaqah kajian kitab kuning & tahfidz.</span>
            </li>
            <li class="flex items-start gap-1.5">
              <span class="text-rose-500 font-bold">•</span>
              <span>Santri alpha di salah satu sesi memicu akumulasi poin peringatan kedisiplinan.</span>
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
