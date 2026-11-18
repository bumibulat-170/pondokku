<script setup>
import { ref, onMounted } from 'vue'
import { absensiService } from '@/services/absensiService'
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
} from 'lucide-vue-next'

const loading = ref(true)
const errorMsg = ref('')
const summary = ref(null)

const loadDashboard = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await absensiService.getDashboardSummary()
    summary.value = res.data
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
    <!-- Clean Page Header (Tanpa duplikasi tombol menu di samping judul) -->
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
      <!-- 4 Kartu Metrik Ringkasan Utama -->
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
