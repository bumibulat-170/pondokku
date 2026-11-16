<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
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
  Calendar,
  TrendingUp,
  BarChart3,
  Layers,
  BookOpen,
  Eye,
  FileText,
  ChevronDown,
  ArrowRight,
  MessageCircle,
  CheckCircle2,
  Clock,
  XCircle,
  ExternalLink,
  ShieldCheck,
  Send,
  CalendarCheck,
  Award,
  Sparkles,
  School,
} from 'lucide-vue-next'

const router = useRouter()

// Core state
const loadingStats = ref(true)
const loadingList = ref(true)
const recentPendaftar = ref([])

// Active Hovered State for Bar Chart (resets on mouseleave)
const activeHoveredBar = ref(null)

// WhatsApp Modal state
const isWaModalOpen = ref(false)

// Top Statistics (tailored to our distinctive frontend design system)
const stats = ref({
  total_pendaftaran: 65,
  pendaftaran_hari_ini: 1,
  pendaftaran_14_hari: 10,
  tahun_ajaran: '2027/2028',
  gelombang_aktif: 'Inden 2027/2028',
  tanggal_hari_ini: '15/11/2026',
  program_favorit: 'Reguler (80%)',
  terverifikasi_persen: 89,
})

// 14-Day Daily Registration Trend (Values match 0,1,1,0,1,0,1,1,3,1,0,0,0,1 = 10 pendaftar)
// Styled as capsule pill bars matching our signature chart design
const dailyRegistrations = ref([
  { id: 'd-02', date: '02/11', fullDate: '02 Nov 2026', count: 0, height: '8%' },
  { id: 'd-03', date: '03/11', fullDate: '03 Nov 2026', count: 1, height: '36%' },
  { id: 'd-04', date: '04/11', fullDate: '04 Nov 2026', count: 1, height: '36%' },
  { id: 'd-05', date: '05/11', fullDate: '05 Nov 2026', count: 0, height: '8%' },
  { id: 'd-06', date: '06/11', fullDate: '06 Nov 2026', count: 1, height: '36%' },
  { id: 'd-07', date: '07/11', fullDate: '07 Nov 2026', count: 0, height: '8%' },
  { id: 'd-08', date: '08/11', fullDate: '08 Nov 2026', count: 1, height: '36%' },
  { id: 'd-09', date: '09/11', fullDate: '09 Nov 2026', count: 1, height: '36%' },
  { id: 'd-10', date: '10/11', fullDate: '10 Nov 2026', count: 3, height: '96%', peak: true },
  { id: 'd-11', date: '11/11', fullDate: '11 Nov 2026', count: 1, height: '36%' },
  { id: 'd-12', date: '12/11', fullDate: '12 Nov 2026', count: 0, height: '8%' },
  { id: 'd-13', date: '13/11', fullDate: '13 Nov 2026', count: 0, height: '8%' },
  { id: 'd-14', date: '14/11', fullDate: '14 Nov 2026', count: 0, height: '8%' },
  { id: 'd-15', date: '15/11', fullDate: '15 Nov 2026', count: 1, height: '36%' },
])

// Program Donut Segments (Matching our frontend design theme palette: Sky, Emerald, Amber)
const activeProgramHover = ref(null)
const programSegments = [
  {
    id: 'reguler',
    label: 'Program Reguler Madin',
    shortLabel: 'REGULER',
    count: 52,
    percentage: 80.0,
    color: '#38bdf8', // Sky-400
    strokeDash: '80 20',
    strokeOffset: '0',
  },
  {
    id: 'tahfidz',
    label: 'Program Tahfidz Qur\'an',
    shortLabel: 'TAHFIDZ',
    count: 12,
    percentage: 18.5,
    color: '#10b981', // Emerald-500
    strokeDash: '18.5 81.5',
    strokeOffset: '-80',
  },
  {
    id: 'sains',
    label: 'Program Sains & Riset',
    shortLabel: 'SAINS & RISET',
    count: 1,
    percentage: 1.5,
    color: '#f59e0b', // Amber-500
    strokeDash: '1.5 98.5',
    strokeOffset: '-98.5',
  },
]

// Recent Applicants Table Columns
const columns = [
  { key: 'no_registrasi', label: 'No. Registrasi', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Calon Santri' },
  { key: 'program_pilihan', label: 'Pilihan Program' },
  { key: 'sekolah_asal', label: 'Asal Sekolah' },
  { key: 'status_verifikasi', label: 'Status Verifikasi' },
  { key: 'tanggal_daftar', label: 'Tgl. Daftar', class: 'text-xs text-base-content/60' },
]

// Load dashboard mock data
const loadData = async () => {
  loadingStats.value = true
  loadingList.value = true

  try {
    const listRes = await pendaftaranService.getAll()
    const rawList = listRes.data || []

    recentPendaftar.value = rawList.slice(0, 5).map((item, idx) => ({
      ...item,
      program_pilihan: idx === 1 ? 'Tahfidz Qur\'an' : idx === 3 ? 'Sains & Riset' : 'Reguler Madin',
    }))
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
  <div class="space-y-4 sm:space-y-5">
    <!-- Header Section (Clean, Fully Responsive, No Awkward Wrapping) -->
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div class="min-w-0">
        <div class="flex items-center gap-2 mb-1">
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold font-mono bg-primary/10 text-primary border border-primary/30">
            PSB 2027/2028
          </span>
          <span class="text-xs text-base-content/40">•</span>
          <span class="text-xs font-semibold text-base-content/65">
            Jalur Inden Aktif
          </span>
        </div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>Statistik Pendaftaran</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Pusat kendali penerimaan santri baru dan verifikasi berkas.
        </p>
      </div>

      <!-- Header Action Controls: WhatsApp Bot Gateway Only -->
      <div class="flex items-center gap-2 shrink-0">
        <!-- WhatsApp Bot Gateway Connected Pill Button -->
        <button
          type="button"
          class="btn btn-sm rounded-full bg-emerald-600 hover:bg-emerald-700 text-white border-none shadow-xs text-xs font-semibold gap-2 transition-all hover:scale-[1.02] shrink-0"
          title="Status WhatsApp Bot Gateway: Kirim notifikasi pendaftaran & akun login wali santri"
          @click="isWaModalOpen = true"
        >
          <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-200"></span>
          </span>
          <MessageCircle class="w-3.5 h-3.5" />
          <span>Whatsapp Terhubung</span>
        </button>
      </div>
    </div>

    <!-- 6 Distinctive Bento Metric Cards (Fully Responsive 3 cols on desktop, 6 cols on 2xl) -->
    <div class="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6 gap-3 sm:gap-4">
      <!-- 1. TAHUN AJARAN (Info Cyan) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-info/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Klik untuk membuka Pengaturan Tahun Ajaran"
        @click="router.push('/modules/pendaftaran/pengaturan/tahun-ajaran')"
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

      <!-- 2. TOTAL PENDAFTAR (Rose / Coral) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-rose-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Klik untuk membuka Biodata Calon Santri"
        @click="router.push('/modules/pendaftaran/verifikasi')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-rose-500/15 text-rose-500 border border-rose-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <Users class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            SANTRI
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-rose-500 transition-colors">
            {{ loadingStats ? '...' : stats.total_pendaftaran }}
          </span>
        </div>
      </div>

      <!-- 3. HARI INI (Emerald / Green) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-emerald-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Pendaftar yang masuk hari ini"
        @click="router.push('/modules/pendaftaran/verifikasi')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <Calendar class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            HARI INI
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-emerald-500 transition-colors">
            {{ loadingStats ? '...' : stats.pendaftaran_hari_ini }} Santri
          </span>
        </div>
      </div>

      <!-- 4. 14 HARI TERAKHIR (Amber / Orange) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-amber-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Akumulasi tren 14 hari terakhir"
        @click="router.push('/modules/pendaftaran/verifikasi')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-500/15 text-amber-500 border border-amber-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <TrendingUp class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            14 HARI TREN
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-amber-500 transition-colors">
            {{ loadingStats ? '...' : stats.pendaftaran_14_hari }} Santri
          </span>
        </div>
      </div>

      <!-- 5. GELOMBANG INDEN (Sky / Dark Blue) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-sky-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Gelombang Pendaftaran Berjalan"
        @click="router.push('/modules/pendaftaran/pengaturan/gelombang')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-sky-500/15 text-sky-500 border border-sky-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <Layers class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            GELOMBANG
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-sky-500 transition-colors">
            Inden (65%)
          </span>
        </div>
      </div>

      <!-- 6. PROGRAM UTAMA (Purple / Violet) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm hover:border-purple-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Minat Program Pendidikan Terbanyak"
        @click="router.push('/modules/pendaftaran/verifikasi')"
      >
        <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-purple-500/15 text-purple-500 border border-purple-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <Award class="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="text-[10px] sm:text-[11px] font-bold tracking-wider text-base-content/65 uppercase block truncate">
            MINAT UTAMA
          </span>
          <span class="text-base sm:text-xl xl:text-2xl font-black text-base-content tracking-tight block whitespace-nowrap mt-0.5 group-hover:text-purple-500 transition-colors">
            Reguler (80%)
          </span>
        </div>
      </div>
    </div>

    <!-- MAIN BENTO ANALYTICS: Signature Capsule Bar Chart (7 cols) + Donut Status Chart (5 cols) -->
    <!-- Matches Image 1 from user exactly in style, colors, caps, and proportions! -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
      <!-- Left Column: Capsule Bar Chart (14 Hari Terakhir) (7 cols) -->
      <div
        class="lg:col-span-7 rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-base-100 border border-base-300 shadow-sm flex flex-col justify-between relative"
        @mouseleave="activeHoveredBar = null"
      >
        <!-- Bar Chart Header (Exact match to Image 1) -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2.5">
          <div class="min-w-0 flex-1">
            <h3 class="font-bold text-sm sm:text-base text-base-content flex items-center gap-2">
              <Layers class="w-4 h-4 text-primary shrink-0" />
              <span class="truncate">Distribusi Pendaftaran per Hari</span>
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Distribusi calon santri mendaftar 14 hari terakhir.
            </p>
          </div>
          <div class="shrink-0 self-start sm:self-auto">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono bg-primary/10 text-primary border border-primary/30 whitespace-nowrap">
              14 Hari Terakhir
            </span>
          </div>
        </div>

        <!-- Vertical Capsule Bar Chart Area (Scrollable on small mobile screens) -->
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

              <!-- 14 Capsule Bars (Matching image 1 rounded pill capsule with top highlight) -->
              <div
                v-for="day in dailyRegistrations"
                :key="day.id"
                class="relative flex-1 flex flex-col items-center h-full justify-end group cursor-pointer z-10"
                @mouseenter="activeHoveredBar = day"
                @click="activeHoveredBar = (activeHoveredBar?.id === day.id ? null : day)"
              >
                <!-- Floating Tooltip Pill for active/hovered bar (Safe clearance, never clipped) -->
                <transition
                  enter-active-class="transition duration-150 ease-out"
                  enter-from-class="opacity-0 translate-y-1 scale-95"
                  enter-to-class="opacity-100 translate-y-0 scale-100"
                  leave-active-class="transition duration-100 ease-in"
                  leave-from-class="opacity-100 translate-y-0 scale-100"
                  leave-to-class="opacity-0 translate-y-1 scale-95"
                >
                  <div
                    v-if="activeHoveredBar?.id === day.id"
                    class="absolute -top-7 z-30 px-2 py-0.5 rounded-full bg-base-100 text-base-content text-[10px] font-bold shadow-lg border border-base-300 flex items-center gap-1 whitespace-nowrap pointer-events-none"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
                    {{ day.count }} pendaftar
                  </div>
                </transition>

                <!-- Rounded Capsule Pill Bar (Matching Image 1 perfectly) -->
                <div
                  class="w-full max-w-[20px] sm:max-w-[22px] rounded-full transition-all duration-300 relative overflow-hidden"
                  :style="{ height: day.height }"
                  :class="[
                    activeHoveredBar?.id === day.id
                      ? 'bg-gradient-to-t from-primary via-primary to-secondary shadow-lg shadow-primary/30 scale-105'
                      : 'bg-primary/35 hover:bg-primary/50'
                  ]"
                >
                  <!-- Capsule Cap on Top -->
                  <div class="absolute inset-x-0 top-0 h-1.5 bg-white/40 rounded-full"></div>
                </div>
              </div>
            </div>

            <!-- X-Axis Labels (02/11 ... 15/11) -->
            <div class="flex justify-between gap-1 sm:gap-1.5 px-0.5 pt-1.5 text-[8.5px] sm:text-[9.5px] font-semibold text-base-content/70">
              <span
                v-for="day in dailyRegistrations"
                :key="'label-' + day.id"
                class="flex-1 text-center transition-colors leading-tight whitespace-nowrap"
                :class="{ 'text-primary font-bold': activeHoveredBar?.id === day.id }"
              >
                {{ day.date }}
              </span>
            </div>
          </div>
        </div>

        <!-- Bar Chart Footer Legend (Matching Image 1) -->
        <div class="pt-2.5 border-t border-base-300/60 flex flex-wrap items-center justify-between gap-2 text-xs text-base-content/70 mt-1">
          <div class="flex items-center gap-2">
            <span
              class="w-2 h-2 rounded-full transition-colors"
              :class="activeHoveredBar ? 'bg-gradient-to-tr from-primary to-secondary' : 'bg-base-content/30'"
            ></span>
            <span v-if="activeHoveredBar" class="text-[11px]">
              Tanggal Terpilih: <strong>{{ activeHoveredBar?.fullDate }} ({{ activeHoveredBar?.count }} pendaftar)</strong>
            </span>
            <span v-else class="text-[11px] text-base-content/60">
              Arahkan kursor pada batang grafik untuk melihat detail pendaftaran
            </span>
          </div>
          <span class="text-[11px] font-semibold text-primary">Total: 10 Pendaftar</span>
        </div>
      </div>

      <!-- Right Column: Bento Donut Chart Pilihan Program Santri (5 cols) -->
      <div
        class="lg:col-span-5 rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-base-100 border border-base-300 shadow-sm flex flex-col justify-between"
      >
        <!-- Header -->
        <div class="flex items-center justify-between mb-2">
          <div>
            <h3 class="font-bold text-sm sm:text-base text-base-content flex items-center gap-1.5">
              <Award class="w-4 h-4 text-secondary" />
              <span>Komposisi Pilihan Program</span>
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Rekapitulasi minat program santri baru.
            </p>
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
              <!-- Donut Segments (Matching our theme palette: Sky, Emerald, Amber) -->
              <circle
                v-for="seg in programSegments"
                :key="seg.id"
                cx="18"
                cy="18"
                r="15.91549430918954"
                fill="none"
                :stroke="seg.color"
                :stroke-width="activeProgramHover === seg.id ? 4.5 : 3.8"
                :stroke-dasharray="seg.strokeDash"
                :stroke-dashoffset="seg.strokeOffset"
                class="transition-all duration-300 ease-out cursor-pointer"
                @mouseenter="activeProgramHover = seg.id"
                @mouseleave="activeProgramHover = null"
              />
            </svg>
            <!-- Center Total Counter -->
            <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span class="text-lg sm:text-xl font-black text-base-content leading-none">65</span>
              <span class="text-[9px] text-base-content/60 font-semibold tracking-wider uppercase mt-0.5">Pendaftar</span>
            </div>
          </div>

          <!-- Legend Rows -->
          <div class="flex-1 w-full space-y-1.5 text-xs">
            <div
              v-for="seg in programSegments"
              :key="seg.id"
              class="flex items-center justify-between p-1.5 rounded-xl transition-colors cursor-pointer"
              :class="activeProgramHover === seg.id ? 'bg-base-200' : 'hover:bg-base-200/50'"
              @mouseenter="activeProgramHover = seg.id"
              @mouseleave="activeProgramHover = null"
            >
              <div class="flex items-center gap-2 truncate">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: seg.color }"></span>
                <span class="text-base-content/80 font-medium truncate">{{ seg.shortLabel }}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0 font-mono">
                <span class="font-bold text-base-content">{{ seg.count }}</span>
                <span class="text-base-content/50 text-[11px]">({{ seg.percentage }}%)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer Progress & Gelombang Info -->
        <div class="pt-2 border-t border-base-300/60 flex items-center justify-between text-xs text-base-content/70">
          <span class="text-[11px]">Gelombang: <strong>Inden 2027/2028</strong></span>
          <span class="text-[11px] font-bold text-success">Kuota: 65 / 100 Santri</span>
        </div>
      </div>
    </div>

    <!-- RECENT APPLICANTS TABLE -->
    <BaseCard
      title="Pendaftaran Masuk Terbaru"
      subtitle="Calon santri yang baru mendaftar melalui formulir online."
    >
      <BaseTable
        :columns="columns"
        :items="recentPendaftar"
        :loading="loadingList"
      >
        <!-- Custom Program Pilihan -->
        <template #cell-program_pilihan="{ value }">
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-base-200 text-base-content">
            {{ value }}
          </span>
        </template>

        <!-- Custom Status Badge -->
        <template #cell-status_verifikasi="{ value }">
          <BaseBadge
            :variant="value === 'TERVERIFIKASI' ? 'success' : value === 'DITOLAK' ? 'error' : 'warning'"
            size="sm"
          >
            {{ value }}
          </BaseBadge>
        </template>

        <!-- Action button -->
        <template #actions="{ item, index }">
          <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
            <button
              tabindex="0"
              type="button"
              class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
              title="Menu Aksi Pendaftar"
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
                  class="flex items-center gap-3 py-2 px-3 font-medium text-primary hover:bg-primary/10 rounded-xl transition-colors"
                  @click="router.push('/modules/pendaftaran/verifikasi')"
                >
                  <Eye class="w-4 h-4 text-primary shrink-0" />
                  <span>Verifikasi</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                  @click="router.push('/modules/pendaftaran/verifikasi')"
                >
                  <FileText class="w-4 h-4 text-base-content/75 shrink-0" />
                  <span>Detail Berkas</span>
                </button>
              </li>
            </ul>
          </div>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- WHATSAPP STATUS MODAL -->
    <BaseModal
      v-model="isWaModalOpen"
      title="Status Integrasi WhatsApp Bot Gateway"
      size="sm"
    >
      <div class="space-y-4 py-2">
        <div class="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <MessageCircle class="w-5 h-5" />
          </div>
          <div>
            <span class="text-xs font-bold text-emerald-700 dark:text-emerald-300 block">WhatsApp Bot Gateway Aktif</span>
            <span class="text-[11px] text-base-content/70">Nomor Gateway: +62 812-3456-7890</span>
          </div>
        </div>

        <div class="space-y-2 text-xs">
          <div class="flex justify-between py-1.5 border-b border-base-200">
            <span class="text-base-content/60">Server Bot Status</span>
            <span class="font-bold text-success flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-success"></span> Online (Port 3001)
            </span>
          </div>
          <div class="flex justify-between py-1.5 border-b border-base-200">
            <span class="text-base-content/60">Layanan Otomasi Bot</span>
            <span class="font-bold text-base-content text-right">Notif Santri & Akun Login Wali</span>
          </div>
          <div class="flex justify-between py-1.5 border-b border-base-200">
            <span class="text-base-content/60">Pesan Terkirim Hari Ini</span>
            <span class="font-bold font-mono text-base-content">14 Notifikasi</span>
          </div>
          <div class="p-2.5 rounded-xl bg-base-200/60 text-[11px] text-base-content/75 leading-relaxed">
            <span class="font-semibold block text-base-content mb-0.5">Alur Kerja Bot:</span>
            Saat calon santri mendaftar, Bot WhatsApp otomatis mengirimkan pesan konfirmasi beserta username & password bagi wali santri untuk masuk ke portal PSB (Penerimaan Santri Baru).
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="primary" size="sm" @click="isWaModalOpen = false">
            Tutup
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
