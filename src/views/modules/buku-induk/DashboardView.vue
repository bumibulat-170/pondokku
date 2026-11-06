<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { bukuIndukService } from '@/services/bukuIndukService'
import { pendaftaranService } from '@/services/pendaftaranService'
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
  GraduationCap,
  FileCheck,
  Plus,
  Printer,
  ArrowRightLeft,
  Eye,
  Sparkles,
  Calendar,
  Clock,
  ArrowUpRight,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  School,
  FileText,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

// Dashboard States
const loadingStats = ref(true)
const stats = ref({
  total_santri: 1248,
  total_aktif: 1180,
  total_baru: 346,
  total_mutasi: 32,
  total_lulus: 215,
  kelengkapan_berkas_persen: 96,
})

const pendaftaranStats = ref({
  total_pendaftar: 98,
  menunggu_verifikasi: 17,
  terverifikasi: 81,
})

const recentActivities = ref([])
const loadingActivities = ref(true)

// Active Period Filter
const selectedPeriod = ref('Tahun Ajaran 2026/2027')
const periodOptions = ['Tahun Ajaran 2026/2027', 'Semester Ganjil 2026', 'Semester Genap 2025']

// Detail Modal state
const selectedSantri = ref(null)
const isDetailModalOpen = ref(false)

// Table Columns for BaseTable
const columns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Lengkap' },
  { key: 'kelas_rombel', label: 'Kelas / Rombel' },
  { key: 'status', label: 'Status' },
  { key: 'waktu', label: 'Waktu Update', class: 'text-xs text-base-content/60' },
]

// Rombel Vertical Bar Chart Data
const rombelList = ref([
  { id: 'vii-a', label: 'VII-A', count: 180, height: '60%' },
  { id: 'vii-b', label: 'VII-B', count: 145, height: '48%' },
  { id: 'viii-a', label: 'VIII-A', count: 248, height: '83%', highlighted: true },
  { id: 'viii-b', label: 'VIII-B', count: 160, height: '53%' },
  { id: 'ix-a', label: 'IX-A', count: 195, height: '65%' },
  { id: 'ix-b', label: 'IX-B', count: 215, height: '72%' },
  { id: 'x-1', label: 'X-1', count: 175, height: '58%' },
  { id: 'xi-1', label: 'XI-1', count: 42, height: '18%' },
])

const activeHoveredBar = ref(rombelList.value.find((r) => r.highlighted) || rombelList.value[2])

// Donut Chart Segment Breakdown
const donutSegments = [
  { label: 'Santri Aktif Mukim', count: 1180, percentage: 78, color: '#6366f1', strokeDash: '74 26', strokeOffset: '0' },
  { label: 'Alumni / Lulus', count: 215, percentage: 14, color: '#10b981', strokeDash: '14 86', strokeOffset: '-74' },
  { label: 'Riwayat Mutasi', count: 32, percentage: 5, color: '#f59e0b', strokeDash: '5 95', strokeOffset: '-88' },
  { label: 'Menunggu Verifikasi', count: 45, percentage: 3, color: '#ec4899', strokeDash: '3 97', strokeOffset: '-93' },
]

const loadDashboardData = async () => {
  loadingStats.value = true
  loadingActivities.value = true

  try {
    const [statsRes, pendaftaranRes, activitiesRes] = await Promise.all([
      bukuIndukService.getStatistics(),
      pendaftaranService.getStatistics(),
      bukuIndukService.getRecentActivities(),
    ])

    if (statsRes?.data) {
      stats.value = {
        ...stats.value,
        ...statsRes.data,
      }
    }

    if (pendaftaranRes?.data) {
      pendaftaranStats.value = {
        total_pendaftar: pendaftaranRes.data.total_pendaftar || 98,
        menunggu_verifikasi: pendaftaranRes.data.menunggu_verifikasi || 17,
        terverifikasi: pendaftaranRes.data.terverifikasi || 81,
      }
    }

    if (activitiesRes?.data) {
      recentActivities.value = activitiesRes.data
    }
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
    <!-- Top Greeting Banner & Period Filter -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>Hello, {{ authStore.userName }}!</span>
          <span class="inline-block animate-wave origin-[70%_70%]">👋</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Selamat datang di Pusat Kendali Informasi Akademik & Arsip Buku Induk Santri.
        </p>
      </div>

      <!-- Right Controls: Period Selector & Quick Actions -->
      <div class="flex items-center flex-wrap gap-2.5">
        <!-- Period Filter Dropdown -->
        <div class="dropdown dropdown-end">
          <div
            tabindex="0"
            role="button"
            class="btn btn-sm rounded-full glass-panel bg-base-200/70 border-base-300 text-xs font-medium hover:bg-base-200 flex items-center gap-2"
          >
            <Calendar class="w-3.5 h-3.5 text-primary" />
            <span>{{ selectedPeriod }}</span>
          </div>
          <ul
            tabindex="0"
            class="dropdown-content menu z-20 p-2 shadow-xl bg-base-100 rounded-2xl w-56 border border-base-300 text-xs mt-1"
          >
            <li v-for="opt in periodOptions" :key="opt">
              <a
                :class="{ 'active font-bold': selectedPeriod === opt }"
                @click="selectedPeriod = opt"
              >
                {{ opt }}
              </a>
            </li>
          </ul>
        </div>

        <!-- Quick Print Action -->
        <BaseButton
          variant="outline"
          size="sm"
          class="rounded-full"
          @click="router.push('/modules/buku-induk/cetak')"
        >
          <template #icon-left>
            <Printer class="w-3.5 h-3.5" />
          </template>
          Cetak Arsip
        </BaseButton>

        <!-- Quick Add Santri -->
        <BaseButton
          variant="primary"
          size="sm"
          class="rounded-full shadow-md shadow-primary/20"
          @click="router.push('/modules/buku-induk/data-pokok/list')"
        >
          <template #icon-left>
            <Plus class="w-3.5 h-3.5" />
          </template>
          Buka Data Pokok
        </BaseButton>
      </div>
    </div>

    <!-- MAIN BENTO GRID (TOP ROW): 2x2 Matrix on Left + Bar Chart on Right -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Left Column: 2x2 Bento Matrix (7 cols) -->
      <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- Metric Card 1: Total Santri Terdaftar -->
        <div
          class="rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer group"
          title="Klik untuk membuka Data Pokok Santri"
          @click="router.push('/modules/buku-induk/data-pokok/list')"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-base-content/70">Total Santri Terdaftar</span>
            <div class="w-7 h-7 rounded-full bg-base-300/50 flex items-center justify-center text-base-content/60 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
              <Users class="w-3.5 h-3.5" />
            </div>
          </div>

          <div class="my-4">
            <div class="flex items-baseline justify-between gap-2">
              <span class="text-3xl font-extrabold tracking-tight text-base-content">
                {{ loadingStats ? '...' : stats.total_santri.toLocaleString('id-ID') }}
              </span>
              <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">
                <TrendingUp class="w-3 h-3" />
                +12.4%
              </span>
            </div>
            <span class="text-[11px] text-base-content/60 block mt-1">
              Tahun ajaran aktif berjalan
            </span>
          </div>

          <div class="pt-3 border-t border-base-300/60 flex items-center justify-between text-[11px] text-base-content/65">
            <span>Buku Induk Santri</span>
            <span class="font-medium text-primary flex items-center gap-0.5 group-hover:underline">
              Buka Menu <ArrowRight class="w-3 h-3" />
            </span>
          </div>
        </div>

        <!-- Metric Card 2: Santri Baru (2026) -->
        <div
          class="rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer group"
          title="Klik untuk membuka menu Verifikasi Pendaftar Baru"
          @click="router.push('/modules/pendaftaran/verifikasi')"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-base-content/70">Santri Baru (2026)</span>
            <div class="w-7 h-7 rounded-full bg-base-300/50 flex items-center justify-center text-base-content/60 group-hover:text-success group-hover:bg-success/10 transition-colors">
              <Sparkles class="w-3.5 h-3.5" />
            </div>
          </div>

          <div class="my-4">
            <div class="flex items-baseline justify-between gap-2">
              <span class="text-3xl font-extrabold tracking-tight text-base-content">
                {{ loadingStats ? '...' : stats.total_baru.toLocaleString('id-ID') }}
              </span>
              <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-success/20 text-success border border-success/30">
                +8.2%
              </span>
            </div>
            <span class="text-[11px] text-base-content/60 block mt-1">
              Pindahan & pendaftar baru
            </span>
          </div>

          <div class="pt-3 border-t border-base-300/60 flex items-center justify-between text-[11px] text-base-content/65">
            <span>Verifikasi Calon Santri</span>
            <span class="font-medium text-success flex items-center gap-0.5 group-hover:underline">
              Buka Menu <ArrowRight class="w-3 h-3" />
            </span>
          </div>
        </div>

        <!-- Metric Card 3: Santri Aktif Mukim -->
        <div
          class="rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer group"
          title="Klik untuk melihat daftar Santri Aktif"
          @click="router.push({ path: '/modules/buku-induk/data-pokok/list', query: { status: 'AKTIF' } })"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-base-content/70">Santri Aktif Mukim</span>
            <div class="w-7 h-7 rounded-full bg-base-300/50 flex items-center justify-center text-base-content/60 group-hover:text-info group-hover:bg-info/10 transition-colors">
              <UserCheck class="w-3.5 h-3.5" />
            </div>
          </div>

          <div class="my-4">
            <div class="flex items-baseline justify-between gap-2">
              <span class="text-3xl font-extrabold tracking-tight text-base-content">
                {{ loadingStats ? '...' : stats.total_aktif.toLocaleString('id-ID') }}
              </span>
              <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-info/20 text-info border border-info/30">
                94.5%
              </span>
            </div>
            <span class="text-[11px] text-base-content/60 block mt-1">
              Menetap di asrama pondok
            </span>
          </div>

          <div class="pt-3 border-t border-base-300/60 flex items-center justify-between text-[11px] text-base-content/65">
            <span>Filter Status Aktif</span>
            <span class="font-medium text-info flex items-center gap-0.5 group-hover:underline">
              Buka Menu <ArrowRight class="w-3 h-3" />
            </span>
          </div>
        </div>

        <!-- Metric Card 4: Kelengkapan Berkas -->
        <div
          class="rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between hover:border-primary/50 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer group"
          title="Klik untuk membuka menu Cetak & Berkas Arsip"
          @click="router.push('/modules/buku-induk/cetak')"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-base-content/70">Kelengkapan Berkas</span>
            <div class="w-7 h-7 rounded-full bg-base-300/50 flex items-center justify-center text-base-content/60 group-hover:text-secondary group-hover:bg-secondary/10 transition-colors">
              <FileCheck class="w-3.5 h-3.5" />
            </div>
          </div>

          <div class="my-4">
            <div class="flex items-baseline justify-between gap-2">
              <span class="text-3xl font-extrabold tracking-tight text-base-content">
                {{ stats.kelengkapan_berkas_persen }}%
              </span>
              <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-secondary/20 text-secondary border border-secondary/30">
                +3.1%
              </span>
            </div>
            <span class="text-[11px] text-base-content/60 block mt-1">
              Akta, KK, Ijazah & Raport
            </span>
          </div>

          <div class="pt-3 border-t border-base-300/60 flex items-center justify-between text-[11px] text-base-content/65">
            <span>Cetak & Arsip Berkas</span>
            <span class="font-medium text-secondary flex items-center gap-0.5 group-hover:underline">
              Buka Menu <ArrowRight class="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>

      <!-- Right Column: Vertical Rounded Bar Chart (5 cols) -->
      <div
        class="lg:col-span-5 rounded-3xl p-5 sm:p-6 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between relative"
      >
        <!-- Bar Chart Header -->
        <div class="flex items-center justify-between gap-2 mb-4">
          <div>
            <h3 class="font-bold text-sm sm:text-base text-base-content flex items-center gap-1.5">
              <span>Distribusi Santri per Rombel</span>
            </h3>
            <p class="text-xs text-base-content/60">
              Statistik kuota kelas MTs & MA tahun 2026
            </p>
          </div>
        </div>

        <!-- Vertical Bar Chart Area -->
        <div class="relative pt-6 pb-2">
          <!-- Chart Graph Area with Y-axis guide lines -->
          <div class="relative h-44 sm:h-52 flex items-end justify-between gap-2 sm:gap-3 px-2 border-b border-base-300/70">
            <!-- Background Horizontal Gridlines -->
            <div class="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              <div class="border-b border-base-content/30 w-full"></div>
              <div class="border-b border-base-content/30 w-full"></div>
              <div class="border-b border-base-content/30 w-full"></div>
              <div class="border-b border-base-content/30 w-full"></div>
            </div>

            <!-- Bars -->
            <div
              v-for="rombel in rombelList"
              :key="rombel.id"
              class="relative flex-1 flex flex-col items-center h-full justify-end group cursor-pointer z-10"
              @mouseenter="activeHoveredBar = rombel"
            >
              <!-- Floating Tooltip Pill for active/hovered bar -->
              <transition
                enter-active-class="transition duration-150 ease-out"
                enter-from-class="opacity-0 translate-y-1 scale-95"
                enter-to-class="opacity-100 translate-y-0 scale-100"
                leave-active-class="transition duration-100 ease-in"
                leave-from-class="opacity-100 translate-y-0 scale-100"
                leave-to-class="opacity-0 translate-y-1 scale-95"
              >
                <div
                  v-if="activeHoveredBar.id === rombel.id"
                  class="absolute -top-9 z-20 px-2 py-0.5 rounded-full bg-base-100 text-base-content text-[10px] font-bold shadow-lg border border-base-300 flex items-center gap-1 whitespace-nowrap pointer-events-none"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
                  {{ rombel.count }}
                </div>
              </transition>

              <!-- Rounded Glowing Bar -->
              <div
                class="w-full max-w-[28px] rounded-full transition-all duration-300 relative overflow-hidden"
                :style="{ height: rombel.height }"
                :class="[
                  activeHoveredBar.id === rombel.id
                    ? 'bg-gradient-to-t from-primary via-primary to-secondary shadow-lg shadow-primary/30 scale-105'
                    : 'bg-primary/35 hover:bg-primary/50'
                ]"
              >
                <!-- Glowing highlight effect on top of bar -->
                <div class="absolute inset-x-0 top-0 h-2 bg-white/40 rounded-full"></div>
              </div>
            </div>
          </div>

          <!-- X-Axis Labels -->
          <div class="flex justify-between gap-2 sm:gap-3 px-2 pt-2 text-[10px] sm:text-xs font-semibold text-base-content/60">
            <span
              v-for="rombel in rombelList"
              :key="'label-' + rombel.id"
              class="flex-1 text-center transition-colors truncate"
              :class="{ 'text-primary font-bold': activeHoveredBar.id === rombel.id }"
            >
              {{ rombel.label }}
            </span>
          </div>
        </div>

        <!-- Bar Chart Footer Legend & Total Capacity -->
        <div class="pt-3 border-t border-base-300/60 flex items-center justify-between text-xs text-base-content/70">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-primary to-secondary"></span>
            <span class="text-[11px]">Rombel Terbanyak: <strong>{{ activeHoveredBar.label }} ({{ activeHoveredBar.count }} santri)</strong></span>
          </div>
          <span class="text-[11px] font-semibold text-primary">Kapasitas 89%</span>
        </div>
      </div>
    </div>

    <!-- MIDDLE BENTO GRID: Operational Highlight Cards + Donut Chart -->
    <div class="grid grid-cols-1 md:grid-cols-12 gap-5">
      <!-- Operational Card 1: Santri Baru Diterima (4 cols) -->
      <div
        class="md:col-span-4 rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between hover:border-base-content/20 transition-all cursor-pointer group"
        @click="router.push('/modules/pendaftaran/verifikasi')"
      >
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
            <Users class="w-5 h-5" />
          </div>
          <div class="w-7 h-7 rounded-full bg-base-300/50 flex items-center justify-center text-base-content/60 group-hover:text-primary transition-colors">
            <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>

        <div class="my-3">
          <span class="text-3xl font-extrabold text-base-content">
            {{ pendaftaranStats.total_pendaftar }} Santri
          </span>
          <p class="text-xs text-base-content/65 mt-1">
            <strong class="text-warning">15 berkas</strong> menunggu konfirmasi kelengkapan dokumen fisik.
          </p>
        </div>

        <div class="pt-2 text-[11px] text-primary font-semibold flex items-center gap-1">
          <span>Verifikasi berkas santri baru</span>
          <ArrowRight class="w-3 h-3" />
        </div>
      </div>

      <!-- Operational Card 2: Menunggu Seleksi & Wave Sparkline (4 cols) -->
      <div
        class="md:col-span-4 rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between hover:border-base-content/20 transition-all cursor-pointer group"
        @click="router.push('/modules/pendaftaran/verifikasi')"
      >
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center">
            <AlertCircle class="w-5 h-5" />
          </div>

          <!-- Wave Sparkline SVG (from screenshot design) -->
          <svg class="w-24 h-8" viewBox="0 0 100 30" fill="none">
            <path
              d="M0 20 Q 25 5, 50 18 T 100 8"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              class="text-secondary/70"
            />
            <path
              d="M0 25 Q 30 15, 60 22 T 100 12"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              class="text-primary/40"
            />
          </svg>
        </div>

        <div class="my-3">
          <span class="text-3xl font-extrabold text-base-content">
            {{ pendaftaranStats.menunggu_verifikasi }} Calon
          </span>
          <p class="text-xs text-base-content/65 mt-1">
            <strong class="text-secondary">{{ pendaftaranStats.menunggu_verifikasi }} calon santri</strong> dalam antrean wawancara & tes baca Al-Qur'an.
          </p>
        </div>

        <div class="pt-2 text-[11px] text-secondary font-semibold flex items-center gap-1">
          <span>Buka antrean seleksi PSB</span>
          <ArrowRight class="w-3 h-3" />
        </div>
      </div>

      <!-- Donut Chart Card: Komposisi Status Santri (4 cols) -->
      <div
        class="md:col-span-4 rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between"
      >
        <!-- Header -->
        <div class="flex items-center justify-between mb-2">
          <div>
            <h3 class="font-bold text-sm text-base-content">Komposisi Status Santri</h3>
            <p class="text-[11px] text-base-content/60">Distribusi status arsip</p>
          </div>
        </div>

        <!-- Donut & Legends Container -->
        <div class="flex items-center justify-between gap-4 my-2">
          <!-- Circular SVG Donut Chart -->
          <div class="relative w-28 h-28 flex-shrink-0 flex items-center justify-center">
            <svg class="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <!-- Background Ring -->
              <circle
                cx="18"
                cy="18"
                r="15.91549430918954"
                fill="none"
                class="stroke-base-300/40"
                stroke-width="3.5"
              />
              <!-- Donut Segments with glowing multi-color stroke -->
              <circle
                v-for="(seg, idx) in donutSegments"
                :key="idx"
                cx="18"
                cy="18"
                r="15.91549430918954"
                fill="none"
                :stroke="seg.color"
                stroke-width="3.8"
                :stroke-dasharray="seg.strokeDash"
                :stroke-dashoffset="seg.strokeOffset"
                class="transition-all duration-500 hover:opacity-85"
                stroke-linecap="round"
              />
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span class="text-xs font-bold text-base-content">100%</span>
              <span class="text-[9px] text-base-content/60">Arsip</span>
            </div>
          </div>

          <!-- Legend Items -->
          <div class="space-y-1.5 flex-1 min-w-0 text-[11px]">
            <div
              v-for="(seg, idx) in donutSegments"
              :key="'legend-' + idx"
              class="flex items-center justify-between gap-2"
            >
              <div class="flex items-center gap-1.5 truncate">
                <span
                  class="w-2 h-2 rounded-full flex-shrink-0"
                  :style="{ backgroundColor: seg.color }"
                ></span>
                <span class="truncate text-base-content/75">{{ seg.label }}</span>
              </div>
              <span class="font-bold text-base-content flex-shrink-0">{{ seg.percentage }}%</span>
            </div>
          </div>
        </div>

        <div class="pt-2 border-t border-base-300/60 text-[11px] text-base-content/60 flex items-center justify-between">
          <span>Total Database Induk</span>
          <span class="font-semibold text-base-content">1,472 Arsip</span>
        </div>
      </div>
    </div>

    <!-- QUICK MODULE NAVIGATION CARDS -->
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

    <!-- BOTTOM ROW: RECENT ACTIVITIES TABLE SECTION -->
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

    <!-- DETAIL SANTRI MODAL -->
    <BaseModal
      v-model="isDetailModalOpen"
      title="Detail Data Santri Buku Induk"
      max-width="lg"
    >
      <div v-if="selectedSantri" class="space-y-4 py-2">
        <div class="flex items-center justify-between p-3 bg-base-200 rounded-2xl border border-base-300">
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
