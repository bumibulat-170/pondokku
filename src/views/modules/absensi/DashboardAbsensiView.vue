<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { absensiService } from '@/services/absensiService'
import { useAuthStore } from '@/stores/authStore'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
} from '@/components/base'
import {
  GraduationCap,
  QrCode,
  BookOpen,
  FileCheck2,
  School,
  Users,
  Clock,
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  UserCheck,
  Eye,
  Activity,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

// Mengetahui peran dan identitas pengguna yang saat ini login
const currentUserRole = computed(() => String(authStore.user?.role || 'SUPERADMIN_IT').toUpperCase())
const currentUserName = computed(() => authStore.user?.name || authStore.userName || 'Abdullah Syauqillah, S.Kom.')

const isGuru = computed(() => currentUserRole.value.includes('GURU'))
const isKepala = computed(() => currentUserRole.value.includes('KEPALA'))
const isAdminPengurus = computed(() => currentUserRole.value.includes('PENGURUS'))
const isAdminIT = computed(() => !isGuru.value && !isKepala.value && !isAdminPengurus.value)

const loading = ref(true)
const errorMsg = ref('')
const summary = ref(null)

const jadwalList = ref([])

// Jadwal mengajar spesifik guru pengampu (disaring langsung dari jadwal pelajaran DB)
const jadwalGuruAktif = computed(() => {
  const guruName = String(currentUserName.value || '').toLowerCase().trim()
  if (!guruName || jadwalList.value.length === 0) return []
  const items = []
  for (const jp of jadwalList.value) {
    if (jp.status === 'NONAKTIF') continue
    const susunan = Array.isArray(jp.susunan_kbm) ? jp.susunan_kbm : []
    for (const s of susunan) {
      const slotGuru = String(s.guru_pengampu || '').toLowerCase()
      if (slotGuru && slotGuru.includes(guruName)) {
        items.push({
          id: `${jp.id}-${s.hari}-${s.jam_ke}-${s.kelas_madin}`,
          hari: s.hari,
          jamKe: `Jam ${s.jam_ke} (${s.waktu || '19:30 - 21:00'} WIB)`,
          kelas: s.kelas_madin,
          mapel: jp.mapel,
          mapel2: '',
          totalSantri: 0,
        })
      }
    }
  }
  return items
})

// Tab tampilan kepala madin: 'monitoring' atau 'mengajar'
const kepalaTab = ref('monitoring')

// Data live monitoring nyata dari backend hari ini
const liveMonitoringMadin = computed(() => summary.value?.liveMonitoringMadin || [])

const monitoringProgressPct = computed(() => {
  const totalKelas = Number(summary.value?.totalKelasMadin || 0)
  if (totalKelas <= 0) return 0
  return Math.min(100, Math.round((liveMonitoringMadin.value.length / totalKelas) * 100))
})

const navigateToPresensiGuru = (item) => {
  router.push({
    path: '/modules/absensi/madin',
    query: {
      kelas: item.kelas,
      mapel: item.mapel,
      guru: currentUserName.value,
      hari: item.hari,
    },
  })
}

const loadDashboard = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const [res, resJadwal] = await Promise.all([
      absensiService.getDashboardSummary(),
      isGuru.value ? absensiService.getJadwalPelajaran() : Promise.resolve({ data: [] }),
    ])
    summary.value = res.data
    jadwalList.value = resJadwal.data || []
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat ringkasan modul absensi.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboard()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Clean Page Header (Tanpa duplikasi tombol menu samping dan tanpa simulasi bar) -->
    <div>
      <h1 class="text-xl sm:text-2xl font-bold text-base-content">
        Dashboard Presensi &amp; Kedisiplinan
      </h1>
      <p class="text-xs sm:text-sm text-base-content/70 mt-1">
        Ringkasan pemantauan kehadiran <strong>Madrasah Diniyah</strong>, <strong>Sholat Berjamaah (QR KTS)</strong>, dan <strong>Ngaji Subuh &amp; Sore</strong>.
      </p>
    </div>

    <!-- State 1: Loading -->
    <div v-if="loading" class="p-12 text-center bg-base-100 rounded-2xl border border-base-300 space-y-3">
      <span class="loading loading-spinner loading-md text-primary"></span>
      <p class="text-sm text-base-content/75">Memuat ringkasan kehadiran santri...</p>
    </div>

    <!-- State 2: Error -->
    <div v-else-if="errorMsg" class="p-10 text-center bg-base-100 rounded-2xl border border-base-300 space-y-3" role="alert">
      <AlertCircle class="w-8 h-8 text-error mx-auto" aria-hidden="true" />
      <p class="text-sm font-semibold text-base-content">{{ errorMsg }}</p>
      <BaseButton variant="outline" size="sm" @click="loadDashboard">Muat Ulang</BaseButton>
    </div>

    <!-- State 3: Empty -->
    <BaseCard v-else-if="!summary" class="p-10 text-center">
      <p class="text-sm font-semibold text-base-content">Belum ada data ringkasan presensi yang tersedia.</p>
    </BaseCard>

    <template v-else>
      <!-- ============================================================== -->
      <!-- TAMPILAN KHUSUS PERAN: GURU / USTADZ (Simpel, 1-Click untuk Guru Sepuh) -->
      <!-- ============================================================== -->
      <div v-if="isGuru" class="space-y-4">
        <div class="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <GraduationCap class="w-6 h-6" />
              </div>
              <div>
                <span class="badge badge-success badge-sm text-white font-semibold mb-1">
                  Selamat Datang, {{ currentUserName }}
                </span>
                <h2 class="text-base sm:text-lg font-bold text-base-content">
                  Jadwal Mengajar Anda Hari Ini
                </h2>
                <p class="text-xs text-base-content/75">
                  Sistem telah menyesuaikan jadwal KBM khusus untuk Anda. Cukup klik tombol hijau di bawah untuk langsung membuka lembar absensi santri tanpa repot mencari kelas.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="item in jadwalGuruAktif"
            :key="item.id"
            class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex flex-col justify-between gap-4"
          >
            <div>
              <div class="flex items-center justify-between gap-2">
                <BaseBadge variant="primary" size="xs">{{ item.jamKe }}</BaseBadge>
                <span class="text-xs font-semibold text-base-content/60">{{ item.hari }}</span>
              </div>
              <h3 class="text-base font-bold text-base-content mt-2">{{ item.kelas }}</h3>
              <div class="text-xs text-emerald-700 dark:text-emerald-400 font-semibold mt-1 flex items-center gap-1.5">
                <BookOpen class="w-3.5 h-3.5 shrink-0" />
                <span>{{ item.mapel }}</span>
                <span v-if="item.mapel2" class="badge badge-outline badge-xs font-normal">
                  + {{ item.mapel2 }}
                </span>
              </div>
              <div class="text-xs text-base-content/65 mt-2 flex items-center gap-2">
                <Users class="w-3.5 h-3.5" />
                <span>{{ item.totalSantri }} Santri Terdaftar</span>
              </div>
            </div>

            <div class="pt-3 border-t border-base-200 flex items-center justify-between">
              <BaseBadge variant="warning" outline size="xs">Presensi Belum Disimpan</BaseBadge>
              <BaseButton
                variant="primary"
                size="sm"
                class="gap-1.5 font-bold"
                @click="navigateToPresensiGuru(item)"
              >
                <span>Buka Lembar Absen</span>
                <ChevronRight class="w-4 h-4" />
              </BaseButton>
            </div>
          </div>
        </div>
      </div>

      <!-- ============================================================== -->
      <!-- TAMPILAN KHUSUS PERAN: KEPALA MADIN / PONDOK (Live Monitoring KBM) -->
      <!-- ============================================================== -->
      <div v-else-if="isKepala" class="space-y-4">
        <!-- Toggle Tab Kepala: Monitoring vs Mengajar -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <Activity class="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 class="text-base sm:text-lg font-bold text-base-content">
              Panel Pengawasan Kepala Madrasah Diniyah
            </h2>
          </div>

          <div class="join border border-base-300 rounded-xl bg-base-100 p-0.5">
            <button
              type="button"
              class="join-item btn btn-xs"
              :class="kepalaTab === 'monitoring' ? 'btn-warning text-white' : 'btn-ghost'"
              @click="kepalaTab = 'monitoring'"
            >
              Live Monitoring KBM
            </button>
            <button
              type="button"
              class="join-item btn btn-xs"
              :class="kepalaTab === 'mengajar' ? 'btn-warning text-white' : 'btn-ghost'"
              @click="kepalaTab = 'mengajar'"
            >
              Jadwal Mengajar Saya
            </button>
          </div>
        </div>

        <template v-if="kepalaTab === 'monitoring'">
          <!-- Progress Bar Pelaporan KBM -->
          <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-xs space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <span class="font-bold text-base-content text-sm">Status Input Presensi Kelas Malam Ini</span>
                <p class="text-base-content/65">Rombongan belajar Madrasah Diniyah yang telah melaporkan presensi</p>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-mono font-bold text-emerald-600">
                  {{ liveMonitoringMadin.length }} / {{ summary.totalKelasMadin }} Terisi ({{ monitoringProgressPct }}%)
                </span>
                <BaseBadge :variant="liveMonitoringMadin.length > 0 ? 'success' : 'neutral'" size="xs">
                  {{ liveMonitoringMadin.length > 0 ? 'KBM Berlangsung' : 'Belum Ada Input Hari Ini' }}
                </BaseBadge>
              </div>
            </div>
            <progress class="progress progress-success w-full h-2.5" :value="monitoringProgressPct" max="100"></progress>
          </div>

          <!-- Tabel Live Monitoring KBM -->
          <BaseCard title="Pemantauan Kehadiran Guru & Santri Per Kelas Hari Ini" subtitle="Data realtime dari pengisian presensi oleh para dewan guru madin">
            <div class="overflow-x-auto">
              <table class="table table-xs sm:table-sm w-full">
                <thead>
                  <tr class="bg-base-200/50 text-base-content/70">
                    <th>Kelas Madin</th>
                    <th>Guru Pengampu</th>
                    <th>Mata Pelajaran</th>
                    <th class="text-center">Hadir</th>
                    <th class="text-center">Sakit</th>
                    <th class="text-center">Izin</th>
                    <th class="text-center">Alpha</th>
                    <th class="text-center">Status Laporan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-base-200">
                  <tr v-if="liveMonitoringMadin.length === 0">
                    <td colspan="8" class="text-center py-8 text-xs text-base-content/60">
                      Belum ada sesi presensi Madin yang disimpan hari ini.
                    </td>
                  </tr>
                  <tr v-for="(row, idx) in liveMonitoringMadin" :key="idx" class="hover:bg-base-200/30">
                    <td class="font-bold text-base-content">{{ row.kelas }}</td>
                    <td class="text-base-content/85">{{ row.guru }}</td>
                    <td class="text-base-content/75">{{ row.mapel }}</td>
                    <td class="text-center font-mono font-bold text-emerald-600">{{ row.hadir || '-' }}</td>
                    <td class="text-center font-mono font-bold text-sky-600">{{ row.sakit || '-' }}</td>
                    <td class="text-center font-mono font-bold text-amber-600">{{ row.izin || '-' }}</td>
                    <td class="text-center font-mono font-bold text-rose-600">{{ row.alpha || '-' }}</td>
                    <td class="text-center">
                      <span
                        v-if="row.status === 'SELESAI'"
                        class="badge badge-success badge-xs text-white font-semibold"
                      >
                        Sudah Diabsen
                      </span>
                      <span
                        v-else-if="row.status === 'SEDANG_KBM'"
                        class="badge badge-info badge-xs text-white font-semibold animate-pulse"
                      >
                        Sedang KBM
                      </span>
                      <span
                        v-else
                        class="badge badge-warning badge-xs text-white font-semibold"
                      >
                        Belum Input
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </BaseCard>
        </template>

        <template v-else>
          <!-- Tampilan Mengajar untuk Kepala (K.H. Moh. Rusydi) -->
          <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex items-center justify-between gap-4">
            <div>
              <BaseBadge variant="warning" size="xs">Kelas Mahasiswa / Khusus</BaseBadge>
              <h3 class="text-base font-bold text-base-content mt-1">Sifir Tsani - Mahasiswa (Fathul Qorib)</h3>
              <p class="text-xs text-base-content/65 mt-0.5">Malam Ahad &amp; Malam Selasa (Jam I)</p>
            </div>
            <BaseButton
              variant="primary"
              size="sm"
              class="gap-1.5"
              @click="router.push('/modules/absensi/madin?kelas=Sifir Tsani A PA&mapel=Mabadi Fiqhiyah')"
            >
              <span>Buka Absen</span>
              <ChevronRight class="w-4 h-4" />
            </BaseButton>
          </div>
        </template>
      </div>

      <!-- ============================================================== -->
      <!-- 4 Kartu Metrik Ringkasan Utama (Untuk Superadmin & Pengurus) -->
      <!-- ============================================================== -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-base-content/60 block truncate">Santri Aktif</span>
            <strong class="text-lg sm:text-xl font-black text-base-content block">{{ summary.totalSantri }} Santri</strong>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <School class="w-5 h-5" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-base-content/60 block truncate">Kelas Madin</span>
            <strong class="text-lg sm:text-xl font-black text-base-content block">{{ summary.totalKelasMadin }} Kelas</strong>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <QrCode class="w-5 h-5" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-base-content/60 block truncate">Scan Sholat QR</span>
            <strong class="text-lg sm:text-xl font-black text-base-content block">{{ summary.scanSholatCount }} Scan</strong>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex items-center gap-3.5">
          <div class="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <FileCheck2 class="w-5 h-5" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-base-content/60 block truncate">Izin Aktif</span>
            <strong class="text-lg sm:text-xl font-black text-base-content block">{{ summary.activeIzin }} Santri</strong>
          </div>
        </div>
      </div>

      <!-- Ikhtisar 3 Kegiatan Presensi Harian (Clean Informational Overview) -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <!-- 1. Madin -->
        <BaseCard>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <GraduationCap class="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 class="text-sm font-bold text-base-content">Presensi Madin</h2>
                  <p class="text-[11px] text-base-content/60">Malam Sabtu s/d Malam Kamis</p>
                </div>
              </div>
              <BaseBadge variant="primary" size="xs">Jam I &amp; II</BaseBadge>
            </div>

            <div class="grid grid-cols-3 gap-2 pt-2 border-t border-base-200 text-center text-xs">
              <div class="p-2 rounded-xl bg-base-200/60">
                <span class="text-[10px] text-base-content/60 block">Kelas Sifir</span>
                <strong class="font-mono text-sm text-base-content">{{ summary.madinStats?.kelasAktif }}</strong>
              </div>
              <div class="p-2 rounded-xl bg-base-200/60">
                <span class="text-[10px] text-base-content/60 block">Mapel Aktif</span>
                <strong class="font-mono text-sm text-base-content">{{ summary.madinStats?.mapelCount }}</strong>
              </div>
              <div class="p-2 rounded-xl bg-base-200/60">
                <span class="text-[10px] text-base-content/60 block">Dewan Guru</span>
                <strong class="font-mono text-sm text-base-content">{{ summary.totalGuru }}</strong>
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- 2. Sholat QR KTS -->
        <BaseCard>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
                  <QrCode class="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 class="text-sm font-bold text-base-content">Presensi Sholat (QR KTS)</h2>
                  <p class="text-[11px] text-base-content/60">Subuh, Maghrib, dan Isya'</p>
                </div>
              </div>
              <BaseBadge variant="secondary" size="xs">3 Sesi Wajib</BaseBadge>
            </div>

            <div class="grid grid-cols-3 gap-2 pt-2 border-t border-base-200 text-center text-xs">
              <div class="p-2 rounded-xl bg-base-200/60">
                <span class="text-[10px] text-base-content/60 block">Waktu Sholat</span>
                <strong class="font-mono text-sm text-base-content">{{ summary.sholatStats?.posAktif || 3 }}</strong>
              </div>
              <div class="p-2 rounded-xl bg-base-200/60">
                <span class="text-[10px] text-base-content/60 block">Log Scan</span>
                <strong class="font-mono text-sm text-primary">{{ summary.scanSholatCount }}</strong>
              </div>
              <div class="p-2 rounded-xl bg-base-200/60">
                <span class="text-[10px] text-base-content/60 block">Metode</span>
                <strong class="text-xs text-base-content">QR KTS</strong>
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- 3. Ngaji Subuh & Sore -->
        <BaseCard>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <BookOpen class="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 class="text-sm font-bold text-base-content">Presensi Ngaji</h2>
                  <p class="text-[11px] text-base-content/60">Kelompok Subuh &amp; Sore Terpilih</p>
                </div>
              </div>
              <BaseBadge variant="success" size="xs">Selektif</BaseBadge>
            </div>

            <div class="grid grid-cols-3 gap-2 pt-2 border-t border-base-200 text-center text-xs">
              <div class="p-2 rounded-xl bg-base-200/60">
                <span class="text-[10px] text-base-content/60 block">Subuh</span>
                <strong class="font-mono text-sm text-base-content">{{ summary.ngajiStats?.kelompokSubuh }} Klp</strong>
              </div>
              <div class="p-2 rounded-xl bg-base-200/60">
                <span class="text-[10px] text-base-content/60 block">Sore</span>
                <strong class="font-mono text-sm text-base-content">{{ summary.ngajiStats?.kelompokSore }} Klp</strong>
              </div>
              <div class="p-2 rounded-xl bg-base-200/60">
                <span class="text-[10px] text-base-content/60 block">Peserta BI</span>
                <strong class="font-mono text-sm text-base-content">{{ summary.pesertaNgajiCount }}</strong>
              </div>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Bottom Split: Jadwal 3 Waktu Sholat & Pemantauan Izin Santri -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <BaseCard title="Jadwal Pos Scan Sholat Wajib" subtitle="Tiga sesi sholat berjamaah yang dipantau dengan QR Code KTS">
          <div class="divide-y divide-base-200 pt-1">
            <div
              v-for="sh in summary.jadwalSholat"
              :key="sh.id"
              class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <div class="font-bold text-sm text-base-content flex items-center gap-1.5">
                  <Clock class="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                  <span>{{ sh.nama }}</span>
                </div>
                <div class="text-base-content/70 mt-0.5">
                  Jam Scan: <strong class="font-mono">{{ sh.jam_buka_scan }} - {{ sh.jam_tutup_scan }} WIB</strong> (Tepat waktu s/d {{ sh.batas_tepat_waktu }})
                </div>
                <div class="text-[11px] text-base-content/60 mt-0.5">
                  Pemantau: {{ (sh.pengurus_pemantau || []).join(', ') }}
                </div>
              </div>
              <BaseBadge variant="success" outline size="xs" class="self-start sm:self-center shrink-0">
                Pos Aktif
              </BaseBadge>
            </div>
          </div>
        </BaseCard>

        <BaseCard title="Pemantauan Izin Santri Aktif" subtitle="Santri yang sedang izin keluar pondok atau rawat kesehatan">
          <div v-if="!summary.perizinanAktif || summary.perizinanAktif.length === 0" class="py-8 text-center text-xs text-base-content/70">
            Tidak ada pengajuan izin santri aktif saat ini.
          </div>
          <div v-else class="divide-y divide-base-200 pt-1">
            <div
              v-for="iz in summary.perizinanAktif"
              :key="iz.id"
              class="py-3 flex items-start justify-between gap-3 text-xs"
            >
              <div class="min-w-0">
                <div class="font-bold text-sm text-base-content truncate">{{ iz.nama_santri }}</div>
                <div class="text-base-content/75 mt-0.5">{{ iz.jenis_izin }}: {{ iz.alasan }}</div>
                <div class="text-[11px] text-base-content/60 font-mono mt-0.5">
                  {{ iz.nomor_surat }} • Kembali: {{ iz.tanggal_kembali }}
                </div>
              </div>
              <BaseBadge :variant="iz.status === 'DISETUJUI' ? 'success' : 'warning'" size="xs">
                {{ iz.status }}
              </BaseBadge>
            </div>
          </div>
        </BaseCard>
      </div>
    </template>
  </div>
</template>
