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
  CalendarCheck,
  Users,
  GraduationCap,
  BookOpen,
  School,
  UserX,
  Plus,
  Printer,
  Eye,
  Calendar,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Award,
  Layers,
  Search,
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

// Detail Modals state
const selectedSantri = ref(null)
const isDetailModalOpen = ref(false)
const isGuruModalOpen = ref(false)

// Sample list of Asatidz / Dewan Guru
const dewanGuruList = [
  { nama: 'K.H. Abdullah Syukri, M.A.', role: 'Pengasuh & Dewan Pembina', mapel: 'Tafsir Jalalain & Hadits Arbain', status: 'Aktif Mengajar' },
  { nama: 'Ustadz Ahmad Dahlan, Lc.', role: 'Kepala Madrasah Aliyah', mapel: 'Ushul Fiqih & Fiqih Syafi\'i', status: 'Aktif Mengajar' },
  { nama: 'Ustadzah Hj. Siti Aminah, S.Pd.I.', role: 'Kepala Madrasah Tsanawiyah', mapel: 'Bahasa Arab & Nahwu Sharaf', status: 'Aktif Mengajar' },
  { nama: 'Ustadz Muhammad Yusuf, S.Th.I.', role: 'Koordinator Tahfidz', mapel: 'Tahfidzul Qur\'an 30 Juz', status: 'Aktif Mengajar' },
  { nama: 'Ustadz Ridwan Kamil, S.Kom.', role: 'Kepala Lab & Data Pokok', mapel: 'Teknologi Informasi & EMIS', status: 'Aktif Mengajar' },
  { nama: 'Ustadzah Fatimah Azzahra, M.Pd.', role: 'Waka Kesiswaan', mapel: 'Aqidah Akhlak & Tarikh Islam', status: 'Aktif Mengajar' },
]

// Table Columns for BaseTable
const columns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-bold' },
  { key: 'nama_lengkap', label: 'Nama Lengkap' },
  { key: 'kelas_rombel', label: 'Kelas / Rombel' },
  { key: 'status', label: 'Status' },
  { key: 'waktu', label: 'Waktu Update', class: 'text-xs text-base-content/60' },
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

const activeHoveredBar = ref(rombelList.value.find((r) => r.highlighted) || rombelList.value[3])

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
  if (item?.id) {
    router.push(`/modules/buku-induk/data-pokok/detail/${item.id}`)
  } else {
    selectedSantri.value = item
    isDetailModalOpen.value = true
  }
}

const scrollToRombel = () => {
  const el = document.getElementById('section-rombel')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Top Greeting Banner & Controls -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>Hello, {{ authStore.userName }}!</span>
          <span class="inline-block animate-wave origin-[70%_70%]">👋</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Pusat kendali informasi akademik dan buku induk santri pondok pesantren.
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

    <!-- 6 CORE INSTITUTIONAL METRIC CARDS (MATCHING LIVE APP CONTENT & OUR SLEEK THEME) -->
    <div class="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6 gap-3 sm:gap-4">
      <!-- 1. TAHUN AJARAN (Cyan / Light Blue) -->
      <div
        class="rounded-2xl p-3.5 sm:p-4 glass-panel bg-base-200/40 border border-base-300/80 shadow-sm hover:border-info/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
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
        class="rounded-2xl p-3.5 sm:p-4 glass-panel bg-base-200/40 border border-base-300/80 shadow-sm hover:border-rose-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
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
        class="rounded-2xl p-3.5 sm:p-4 glass-panel bg-base-200/40 border border-base-300/80 shadow-sm hover:border-emerald-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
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
        class="rounded-2xl p-3.5 sm:p-4 glass-panel bg-base-200/40 border border-base-300/80 shadow-sm hover:border-amber-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
        title="Klik untuk melihat Master Kelas Madin (12 Kelas)"
        @click="router.push('/modules/buku-induk/master/kelompok-belajar')"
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
        class="rounded-2xl p-3.5 sm:p-4 glass-panel bg-base-200/40 border border-base-300/80 shadow-sm hover:border-sky-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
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
        class="rounded-2xl p-3.5 sm:p-4 glass-panel bg-base-200/40 border border-base-300/80 shadow-sm hover:border-slate-500/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 sm:gap-3.5 group cursor-pointer"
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

    <!-- MAIN BENTO ANALYTICS: 12 Rombel Bar Chart + Donut Status Chart -->
    <div id="section-rombel" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Left Column: Vertical Rounded Bar Chart (12 Rombel) (7 cols) -->
      <div
        class="lg:col-span-7 rounded-3xl p-4 sm:p-6 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between relative"
      >
        <!-- Bar Chart Header (Clean, Responsive, No Overlaps) -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div class="min-w-0 flex-1">
            <h3 class="font-bold text-sm sm:text-base text-base-content flex items-center gap-2">
              <Layers class="w-4 h-4 text-primary shrink-0" />
              <span class="truncate">Distribusi Santri per Kelas Madin</span>
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Statistik kuota & santri terdaftar per jenjang Sifir, Ula, Wustho, Ulya (2026/2027)
            </p>
          </div>
          <div class="shrink-0 self-start sm:self-auto">
            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold font-mono bg-primary/10 text-primary border border-primary/30 whitespace-nowrap">
              12 Kelas Madin
            </span>
          </div>
        </div>

        <!-- Vertical Bar Chart Area (Scrollable on small mobile to avoid cramped bars) -->
        <div class="overflow-x-auto scrollbar-thin pb-2 -mx-1 px-1">
          <div class="min-w-[460px] sm:min-w-0 relative pt-6 pb-2">
            <!-- Chart Graph Area with Y-axis guide lines -->
            <div class="relative h-44 sm:h-52 flex items-end justify-between gap-1.5 sm:gap-2 px-1 border-b border-base-300/70">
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
                    {{ rombel.count }} santri
                  </div>
                </transition>

                <!-- Rounded Glowing Bar -->
                <div
                  class="w-full max-w-[22px] sm:max-w-[24px] rounded-full transition-all duration-300 relative overflow-hidden"
                  :style="{ height: rombel.height }"
                  :class="[
                    activeHoveredBar.id === rombel.id
                      ? 'bg-gradient-to-t from-primary via-primary to-secondary shadow-lg shadow-primary/30 scale-105'
                      : 'bg-primary/35 hover:bg-primary/50'
                  ]"
                >
                  <!-- Highlight on top of bar -->
                  <div class="absolute inset-x-0 top-0 h-2 bg-white/40 rounded-full"></div>
                </div>
              </div>
            </div>

            <!-- X-Axis Labels -->
            <div class="flex justify-between gap-1.5 sm:gap-2 px-1 pt-2 text-[9px] sm:text-[10px] font-semibold text-base-content/60">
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
        </div>

        <!-- Bar Chart Footer Legend & Total Capacity -->
        <div class="pt-3 border-t border-base-300/60 flex flex-wrap items-center justify-between gap-2 text-xs text-base-content/70">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-primary to-secondary"></span>
            <span class="text-[11px]">Rombel Terpilih: <strong>{{ activeHoveredBar.label }} ({{ activeHoveredBar.count }} santri)</strong></span>
          </div>
          <span class="text-[11px] font-semibold text-primary">Total: 301 Santri</span>
        </div>
      </div>

      <!-- Right Column: Donut Chart Komposisi Status Santri (5 cols) -->
      <div
        class="lg:col-span-5 rounded-3xl p-4 sm:p-6 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between"
      >
        <!-- Header -->
        <div class="flex items-center justify-between mb-2">
          <div>
            <h3 class="font-bold text-sm sm:text-base text-base-content flex items-center gap-1.5">
              <Award class="w-4 h-4 text-secondary" />
              <span>Komposisi Status Santri</span>
            </h3>
            <p class="text-xs text-base-content/60">Rekapitulasi total santri aktif, alumni, dan mutasi</p>
          </div>
        </div>

        <!-- Donut & Legends Container (Responsive column on mobile, row on tablet/desktop) -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto py-2">
          <!-- Circular SVG Donut Chart -->
          <div class="relative w-32 h-32 flex-shrink-0 flex items-center justify-center">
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
          <div class="space-y-2 w-full sm:flex-1 min-w-0 text-xs">
            <div
              v-for="(seg, idx) in donutSegments"
              :key="'legend-' + idx"
              class="flex items-center justify-between gap-2 p-1.5 rounded-xl hover:bg-base-200/60 transition-colors"
            >
              <div class="flex items-center gap-2 truncate">
                <span
                  class="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  :style="{ backgroundColor: seg.color }"
                ></span>
                <span class="truncate text-base-content/75 font-medium">{{ seg.label }}</span>
              </div>
              <div class="text-right flex-shrink-0">
                <span class="font-bold text-base-content">{{ seg.count }}</span>
                <span class="text-[10px] text-base-content/60 ml-1">({{ seg.percentage }}%)</span>
              </div>
            </div>
          </div>
        </div>

        <div class="pt-3 border-t border-base-300/60 text-xs text-base-content/60 flex items-center justify-between">
          <span>Kelengkapan Berkas Fisik:</span>
          <span class="font-bold text-success">{{ stats.kelengkapan_berkas_persen }}% Terverifikasi</span>
        </div>
      </div>
    </div>

    <!-- MIDDLE OPERATIONAL CARDS: Santri Baru & Pendaftar Seleksi -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <!-- Operational Card 1: Santri Baru Diterima -->
      <div
        class="rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between hover:border-primary/50 transition-all cursor-pointer group"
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
            {{ pendaftaranStats.total_pendaftar }} Santri Baru
          </span>
          <p class="text-xs text-base-content/65 mt-1">
            <strong class="text-warning">15 berkas pendaftar</strong> sedang menunggu konfirmasi kelengkapan dokumen raport & ijazah.
          </p>
        </div>

        <div class="pt-2 text-xs text-primary font-semibold flex items-center gap-1">
          <span>Buka menu verifikasi santri baru</span>
          <ArrowRight class="w-3 h-3" />
        </div>
      </div>

      <!-- Operational Card 2: Menunggu Seleksi & Wave Sparkline -->
      <div
        class="rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300/80 shadow-md flex flex-col justify-between hover:border-secondary/50 transition-all cursor-pointer group"
        @click="router.push('/modules/pendaftaran/verifikasi')"
      >
        <div class="flex items-center justify-between">
          <div class="w-10 h-10 rounded-2xl bg-secondary/15 text-secondary flex items-center justify-center">
            <AlertCircle class="w-5 h-5" />
          </div>

          <!-- Wave Sparkline SVG -->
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
            {{ pendaftaranStats.menunggu_verifikasi }} Calon Santri
          </span>
          <p class="text-xs text-base-content/65 mt-1">
            <strong class="text-secondary">{{ pendaftaranStats.menunggu_verifikasi }} calon</strong> dalam antrean wawancara & tes baca Al-Qur'an.
          </p>
        </div>

        <div class="pt-2 text-xs text-secondary font-semibold flex items-center gap-1">
          <span>Proses antrean seleksi masuk</span>
          <ArrowRight class="w-3 h-3" />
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

    <!-- DEWAN GURU & ASATIDZ MODAL -->
    <BaseModal
      v-model="isGuruModalOpen"
      title="Daftar Dewan Guru & Asatidz Pengajar"
      max-width="2xl"
    >
      <div class="space-y-3 py-2">
        <p class="text-xs text-base-content/70">
          Total <strong>{{ stats.total_guru }} Tenaga Pendidik & Asatidz</strong> aktif membimbing santri di pondok pesantren.
        </p>

        <div class="divide-y divide-base-300 max-h-80 overflow-y-auto scrollbar-thin pr-1">
          <div
            v-for="(guru, idx) in dewanGuruList"
            :key="idx"
            class="py-3 flex items-center justify-between gap-3 text-xs"
          >
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 flex items-center justify-center font-bold">
                {{ idx + 1 }}
              </div>
              <div>
                <span class="font-bold text-sm text-base-content block">{{ guru.nama }}</span>
                <span class="text-base-content/60 text-[11px]">{{ guru.role }} • {{ guru.mapel }}</span>
              </div>
            </div>
            <BaseBadge variant="success" size="xs">
              {{ guru.status }}
            </BaseBadge>
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="primary" size="sm" @click="isGuruModalOpen = false">
          Tutup
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
