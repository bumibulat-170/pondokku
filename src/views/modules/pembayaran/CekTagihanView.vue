<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { pembayaranService, BULAN_TAHUN_AJARAN } from '@/services/pembayaranService'
import { formatRupiah, formatDateID } from '@/utils/formatCurrency'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
  BaseModal,
} from '@/components/base'
import {
  Search,
  QrCode,
  Camera,
  CameraOff,
  RotateCcw,
  Check,
  X,
  CreditCard,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  Award,
  FileCheck2,
  Clock,
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()

const santriOptions = ref([])
const selectedSantriId = ref('')
const selectedTahunAjaran = ref('2026/2027')
const quickScanInput = ref('')

const loading = ref(false)
const errorMsg = ref('')
const feedbackMsg = ref(null)
const matrixData = ref(null)
const showMatrixModal = ref(false)

// Kamera QR KTS
const isCameraOpen = ref(false)
const currentFacingMode = ref('environment')
const cameraStatusNote = ref('')
const videoRef = ref(null)
let mediaStream = null

const tahunAjaranOptions = [
  { value: '2026/2027', label: 'Tahun Ajaran 2026/2027' },
  { value: '2025/2026', label: 'Tahun Ajaran 2025/2026' },
]

const showToast = (msg, type = 'success') => {
  feedbackMsg.value = { msg, type }
  setTimeout(() => {
    feedbackMsg.value = null
  }, 4000)
}

const getKategoriBadge = (kat) => {
  if (kat === 'VIP') return 'accent'
  if (kat === 'BIASA') return 'secondary'
  return 'primary'
}

const loadSantriOptions = async () => {
  try {
    const res = await pembayaranService.getSantriList()
    santriOptions.value = (res.data || []).map((s) => ({
      value: s.id,
      label: `${s.nomor_induk} - ${s.nama_lengkap} (${s.kelas_madin})`,
    }))
  } catch (err) {
    console.error('Gagal memuat daftar santri:', err)
  }
}

const handleCekTagihan = async (customQuery = null) => {
  const target = customQuery || quickScanInput.value.trim() || selectedSantriId.value
  if (!target) {
    errorMsg.value = 'Silakan pilih santri dari daftar atau pindai kode QR KTS terlebih dahulu.'
    return
  }

  loading.value = true
  errorMsg.value = ''
  try {
    const res = await pembayaranService.getCekTagihanMatrix(target, selectedTahunAjaran.value)
    matrixData.value = res.data
    selectedSantriId.value = res.data.santri.id
    showMatrixModal.value = true
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat status tagihan santri.'
  } finally {
    loading.value = false
  }
}

const buildWhatsAppMessage = () => {
  if (!matrixData.value) return ''
  const s = matrixData.value.santri
  const openList = matrixData.value.tagihan_belum_lunas || []
  if (openList.length === 0) {
    return `Assalamu'alaikum Wr. Wb.\nYth. Bapak/Ibu ${s.nama_wali}, alhamdulillah seluruh tagihan syahriah santri atas nama ${s.nama_santri} (NIS ${s.nomor_induk}) pada Tahun Ajaran ${matrixData.value.tahun_ajaran} sudah LUNAS. Terima kasih.\nWassalamu'alaikum Wr. Wb.`
  }
  const lines = openList
    .map((b, i) => `${i + 1}. ${b.judul_tagihan}: ${formatRupiah(b.sisa_tagihan)}`)
    .join('\n')
  return `Assalamu'alaikum Wr. Wb.\nYth. Bapak/Ibu ${s.nama_wali},\n\nKami dari Bagian Pembayaran Pondok Pesantren Qomaruddin Bungah Gresik menginformasikan rincian tagihan santri:\nNama: ${s.nama_lengkap}\nNIS: ${s.nomor_induk}\nKelas: ${s.kelas_madin}\nTahun Ajaran: ${matrixData.value.tahun_ajaran}\n\nDaftar tagihan belum lunas:\n${lines}\n\nTotal Sisa Tagihan: ${formatRupiah(matrixData.value.total_sisa_tagihan)}\n\nTerima kasih atas perhatian dan kerja samanya.\nWassalamu'alaikum Wr. Wb.`
}

const handleKirimTagihanWA = () => {
  if (!matrixData.value) return
  const s = matrixData.value.santri
  const cleanPhone = String(s.telepon_wali || '').replace(/[^0-9]/g, '')
  const intlPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone || '6285645312755'
  const text = encodeURIComponent(buildWhatsAppMessage())
  window.open(`https://wa.me/${intlPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
  showToast(`Membuka pesan pengingat WhatsApp untuk wali ${s.nama_lengkap}.`, 'success')
}

const goToPembayaranSantri = () => {
  if (!matrixData.value) return
  showMatrixModal.value = false
  router.push({
    path: '/modules/pembayaran/transaksi/bayar',
    query: { nis: matrixData.value.santri.nomor_induk },
  })
}

// Kamera Scan QR KTS
const stopCamera = () => {
  if (mediaStream) {
    mediaStream.getTracks().forEach((track) => track.stop())
    mediaStream = null
  }
  isCameraOpen.value = false
  cameraStatusNote.value = ''
}

const startCamera = async () => {
  stopCamera()
  isCameraOpen.value = true
  cameraStatusNote.value = 'Menghubungkan ke kamera perangkat...'
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraStatusNote.value = 'Perangkat tidak mendukung akses kamera langsung. Gunakan tombol uji scan atau cari manual.'
      return
    }
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: currentFacingMode.value },
      audio: false,
    })
    if (videoRef.value) {
      videoRef.value.srcObject = mediaStream
    }
    cameraStatusNote.value = `Kamera aktif (${currentFacingMode.value === 'environment' ? 'Belakang' : 'Depan'}). Arahkan QR Code KTS santri ke bingkai.`
  } catch {
    cameraStatusNote.value = 'Izin kamera tidak tersedia. Gunakan input manual atau tombol uji scan KTS.'
  }
}

const flipCamera = async () => {
  currentFacingMode.value = currentFacingMode.value === 'environment' ? 'user' : 'environment'
  if (isCameraOpen.value) await startCamera()
}

const simulateSampleScan = () => {
  const samples = ['KTS-PPQ-2026000', 'KTS-PPQ-2501', 'KTS-PPQ-1533', 'KTS-PPQ-2512']
  const picked = samples[Math.floor(Math.random() * samples.length)]
  stopCamera()
  handleCekTagihan(picked)
}

onMounted(async () => {
  await loadSantriOptions()
  if (route.query?.nis) {
    await handleCekTagihan(String(route.query.nis))
  }
})

onUnmounted(() => {
  stopCamera()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Halaman -->
    <div>
      <h1 class="text-xl sm:text-2xl font-bold text-base-content">
        Cek Tagihan Santri
      </h1>
      <p class="text-xs sm:text-sm text-base-content/70 mt-1">
        Periksa status pelunasan syahriah 12 bulan (Juli s/d Juni) dan tagihan umum santri secara instan melalui pencarian nama, NIS, atau pindai QR KTS.
      </p>
    </div>

    <!-- Notifikasi -->
    <div
      v-if="feedbackMsg"
      :class="[
        'alert rounded-xl text-sm border',
        feedbackMsg.type === 'error' ? 'alert-error border-error/30' : 'alert-success border-success/30',
      ]"
    >
      <CheckCircle2 v-if="feedbackMsg.type === 'success'" class="w-5 h-5 shrink-0" />
      <AlertCircle v-else class="w-5 h-5 shrink-0" />
      <span>{{ feedbackMsg.msg }}</span>
    </div>

    <!-- Form Pencarian Cek Tagihan (Mengacu Screenshot Cek Tagihan) -->
    <BaseCard
      title="Pencarian Status Tagihan Santri"
      subtitle="Pilih santri dari Buku Induk atau gunakan pindai QR Code KTS untuk menampilkan matriks pembayaran"
    >
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <div class="lg:col-span-3">
          <BaseSelect
            v-model="selectedTahunAjaran"
            label="Tahun Ajaran"
            :options="tahunAjaranOptions"
          />
        </div>

        <div class="lg:col-span-6">
          <BaseSelect
            v-model="selectedSantriId"
            label="Pilih Santri (NIS - Nama - Kelas)"
            placeholder="Ketik nama atau NIS santri..."
            search-placeholder="Cari nama santri atau nomor induk..."
            :options="santriOptions"
            searchable
          />
        </div>

        <div class="lg:col-span-3 flex items-center gap-2">
          <BaseButton
            variant="primary"
            size="md"
            class="flex-1"
            :loading="loading"
            @click="handleCekTagihan()"
          >
            <template #icon-left><Search class="w-4 h-4" /></template>
            Cek Tagihan
          </BaseButton>

          <BaseButton
            :variant="isCameraOpen ? 'error' : 'secondary'"
            size="md"
            title="Scan QR Code KTS"
            @click="isCameraOpen ? stopCamera() : startCamera()"
          >
            <template #icon-left>
              <CameraOff v-if="isCameraOpen" class="w-4 h-4" />
              <QrCode v-else class="w-4 h-4" />
            </template>
            Scan
          </BaseButton>
        </div>
      </div>

      <!-- Input Cepat Barcode KTS -->
      <div class="mt-4 pt-4 border-t border-base-200 flex flex-col sm:flex-row sm:items-end gap-3">
        <div class="flex-1 max-w-md">
          <BaseInput
            v-model="quickScanInput"
            size="sm"
            label="Atau Masukkan Kode QR KTS / NIS Langsung"
            placeholder="Contoh: KTS-PPQ-2501 lalu tekan Enter"
            @keyup.enter="handleCekTagihan()"
          >
            <template #icon-left><QrCode class="w-4 h-4" /></template>
          </BaseInput>
        </div>
        <BaseButton variant="outline" size="sm" @click="simulateSampleScan">
          <template #icon-left><FileCheck2 class="w-4 h-4" /></template>
          Uji Cek Contoh Santri
        </BaseButton>
      </div>

      <!-- Area Kamera Pemindai QR KTS -->
      <div
        v-if="isCameraOpen"
        class="mt-4 p-4 rounded-xl bg-base-200/70 border border-base-300 flex flex-col sm:flex-row items-center gap-4"
      >
        <div class="relative w-full sm:w-64 h-44 rounded-xl overflow-hidden bg-neutral flex items-center justify-center border border-base-300 shrink-0">
          <video ref="videoRef" autoplay playsinline muted class="w-full h-full object-cover"></video>
          <div class="absolute inset-4 border-2 border-dashed border-primary/80 rounded-lg pointer-events-none"></div>
        </div>
        <div class="flex-1 space-y-3 text-xs">
          <div class="font-bold text-sm text-base-content">Pemindai Kamera QR KTS</div>
          <p class="text-base-content/75">{{ cameraStatusNote }}</p>
          <div class="flex flex-wrap gap-2">
            <BaseButton variant="outline" size="xs" @click="flipCamera">
              <template #icon-left><RotateCcw class="w-3.5 h-3.5" /></template>
              Putar Kamera
            </BaseButton>
            <BaseButton variant="primary" size="xs" @click="simulateSampleScan">
              Uji Scan KTS Santri
            </BaseButton>
            <BaseButton variant="ghost" size="xs" @click="stopCamera">Tutup Kamera</BaseButton>
          </div>
        </div>
      </div>

      <div v-if="errorMsg" class="mt-4 alert alert-warning rounded-xl text-xs border border-warning/40">
        <AlertCircle class="w-4 h-4 shrink-0" />
        <span>{{ errorMsg }}</span>
      </div>
    </BaseCard>

    <!-- Preview Ringkas Inline jika sudah pernah dicek -->
    <BaseCard
      v-if="matrixData"
      :title="`${matrixData.santri.nomor_induk} - ${matrixData.santri.nama_lengkap}`"
      :subtitle="`Tahun Ajaran ${matrixData.tahun_ajaran} | ${matrixData.santri.kelas_madin} | ${matrixData.santri.kamar_pondok}`"
    >
      <template #header-action>
        <div class="flex items-center gap-2">
          <BaseBadge :variant="getKategoriBadge(matrixData.santri.kategori_santri)" size="sm">
            Kategori {{ matrixData.santri.kategori_santri }}
          </BaseBadge>
          <BaseButton variant="outline" size="xs" @click="showMatrixModal = true">
            Buka Tampilan Penuh
          </BaseButton>
        </div>
      </template>

      <div class="space-y-5">
        <!-- Info Keringanan Aktif -->
        <div
          v-if="matrixData.keringanan_aktif"
          class="p-3 rounded-xl bg-success/10 border border-success/30 flex items-center justify-between text-xs"
        >
          <div class="flex items-center gap-2 font-semibold text-success">
            <Award class="w-4 h-4 shrink-0" />
            <span>
              Penerima {{ matrixData.keringanan_aktif.jenis_program }}
              ({{
                matrixData.keringanan_aktif.tipe_potongan === 'PERSEN'
                  ? `Diskon ${matrixData.keringanan_aktif.nilai_potongan}%`
                  : `Diskon ${formatRupiah(matrixData.keringanan_aktif.nilai_potongan)}`
              }})
            </span>
          </div>
          <BaseBadge variant="success" size="xs">Aktif</BaseBadge>
        </div>

        <!-- MATRIKS BULANAN 12 BULAN (Jul - Jun) -->
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-base-content/75">
              BULANAN (TAHUN AJARAN {{ matrixData.tahun_ajaran }})
            </h3>
            <div class="flex items-center gap-3 text-[11px] text-base-content/70">
              <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-success inline-block"></span> Lunas</span>
              <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-warning inline-block"></span> Cicilan</span>
              <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-error inline-block"></span> Belum Lunas</span>
              <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-base-300 inline-block"></span> Belum Terbit</span>
            </div>
          </div>

          <div class="overflow-x-auto rounded-xl border border-base-300">
            <table class="table table-sm w-full text-xs text-center">
              <thead class="bg-base-200 text-base-content font-bold border-b border-base-300">
                <tr>
                  <th class="text-left px-4 py-3 min-w-[180px]">Tipe Pembayaran</th>
                  <th v-for="b in BULAN_TAHUN_AJARAN" :key="b.key" class="px-2 py-3 w-12">
                    {{ b.key }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in matrixData.bulanan_rows" :key="row.tipe_pembayaran">
                  <td class="text-left px-4 py-3 font-bold text-base-content">
                    {{ row.tipe_pembayaran }}
                  </td>
                  <td v-for="cell in row.months" :key="cell.key" class="p-1.5">
                    <div
                      :title="`${cell.label}: ${cell.status === 'LUNAS' ? 'Lunas' : cell.status === 'CICILAN' ? 'Cicilan (Sisa ' + formatRupiah(cell.sisa_tagihan) + ')' : cell.status === 'BELUM_LUNAS' ? 'Belum Lunas (' + formatRupiah(cell.sisa_tagihan) + ')' : 'Belum Terbit'}`"
                      :class="[
                        'h-9 rounded-lg flex items-center justify-center font-bold transition-transform hover:scale-105',
                        cell.status === 'LUNAS'
                          ? 'bg-success text-success-content'
                          : cell.status === 'CICILAN'
                          ? 'bg-warning text-warning-content'
                          : cell.status === 'BELUM_LUNAS'
                          ? 'bg-error text-error-content'
                          : 'bg-base-200 text-base-content/40 border border-base-300',
                      ]"
                    >
                      <Check v-if="cell.status === 'LUNAS'" class="w-4 h-4 stroke-[3]" />
                      <Clock v-else-if="cell.status === 'CICILAN'" class="w-4 h-4" />
                      <X v-else-if="cell.status === 'BELUM_LUNAS'" class="w-4 h-4 stroke-[3]" />
                      <span v-else class="text-[10px]">-</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- TAGIHAN UMUM / NON-BULANAN -->
        <div v-if="matrixData.tagihan_umum.length > 0" class="space-y-2">
          <h3 class="text-xs font-extrabold uppercase tracking-wider text-base-content/75">
            PEMBAYARAN UMUM / INSIDENTAL
          </h3>
          <div class="overflow-x-auto rounded-xl border border-base-300">
            <table class="table table-sm w-full text-xs">
              <thead class="bg-base-200 text-base-content font-bold border-b border-base-300">
                <tr>
                  <th class="px-4 py-2.5">Tipe Pembayaran</th>
                  <th class="px-4 py-2.5 text-right">Tagihan</th>
                  <th class="px-4 py-2.5 text-right">Terbayar</th>
                  <th class="px-4 py-2.5 text-right">Sisa Tagihan</th>
                  <th class="px-4 py-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="umum in matrixData.tagihan_umum" :key="umum.id" class="border-b border-base-200">
                  <td class="px-4 py-2.5 font-semibold text-base-content">
                    {{ umum.judul_tagihan }}
                    <div class="text-[10px] text-base-content/55">Jatuh tempo: {{ formatDateID(umum.jatuh_tempo) }}</div>
                  </td>
                  <td class="px-4 py-2.5 text-right font-mono">{{ formatRupiah(umum.nominal_tagihan) }}</td>
                  <td class="px-4 py-2.5 text-right font-mono text-success">{{ formatRupiah(umum.nominal_terbayar) }}</td>
                  <td class="px-4 py-2.5 text-right font-mono font-bold text-error">{{ formatRupiah(umum.sisa_tagihan) }}</td>
                  <td class="px-4 py-2.5 text-center">
                    <BaseBadge :variant="umum.status === 'LUNAS' ? 'success' : 'error'" size="xs">
                      {{ umum.status === 'LUNAS' ? 'Lunas' : 'Belum Lunas' }}
                    </BaseBadge>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Ringkasan & Aksi -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-base-200">
          <div class="text-xs">
            <span class="text-base-content/65">Total Sisa Tagihan Santri: </span>
            <strong
              class="text-lg font-mono font-extrabold tabular-nums ml-1"
              :class="matrixData.total_sisa_tagihan > 0 ? 'text-error' : 'text-success'"
            >
              {{ formatRupiah(matrixData.total_sisa_tagihan) }}
            </strong>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <BaseButton variant="success" size="sm" @click="handleKirimTagihanWA">
              <template #icon-left><MessageCircle class="w-4 h-4" /></template>
              Kirim Tagihan (WA)
            </BaseButton>
            <BaseButton
              v-if="matrixData.total_sisa_tagihan > 0"
              variant="primary"
              size="sm"
              @click="goToPembayaranSantri"
            >
              <template #icon-left><CreditCard class="w-4 h-4" /></template>
              Lanjut Pembayaran Santri
            </BaseButton>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Modal Pop-Up Ringkasan Cek Tagihan (Seperti Screenshot 3) -->
    <BaseModal
      v-model="showMatrixModal"
      :title="matrixData ? `${matrixData.santri.nomor_induk} - ${matrixData.santri.nama_lengkap} (${matrixData.santri.kelas_madin})` : 'Status Tagihan Santri'"
      max-width="4xl"
    >
      <div v-if="matrixData" class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-base-200">
          <div class="text-sm">
            Tahun Ajaran: <strong class="text-base-content">{{ matrixData.tahun_ajaran }}</strong>
          </div>
          <div class="flex items-center gap-2">
            <BaseBadge :variant="getKategoriBadge(matrixData.santri.kategori_santri)" size="sm">
              {{ matrixData.santri.kategori_santri }}
            </BaseBadge>
            <span class="text-xs text-base-content/65">Wali: <strong>{{ matrixData.santri.nama_wali }}</strong></span>
          </div>
        </div>

        <!-- BULANAN Matrix -->
        <div class="space-y-2">
          <div class="text-xs font-extrabold uppercase text-base-content/80">BULANAN</div>
          <div class="overflow-x-auto rounded-xl border border-base-300">
            <table class="table table-sm w-full text-xs text-center">
              <thead class="bg-base-200 font-bold border-b border-base-300">
                <tr>
                  <th class="text-left px-3 py-2.5 min-w-[160px]">Tipe Pembayaran</th>
                  <th v-for="b in BULAN_TAHUN_AJARAN" :key="'m-' + b.key" class="px-1.5 py-2.5 w-11">
                    {{ b.key }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in matrixData.bulanan_rows" :key="'mr-' + row.tipe_pembayaran">
                  <td class="text-left px-3 py-2.5 font-bold">{{ row.tipe_pembayaran }}</td>
                  <td v-for="cell in row.months" :key="'mc-' + cell.key" class="p-1">
                    <div
                      :class="[
                        'h-8 rounded-md flex items-center justify-center font-bold',
                        cell.status === 'LUNAS'
                          ? 'bg-success text-success-content'
                          : cell.status === 'CICILAN'
                          ? 'bg-warning text-warning-content'
                          : cell.status === 'BELUM_LUNAS'
                          ? 'bg-error text-error-content'
                          : 'bg-base-200 text-base-content/40',
                      ]"
                    >
                      <Check v-if="cell.status === 'LUNAS'" class="w-4 h-4 stroke-[3]" />
                      <Clock v-else-if="cell.status === 'CICILAN'" class="w-3.5 h-3.5" />
                      <X v-else-if="cell.status === 'BELUM_LUNAS'" class="w-4 h-4 stroke-[3]" />
                      <span v-else class="text-[10px]">-</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-between p-3.5 rounded-xl bg-base-200/70 border border-base-300 text-xs">
          <span>Total Sisa Tagihan Belum Lunas:</span>
          <strong
            class="text-base font-mono font-extrabold tabular-nums"
            :class="matrixData.total_sisa_tagihan > 0 ? 'text-error' : 'text-success'"
          >
            {{ formatRupiah(matrixData.total_sisa_tagihan) }}
          </strong>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="success" size="sm" @click="handleKirimTagihanWA">
          <template #icon-left><MessageCircle class="w-4 h-4" /></template>
          Kirim Tagihan
        </BaseButton>
        <BaseButton
          v-if="matrixData?.total_sisa_tagihan > 0"
          variant="primary"
          size="sm"
          @click="goToPembayaranSantri"
        >
          <template #icon-left><CreditCard class="w-4 h-4" /></template>
          Bayar Sekarang
        </BaseButton>
        <BaseButton variant="outline" size="sm" @click="showMatrixModal = false">
          Tutup
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
