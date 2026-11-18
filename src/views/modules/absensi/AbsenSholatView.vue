<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { absensiService } from '@/services/absensiService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
} from '@/components/base'
import {
  QrCode,
  Camera,
  CameraOff,
  CheckCircle2,
  AlertCircle,
  Printer,
  Clock,
  ShieldCheck,
  Smartphone,
  UserCheck,
  RotateCcw,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const selectedTanggal = ref(new Date().toISOString().split('T')[0])
const selectedWaktuSholat = ref('SUBUH')
const selectedPengurus = ref('Ust. Zainul Arifin')
const selectedPosPerangkat = ref('Laptop Pos 1 - Serambi Utama Masjid Putra')

const qrInput = ref('')
const scanning = ref(false)
const lastScannedRecord = ref(null)
const scanFeedback = ref(null)

// Kamera perangkat (HP / Laptop pengurus)
const isCameraOpen = ref(false)
const currentFacingMode = ref('environment') // 'environment' (belakang) | 'user' (depan)
const cameraMode = ref('idle') // 'idle' | 'live' | 'simulated'
const cameraNote = ref('')
const videoRef = ref(null)
let mediaStream = null

// Data & filter tabel pemantauan
const loading = ref(true)
const errorMsg = ref('')
const jadwalList = ref([])
const guruList = ref([])
const activeJadwal = ref(null)
const scanLogs = ref([])
const rosterList = ref([])

const searchQuery = ref('')
const filterGender = ref('SEMUA')
const filterStatus = ref('SEMUA')

const waktuSholatOptions = computed(() => {
  if (jadwalList.value.length > 0) {
    return jadwalList.value.map((j) => ({
      label: `${j.nama} (Scan ${j.jam_buka_scan} - ${j.jam_tutup_scan})`,
      value: j.kode,
    }))
  }
  return [
    { label: 'Sholat Subuh Berjamaah', value: 'SUBUH' },
    { label: 'Sholat Maghrib Berjamaah', value: 'MAGHRIB' },
    { label: 'Sholat Isya\' Berjamaah', value: 'ISYA' },
  ]
})

const pengurusOptions = computed(() => {
  const fromJadwal = activeJadwal.value?.pengurus_pemantau || []
  const names = new Set([
    ...fromJadwal,
    ...guruList.value.slice(0, 25).map((g) => g.nama),
  ])
  return Array.from(names).map((n) => ({ label: n, value: n }))
})

const posPerangkatOptions = [
  { label: 'Laptop Pos 1 - Serambi Utama Masjid Putra', value: 'Laptop Pos 1 - Serambi Utama Masjid Putra' },
  { label: 'HP Pos 2 - Gerbang Utara Masjid Putra', value: 'HP Pos 2 - Gerbang Utara Masjid Putra' },
  { label: 'HP Pos 3 - Musholla Utama Asrama Putri Khadijah', value: 'HP Pos 3 - Musholla Utama Asrama Putri Khadijah' },
  { label: 'Laptop Pos 4 - Musholla Komplek Aisyah Putri', value: 'Laptop Pos 4 - Musholla Komplek Aisyah Putri' },
]

const genderOptions = [
  { label: 'Putra & Putri', value: 'SEMUA' },
  { label: 'Santri Putra (PA)', value: 'L' },
  { label: 'Santri Putri (PI)', value: 'P' },
]

const statusOptions = [
  { label: 'Semua Status', value: 'SEMUA' },
  { label: 'Hadir Tepat Waktu', value: 'HADIR' },
  { label: 'Masbuq / Terlambat', value: 'MASBUQ' },
  { label: 'Belum Scan KTS', value: 'BELUM_SCAN' },
  { label: 'Izin Resmi', value: 'IZIN' },
  { label: 'Sakit', value: 'SAKIT' },
  { label: 'Alpha', value: 'ALPHA' },
]

const showFeedback = (msg, type = 'success') => {
  scanFeedback.value = { msg, type }
  setTimeout(() => {
    scanFeedback.value = null
  }, 4000)
}

const loadReferences = async () => {
  try {
    const [resJadwal, resGuru] = await Promise.all([
      absensiService.getJadwalSholat(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
    ])
    jadwalList.value = resJadwal.data || []
    guruList.value = resGuru.data || []
  } catch (err) {
    console.error('Gagal memuat referensi jadwal sholat:', err)
  }
}

const loadSession = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await absensiService.getAbsenSholatSession({
      tanggal: selectedTanggal.value,
      waktu_sholat: selectedWaktuSholat.value,
    })
    activeJadwal.value = res.data?.jadwal || null
    scanLogs.value = res.data?.logs || []
    rosterList.value = res.data?.roster || []

    if (activeJadwal.value?.pengurus_pemantau?.length > 0) {
      if (!activeJadwal.value.pengurus_pemantau.includes(selectedPengurus.value)) {
        selectedPengurus.value = activeJadwal.value.pengurus_pemantau[0]
      }
    }
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat sesi pemantauan absensi sholat.'
  } finally {
    loading.value = false
  }
}

const startCameraStream = async () => {
  cameraNote.value = ''
  if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: currentFacingMode.value },
        audio: false,
      })
      cameraMode.value = 'live'
      setTimeout(() => {
        if (videoRef.value && mediaStream) {
          videoRef.value.srcObject = mediaStream
        }
      }, 60)
    } catch {
      try {
        // Fallback untuk webcam laptop jika facingMode environment tidak ada
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        })
        cameraMode.value = 'live'
        setTimeout(() => {
          if (videoRef.value && mediaStream) {
            videoRef.value.srcObject = mediaStream
          }
        }, 60)
      } catch {
        cameraMode.value = 'simulated'
        cameraNote.value = 'Akses kamera tidak tersedia pada perangkat ini. Mode simulasi pos kamera KTS diaktifkan.'
      }
    }
  } else {
    cameraMode.value = 'simulated'
    cameraNote.value = 'Perangkat tidak memiliki modul kamera langsung. Gunakan tombol simulasi suguhkan KTS di bawah.'
  }
}

const switchCamera = async () => {
  currentFacingMode.value = currentFacingMode.value === 'environment' ? 'user' : 'environment'
  if (isCameraOpen.value) {
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop())
      mediaStream = null
    }
    await startCameraStream()
  }
}

const toggleCameraScanner = async () => {
  if (isCameraOpen.value) {
    stopCamera()
    return
  }
  isCameraOpen.value = true
  await startCameraStream()
}

const stopCamera = () => {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop())
    mediaStream = null
  }
  isCameraOpen.value = false
  cameraMode.value = 'idle'
}

const executeScan = async (codeOrNis) => {
  const targetCode = String(codeOrNis || qrInput.value || '').trim()
  if (!targetCode) return

  scanning.value = true
  try {
    const res = await absensiService.scanQrKtsSholat({
      query: targetCode,
      tanggal: selectedTanggal.value,
      waktu_sholat: selectedWaktuSholat.value,
      pengurus: selectedPengurus.value,
      pos_perangkat: selectedPosPerangkat.value,
    })
    lastScannedRecord.value = res.data
    qrInput.value = ''
    showFeedback(res.message, res.alreadyScanned ? 'warning' : 'success')
    await loadSession()
  } catch (err) {
    showFeedback(err?.message || 'Kode QR KTS tidak dikenali.', 'error')
  } finally {
    scanning.value = false
  }
}

const handleManualStatus = async (row, newStatus) => {
  try {
    await absensiService.updateStatusSholatManual({
      tanggal: selectedTanggal.value,
      waktu_sholat: selectedWaktuSholat.value,
      santri: row,
      status: newStatus,
      pengurus: selectedPengurus.value,
    })
    await loadSession()
    showFeedback(`Status sholat ${row.nama_lengkap} diperbarui menjadi ${newStatus}.`)
  } catch {
    showFeedback('Gagal memperbarui status manual.', 'error')
  }
}

const unScannedCandidates = computed(() =>
  rosterList.value.filter((r) => r.status === 'BELUM_SCAN').slice(0, 6)
)

const filteredRoster = computed(() => {
  return rosterList.value.filter((r) => {
    if (filterGender.value !== 'SEMUA' && r.jenis_kelamin !== filterGender.value) return false
    if (filterStatus.value !== 'SEMUA' && r.status !== filterStatus.value) return false
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim()
      return (
        r.nama_lengkap?.toLowerCase().includes(q) ||
        r.nomor_induk?.toLowerCase().includes(q) ||
        r.kts_code?.toLowerCase().includes(q) ||
        r.kamar_pondok?.toLowerCase().includes(q)
      )
    }
    return true
  })
})

const stats = computed(() => {
  const total = rosterList.value.length
  const hadir = rosterList.value.filter((r) => r.status === 'HADIR').length
  const masbuq = rosterList.value.filter((r) => r.status === 'MASBUQ').length
  const belum = rosterList.value.filter((r) => r.status === 'BELUM_SCAN').length
  const uzur = rosterList.value.filter((r) => r.status === 'IZIN' || r.status === 'SAKIT').length
  return { total, hadir, masbuq, belum, uzur }
})

const statusBadgeVariant = (st) => {
  if (st === 'HADIR') return 'success'
  if (st === 'MASBUQ') return 'warning'
  if (st === 'SAKIT') return 'info'
  if (st === 'IZIN') return 'secondary'
  if (st === 'ALPHA') return 'error'
  return 'neutral'
}

watch([selectedTanggal, selectedWaktuSholat], () => {
  loadSession()
})

onMounted(async () => {
  if (route.query.kts) {
    qrInput.value = String(route.query.kts)
  }
  await loadReferences()
  await loadSession()
})

onUnmounted(() => {
  stopCamera()
})
</script>

<template>
  <div class="space-y-5">
    <!-- Header -->
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex flex-wrap items-center gap-2.5">
          <QrCode class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span>Absensi Sholat Berjamaah (Scan QR KTS)</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Pemantauan khusus <strong>Sholat Subuh, Maghrib, dan Isya'</strong> menggunakan pemindaian QR Code Kartu Tanda Santri (KTS) pada perangkat pengurus.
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
          Cetak KTS (Modul Buku Induk)
        </BaseButton>

        <BaseButton
          variant="ghost"
          size="sm"
          class="min-h-[44px] sm:min-h-9 border border-base-300"
          @click="router.push('/modules/absensi/master/jadwal-sholat')"
        >
          <template #icon-left>
            <Clock class="w-4 h-4" aria-hidden="true" />
          </template>
          Jadwal Waktu Sholat
        </BaseButton>
      </div>
    </div>

    <!-- Session Setup: 3 Waktu Sholat & Pengurus Pemantau -->
    <BaseCard title="Pos Pemantauan Pengurus Pondok" subtitle="Pilih satu dari tiga waktu sholat wajib absen beserta pengurus jaga perangkat">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        <BaseInput
          v-model="selectedTanggal"
          type="date"
          label="Tanggal Sholat"
        />

        <BaseSelect
          v-model="selectedWaktuSholat"
          label="Waktu Sholat (3 Sesi Wajib)"
          :options="waktuSholatOptions"
        />

        <BaseSelect
          v-model="selectedPengurus"
          label="Pengurus Pondok Pemantau"
          :options="pengurusOptions"
        />

        <BaseSelect
          v-model="selectedPosPerangkat"
          label="Perangkat Kamera (HP / Laptop)"
          :options="posPerangkatOptions"
        />
      </div>

      <div
        v-if="activeJadwal"
        class="mt-4 pt-3 border-t border-base-200 flex flex-wrap items-center justify-between gap-2 text-xs text-base-content/80"
      >
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Buka Scan: <strong>{{ activeJadwal.jam_buka_scan }} WIB</strong></span>
          <span>Batas Tepat Waktu: <strong>{{ activeJadwal.batas_tepat_waktu }} WIB</strong></span>
          <span>Tutup Scan: <strong>{{ activeJadwal.jam_tutup_scan }} WIB</strong></span>
        </div>
        <div class="flex items-center gap-1.5 text-primary font-semibold">
          <ShieldCheck class="w-4 h-4" aria-hidden="true" />
          <span>Lokasi: {{ activeJadwal.lokasi_pos }}</span>
        </div>
      </div>
    </BaseCard>

    <!-- Feedback Alert -->
    <div
      v-if="scanFeedback"
      role="status"
      class="alert rounded-xl text-xs sm:text-sm font-semibold shadow-sm"
      :class="
        scanFeedback.type === 'success'
          ? 'alert-success text-white'
          : scanFeedback.type === 'warning'
            ? 'alert-warning text-slate-900'
            : 'alert-error text-white'
      "
    >
      <CheckCircle2 v-if="scanFeedback.type !== 'error'" class="w-4 h-4 shrink-0" aria-hidden="true" />
      <AlertCircle v-else class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ scanFeedback.msg }}</span>
    </div>

    <!-- QR Scanner Workspace + Last Scanned KTS Result -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Left: Camera & QR Scanner Terminal -->
      <BaseCard class="lg:col-span-7" title="Terminal Kamera Scan QR Code KTS" subtitle="Santri menyuguhkan QR Code KTS ke kamera HP atau laptop pengurus">
        <div class="space-y-4 pt-2">
          <!-- Camera Viewport -->
          <div class="rounded-xl border-2 border-dashed border-base-300 bg-slate-950 text-slate-100 overflow-hidden relative min-h-[220px] flex flex-col items-center justify-center p-4">
            <template v-if="isCameraOpen && cameraMode === 'live'">
              <video
                ref="videoRef"
                autoplay
                playsinline
                muted
                width="640"
                height="360"
                class="w-full max-h-64 object-cover rounded-lg"
              ></video>
              <div class="mt-2 text-xs text-teal-300 font-medium flex items-center justify-between w-full px-1">
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
                  <span>Kamera Aktif: Arahkan QR Code KTS santri</span>
                </div>
                <span class="px-2 py-0.5 rounded-md bg-teal-950/80 text-teal-300 border border-teal-500/30 text-[10px] font-mono">
                  {{ currentFacingMode === 'environment' ? 'Kamera Belakang' : 'Kamera Depan' }}
                </span>
              </div>
            </template>

            <template v-else-if="isCameraOpen && cameraMode === 'simulated'">
              <div class="w-40 h-40 rounded-2xl border-2 border-teal-400/80 flex flex-col items-center justify-center gap-2 bg-slate-900/90 p-3 text-center">
                <QrCode class="w-12 h-12 text-teal-300" aria-hidden="true" />
                <span class="text-[11px] font-mono text-teal-200">POS SCANNER SIAP</span>
              </div>
              <p class="text-xs text-slate-300 text-center mt-3 max-w-md">
                {{ cameraNote }}
              </p>
            </template>

            <template v-else>
              <Smartphone class="w-10 h-10 text-slate-400 mb-2" aria-hidden="true" />
              <p class="text-sm font-semibold text-slate-200 text-center">
                Kamera Pemindai KTS Belum Dibuka
              </p>
              <p class="text-xs text-slate-400 text-center max-w-sm mt-1">
                Klik tombol "Buka Kamera Pengurus" di bawah untuk mengaktifkan kamera HP/Laptop atau ketik kode KTS secara langsung.
              </p>
            </template>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <BaseButton
                :variant="isCameraOpen ? 'error' : 'primary'"
                size="sm"
                class="min-h-[44px]"
                @click="toggleCameraScanner"
              >
                <template #icon-left>
                  <CameraOff v-if="isCameraOpen" class="w-4 h-4" aria-hidden="true" />
                  <Camera v-else class="w-4 h-4" aria-hidden="true" />
                </template>
                {{ isCameraOpen ? 'Tutup Kamera' : 'Buka Kamera Pengurus' }}
              </BaseButton>

              <BaseButton
                v-if="isCameraOpen"
                variant="outline"
                size="sm"
                class="min-h-[44px] gap-1.5"
                title="Beralih antara kamera belakang (HP) dan kamera depan (Webcam Laptop)"
                @click="switchCamera"
              >
                <RotateCcw class="w-4 h-4" />
                <span>Putar Kamera ({{ currentFacingMode === 'environment' ? 'Belakang' : 'Depan' }})</span>
              </BaseButton>
            </div>

            <span class="text-xs text-base-content/70">
              Pos Aktif: <strong>{{ selectedPosPerangkat }}</strong>
            </span>
          </div>

          <!-- Direct Barcode / QR Input Form -->
          <form class="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5 pt-2 border-t border-base-200" @submit.prevent="executeScan()">
            <div class="flex-1">
              <BaseInput
                v-model="qrInput"
                label="Input Scanner QR / Nomor Induk KTS"
                placeholder="Contoh: KTS-PPQ-1532 atau 1532"
              />
            </div>
            <BaseButton
              type="submit"
              variant="secondary"
              size="md"
              class="min-h-[44px]"
              :loading="scanning"
            >
              <template #icon-left>
                <QrCode class="w-4 h-4" aria-hidden="true" />
              </template>
              Proses Scan KTS
            </BaseButton>
          </form>

          <!-- Quick Simulation Buttons for Frontend Testing -->
          <div v-if="unScannedCandidates.length > 0" class="pt-2 border-t border-base-200 space-y-2">
            <div class="text-xs font-semibold text-base-content/80">
              Simulasi Cepat (Klik untuk menyuguhkan KTS santri ke kamera pengurus):
            </div>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="cand in unScannedCandidates"
                :key="cand.santri_id"
                type="button"
                class="btn btn-xs min-h-[36px] btn-outline border-base-300 hover:border-primary hover:bg-primary/10 rounded-lg font-mono text-xs gap-1.5"
                @click="executeScan(cand.kts_code)"
              >
                <QrCode class="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                <span>{{ cand.kts_code }} ({{ cand.nama_lengkap.split(' ')[0] }})</span>
              </button>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Right: Latest Scanned Santri Card + Live Scan Feed -->
      <BaseCard class="lg:col-span-5" title="Hasil Verifikasi KTS Terakhir" subtitle="Identitas santri yang baru memindai QR Code KTS">
        <div class="space-y-4 pt-2">
          <div
            v-if="lastScannedRecord"
            class="p-4 rounded-xl border-2 border-primary/40 bg-primary/5 space-y-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-xl bg-primary text-white font-bold flex items-center justify-center text-sm shrink-0">
                  {{ lastScannedRecord.nama_lengkap?.slice(0, 2).toUpperCase() }}
                </div>
                <div>
                  <div class="text-xs font-mono text-primary font-bold">{{ lastScannedRecord.kts_code }}</div>
                  <h3 class="font-bold text-sm text-base-content">{{ lastScannedRecord.nama_lengkap }}</h3>
                  <p class="text-xs text-base-content/75">{{ lastScannedRecord.kelas_madin }}</p>
                </div>
              </div>
              <BaseBadge :variant="statusBadgeVariant(lastScannedRecord.status)" size="sm">
                {{ lastScannedRecord.status }}
              </BaseBadge>
            </div>

            <div class="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-base-300/60">
              <div>
                <span class="text-base-content/65 block">Waktu Scan:</span>
                <strong class="font-mono text-base-content">{{ lastScannedRecord.jam_scan }}</strong>
              </div>
              <div>
                <span class="text-base-content/65 block">Asrama / Kamar:</span>
                <strong class="text-base-content">{{ lastScannedRecord.kamar_pondok }}</strong>
              </div>
            </div>
          </div>

          <div v-else class="p-6 rounded-xl border border-dashed border-base-300 text-center space-y-1">
            <UserCheck class="w-7 h-7 text-base-content/40 mx-auto" aria-hidden="true" />
            <p class="text-xs font-semibold text-base-content">Belum ada KTS baru yang dipindai pada sesi ini</p>
            <p class="text-[11px] text-base-content/65">Gunakan kolom input QR atau tombol simulasi di sebelah kiri.</p>
          </div>

          <!-- Recent Scan Logs -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-bold text-base-content uppercase tracking-wider">
                Riwayat Scan {{ selectedWaktuSholat }} ({{ scanLogs.length }})
              </h4>
            </div>

            <div v-if="scanLogs.length === 0" class="text-xs text-base-content/65 py-4 text-center">
              Belum ada log pemindaian tercatat untuk sesi ini.
            </div>

            <div v-else class="max-h-56 overflow-y-auto divide-y divide-base-200 border border-base-300 rounded-xl">
              <div
                v-for="log in scanLogs.slice(0, 8)"
                :key="log.id"
                class="p-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <div class="min-w-0">
                  <div class="font-bold text-base-content truncate">{{ log.nama_lengkap }}</div>
                  <div class="text-[11px] text-base-content/70 font-mono">
                    {{ log.kts_code }} • {{ log.jam_scan }}
                  </div>
                </div>
                <BaseBadge :variant="statusBadgeVariant(log.status)" size="xs">
                  {{ log.status }}
                </BaseBadge>
              </div>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Stats Row -->
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100">
        <div class="text-xs text-base-content/70 font-medium">Wajib Berjamaah</div>
        <div class="text-xl font-bold text-base-content mt-0.5">{{ stats.total }}</div>
      </div>
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100">
        <div class="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Hadir Tepat Waktu</div>
        <div class="text-xl font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">{{ stats.hadir }}</div>
      </div>
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100">
        <div class="text-xs text-amber-700 dark:text-amber-400 font-medium">Masbuq</div>
        <div class="text-xl font-bold text-amber-700 dark:text-amber-400 mt-0.5">{{ stats.masbuq }}</div>
      </div>
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100">
        <div class="text-xs text-sky-700 dark:text-sky-400 font-medium">Izin / Sakit</div>
        <div class="text-xl font-bold text-sky-700 dark:text-sky-400 mt-0.5">{{ stats.uzur }}</div>
      </div>
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100 col-span-2 sm:col-span-1">
        <div class="text-xs text-rose-700 dark:text-rose-400 font-medium">Belum Scan KTS</div>
        <div class="text-xl font-bold text-rose-700 dark:text-rose-400 mt-0.5">{{ stats.belum }}</div>
      </div>
    </div>

    <!-- Roster Pemantauan Santri Mukim -->
    <BaseCard title="Daftar Pemantauan Kehadiran Sholat Santri" subtitle="Pengurus dapat memantau santri yang belum scan KTS atau mencatat uzur sakit/izin">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 pt-2">
        <BaseInput
          v-model="searchQuery"
          type="search"
          label="Cari Santri / KTS / Kamar"
          placeholder="Ketik nama, NIS, atau komplek asrama..."
        />
        <BaseSelect
          v-model="filterGender"
          label="Filter Putra / Putri"
          :options="genderOptions"
        />
        <BaseSelect
          v-model="filterStatus"
          label="Filter Status Sholat"
          :options="statusOptions"
        />
      </div>

      <!-- Loading -->
      <div v-if="loading" class="py-10 text-center space-y-2">
        <span class="loading loading-spinner loading-md text-primary"></span>
        <p class="text-sm text-base-content/75">Memuat daftar pemantauan sholat santri...</p>
      </div>

      <!-- Error -->
      <div v-else-if="errorMsg" class="py-10 text-center space-y-3">
        <AlertCircle class="w-8 h-8 text-error mx-auto" aria-hidden="true" />
        <p class="text-sm font-semibold text-base-content">{{ errorMsg }}</p>
        <BaseButton variant="outline" size="sm" @click="loadSession">Coba Lagi</BaseButton>
      </div>

      <!-- Empty -->
      <div v-else-if="filteredRoster.length === 0" class="py-10 text-center space-y-2 border border-dashed border-base-300 rounded-xl p-6">
        <p class="text-sm font-bold text-base-content">Tidak ada santri yang sesuai dengan filter pemantauan</p>
        <p class="text-xs text-base-content/70">Silakan sesuaikan filter status atau kata kunci pencarian di atas.</p>
      </div>

      <!-- Mobile Cards (< md) -->
      <div v-else class="space-y-3 md:hidden">
        <div
          v-for="row in filteredRoster"
          :key="row.santri_id"
          class="p-4 rounded-xl border border-base-300 bg-base-100 space-y-3"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="text-xs font-mono text-primary font-bold">{{ row.kts_code }}</span>
              <h3 class="font-bold text-sm text-base-content">{{ row.nama_lengkap }}</h3>
              <p class="text-xs text-base-content/70">{{ row.kamar_pondok }} • {{ row.kelas_madin }}</p>
            </div>
            <BaseBadge :variant="statusBadgeVariant(row.status)" size="sm">
              {{ row.status === 'BELUM_SCAN' ? 'BELUM SCAN' : row.status }}
            </BaseBadge>
          </div>

          <div class="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              class="btn btn-xs min-h-[40px] px-3 rounded-lg btn-primary text-white"
              @click="executeScan(row.kts_code)"
            >
              Scan KTS
            </button>
            <button
              type="button"
              class="btn btn-xs min-h-[40px] px-3 rounded-lg btn-outline border-base-300"
              @click="handleManualStatus(row, 'SAKIT')"
            >
              Sakit
            </button>
            <button
              type="button"
              class="btn btn-xs min-h-[40px] px-3 rounded-lg btn-outline border-base-300"
              @click="handleManualStatus(row, 'IZIN')"
            >
              Izin
            </button>
            <button
              type="button"
              class="btn btn-xs min-h-[40px] px-3 rounded-lg btn-outline border-base-300 text-error"
              @click="handleManualStatus(row, 'ALPHA')"
            >
              Alpha
            </button>
          </div>
        </div>
      </div>

      <!-- Desktop Table (>= md) -->
      <div v-if="!loading && !errorMsg && filteredRoster.length > 0" class="hidden md:block overflow-x-auto border border-base-300 rounded-xl">
        <table class="table table-zebra w-full text-xs">
          <thead class="bg-base-200/80 text-base-content">
            <tr>
              <th>Kode KTS</th>
              <th>Nama Santri</th>
              <th>Asrama & Kelas Madin</th>
              <th>Waktu Scan</th>
              <th>Status</th>
              <th class="text-right">Tindakan Pengurus</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in filteredRoster" :key="row.santri_id">
              <td class="font-mono font-bold text-primary">{{ row.kts_code }}</td>
              <td class="font-bold text-base-content">{{ row.nama_lengkap }}</td>
              <td>
                <div>{{ row.kamar_pondok }}</div>
                <div class="text-[11px] text-base-content/70">{{ row.kelas_madin }}</div>
              </td>
              <td class="font-mono">{{ row.jam_scan }}</td>
              <td>
                <BaseBadge :variant="statusBadgeVariant(row.status)" size="xs">
                  {{ row.status === 'BELUM_SCAN' ? 'BELUM SCAN' : row.status }}
                </BaseBadge>
              </td>
              <td class="text-right">
                <div class="inline-flex items-center gap-1">
                  <button
                    type="button"
                    class="btn btn-xs btn-primary text-white rounded-lg"
                    @click="executeScan(row.kts_code)"
                  >
                    Scan QR
                  </button>
                  <button
                    type="button"
                    class="btn btn-xs btn-ghost border border-base-300 rounded-lg"
                    @click="handleManualStatus(row, 'SAKIT')"
                  >
                    Sakit
                  </button>
                  <button
                    type="button"
                    class="btn btn-xs btn-ghost border border-base-300 rounded-lg text-error"
                    @click="handleManualStatus(row, 'ALPHA')"
                  >
                    Alpha
                  </button>
                  <button
                    type="button"
                    class="btn btn-xs btn-ghost border border-base-300 rounded-lg"
                    :title="`Cetak KTS ${row.nama_lengkap}`"
                    :aria-label="`Cetak KTS ${row.nama_lengkap}`"
                    @click="router.push({ path: '/modules/buku-induk/kts', query: { id: row.santri_id } })"
                  >
                    <Printer class="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>
