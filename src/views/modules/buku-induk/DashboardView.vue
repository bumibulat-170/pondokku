<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { bukuIndukService } from '@/services/bukuIndukService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
} from '@/components/base'
import {
  CalendarCheck,
  Users,
  GraduationCap,
  BookOpen,
  School,
  UserX,
  Eye,
  Edit,
  ChevronDown,
  Calendar,
  Award,
  Layers,
  QrCode,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

// Dashboard Core States (Matching live system cards)
const loadingStats = ref(true)
const stats = ref({
  tahun_ajaran: '2026/2027',
  total_siswa: 301,
  total_guru: 41,
  total_kelas: 12,
  alumni_lulus: 196,
  siswa_keluar: 37,
  kelengkapan_berkas_persen: 96,
})

const recentActivities = ref([])
const loadingActivities = ref(true)

// Active Period Filter
const selectedPeriod = ref('Tahun Ajaran 2026/2027')
const periodOptions = ['Tahun Ajaran 2026/2027', 'Semester Ganjil 2026', 'Semester Genap 2025']

// Table Columns for BaseTable
const columns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Lengkap' },
  { key: 'kelas_rombel', label: 'Kelas / Rombel' },
  { key: 'status', label: 'Status' },
]

// 12 Kelas Madin (exactly matching total_kelas: 12 and sum: 301 students)
const rombelList = ref([
  { id: 'sifir-a-pa', label: 'Sifir A', count: 26, height: '86%' },
  { id: 'sifir-b-pi', label: 'Sifir B', count: 25, height: '83%' },
  { id: 'sifir-2-pa', label: 'Sifir 2', count: 24, height: '80%' },
  { id: '1-ula-pa', label: '1 Ula PA', count: 28, height: '93%', highlighted: true },
  { id: '1-ula-pi', label: '1 Ula PI', count: 24, height: '80%' },
  { id: '2-ula-pa', label: '2 Ula PA', count: 25, height: '83%' },
  { id: '2-ula-pi', label: '2 Ula PI', count: 24, height: '80%' },
  { id: '1-wst-pa', label: '1 Wst PA', count: 26, height: '86%' },
  { id: '1-wst-pi', label: '1 Wst PI', count: 25, height: '83%' },
  { id: '2-wst-pa', label: '2 Wst PA', count: 27, height: '90%' },
  { id: '1-ulya', label: '1 Ulya', count: 22, height: '73%' },
  { id: 'tahfidz', label: 'Tahfidz', count: 25, height: '83%' },
])

const activeHoveredBar = ref(null)

// Donut Chart Segment Breakdown (Total: 301 Aktif + 196 Alumni + 37 Mutasi = 534)
const donutSegments = [
  { label: 'Santri Aktif', count: 301, percentage: 56, color: '#38bdf8', strokeDash: '56 44', strokeOffset: '0' },
  { label: 'Alumni Lulus', count: 196, percentage: 37, color: '#10b981', strokeDash: '37 63', strokeOffset: '-56' },
  { label: 'Santri Keluar / Mutasi', count: 37, percentage: 7, color: '#f59e0b', strokeDash: '7 93', strokeOffset: '-93' },
]

const loadDashboardData = async () => {
  loadingStats.value = true
  loadingActivities.value = true

  try {
    const [statsRes, activitiesRes] = await Promise.all([
      bukuIndukService.getStatistics(),
      bukuIndukService.getRecentActivities(),
    ])

    if (statsRes?.data) {
      stats.value = {
        ...stats.value,
        ...statsRes.data,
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
  if (item?.id) {
    router.push(`/modules/buku-induk/data-pokok/detail/${item.id}`)
  } else {
    router.push('/modules/buku-induk/data-pokok/list')
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>

<template>
  <div class="space-y-4 sm:space-y-5">
    <!-- Top Greeting Banner & Controls -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>Hello, {{ authStore.userName }}!</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Pusat kendali informasi akademik dan buku induk santri.
        </p>
      </div>

      <!-- Right Controls: Period Selector & Quick Actions -->
      <div class="flex items-center flex-wrap gap-2.5">
        <BaseButton
          variant="outline"
          size="sm"
          @click="router.push('/modules/buku-induk/kts')"
        >
          <template #icon-left>
            <QrCode class="w-4 h-4 text-primary" />
          </template>
          Cetak KTS (QR)
        </BaseButton>

        <!-- Period Filter Dropdown -->
        <div class="dropdown dropdown-end">
          <div
            tabindex="0"
            role="button"
            class="btn btn-sm rounded-full bg-base-100 border-base-300 text-xs font-medium hover:bg-base-200/60 shadow-xs flex items-center gap-2"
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
      </div>
    </div>

    <!-- 6 CORE INSTITUTIONAL METRIC CARDS (CONSISTENT SOLID WHITE BG-BASE-100 AS REQUESTED) -->
    <div class="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6 gap-3 sm:gap-4">
      <!-- 1. TAHUN AJARAN (Cyan / Light Blue) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-info/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Klik untuk membuka Master Tahun Ajaran"
        @click="router.push('/modules/buku-induk/master/tahun-ajaran')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-info/15 text-info border border-info/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <CalendarCheck class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            TAHUN AJARAN
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-info transition-colors">
            {{ stats.tahun_ajaran }}
          </span>
        </div>
      </div>

      <!-- 2. SANTRI (Red / Coral) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-rose-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Klik untuk membuka Data Pokok Santri"
        @click="router.push('/modules/buku-induk/data-pokok/list')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-rose-500/15 text-rose-500 border border-rose-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <Users class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            SANTRI
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-rose-500 transition-colors">
            {{ loadingStats ? '...' : stats.total_siswa }}
          </span>
        </div>
      </div>

      <!-- 3. GURU (Green / Success) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-emerald-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Klik untuk melihat Master Dewan Guru & Asatidz"
        @click="router.push('/modules/buku-induk/master/guru')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <GraduationCap class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            GURU
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-emerald-500 transition-colors">
            {{ loadingStats ? '...' : stats.total_guru }}
          </span>
        </div>
      </div>

      <!-- 4. KELAS MADIN (Amber / Orange) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-amber-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Klik untuk melihat Master Kelas Madin di Modul Absensi"
        @click="router.push('/modules/absensi/master/kelas-madin')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <BookOpen class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            KELAS MADIN
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-amber-500 transition-colors">
            {{ loadingStats ? '...' : stats.total_kelas }}
          </span>
        </div>
      </div>

      <!-- 5. ALUMNI LULUS (Dark Blue / Sky) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-sky-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Klik untuk melihat arsip Alumni Lulus"
        @click="router.push({ path: '/modules/buku-induk/data-pokok/list', query: { status: 'LULUS' } })"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-sky-500/15 text-sky-500 border border-sky-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <School class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            ALUMNI LULUS
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-sky-500 transition-colors">
            {{ loadingStats ? '...' : stats.alumni_lulus }}
          </span>
        </div>
      </div>

      <!-- 6. SANTRI KELUAR (Slate / Grey) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-slate-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Klik untuk melihat Status Santri & Riwayat Keluar"
        @click="router.push('/modules/buku-induk/set-data/status')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-slate-500/15 text-slate-400 border border-slate-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <UserX class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            SANTRI KELUAR
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-slate-400 transition-colors">
            {{ loadingStats ? '...' : stats.siswa_keluar }}
          </span>
        </div>
      </div>
    </div>

    <!-- MAIN BENTO ANALYTICS: 12 Rombel Bar Chart + Donut Status Chart (Compact & Balanced Spacing) -->
    <div id="section-rombel" class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
      <!-- Left Column: Vertical Rounded Bar Chart (12 Rombel) (7 cols) -->
      <div
        class="lg:col-span-7 rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-base-100 border border-base-300 shadow-sm flex flex-col justify-between relative"
        @mouseleave="activeHoveredBar = null"
      >
        <!-- Bar Chart Header (Clean, Responsive, No Overlaps) -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2.5">
          <div class="min-w-0 flex-1">
            <h3 class="font-bold text-sm sm:text-base text-base-content flex items-center gap-2">
              <Layers class="w-4 h-4 text-primary shrink-0" />
              <span class="truncate">Distribusi Santri per Kelas Madin</span>
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Distribusi kuota dan santri aktif per rombel madin.
            </p>
          </div>
          <div class="shrink-0 self-start sm:self-auto">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono bg-primary/10 text-primary border border-primary/30 whitespace-nowrap">
              12 Kelas Madin
            </span>
          </div>
        </div>

        <!-- Vertical Bar Chart Area (Compact, Scrollable on mobile, Clean top clearance) -->
        <div class="overflow-x-auto scrollbar-thin py-1 -mx-1 px-1" @mouseleave="activeHoveredBar = null">
          <div class="min-w-[480px] sm:min-w-0 relative pt-7 sm:pt-8 pb-1">
            <!-- Chart Graph Area with Y-axis guide lines -->
            <div class="relative h-32 sm:h-36 flex items-end justify-between gap-1.5 sm:gap-2 px-1 border-b border-base-300/70">
              <!-- Background Horizontal Gridlines -->
              <div class="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
                <div class="border-b border-base-content/30 w-full"></div>
                <div class="border-b border-base-content/30 w-full"></div>
                <div class="border-b border-base-content/30 w-full"></div>
                <div class="border-b border-base-content/30 w-full"></div>
              </div>

              <!-- 12 Bars -->
              <div
                v-for="rombel in rombelList"
                :key="rombel.id"
                class="relative flex-1 flex flex-col items-center h-full justify-end group cursor-pointer z-10"
                @mouseenter="activeHoveredBar = rombel"
                @click="activeHoveredBar = (activeHoveredBar?.id === rombel.id ? null : rombel)"
              >
                <!-- Floating Tooltip Pill for active/hovered bar (With safe clearance, never clipped) -->
                <transition
                  enter-active-class="transition duration-150 ease-out"
                  enter-from-class="opacity-0 translate-y-1 scale-95"
                  enter-to-class="opacity-100 translate-y-0 scale-100"
                  leave-active-class="transition duration-100 ease-in"
                  leave-from-class="opacity-100 translate-y-0 scale-100"
                  leave-to-class="opacity-0 translate-y-1 scale-95"
                >
                  <div
                    v-if="activeHoveredBar?.id === rombel.id"
                    class="absolute -top-7 z-30 px-2 py-0.5 rounded-full bg-base-100 text-base-content text-[10px] font-bold shadow-lg border border-base-300 flex items-center gap-1 whitespace-nowrap pointer-events-none"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
                    {{ rombel.count }} santri
                  </div>
                </transition>

                <!-- Rounded Glowing Bar -->
                <div
                  class="w-full max-w-[20px] sm:max-w-[22px] rounded-full transition-all duration-300 relative overflow-hidden"
                  :style="{ height: rombel.height }"
                  :class="[
                    activeHoveredBar?.id === rombel.id
                      ? 'bg-gradient-to-t from-primary via-primary to-secondary shadow-lg shadow-primary/30 scale-105'
                      : 'bg-primary/35 hover:bg-primary/50'
                  ]"
                >
                  <!-- Highlight on top of bar -->
                  <div class="absolute inset-x-0 top-0 h-1.5 bg-white/40 rounded-full"></div>
                </div>
              </div>
            </div>

            <!-- X-Axis Labels (Single-line fit, clear typography) -->
            <div class="flex justify-between gap-1 sm:gap-1.5 px-0.5 pt-1.5 text-[8.5px] sm:text-[9.5px] font-semibold text-base-content/70">
              <span
                v-for="rombel in rombelList"
                :key="'label-' + rombel.id"
                class="flex-1 text-center transition-colors leading-tight whitespace-nowrap"
                :class="{ 'text-primary font-bold': activeHoveredBar?.id === rombel.id }"
              >
                {{ rombel.label }}
              </span>
            </div>
          </div>
        </div>

        <!-- Bar Chart Footer Legend & Total Capacity -->
        <div class="pt-2.5 border-t border-base-300/60 flex flex-wrap items-center justify-between gap-2 text-xs text-base-content/70 mt-1">
          <div class="flex items-center gap-2">
            <span
              class="w-2 h-2 rounded-full transition-colors"
              :class="activeHoveredBar ? 'bg-gradient-to-tr from-primary to-secondary' : 'bg-base-content/30'"
            ></span>
            <span v-if="activeHoveredBar" class="text-[11px]">
              Rombel Terpilih: <strong>{{ activeHoveredBar?.label }} ({{ activeHoveredBar?.count }} santri)</strong>
            </span>
            <span v-else class="text-[11px] text-base-content/60">
              Arahkan kursor pada batang grafik untuk melihat detail rombel
            </span>
          </div>
          <span class="text-[11px] font-semibold text-primary">Total: 301 Santri</span>
        </div>
      </div>

      <!-- Right Column: Donut Chart Komposisi Status Santri (5 cols) -->
      <div
        class="lg:col-span-5 rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-base-100 border border-base-300 shadow-sm flex flex-col justify-between"
      >
        <!-- Header -->
        <div class="flex items-center justify-between mb-2">
          <div>
            <h3 class="font-bold text-sm sm:text-base text-base-content flex items-center gap-1.5">
              <Award class="w-4 h-4 text-secondary" />
              <span>Komposisi Status Santri</span>
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">Rekapitulasi status santri aktif, alumni, dan mutasi.</p>
          </div>
        </div>

        <!-- Donut & Legends Container -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto py-1">
          <!-- Circular SVG Donut Chart -->
          <div class="relative w-28 h-28 sm:w-32 sm:h-32 flex-shrink-0 flex items-center justify-center">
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
              <!-- Donut Segments -->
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
              <span class="text-sm font-black text-base-content">534</span>
              <span class="text-[9px] text-base-content/60">Total Arsip</span>
            </div>
          </div>

          <!-- Legend Items -->
          <div class="space-y-1.5 w-full sm:flex-1 min-w-0 text-xs">
            <div
              v-for="(seg, idx) in donutSegments"
              :key="'legend-' + idx"
              class="flex items-center justify-between gap-2 py-1 px-2 rounded-xl hover:bg-base-200/60 transition-colors"
            >
              <div class="flex items-center gap-2 truncate">
                <span
                  class="w-2 h-2 rounded-full flex-shrink-0"
                  :style="{ backgroundColor: seg.color }"
                ></span>
                <span class="truncate text-base-content/75 font-medium text-xs">{{ seg.label }}</span>
              </div>
              <div class="text-right flex-shrink-0">
                <span class="font-bold text-base-content text-xs">{{ seg.count }}</span>
                <span class="text-[10px] text-base-content/60 ml-1">({{ seg.percentage }}%)</span>
              </div>
            </div>
          </div>
        </div>

        <div class="pt-2.5 border-t border-base-300/60 text-xs text-base-content/60 flex items-center justify-between mt-1">
          <span>Kelengkapan Berkas Fisik:</span>
          <span class="font-bold text-success">{{ stats.kelengkapan_berkas_persen }}% Terverifikasi</span>
        </div>
      </div>
    </div>

    <!-- BOTTOM ROW: RECENT ACTIVITIES TABLE SECTION -->
    <BaseCard
      title="Aktivitas Pembaruan Terakhir"
      subtitle="Pembaruan data santri terkini."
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
            size="sm"
          >
            {{ value }}
          </BaseBadge>
        </template>

        <!-- Actions -->
        <template #actions="{ item, index }">
          <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
            <button
              tabindex="0"
              type="button"
              class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
              title="Menu Aksi Santri"
            >
              <span class="leading-none select-none">Aksi</span>
              <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
            </button>
            <ul
              tabindex="0"
              class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-44 border border-base-200 text-xs space-y-0.5 my-1"
            >
              <li>
                <button
                  type="button"
                  class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                  @click="handleOpenDetail(item)"
                >
                  <Eye class="w-4 h-4 text-primary shrink-0" />
                  <span>Detail Santri</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                  @click="router.push(`/modules/buku-induk/data-pokok/edit/${item.id}`)"
                >
                  <Edit class="w-4 h-4 text-warning shrink-0" />
                  <span>Edit Data</span>
                </button>
              </li>
            </ul>
          </div>
        </template>
      </BaseTable>
    </BaseCard>
  </div>
</template>
