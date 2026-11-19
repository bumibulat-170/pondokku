<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { pembayaranService, METODE_BAYAR_OPTIONS } from '@/services/pembayaranService'
import { useAuthStore } from '@/stores/authStore'
import { formatRupiah, formatDateID, formatDateLongID, terbilangRupiah } from '@/utils/formatCurrency'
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
  CheckCircle2,
  AlertCircle,
  Printer,
  Receipt,
  Wallet,
  CreditCard,
  User,
  Award,
  Check,
  Banknote,
  Building2,
} from 'lucide-vue-next'

const route = useRoute()
const authStore = useAuthStore()

// Referensi santri untuk pencarian cepat
const santriOptions = ref([])
const selectedSantriId = ref('')
const quickScanInput = ref('')

// Profil keuangan santri aktif
const loadingProfile = ref(false)
const profileError = ref('')
const profile = ref(null)

// Pilihan tagihan & nominal bayar (mendukung cicilan sebagian)
const selectedBillsMap = ref({}) // { [tagihanId]: { checked: boolean, nominal_bayar: number } }

// Form checkout kasir
const metodePembayaran = ref('TUNAI')
const uangDiterima = ref(0)
const referensiBank = ref('')
const catatanKasir = ref('')
const processingPayment = ref(false)
const feedbackMsg = ref(null)

// Kamera QR KTS (depan/belakang)
const isCameraOpen = ref(false)
const currentFacingMode = ref('environment')
const cameraStatusNote = ref('')
const videoRef = ref(null)
let mediaStream = null

// Modal Kwitansi Resmi
const showKwitansiModal = ref(false)
const activeKwitansi = ref(null)

const kasirAktifNama = computed(
  () => authStore.user?.name || authStore.userName || 'Petugas Kasir Pondok'
)

const showToast = (msg, type = 'success') => {
  feedbackMsg.value = { msg, type }
  setTimeout(() => {
    feedbackMsg.value = null
  }, 4500)
}

const getKategoriBadge = (kat) => {
  if (kat === 'VIP') return 'accent'
  if (kat === 'BIASA') return 'secondary'
  return 'primary'
}

const getStatusBadge = (st) => {
  if (st === 'LUNAS') return 'success'
  if (st === 'CICILAN') return 'warning'
  return 'error'
}

const getMetodeLabel = (kode) => {
  const found = METODE_BAYAR_OPTIONS.find((m) => m.value === kode)
  return found ? found.label : kode
}

const loadSantriReferences = async () => {
  try {
    const res = await pembayaranService.getSantriList()
    const list = res.data || []
    santriOptions.value = list.map((s) => ({
      value: s.id,
      label: `${s.nomor_induk} - ${s.nama_lengkap} (${s.kategori_santri} | ${s.kelas_madin})`,
    }))
  } catch (err) {
    console.error('Gagal memuat referensi santri:', err)
  }
}

const initBillSelection = (tagihanTerbuka = []) => {
  const map = {}
  tagihanTerbuka.forEach((bill, idx) => {
    // Otomatis centang tagihan pertama agar kasir lebih cepat
    map[bill.id] = {
      checked: idx === 0,
      nominal_bayar: Number(bill.sisa_tagihan || 0),
    }
  })
  selectedBillsMap.value = map
  syncUangPas()
}

const lookupSantri = async (queryVal) => {
  const q = String(queryVal || '').trim()
  if (!q) return
  loadingProfile.value = true
  profileError.value = ''
  try {
    const res = await pembayaranService.lookupSantriKasir(q)
    profile.value = res.data
    selectedSantriId.value = res.data.santri.id
    initBillSelection(res.data.tagihan_terbuka)
    catatanKasir.value = ''
    referensiBank.value = ''
  } catch (err) {
    profileError.value = err?.message || 'Data santri tidak ditemukan.'
    profile.value = null
  } finally {
    loadingProfile.value = false
  }
}

const handleDropdownSelect = (santriId) => {
  if (santriId) {
    lookupSantri(santriId)
  }
}

const handleQuickScanSubmit = () => {
  if (!quickScanInput.value.trim()) return
  lookupSantri(quickScanInput.value.trim())
  quickScanInput.value = ''
}

// Perhitungan total yang dipilih untuk dibayar
const selectedAllocations = computed(() => {
  if (!profile.value) return []
  return (profile.value.tagihan_terbuka || [])
    .filter((b) => selectedBillsMap.value[b.id]?.checked)
    .map((b) => ({
      tagihan: b,
      tagihan_id: b.id,
      nominal_bayar: Math.min(
        Number(b.sisa_tagihan || 0),
        Math.max(0, Number(selectedBillsMap.value[b.id]?.nominal_bayar || 0))
      ),
    }))
})

const totalBayarSekarang = computed(() =>
  selectedAllocations.value.reduce((sum, item) => sum + item.nominal_bayar, 0)
)

const kembalianTunai = computed(() => {
  if (metodePembayaran.value !== 'TUNAI') return 0
  return Math.max(0, Number(uangDiterima.value || 0) - totalBayarSekarang.value)
})

const isAllSelected = computed(() => {
  const open = profile.value?.tagihan_terbuka || []
  if (open.length === 0) return false
  return open.every((b) => selectedBillsMap.value[b.id]?.checked)
})

const toggleSelectAll = () => {
  const open = profile.value?.tagihan_terbuka || []
  const targetState = !isAllSelected.value
  open.forEach((b) => {
    if (!selectedBillsMap.value[b.id]) {
      selectedBillsMap.value[b.id] = { checked: targetState, nominal_bayar: Number(b.sisa_tagihan || 0) }
    } else {
      selectedBillsMap.value[b.id].checked = targetState
    }
  })
  syncUangPas()
}

const setBillPresetAmount = (bill, ratio) => {
  if (!selectedBillsMap.value[bill.id]) return
  selectedBillsMap.value[bill.id].checked = true
  const val = ratio === 1 ? Number(bill.sisa_tagihan) : Math.round((Number(bill.sisa_tagihan) * ratio) / 1000) * 1000
  selectedBillsMap.value[bill.id].nominal_bayar = Math.max(1000, Math.min(Number(bill.sisa_tagihan), val))
  syncUangPas()
}

const syncUangPas = () => {
  uangDiterima.value = totalBayarSekarang.value
}

const addCashNominal = (delta) => {
  uangDiterima.value = Number(uangDiterima.value || 0) + delta
}

// Proses Pembayaran di Kasir
const handleProcessPayment = async () => {
  if (!profile.value || selectedAllocations.value.length === 0) {
    showToast('Pilih minimal satu tagihan yang akan dibayar.', 'error')
    return
  }
  if (totalBayarSekarang.value <= 0) {
    showToast('Nominal pembayaran harus lebih besar dari Rp 0.', 'error')
    return
  }
  if (metodePembayaran.value === 'TUNAI' && Number(uangDiterima.value) < totalBayarSekarang.value) {
    showToast('Uang tunai yang diterima kurang dari total pembayaran.', 'error')
    return
  }

  processingPayment.value = true
  try {
    const res = await pembayaranService.processPayment({
      santriId: profile.value.santri.id,
      allocations: selectedAllocations.value.map((a) => ({
        tagihan_id: a.tagihan_id,
        nominal_bayar: a.nominal_bayar,
      })),
      metodePembayaran: metodePembayaran.value,
      uangDiterima: Number(uangDiterima.value || 0),
      referensiBank: referensiBank.value,
      catatan: catatanKasir.value,
      kasirNama: kasirAktifNama.value,
    })

    activeKwitansi.value = res.data
    showKwitansiModal.value = true
    showToast(res.message, 'success')

    // Muat ulang profil santri agar sisa tagihan langsung mutakhir
    await lookupSantri(profile.value.santri.id)
  } catch (err) {
    showToast(err?.message || 'Gagal memproses transaksi pembayaran.', 'error')
  } finally {
    processingPayment.value = false
  }
}

const openReceiptPreview = (trx) => {
  activeKwitansi.value = trx
  showKwitansiModal.value = true
}

const triggerPrintKwitansi = () => {
  window.print()
}

// Manajemen Kamera Scan QR KTS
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
      cameraStatusNote.value = 'Browser tidak mendukung akses kamera langsung. Gunakan scanner barcode atau ketik kode KTS.'
      return
    }
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: currentFacingMode.value },
      audio: false,
    })
    if (videoRef.value) {
      videoRef.value.srcObject = mediaStream
    }
    cameraStatusNote.value = `Kamera aktif (${currentFacingMode.value === 'environment' ? 'Belakang' : 'Depan'}). Arahkan QR Code KTS santri ke bingkai atau gunakan simulasi scan cepat.`
  } catch (err) {
    cameraStatusNote.value = 'Akses kamera ditolak atau tidak tersedia pada perangkat ini. Anda tetap dapat mengetik NIS/KTS atau memakai tombol uji scan.'
  }
}

const flipCamera = async () => {
  currentFacingMode.value = currentFacingMode.value === 'environment' ? 'user' : 'environment'
  if (isCameraOpen.value) {
    await startCamera()
  }
}

const simulateSampleKtsScan = () => {
  const sampleCodes = ['KTS-PPQ-2026000', 'KTS-PPQ-2501', 'KTS-PPQ-1533', 'KTS-PPQ-2512']
  const picked = sampleCodes[Math.floor(Math.random() * sampleCodes.length)]
  quickScanInput.value = picked
  lookupSantri(picked)
  stopCamera()
}

onMounted(async () => {
  await loadSantriReferences()
  const initialQuery = route.query?.nis || route.query?.santri || route.query?.kts
  if (initialQuery) {
    await lookupSantri(String(initialQuery))
  }
})

onUnmounted(() => {
  stopCamera()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Halaman -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Loket Kasir Pembayaran Santri
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Pencatatan setoran syahriah, asrama, katering, dan penerbitan kwitansi resmi Pondok Pesantren Qomaruddin.
        </p>
      </div>
      <div class="flex items-center gap-2 text-xs bg-base-100 border border-base-300 px-3.5 py-2 rounded-xl">
        <Wallet class="w-4 h-4 text-primary shrink-0" />
        <span>Kasir Bertugas: <strong class="text-base-content">{{ kasirAktifNama }}</strong></span>
      </div>
    </div>

    <!-- Notifikasi Toast -->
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

    <!-- Panel Pencarian Santri & Scan KTS -->
    <BaseCard title="Identifikasi Santri" subtitle="Cari nama/NIS santri dari Buku Induk atau pindai QR Code Kartu Tanda Santri (KTS)">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <!-- Searchable Dropdown Santri -->
        <div class="lg:col-span-6">
          <BaseSelect
            v-model="selectedSantriId"
            label="Pilih Santri (Nama / NIS / Kelas)"
            placeholder="Ketik nama atau NIS santri..."
            search-placeholder="Cari nama santri atau NIS..."
            :options="santriOptions"
            searchable
            @change="handleDropdownSelect"
          />
        </div>

        <!-- Input Scan Barcode / KTS -->
        <div class="lg:col-span-4">
          <BaseInput
            v-model="quickScanInput"
            label="Scan Barcode / Kode QR KTS"
            placeholder="Contoh: KTS-PPQ-2501 atau NIS"
            @keyup.enter="handleQuickScanSubmit"
          >
            <template #icon-left>
              <QrCode class="w-4 h-4" />
            </template>
          </BaseInput>
        </div>

        <!-- Tombol Aksi Cari & Kamera -->
        <div class="lg:col-span-2 flex items-center gap-2">
          <BaseButton
            variant="primary"
            size="md"
            class="flex-1"
            :loading="loadingProfile"
            @click="handleQuickScanSubmit"
          >
            <template #icon-left>
              <Search class="w-4 h-4" />
            </template>
            Cari
          </BaseButton>

          <BaseButton
            :variant="isCameraOpen ? 'error' : 'outline'"
            size="md"
            title="Aktifkan Kamera Scan QR KTS"
            @click="isCameraOpen ? stopCamera() : startCamera()"
          >
            <template #icon-left>
              <CameraOff v-if="isCameraOpen" class="w-4 h-4" />
              <Camera v-else class="w-4 h-4" />
            </template>
          </BaseButton>
        </div>
      </div>

      <!-- Area Kamera Pemindai QR KTS -->
      <div
        v-if="isCameraOpen"
        class="mt-4 p-4 rounded-xl bg-base-200/70 border border-base-300 flex flex-col sm:flex-row items-center gap-4"
      >
        <div class="relative w-full sm:w-64 h-44 rounded-xl overflow-hidden bg-neutral flex items-center justify-center border border-base-300 shrink-0">
          <video
            ref="videoRef"
            autoplay
            playsinline
            muted
            class="w-full h-full object-cover"
          ></video>
          <div class="absolute inset-4 border-2 border-dashed border-primary/80 rounded-lg pointer-events-none"></div>
        </div>

        <div class="flex-1 space-y-3 text-xs">
          <div class="font-bold text-sm text-base-content flex items-center gap-2">
            <QrCode class="w-4 h-4 text-primary" />
            Pemindai Kamera QR KTS Loket Kasir
          </div>
          <p class="text-base-content/75 leading-relaxed">
            {{ cameraStatusNote }}
          </p>
          <div class="flex flex-wrap items-center gap-2">
            <BaseButton variant="outline" size="xs" @click="flipCamera">
              <template #icon-left><RotateCcw class="w-3.5 h-3.5" /></template>
              Putar Kamera ({{ currentFacingMode === 'environment' ? 'Belakang' : 'Depan' }})
            </BaseButton>
            <BaseButton variant="primary" size="xs" @click="simulateSampleKtsScan">
              <template #icon-left><QrCode class="w-3.5 h-3.5" /></template>
              Uji Scan KTS Santri
            </BaseButton>
            <BaseButton variant="ghost" size="xs" @click="stopCamera">
              Tutup Kamera
            </BaseButton>
          </div>
        </div>
      </div>

      <!-- Error Lookup -->
      <div
        v-if="profileError"
        class="mt-4 alert alert-warning rounded-xl text-xs border border-warning/40"
      >
        <AlertCircle class="w-4 h-4 shrink-0" />
        <span>{{ profileError }}</span>
      </div>
    </BaseCard>

    <!-- Empty Prompt saat belum memilih santri -->
    <div
      v-if="!profile && !loadingProfile"
      class="p-10 rounded-2xl bg-base-100 border border-dashed border-base-300 text-center space-y-3"
    >
      <div class="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
        <Receipt class="w-7 h-7" />
      </div>
      <div class="max-w-md mx-auto space-y-1">
        <h2 class="text-base font-bold text-base-content">Siap Menerima Pembayaran Santri</h2>
        <p class="text-xs text-base-content/70 leading-relaxed">
          Pilih santri melalui kolom pencarian di atas atau pindai QR Code KTS untuk melihat daftar tagihan terbuka, status keringanan, dan memproses pembayaran.
        </p>
      </div>
      <div class="pt-2">
        <BaseButton variant="outline" size="sm" @click="simulateSampleKtsScan">
          <template #icon-left><QrCode class="w-4 h-4" /></template>
          Muat Contoh Santri untuk Uji Loket
        </BaseButton>
      </div>
    </div>

    <!-- Workspace Transaksi Kasir (Split 2 Kolom) -->
    <div v-else-if="profile" class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <!-- Kolom Kiri (7 kolom): Profil Santri & Daftar Tagihan Terbuka -->
      <div class="xl:col-span-7 space-y-5">
        <!-- Kartu Identitas Santri -->
        <BaseCard>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="flex items-start gap-3.5">
              <div class="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <User class="w-6 h-6" />
              </div>
              <div class="space-y-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <h2 class="text-base sm:text-lg font-extrabold text-base-content">
                    {{ profile.santri.nama_lengkap }}
                  </h2>
                  <BaseBadge :variant="getKategoriBadge(profile.santri.kategori_santri)" size="sm">
                    Kategori {{ profile.santri.kategori_santri }}
                  </BaseBadge>
                </div>
                <div class="text-xs text-base-content/70 flex flex-wrap gap-x-3 gap-y-1">
                  <span>NIS: <strong class="font-mono text-base-content">{{ profile.santri.nomor_induk }}</strong></span>
                  <span>Kelas: <strong class="text-base-content">{{ profile.santri.kelas_madin }}</strong></span>
                  <span>Asrama: <strong class="text-base-content">{{ profile.santri.kamar_pondok }}</strong></span>
                  <span>Wali: <strong class="text-base-content">{{ profile.santri.nama_wali }}</strong></span>
                </div>
              </div>
            </div>

            <div class="text-left sm:text-right px-3.5 py-2.5 rounded-xl bg-base-200/70 border border-base-300 shrink-0">
              <div class="text-[11px] text-base-content/65">Total Tagihan Belum Lunas</div>
              <div
                class="text-lg font-extrabold font-mono tabular-nums"
                :class="profile.total_tunggakan > 0 ? 'text-error' : 'text-success'"
              >
                {{ formatRupiah(profile.total_tunggakan) }}
              </div>
            </div>
          </div>

          <!-- Info Keringanan / Beasiswa Aktif -->
          <div
            v-if="profile.keringanan_aktif"
            class="mt-4 p-3 rounded-xl bg-success/10 border border-success/30 flex items-center justify-between gap-3 text-xs"
          >
            <div class="flex items-center gap-2.5 text-success font-semibold">
              <Award class="w-4 h-4 shrink-0" />
              <span>
                Penerima {{ profile.keringanan_aktif.jenis_program }}
                ({{
                  profile.keringanan_aktif.tipe_potongan === 'PERSEN'
                    ? `Potongan ${profile.keringanan_aktif.nilai_potongan}%`
                    : `Potongan ${formatRupiah(profile.keringanan_aktif.nilai_potongan)}`
                }})
              </span>
            </div>
            <BaseBadge variant="success" size="xs">Aktif</BaseBadge>
          </div>
        </BaseCard>

        <!-- Daftar Tagihan Terbuka -->
        <BaseCard
          title="Tagihan Belum Lunas / Cicilan"
          subtitle="Centang tagihan yang hendak dibayar. Anda dapat mengubah nominal bayar untuk pembayaran cicilan."
        >
          <template #header-action>
            <BaseButton
              v-if="profile.tagihan_terbuka.length > 0"
              variant="outline"
              size="xs"
              @click="toggleSelectAll"
            >
              {{ isAllSelected ? 'Batal Pilih Semua' : 'Pilih Semua Tagihan' }}
            </BaseButton>
          </template>

          <!-- Semua Tagihan Lunas -->
          <div
            v-if="profile.tagihan_terbuka.length === 0"
            class="py-8 text-center space-y-2"
          >
            <CheckCircle2 class="w-10 h-10 text-success mx-auto" />
            <div class="font-bold text-sm text-base-content">Seluruh Tagihan Santri Sudah Lunas</div>
            <p class="text-xs text-base-content/65">
              Tidak ada sisa kewajiban syahriah atau biaya lainnya yang tertunggak saat ini.
            </p>
          </div>

          <!-- List Tagihan Terbuka -->
          <div v-else class="space-y-3">
            <div
              v-for="bill in profile.tagihan_terbuka"
              :key="bill.id"
              :class="[
                'p-4 rounded-xl border transition-all',
                selectedBillsMap[bill.id]?.checked
                  ? 'border-primary bg-primary/5'
                  : 'border-base-300 bg-base-100',
              ]"
            >
              <div class="flex items-start gap-3">
                <input
                  v-model="selectedBillsMap[bill.id].checked"
                  type="checkbox"
                  class="checkbox checkbox-primary checkbox-sm mt-1"
                  @change="syncUangPas"
                />

                <div class="flex-1 min-w-0 space-y-2">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div class="font-bold text-sm text-base-content">
                        {{ bill.judul_tagihan }}
                      </div>
                      <div class="text-[11px] text-base-content/60 flex flex-wrap items-center gap-2 mt-0.5">
                        <span class="font-mono">{{ bill.kode_tagihan }}</span>
                        <span>&bull;</span>
                        <span>Jatuh Tempo: {{ formatDateID(bill.jatuh_tempo) }}</span>
                        <BaseBadge :variant="getStatusBadge(bill.status)" size="xs">
                          {{ bill.status === 'CICILAN' ? 'Cicilan' : 'Belum Lunas' }}
                        </BaseBadge>
                      </div>
                    </div>

                    <div class="text-left sm:text-right shrink-0">
                      <div class="text-[11px] text-base-content/60">Sisa Tagihan</div>
                      <div class="text-sm font-extrabold font-mono text-error tabular-nums">
                        {{ formatRupiah(bill.sisa_tagihan) }}
                      </div>
                    </div>
                  </div>

                  <!-- Rincian Pos & Potongan -->
                  <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-base-content/65 pt-1 border-t border-base-200">
                    <span>Total Tagihan: <strong class="font-mono text-base-content">{{ formatRupiah(bill.nominal_tagihan) }}</strong></span>
                    <span v-if="bill.potongan_keringanan > 0" class="text-success">
                      Potongan: -{{ formatRupiah(bill.potongan_keringanan) }}
                    </span>
                    <span v-if="bill.nominal_terbayar > 0" class="text-primary">
                      Sudah Dibayar: {{ formatRupiah(bill.nominal_terbayar) }}
                    </span>
                  </div>

                  <!-- Input Nominal Bayar (Jika dicentang) -->
                  <div
                    v-if="selectedBillsMap[bill.id]?.checked"
                    class="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div class="flex items-center gap-1.5">
                      <span class="text-xs font-semibold text-base-content/80">Bayar (Rp):</span>
                      <input
                        v-model.number="selectedBillsMap[bill.id].nominal_bayar"
                        type="number"
                        :min="1000"
                        :max="bill.sisa_tagihan"
                        step="5000"
                        class="input input-bordered input-xs w-36 font-mono font-bold text-right"
                        @input="syncUangPas"
                      />
                    </div>
                    <div class="flex items-center gap-1.5">
                      <BaseButton variant="outline" size="xs" @click="setBillPresetAmount(bill, 0.5)">
                        Cicil 50%
                      </BaseButton>
                      <BaseButton variant="primary" size="xs" @click="setBillPresetAmount(bill, 1)">
                        Bayar Lunas
                      </BaseButton>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Riwayat Pembayaran Terakhir Santri Ini -->
        <BaseCard
          v-if="profile.riwayat_transaksi.length > 0"
          title="Riwayat Pembayaran Santri Ini"
          subtitle="Klik tombol Cetak untuk melihat ulang kwitansi resmi"
        >
          <div class="overflow-x-auto">
            <table class="table table-xs w-full">
              <thead>
                <tr class="text-base-content/65 border-b border-base-300">
                  <th>No. Kwitansi</th>
                  <th>Tanggal</th>
                  <th>Metode</th>
                  <th class="text-right">Nominal</th>
                  <th class="text-center">Kwitansi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="trx in profile.riwayat_transaksi.slice(0, 5)" :key="trx.id" class="border-b border-base-200">
                  <td class="font-mono font-semibold text-primary">{{ trx.no_kwitansi }}</td>
                  <td>{{ formatDateID(trx.tanggal_bayar) }}</td>
                  <td>{{ trx.metode_pembayaran }}</td>
                  <td class="text-right font-mono font-bold text-success">{{ formatRupiah(trx.total_bayar) }}</td>
                  <td class="text-center">
                    <BaseButton variant="ghost" size="xs" @click="openReceiptPreview(trx)">
                      <template #icon-left><Printer class="w-3.5 h-3.5" /></template>
                      Cetak
                    </BaseButton>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </BaseCard>
      </div>

      <!-- Kolom Kanan (5 kolom): Ringkasan Checkout & Eksekusi Pembayaran -->
      <div class="xl:col-span-5 xl:sticky xl:top-20">
        <BaseCard
          title="Ringkasan Pembayaran Loket"
          subtitle="Periksa total nominal dan metode bayar sebelum menerbitkan kwitansi"
        >
          <div class="space-y-4">
            <!-- Rincian Item Terpilih -->
            <div class="p-3.5 rounded-xl bg-base-200/70 border border-base-300 space-y-2">
              <div class="text-xs font-bold text-base-content/75 flex items-center justify-between">
                <span>Item Dipilih ({{ selectedAllocations.length }})</span>
                <span>Nominal</span>
              </div>

              <div v-if="selectedAllocations.length === 0" class="text-xs text-base-content/55 py-2">
                Belum ada tagihan yang dicentang.
              </div>

              <div v-else class="space-y-1.5 border-t border-base-300 pt-2">
                <div
                  v-for="item in selectedAllocations"
                  :key="item.tagihan_id"
                  class="flex items-start justify-between gap-2 text-xs"
                >
                  <div class="min-w-0">
                    <div class="font-medium text-base-content truncate">{{ item.tagihan.judul_tagihan }}</div>
                    <div class="text-[10px] text-base-content/60">
                      {{ item.nominal_bayar < item.tagihan.sisa_tagihan ? 'Pembayaran Cicilan' : 'Pelunasan Penuh' }}
                    </div>
                  </div>
                  <span class="font-mono font-bold text-base-content shrink-0 tabular-nums">
                    {{ formatRupiah(item.nominal_bayar) }}
                  </span>
                </div>
              </div>

              <div class="pt-2.5 mt-2 border-t border-base-300 flex items-center justify-between">
                <span class="text-sm font-bold text-base-content">Total Dibayar</span>
                <span class="text-xl font-extrabold font-mono text-primary tabular-nums">
                  {{ formatRupiah(totalBayarSekarang) }}
                </span>
              </div>
              <div v-if="totalBayarSekarang > 0" class="text-[11px] italic text-base-content/65">
                Terbilang: {{ terbilangRupiah(totalBayarSekarang) }}
              </div>
            </div>

            <!-- Pilihan Metode Pembayaran -->
            <BaseSelect
              v-model="metodePembayaran"
              label="Metode Pembayaran"
              :options="METODE_BAYAR_OPTIONS"
              required
            />

            <!-- Jika Tunai: Uang Diterima & Kembalian -->
            <div v-if="metodePembayaran === 'TUNAI'" class="space-y-2.5">
              <BaseInput
                v-model.number="uangDiterima"
                type="number"
                label="Uang Tunai Diterima (Rp)"
                placeholder="Masukkan nominal uang diterima"
                required
              >
                <template #icon-left>
                  <Banknote class="w-4 h-4" />
                </template>
              </BaseInput>

              <div class="flex flex-wrap items-center gap-1.5">
                <BaseButton variant="outline" size="xs" @click="syncUangPas">Uang Pas</BaseButton>
                <BaseButton variant="ghost" size="xs" @click="addCashNominal(50000)">+50rb</BaseButton>
                <BaseButton variant="ghost" size="xs" @click="addCashNominal(100000)">+100rb</BaseButton>
                <BaseButton variant="ghost" size="xs" @click="addCashNominal(500000)">+500rb</BaseButton>
              </div>

              <div class="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-base-200/70 border border-base-300 text-xs">
                <span class="font-semibold text-base-content/75">Uang Kembalian:</span>
                <span class="text-base font-extrabold font-mono text-success tabular-nums">
                  {{ formatRupiah(kembalianTunai) }}
                </span>
              </div>
            </div>

            <!-- Jika Non-Tunai: Referensi Transfer / VA / QRIS -->
            <div v-else>
              <BaseInput
                v-model="referensiBank"
                label="No. Referensi Transfer / Bukti Bayar"
                placeholder="Contoh: TRF-BSI-2026112001"
                hint="Kosongkan untuk generate nomor referensi otomatis"
              >
                <template #icon-left>
                  <Building2 class="w-4 h-4" />
                </template>
              </BaseInput>
            </div>

            <!-- Catatan Transaksi -->
            <BaseInput
              v-model="catatanKasir"
              label="Catatan Kasir (Opsional)"
              placeholder="Contoh: Disetorkan langsung oleh wali santri"
            />

            <!-- Tombol Proses Utama -->
            <BaseButton
              variant="primary"
              size="md"
              block
              :loading="processingPayment"
              :disabled="selectedAllocations.length === 0 || totalBayarSekarang <= 0"
              @click="handleProcessPayment"
            >
              <template #icon-left>
                <Check class="w-4 h-4" />
              </template>
              Proses Pembayaran &amp; Cetak Kwitansi
            </BaseButton>
          </div>
        </BaseCard>
      </div>
    </div>

    <!-- Modal Pratinjau & Cetak Kwitansi Resmi PP. Qomaruddin -->
    <BaseModal
      v-model="showKwitansiModal"
      title="Kwitansi Resmi Pembayaran Santri"
      max-width="3xl"
    >
      <div v-if="activeKwitansi" class="space-y-4">
        <div class="flex items-center justify-between p-3 rounded-xl bg-base-200/60 border border-base-300 text-xs no-print">
          <span class="text-base-content/75">
            Kwitansi siap dicetak pada kertas A5/A4 atau disimpan sebagai dokumen PDF.
          </span>
          <BaseButton variant="primary" size="sm" @click="triggerPrintKwitansi">
            <template #icon-left><Printer class="w-4 h-4" /></template>
            Cetak / Simpan PDF
          </BaseButton>
        </div>

        <!-- AREA CETAK KWITANSI RESMI -->
        <div
          id="printable-kwitansi-area"
          class="p-6 bg-white text-slate-800 rounded-xl border-2 border-emerald-800/30 shadow-xs text-xs space-y-5"
        >
          <!-- Kop Surat Resmi -->
          <div class="flex items-center justify-between gap-4 border-b-2 border-emerald-800 pb-3.5">
            <div class="flex items-center gap-3">
              <img
                src="/images/Logo_Qomaruddin.png"
                alt="Logo Pondok Pesantren Qomaruddin"
                class="w-12 h-12 object-contain"
              />
              <div>
                <h2 class="text-sm sm:text-base font-black text-emerald-900 tracking-wide uppercase">
                  Pondok Pesantren Qomaruddin Bungah Gresik
                </h2>
                <p class="text-[11px] text-slate-600">
                  Jl. Sampurnan No. 01 Bungah, Kabupaten Gresik, Jawa Timur 61152
                </p>
                <p class="text-[10px] text-slate-500">
                  Bagian Keuangan &amp; Administrasi Syahriah Santri
                </p>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-[10px] uppercase font-bold text-slate-500">Kwitansi Resmi</div>
              <div class="font-mono font-extrabold text-sm text-emerald-800">
                {{ activeKwitansi.no_kwitansi }}
              </div>
              <div class="text-[10px] text-slate-500">
                {{ formatDateID(activeKwitansi.tanggal_bayar, true) }}
              </div>
            </div>
          </div>

          <!-- Identitas Santri -->
          <div class="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div class="space-y-1">
              <div><span class="text-slate-500">Telah diterima dari:</span> <strong class="text-slate-900">{{ activeKwitansi.nama_santri }}</strong></div>
              <div><span class="text-slate-500">Nomor Induk (NIS):</span> <strong class="font-mono">{{ activeKwitansi.nomor_induk }}</strong></div>
              <div><span class="text-slate-500">Wali Santri:</span> <strong>{{ activeKwitansi.nama_wali || '-' }}</strong></div>
            </div>
            <div class="space-y-1">
              <div><span class="text-slate-500">Kategori Tarif:</span> <strong class="text-emerald-800">{{ activeKwitansi.kategori_santri }}</strong></div>
              <div><span class="text-slate-500">Kelas / Asrama:</span> <strong>{{ activeKwitansi.kelas_madin }}</strong></div>
              <div><span class="text-slate-500">Metode Bayar:</span> <strong>{{ getMetodeLabel(activeKwitansi.metode_pembayaran) }}</strong></div>
            </div>
          </div>

          <!-- Tabel Rincian Item Dibayar -->
          <table class="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr class="bg-emerald-800 text-white font-bold">
                <th class="border border-emerald-900 p-2 text-center w-8">No</th>
                <th class="border border-emerald-900 p-2 text-left">Uraian Pembayaran</th>
                <th class="border border-emerald-900 p-2 text-center w-24">Periode</th>
                <th class="border border-emerald-900 p-2 text-center w-20">Status</th>
                <th class="border border-emerald-900 p-2 text-right w-32">Nominal (Rp)</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, idx) in activeKwitansi.rincian_bayar"
                :key="item.tagihan_id + '-' + idx"
                :class="idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'"
              >
                <td class="border border-slate-300 p-2 text-center">{{ idx + 1 }}</td>
                <td class="border border-slate-300 p-2 font-semibold text-slate-900">
                  {{ item.judul_tagihan }}
                  <div class="text-[10px] font-mono text-slate-500">{{ item.kode_tagihan }}</div>
                </td>
                <td class="border border-slate-300 p-2 text-center">{{ item.periode_bulan }}</td>
                <td class="border border-slate-300 p-2 text-center font-bold">
                  <span :class="item.status_akhir === 'LUNAS' ? 'text-emerald-700' : 'text-amber-700'">
                    {{ item.status_akhir === 'LUNAS' ? 'LUNAS' : 'CICILAN' }}
                  </span>
                </td>
                <td class="border border-slate-300 p-2 text-right font-mono font-bold tabular-nums">
                  {{ formatRupiah(item.nominal_dibayar) }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-emerald-50 font-extrabold text-emerald-900">
                <td colspan="4" class="border border-slate-300 p-2 text-right uppercase">
                  Total Pembayaran Diterima
                </td>
                <td class="border border-slate-300 p-2 text-right font-mono text-sm tabular-nums">
                  {{ formatRupiah(activeKwitansi.total_bayar) }}
                </td>
              </tr>
            </tfoot>
          </table>

          <!-- Terbilang & Stempel -->
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
            <div>
              <div class="text-[10px] uppercase font-bold text-emerald-800">Terbilang:</div>
              <div class="font-bold italic text-slate-900 text-xs mt-0.5">
                "{{ terbilangRupiah(activeKwitansi.total_bayar) }}"
              </div>
              <div v-if="activeKwitansi.metode_pembayaran === 'TUNAI'" class="text-[10px] text-slate-600 mt-1">
                Tunai Diterima: {{ formatRupiah(activeKwitansi.uang_diterima) }} | Kembalian: {{ formatRupiah(activeKwitansi.kembalian) }}
              </div>
              <div v-else class="text-[10px] text-slate-600 mt-1">
                No. Referensi: <span class="font-mono">{{ activeKwitansi.referensi_bank }}</span>
              </div>
            </div>
            <div class="px-4 py-1.5 rounded-lg border-2 border-emerald-700 text-emerald-800 font-black tracking-widest uppercase text-xs rotate-[-2deg] shrink-0">
              SAH / DITERIMA
            </div>
          </div>

          <!-- Tanda Tangan -->
          <div class="grid grid-cols-2 gap-6 pt-3">
            <div class="text-center space-y-1">
              <p class="text-slate-600">Penyetor / Wali Santri,</p>
              <div class="h-14"></div>
              <p class="font-bold text-slate-900">( {{ activeKwitansi.nama_wali || activeKwitansi.nama_santri }} )</p>
            </div>
            <div class="text-center space-y-1">
              <p class="text-slate-600">Bungah, {{ formatDateLongID(activeKwitansi.tanggal_bayar) }}</p>
              <p class="font-semibold text-slate-800">Petugas Kasir Pondok,</p>
              <div class="h-10"></div>
              <p class="font-bold underline text-slate-900">( {{ activeKwitansi.kasir_nama }} )</p>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showKwitansiModal = false">
          Tutup
        </BaseButton>
        <BaseButton variant="primary" size="sm" @click="triggerPrintKwitansi">
          <template #icon-left><Printer class="w-4 h-4" /></template>
          Cetak Kwitansi
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
@media print {
  :deep(body *) {
    visibility: hidden;
  }
  #printable-kwitansi-area,
  #printable-kwitansi-area * {
    visibility: visible;
  }
  #printable-kwitansi-area {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    border: none !important;
    box-shadow: none !important;
  }
  .no-print {
    display: none !important;
  }
}
</style>
