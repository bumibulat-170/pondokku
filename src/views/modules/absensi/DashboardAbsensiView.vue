<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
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
  Printer,
  School,
  Users,
  Calendar,
  CalendarCheck,
  Clock,
  AlertCircle,
} from 'lucide-vue-next'

const router = useRouter()

const loading = ref(true)
const errorMsg = ref('')
const summary = ref(null)

const masterShortcuts = [
  {
    title: 'Mata Pelajaran Madin',
    desc: '15 mapel kurikulum diniyah beserta pembagian asatidz pengampu',
    path: '/modules/absensi/master/mapel',
    icon: BookOpen,
  },
  {
    title: 'Kelas Madin (Sifir)',
    desc: 'Data kelas Sifir Awal hingga Sadis, wali kelas, dan alokasi santri',
    path: '/modules/absensi/master/kelas-madin',
    icon: School,
  },
  {
    title: 'Kelompok Belajar',
    desc: 'Kelompok halaqah ngaji subuh dan sore beserta peserta terpilih',
    path: '/modules/absensi/master/kelompok-belajar',
    icon: Users,
  },
  {
    title: 'Jadwal Pelajaran',
    desc: 'Jadwal Malam Sabtu hingga Malam Kamis (Jam I & Jam II)',
    path: '/modules/absensi/master/jadwal-pelajaran',
    icon: Calendar,
  },
  {
    title: 'Jadwal Ngaji',
    desc: 'Pengaturan waktu Ngaji Subuh & Ngaji Sore beserta pengampu',
    path: '/modules/absensi/master/jadwal-ngaji',
    icon: CalendarCheck,
  },
  {
    title: 'Jadwal Waktu Sholat',
    desc: 'Pengaturan jam scan QR KTS untuk Subuh, Maghrib, dan Isya\'',
    path: '/modules/absensi/master/jadwal-sholat',
    icon: Clock,
  },
]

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
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Pusat Operasional Presensi Pondok Pesantren
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Kelola presensi <strong>Madrasah Diniyah</strong>, <strong>Sholat Berjamaah (QR KTS)</strong>, dan <strong>Pengajian Kitab (Subuh & Sore)</strong> yang terhubung langsung dengan Buku Induk.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          class="min-h-[44px] sm:min-h-9"
          @click="router.push('/modules/buku-induk/kts')"
        >
          <template #icon-left>
            <Printer class="w-4 h-4 text-primary" aria-hidden="true" />
          </template>
          Cetak Kartu KTS
        </BaseButton>
        <BaseButton
          variant="primary"
          size="sm"
          class="min-h-[44px] sm:min-h-9"
          @click="router.push('/modules/absensi/perizinan')"
        >
          <template #icon-left>
            <FileCheck2 class="w-4 h-4" aria-hidden="true" />
          </template>
          Perizinan Santri
        </BaseButton>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="p-12 text-center bg-base-100 rounded-2xl border border-base-300 space-y-3">
      <span class="loading loading-spinner loading-md text-primary"></span>
      <p class="text-sm text-base-content/75">Memuat data operasional absensi dan master jadwal...</p>
    </div>

    <!-- Error -->
    <div v-else-if="errorMsg" class="p-10 text-center bg-base-100 rounded-2xl border border-base-300 space-y-3">
      <AlertCircle class="w-8 h-8 text-error mx-auto" aria-hidden="true" />
      <p class="text-sm font-semibold text-base-content">{{ errorMsg }}</p>
      <BaseButton variant="outline" size="sm" @click="loadDashboard">Muat Ulang</BaseButton>
    </div>

    <template v-else-if="summary">
      <!-- Focal Section: 3 Alur Presensi Utama (Varied Hierarchy: Primary QR Sholat + Madin + Ngaji) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- 1. Absen Madin -->
        <BaseCard class="lg:col-span-4 flex flex-col justify-between" title="1. Absen Madin" subtitle="Oleh Guru Pengampu per Mata Pelajaran">
          <div class="space-y-3 pt-2 text-xs text-base-content/80">
            <p class="leading-relaxed">
              Presensi kelas malam (Malam Sabtu s/d Malam Kamis, Jam I & Jam II) sesuai pembagian mata pelajaran dan wali kelas Sifir.
            </p>
            <div class="grid grid-cols-2 gap-2 p-3 rounded-xl bg-base-200/70 border border-base-300">
              <div>
                <span class="text-[11px] text-base-content/65 block">Kelas Sifir</span>
                <strong class="text-base font-bold text-base-content">{{ summary.madinStats?.kelasAktif }} Kelas</strong>
              </div>
              <div>
                <span class="text-[11px] text-base-content/65 block">Mata Pelajaran</span>
                <strong class="text-base font-bold text-base-content">{{ summary.madinStats?.mapelCount }} Mapel</strong>
              </div>
            </div>
          </div>
          <div class="pt-4 mt-4 border-t border-base-200">
            <BaseButton variant="primary" size="sm" block class="min-h-[44px]" @click="router.push('/modules/absensi/madin')">
              <template #icon-left>
                <GraduationCap class="w-4 h-4" aria-hidden="true" />
              </template>
              Buka Absen Madin
            </BaseButton>
          </div>
        </BaseCard>

        <!-- 2. Absen Sholat (QR Code KTS) -->
        <BaseCard class="lg:col-span-4 flex flex-col justify-between" title="2. Absen Sholat (QR KTS)" subtitle="Pemantauan Subuh, Maghrib, dan Isya'">
          <div class="space-y-3 pt-2 text-xs text-base-content/80">
            <p class="leading-relaxed">
              Santri menyuguhkan QR Code Kartu Tanda Santri (KTS) ke kamera HP atau laptop yang disiapkan pengurus pondok di pos masjid.
            </p>
            <div class="grid grid-cols-2 gap-2 p-3 rounded-xl bg-base-200/70 border border-base-300">
              <div>
                <span class="text-[11px] text-base-content/65 block">Waktu Diabsen</span>
                <strong class="text-base font-bold text-base-content">3 Sholat</strong>
              </div>
              <div>
                <span class="text-[11px] text-base-content/65 block">Scan Tercatat</span>
                <strong class="text-base font-bold text-primary">{{ summary.scanSholatCount }} Scan</strong>
              </div>
            </div>
          </div>
          <div class="pt-4 mt-4 border-t border-base-200">
            <BaseButton variant="secondary" size="sm" block class="min-h-[44px]" @click="router.push('/modules/absensi/sholat')">
              <template #icon-left>
                <QrCode class="w-4 h-4" aria-hidden="true" />
              </template>
              Buka Scanner Sholat
            </BaseButton>
          </div>
        </BaseCard>

        <!-- 3. Absen Ngaji (Subuh & Sore) -->
        <BaseCard class="lg:col-span-4 flex flex-col justify-between" title="3. Absen Ngaji" subtitle="Ngaji Subuh & Ngaji Sore Terpilih">
          <div class="space-y-3 pt-2 text-xs text-base-content/80">
            <p class="leading-relaxed">
              Khusus santri yang terdaftar pada kelompok halaqah Subuh dan Sore bersama ustadz/ustadzah pengampu dari Buku Induk.
            </p>
            <div class="grid grid-cols-2 gap-2 p-3 rounded-xl bg-base-200/70 border border-base-300">
              <div>
                <span class="text-[11px] text-base-content/65 block">Kelompok Aktif</span>
                <strong class="text-base font-bold text-base-content">{{ summary.totalKelompokNgaji }} Halaqah</strong>
              </div>
              <div>
                <span class="text-[11px] text-base-content/65 block">Santri Peserta</span>
                <strong class="text-base font-bold text-base-content">{{ summary.pesertaNgajiCount }} Santri</strong>
              </div>
            </div>
          </div>
          <div class="pt-4 mt-4 border-t border-base-200">
            <BaseButton variant="outline" size="sm" block class="min-h-[44px]" @click="router.push('/modules/absensi/ngaji')">
              <template #icon-left>
                <BookOpen class="w-4 h-4 text-primary" aria-hidden="true" />
              </template>
              Buka Absen Ngaji
            </BaseButton>
          </div>
        </BaseCard>
      </div>

      <!-- Master Data Absensi Directory (6 Menu Master) -->
      <BaseCard title="Kelola Data Master & Jadwal Absensi" subtitle="Seluruh data kelas madin, kelompok belajar, mata pelajaran, dan jadwal dikelola terpusat pada modul ini">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
          <button
            v-for="item in masterShortcuts"
            :key="item.path"
            type="button"
            class="text-left p-4 rounded-xl border border-base-300 bg-base-100 hover:border-primary hover:bg-base-200/50 transition-colors flex items-start gap-3.5"
            @click="router.push(item.path)"
          >
            <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <component :is="item.icon" class="w-5 h-5" aria-hidden="true" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-sm text-base-content">{{ item.title }}</h3>
              <p class="text-xs text-base-content/70 mt-0.5 leading-relaxed">{{ item.desc }}</p>
            </div>
          </button>
        </div>
      </BaseCard>

      <!-- Bottom Split: Jadwal 3 Waktu Sholat & Perizinan Santri -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <BaseCard title="Jadwal Pos Scan Sholat Wajib" subtitle="Tiga sesi sholat berjamaah yang dipantau dengan QR Code KTS">
          <div class="divide-y divide-base-200 pt-1">
            <div
              v-for="sh in summary.jadwalSholat"
              :key="sh.id"
              class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <div class="font-bold text-sm text-base-content">{{ sh.nama }}</div>
                <div class="text-base-content/70 mt-0.5">
                  Scan: <strong class="font-mono">{{ sh.jam_buka_scan }} - {{ sh.jam_tutup_scan }} WIB</strong> (Batas Tepat: {{ sh.batas_tepat_waktu }})
                </div>
                <div class="text-[11px] text-base-content/65 mt-0.5">
                  Pemantau: {{ (sh.pengurus_pemantau || []).join(', ') }}
                </div>
              </div>
              <BaseButton variant="ghost" size="xs" class="border border-base-300 self-start sm:self-center" @click="router.push('/modules/absensi/sholat')">
                Buka Pos
              </BaseButton>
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
                <div class="text-[11px] text-base-content/65 font-mono mt-0.5">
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
