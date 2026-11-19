<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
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
  QrCode,
  CameraOff,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Printer,
  User,
  Award,
  Check,
  Banknote,
  Building2,
  Plus,
  Trash2,
  FileCheck2,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// Section 1: Pilih Santri
const selectedTahunAjaran = ref('2026/2027')
const selectedSemester = ref('SEMUA')
const santriOptions = ref([])
const selectedSantriId = ref('')
const quickScanInput = ref('')

const tahunAjaranOptions = [
  { value: '2026/2027', label: '2026/2027' },
  { value: '2025/2026', label: '2025/2026' },
]

const semesterOptions = [
  { value: 'SEMUA', label: 'Semua Semester' },
  { value: '1', label: 'Semester 1 (Ganjil)' },
  { value: '2', label: 'Semester 2 (Genap)' },
]

// Profil & Tagihan santri aktif
const loadingProfile = ref(false)
const profileError = ref('')
const profile = ref(null)

// Section 2: Daftar item di tabel "PEMBAYARAN SEKARANG"
const paymentCart = ref([]) // [{ tagihan, nominal_bayar, keterangan }]
const selectedTagihanToAdd = ref('')

// Section 3: Form Lakukan Pembayaran
const metodePembayaran = ref('TUNAI')
const uangDiterima = ref(0)
const referensiBank = ref('')
const catatanUmum = ref('')
const processingPayment = ref(false)
const feedbackMsg = ref(null)

// Kamera QR KTS
const isCameraOpen = ref(false)
const currentFacingMode = ref('environment')
const cameraStatusNote = ref('')
const videoRef = ref(null)
let mediaStream = null

// Modal Bukti Pembayaran Resmi
const showBuktiModal = ref(false)
const activeBukti = ref(null)

const petugasAktifNama = computed(
  () => authStore.user?.name || authStore.userName || 'Petugas Pembayaran Pondok'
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

const getMetodeLabel = (kode) => {
  const found = METODE_BAYAR_OPTIONS.find((m) => m.value === kode)
  return found ? found.label : kode
}

const loadSantriReferences = async () => {
  try {
    const res = await pembayaranService.getSantriList()
    santriOptions.value = (res.data || []).map((s) => ({
      value: s.id,
      label: `${s.nomor_induk} - ${s.nama_lengkap} (${s.kategori_santri} | ${s.kelas_madin})`,
    }))
  } catch (err) {
    console.error('Gagal memuat daftar santri:', err)
  }
}

// Filter tagihan terbuka berdasarkan semester terpilih
const availableOpenBills = computed(() => {
  if (!profile.value) return []
  return (profile.value.tagihan_terbuka || []).filter((b) => {
    if (selectedSemester.value !== 'SEMUA' && b.semester && b.semester !== selectedSemester.value) {
      return false
    }
    return true
  })
})

const tagihanDropdownOptions = computed(() => {
  const inCartIds = new Set(paymentCart.value.map((item) => item.tagihan.id))
  return availableOpenBills.value
    .filter((b) => !inCartIds.has(b.id))
    .map((b) => ({
      value: b.id,
      label: `${b.judul_tagihan} - Sisa ${formatRupiah(b.sisa_tagihan)}`,
    }))
})

const totalNominalBayar = computed(() =>
  paymentCart.value.reduce((sum, item) => sum + Math.max(0, Number(item.nominal_bayar || 0)), 0)
)

const kembalianTunai = computed(() => {
  if (metodePembayaran.value !== 'TUNAI') return 0
  return Math.max(0, Number(uangDiterima.value || 0) - totalNominalBayar.value)
})

const syncUangPas = () => {
  uangDiterima.value = totalNominalBayar.value
}

const addCashNominal = (delta) => {
  uangDiterima.value = Number(uangDiterima.value || 0) + delta
}

const lookupSantri = async (queryVal) => {
  const q = String(queryVal || '').trim()
  if (!q) return
  loadingProfile.value = true
  profileError.value = ''
  try {
    const res = await pembayaranService.lookupSantriPembayaran(q)
    profile.value = res.data
    selectedSantriId.value = res.data.santri.id

    // Masukkan otomatis tagihan terbuka pertama ke tabel Pembayaran Sekarang
    const firstBill = (res.data.tagihan_terbuka || [])[0]
    if (firstBill) {
      paymentCart.value = [
        {
          tagihan: firstBill,
          nominal_bayar: Number(firstBill.sisa_tagihan || 0),
          keterangan: firstBill.status === 'CICILAN' ? 'Pelunasan sisa cicilan' : 'Pelunasan penuh',
        },
      ]
    } else {
      paymentCart.value = []
    }
    selectedTagihanToAdd.value = ''
    referensiBank.value = ''
    catatanUmum.value = ''
    syncUangPas()
  } catch (err) {
    profileError.value = err?.message || 'Data santri tidak ditemukan.'
    profile.value = null
    paymentCart.value = []
  } finally {
    loadingProfile.value = false
  }
}

const handleDropdownSelect = (santriId) => {
  if (santriId) lookupSantri(santriId)
}

const handleRefreshProfile = () => {
  if (selectedSantriId.value) {
    lookupSantri(selectedSantriId.value)
  }
}

const handleAddTagihanToCart = () => {
  if (!selectedTagihanToAdd.value) return
  const bill = availableOpenBills.value.find((b) => b.id === selectedTagihanToAdd.value)
  if (!bill) return
  if (paymentCart.value.some((c) => c.tagihan.id === bill.id)) return

  paymentCart.value.push({
    tagihan: bill,
    nominal_bayar: Number(bill.sisa_tagihan || 0),
    keterangan: bill.status === 'CICILAN' ? 'Pelunasan sisa cicilan' : 'Pelunasan penuh',
  })
  selectedTagihanToAdd.value = ''
  syncUangPas()
}

const handleAddAllOpenBills = () => {
  const inCartIds = new Set(paymentCart.value.map((c) => c.tagihan.id))
  availableOpenBills.value.forEach((bill) => {
    if (!inCartIds.has(bill.id)) {
      paymentCart.value.push({
        tagihan: bill,
        nominal_bayar: Number(bill.sisa_tagihan || 0),
        keterangan: 'Pelunasan penuh',
      })
    }
  })
  syncUangPas()
}

const removeCartItem = (tagihanId) => {
  paymentCart.value = paymentCart.value.filter((c) => c.tagihan.id !== tagihanId)
  syncUangPas()
}

const setCartItemPreset = (cartItem, ratio) => {
  const sisa = Number(cartItem.tagihan.sisa_tagihan || 0)
  if (ratio === 1) {
    cartItem.nominal_bayar = sisa
    cartItem.keterangan = 'Pelunasan penuh'
  } else {
    cartItem.nominal_bayar = Math.max(1000, Math.round((sisa * ratio) / 5000) * 5000)
    cartItem.keterangan = 'Pembayaran cicilan sebagian'
  }
  syncUangPas()
}

const handleProcessPayment = async () => {
  if (!profile.value || paymentCart.value.length === 0) {
    showToast('Tambahkan minimal satu tipe pembayaran ke daftar Pembayaran Sekarang.', 'error')
    return
  }
  if (totalNominalBayar.value <= 0) {
    showToast('Total nominal bayar harus lebih besar dari Rp 0.', 'error')
    return
  }
  if (metodePembayaran.value === 'TUNAI' && Number(uangDiterima.value) < totalNominalBayar.value) {
    showToast('Uang tunai yang diterima kurang dari total pembayaran.', 'error')
    return
  }

  processingPayment.value = true
  try {
    const res = await pembayaranService.processPayment({
      santriId: profile.value.santri.id,
      allocations: paymentCart.value.map((item) => ({
        tagihan_id: item.tagihan.id,
        nominal_bayar: Math.min(Number(item.tagihan.sisa_tagihan), Math.max(0, Number(item.nominal_bayar || 0))),
      })),
      metodePembayaran: metodePembayaran.value,
      uangDiterima: Number(uangDiterima.value || 0),
      referensiBank: referensiBank.value,
      catatan: catatanUmum.value || paymentCart.value.map((c) => c.keterangan).join('; '),
      petugasNama: petugasAktifNama.value,
    })

    activeBukti.value = res.data
    showBuktiModal.value = true
    showToast(res.message, 'success')

    await lookupSantri(profile.value.santri.id)
  } catch (err) {
    showToast(err?.message || 'Gagal memproses pembayaran santri.', 'error')
  } finally {
    processingPayment.value = false
  }
}

const openBuktiPreview = (trx) => {
  activeBukti.value = trx
  showBuktiModal.value = true
}

const triggerPrintBukti = () => {
  window.print()
}

// Kamera QR KTS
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
      cameraStatusNote.value = 'Perangkat tidak mendukung akses kamera langsung. Gunakan tombol uji scan atau cari santri manual.'
      return
    }
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: currentFacingMode.value },
      audio: false,
    })
    if (videoRef.value) videoRef.value.srcObject = mediaStream
    cameraStatusNote.value = `Kamera aktif (${currentFacingMode.value === 'environment' ? 'Belakang' : 'Depan'}). Arahkan QR Code KTS santri ke bingkai.`
  } catch {
    cameraStatusNote.value = 'Akses kamera ditolak atau tidak tersedia. Gunakan pencarian manual atau tombol uji scan.'
  }
}

const flipCamera = async () => {
  currentFacingMode.value = currentFacingMode.value === 'environment' ? 'user' : 'environment'
  if (isCameraOpen.value) await startCamera()
}

const simulateSampleKtsScan = () => {
  const sampleCodes = ['KTS-PPQ-2026000', 'KTS-PPQ-2501', 'KTS-PPQ-1533', 'KTS-PPQ-2512']
  const picked = sampleCodes[Math.floor(Math.random() * sampleCodes.length)]
  stopCamera()
  lookupSantri(picked)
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
          Transaksi Pembayaran Santri
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Pencatatan pembayaran syahriah bulanan dan tagihan umum santri serta penerbitan bukti pembayaran resmi Pondok Pesantren Qomaruddin.
        </p>
      </div>
      <div class="flex items-center gap-2 text-xs bg-base-100 border border-base-300 px-3.5 py-2 rounded-xl">
        <User class="w-4 h-4 text-primary shrink-0" />
        <span>Petugas: <strong class="text-base-content">{{ petugasAktifNama }}</strong></span>
      </div>
    </div>

    <!-- Notifikasi Feedback -->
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

    <!-- ================================================ -->
    <!-- SECTION 1: PILIH SANTRI (Mengacu Screenshot 7) -->
    <!-- ================================================ -->
    <BaseCard title="1. Pilih Santri" subtitle="Tentukan tahun ajaran, semester, lalu pilih santri dari Buku Induk atau pindai QR Code KTS">
      <div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            v-model="selectedTahunAjaran"
            label="Tahun Ajaran"
            :options="tahunAjaranOptions"
          />
          <BaseSelect
            v-model="selectedSemester"
            label="Filter Semester"
            :options="semesterOptions"
          />
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div class="lg:col-span-9">
            <BaseSelect
              v-model="selectedSantriId"
              label="Pilih Santri (NIS - Nama - Kategori - Kelas)"
              placeholder="Ketik nama atau NIS santri..."
              search-placeholder="Cari nama santri atau NIS..."
              :options="santriOptions"
              searchable
              @change="handleDropdownSelect"
            />
          </div>

          <div class="lg:col-span-3 flex items-center gap-2">
            <BaseButton
              :variant="isCameraOpen ? 'error' : 'secondary'"
              size="md"
              class="flex-1"
              @click="isCameraOpen ? stopCamera() : startCamera()"
            >
              <template #icon-left>
                <CameraOff v-if="isCameraOpen" class="w-4 h-4" />
                <QrCode v-else class="w-4 h-4" />
              </template>
              Scan
            </BaseButton>

            <BaseButton
              variant="outline"
              size="md"
              :loading="loadingProfile"
              :disabled="!selectedSantriId"
              @click="handleRefreshProfile"
            >
              <template #icon-left><RefreshCw class="w-4 h-4" /></template>
              Refresh
            </BaseButton>
          </div>
        </div>

        <!-- Kamera QR KTS -->
        <div
          v-if="isCameraOpen"
          class="p-4 rounded-xl bg-base-200/70 border border-base-300 flex flex-col sm:flex-row items-center gap-4"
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
              <BaseButton variant="primary" size="xs" @click="simulateSampleKtsScan">
                Uji Scan KTS Santri
              </BaseButton>
              <BaseButton variant="ghost" size="xs" @click="stopCamera">Tutup Kamera</BaseButton>
            </div>
          </div>
        </div>

        <!-- Ringkasan Profil Santri Terpilih -->
        <div
          v-if="profile"
          class="p-4 rounded-xl bg-base-200/60 border border-base-300 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div class="space-y-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-extrabold text-sm sm:text-base text-base-content">
                {{ profile.santri.nama_lengkap }}
              </span>
              <BaseBadge :variant="getKategoriBadge(profile.santri.kategori_santri)" size="sm">
                Kategori {{ profile.santri.kategori_santri }}
              </BaseBadge>
              <BaseBadge v-if="profile.keringanan_aktif" variant="success" size="xs">
                <Award class="w-3 h-3 mr-1" />
                {{ profile.keringanan_aktif.jenis_program }}
              </BaseBadge>
            </div>
            <div class="text-xs text-base-content/70 flex flex-wrap gap-x-3 gap-y-1">
              <span>NIS: <strong class="font-mono text-base-content">{{ profile.santri.nomor_induk }}</strong></span>
              <span>Kelas: <strong class="text-base-content">{{ profile.santri.kelas_madin }}</strong></span>
              <span>Asrama: <strong class="text-base-content">{{ profile.santri.kamar_pondok }}</strong></span>
              <span>Wali: <strong class="text-base-content">{{ profile.santri.nama_wali }}</strong></span>
            </div>
          </div>

          <div class="flex items-center gap-3 shrink-0">
            <div class="text-right">
              <div class="text-[11px] text-base-content/60">Total Sisa Tagihan</div>
              <div
                class="text-base font-extrabold font-mono tabular-nums"
                :class="profile.total_sisa_tagihan > 0 ? 'text-error' : 'text-success'"
              >
                {{ formatRupiah(profile.total_sisa_tagihan) }}
              </div>
            </div>
            <BaseButton
              variant="outline"
              size="xs"
              @click="router.push({ path: '/modules/pembayaran/cek-tagihan', query: { nis: profile.santri.nomor_induk } })"
            >
              <template #icon-left><FileCheck2 class="w-3.5 h-3.5" /></template>
              Matriks 12 Bln
            </BaseButton>
          </div>
        </div>

        <div v-if="profileError" class="alert alert-warning rounded-xl text-xs border border-warning/40">
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>{{ profileError }}</span>
        </div>
      </div>
    </BaseCard>

    <!-- ================================================ -->
    <!-- SECTION 2: PEMBAYARAN SEKARANG (Mengacu Screenshot 7) -->
    <!-- ================================================ -->
    <BaseCard
      title="2. Pembayaran Sekarang"
      subtitle="Daftar item tagihan yang akan dibayarkan pada transaksi ini (nominal dapat disesuaikan untuk pembayaran cicilan)"
    >
      <template #header-action>
        <div v-if="profile && availableOpenBills.length > 0" class="flex items-center gap-2">
          <BaseButton variant="outline" size="xs" @click="handleAddAllOpenBills">
            <template #icon-left><Plus class="w-3.5 h-3.5" /></template>
            Masukkan Semua Tagihan ({{ availableOpenBills.length }})
          </BaseButton>
        </div>
      </template>

      <div class="overflow-x-auto rounded-xl border border-base-300">
        <table class="table table-sm w-full text-xs">
          <thead class="bg-base-200/90 text-base-content font-bold border-b border-base-300">
            <tr>
              <th class="w-10 text-center">No</th>
              <th>Tipe Pembayaran</th>
              <th class="text-right">Tagihan</th>
              <th class="text-right">Diskon</th>
              <th class="text-right">Total Tagihan</th>
              <th class="text-right w-48">Nominal Bayar</th>
              <th>Keterangan</th>
              <th class="w-12 text-center">Hapus</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="paymentCart.length === 0">
              <td colspan="8" class="py-8 text-center text-base-content/55">
                {{
                  !profile
                    ? 'Pilih santri terlebih dahulu pada bagian 1 di atas.'
                    : availableOpenBills.length === 0
                    ? 'Alhamdulillah, seluruh tagihan santri ini sudah LUNAS.'
                    : 'Belum ada item pembayaran dipilih. Tambahkan dari bagian 3 (Lakukan Pembayaran) di bawah.'
                }}
              </td>
            </tr>
            <tr
              v-for="(item, idx) in paymentCart"
              :key="item.tagihan.id"
              class="border-b border-base-200 hover:bg-base-200/40"
            >
              <td class="text-center font-mono">{{ idx + 1 }}</td>
              <td>
                <div class="font-bold text-base-content">{{ item.tagihan.judul_tagihan }}</div>
                <div class="text-[10px] text-base-content/60 font-mono">
                  {{ item.tagihan.kode_tagihan }} | Sisa: {{ formatRupiah(item.tagihan.sisa_tagihan) }}
                </div>
              </td>
              <td class="text-right font-mono tabular-nums">
                {{ formatRupiah(item.tagihan.nominal_bruto || item.tagihan.nominal_tagihan) }}
              </td>
              <td class="text-right font-mono tabular-nums text-success">
                {{ item.tagihan.potongan_keringanan > 0 ? '-' + formatRupiah(item.tagihan.potongan_keringanan) : 'Rp 0' }}
              </td>
              <td class="text-right font-mono font-bold tabular-nums">
                {{ formatRupiah(item.tagihan.sisa_tagihan) }}
              </td>
              <td class="text-right">
                <div class="flex flex-col items-end gap-1">
                  <input
                    v-model.number="item.nominal_bayar"
                    type="number"
                    :min="1000"
                    :max="item.tagihan.sisa_tagihan"
                    step="5000"
                    class="input input-bordered input-xs w-36 text-right font-mono font-bold"
                    @input="syncUangPas"
                  />
                  <div class="flex items-center gap-1">
                    <button
                      type="button"
                      class="text-[10px] text-primary hover:underline font-medium"
                      @click="setCartItemPreset(item, 0.5)"
                    >
                      50%
                    </button>
                    <span class="text-base-content/30">|</span>
                    <button
                      type="button"
                      class="text-[10px] text-success hover:underline font-semibold"
                      @click="setCartItemPreset(item, 1)"
                    >
                      Lunas
                    </button>
                  </div>
                </div>
              </td>
              <td>
                <input
                  v-model="item.keterangan"
                  type="text"
                  class="input input-bordered input-xs w-full min-w-[140px]"
                  placeholder="Keterangan singkat..."
                />
              </td>
              <td class="text-center">
                <BaseButton variant="ghost" size="xs" class="text-error" @click="removeCartItem(item.tagihan.id)">
                  <template #icon-left><Trash2 class="w-3.5 h-3.5" /></template>
                </BaseButton>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="bg-base-200/80 font-extrabold text-base-content">
              <td colspan="5" class="text-right uppercase py-3 px-4">Total Nominal Bayar</td>
              <td class="text-right font-mono text-base text-primary py-3 px-4 tabular-nums">
                {{ formatRupiah(totalNominalBayar) }}
              </td>
              <td colspan="2" class="text-[11px] font-normal italic text-base-content/65 py-3 px-4">
                {{ totalNominalBayar > 0 ? terbilangRupiah(totalNominalBayar) : '-' }}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </BaseCard>

    <!-- ================================================ -->
    <!-- SECTION 3: LAKUKAN PEMBAYARAN (Mengacu Screenshot 7) -->
    <!-- ================================================ -->
    <BaseCard
      title="3. Lakukan Pembayaran"
      subtitle="Tambahkan tipe pembayaran yang belum lunas, pilih metode bayar, lalu simpan untuk menerbitkan bukti pembayaran resmi"
    >
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Kiri: Tambah Tipe Pembayaran + Metode -->
        <div class="lg:col-span-7 space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-end gap-2">
            <div class="flex-1">
              <BaseSelect
                v-model="selectedTagihanToAdd"
                label="Pilih Tipe Pembayaran / Tagihan Belum Lunas"
                :placeholder="tagihanDropdownOptions.length > 0 ? 'Pilih tagihan untuk ditambahkan...' : 'Semua tagihan terbuka sudah masuk daftar'"
                :options="tagihanDropdownOptions"
                :disabled="!profile || tagihanDropdownOptions.length === 0"
              />
            </div>
            <BaseButton
              variant="outline"
              size="md"
              :disabled="!selectedTagihanToAdd"
              @click="handleAddTagihanToCart"
            >
              <template #icon-left><Plus class="w-4 h-4" /></template>
              Tambah Item
            </BaseButton>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseSelect
              v-model="metodePembayaran"
              label="Metode Pembayaran"
              :options="METODE_BAYAR_OPTIONS"
              required
            />

            <BaseInput
              v-if="metodePembayaran !== 'TUNAI'"
              v-model="referensiBank"
              label="No. Referensi Transfer / Bukti"
              placeholder="Contoh: TRF-BSI-20261120"
              hint="Opsional (otomatis dibuat jika kosong)"
            >
              <template #icon-left><Building2 class="w-4 h-4" /></template>
            </BaseInput>

            <BaseInput
              v-else
              v-model="catatanUmum"
              label="Catatan Administrasi (Opsional)"
              placeholder="Contoh: Diserahkan oleh wali santri"
            />
          </div>
        </div>

        <!-- Kanan: Ringkasan Uang Diterima & Tombol Simpan -->
        <div class="lg:col-span-5 p-4 rounded-2xl bg-base-200/60 border border-base-300 space-y-4">
          <div v-if="metodePembayaran === 'TUNAI'" class="space-y-2.5">
            <BaseInput
              v-model.number="uangDiterima"
              type="number"
              label="Nominal Uang Diterima (Rp)"
              placeholder="0"
              required
            >
              <template #icon-left><Banknote class="w-4 h-4" /></template>
            </BaseInput>

            <div class="flex flex-wrap gap-1.5">
              <BaseButton variant="outline" size="xs" @click="syncUangPas">Uang Pas</BaseButton>
              <BaseButton variant="ghost" size="xs" @click="addCashNominal(50000)">+50rb</BaseButton>
              <BaseButton variant="ghost" size="xs" @click="addCashNominal(100000)">+100rb</BaseButton>
              <BaseButton variant="ghost" size="xs" @click="addCashNominal(500000)">+500rb</BaseButton>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-base-300 text-xs">
              <span class="font-semibold text-base-content/75">Uang Kembalian:</span>
              <span class="text-base font-extrabold font-mono text-success tabular-nums">
                {{ formatRupiah(kembalianTunai) }}
              </span>
            </div>
          </div>

          <div v-else class="text-xs text-base-content/75 space-y-1">
            <div class="font-bold text-base-content">Konfirmasi Pembayaran Non-Tunai</div>
            <p>Total sebesar <strong class="font-mono text-primary">{{ formatRupiah(totalNominalBayar) }}</strong> akan dicatat melalui kanal <strong>{{ getMetodeLabel(metodePembayaran) }}</strong>.</p>
          </div>

          <BaseButton
            variant="primary"
            size="md"
            block
            :loading="processingPayment"
            :disabled="!profile || paymentCart.length === 0 || totalNominalBayar <= 0"
            @click="handleProcessPayment"
          >
            <template #icon-left><Check class="w-4 h-4" /></template>
            Simpan &amp; Cetak Bukti Pembayaran
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- Riwayat Pembayaran Santri Terpilih -->
    <BaseCard
      v-if="profile && profile.riwayat_transaksi.length > 0"
      title="Riwayat Pembayaran Santri Ini"
      subtitle="Klik tombol Cetak untuk membuka ulang Bukti Pembayaran Resmi"
    >
      <div class="overflow-x-auto">
        <table class="table table-xs w-full">
          <thead>
            <tr class="text-base-content/65 border-b border-base-300">
              <th>No. Bukti</th>
              <th>Tanggal</th>
              <th>Tipe Pembayaran</th>
              <th>Metode</th>
              <th class="text-right">Nominal</th>
              <th class="text-center">Bukti</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="trx in profile.riwayat_transaksi.slice(0, 6)" :key="trx.id" class="border-b border-base-200">
              <td class="font-mono font-semibold text-primary">{{ trx.no_kwitansi }}</td>
              <td>{{ formatDateID(trx.tanggal_bayar) }}</td>
              <td class="max-w-[220px] truncate">{{ trx.tipe_pembayaran }}</td>
              <td>{{ getMetodeLabel(trx.metode_pembayaran) }}</td>
              <td class="text-right font-mono font-bold text-success">{{ formatRupiah(trx.total_bayar) }}</td>
              <td class="text-center">
                <BaseButton variant="ghost" size="xs" @click="openBuktiPreview(trx)">
                  <template #icon-left><Printer class="w-3.5 h-3.5" /></template>
                  Cetak
                </BaseButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Modal Pratinjau & Cetak Bukti Pembayaran Resmi PP. Qomaruddin -->
    <BaseModal
      v-model="showBuktiModal"
      title="Bukti Pembayaran Resmi Santri"
      max-width="3xl"
    >
      <div v-if="activeBukti" class="space-y-4">
        <div
          id="printable-bukti-bayar"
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
                  Bagian Administrasi &amp; Pembayaran Syahriah Santri
                </p>
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-[10px] uppercase font-bold text-slate-500">Bukti Pembayaran</div>
              <div class="font-mono font-extrabold text-sm text-emerald-800">
                {{ activeBukti.no_kwitansi }}
              </div>
              <div class="text-[10px] text-slate-500">
                {{ formatDateID(activeBukti.tanggal_bayar, true) }}
              </div>
            </div>
          </div>

          <!-- Identitas Santri -->
          <div class="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div class="space-y-1">
              <div><span class="text-slate-500">Nama Santri:</span> <strong class="text-slate-900">{{ activeBukti.nama_santri }}</strong></div>
              <div><span class="text-slate-500">Nomor Induk (NIS):</span> <strong class="font-mono">{{ activeBukti.nomor_induk }}</strong></div>
              <div><span class="text-slate-500">Wali Santri:</span> <strong>{{ activeBukti.nama_wali || '-' }}</strong></div>
            </div>
            <div class="space-y-1">
              <div><span class="text-slate-500">Kategori Tarif:</span> <strong class="text-emerald-800">{{ activeBukti.kategori_santri }}</strong></div>
              <div><span class="text-slate-500">Kelas Madin:</span> <strong>{{ activeBukti.kelas_madin }}</strong></div>
              <div><span class="text-slate-500">Metode Bayar:</span> <strong>{{ getMetodeLabel(activeBukti.metode_pembayaran) }}</strong></div>
            </div>
          </div>

          <!-- Tabel Rincian Item Dibayar -->
          <table class="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr class="bg-emerald-800 text-white font-bold">
                <th class="border border-emerald-900 p-2 text-center w-8">No</th>
                <th class="border border-emerald-900 p-2 text-left">Tipe Pembayaran / Uraian</th>
                <th class="border border-emerald-900 p-2 text-center w-24">Periode</th>
                <th class="border border-emerald-900 p-2 text-center w-20">Status</th>
                <th class="border border-emerald-900 p-2 text-right w-32">Nominal (Rp)</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, idx) in activeBukti.rincian_bayar"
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
                  {{ formatRupiah(activeBukti.total_bayar) }}
                </td>
              </tr>
            </tfoot>
          </table>

          <!-- Terbilang & Stempel -->
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
            <div>
              <div class="text-[10px] uppercase font-bold text-emerald-800">Terbilang:</div>
              <div class="font-bold italic text-slate-900 text-xs mt-0.5">
                "{{ terbilangRupiah(activeBukti.total_bayar) }}"
              </div>
              <div v-if="activeBukti.metode_pembayaran === 'TUNAI'" class="text-[10px] text-slate-600 mt-1">
                Uang Diterima: {{ formatRupiah(activeBukti.uang_diterima) }} | Kembalian: {{ formatRupiah(activeBukti.kembalian) }}
              </div>
              <div v-else class="text-[10px] text-slate-600 mt-1">
                No. Referensi: <span class="font-mono">{{ activeBukti.referensi_bank }}</span>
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
              <p class="font-bold text-slate-900">( {{ activeBukti.nama_wali || activeBukti.nama_santri }} )</p>
            </div>
            <div class="text-center space-y-1">
              <p class="text-slate-600">Bungah, {{ formatDateLongID(activeBukti.tanggal_bayar) }}</p>
              <p class="font-semibold text-slate-800">Petugas Pembayaran Pondok,</p>
              <div class="h-10"></div>
              <p class="font-bold underline text-slate-900">( {{ activeBukti.petugas_nama }} )</p>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showBuktiModal = false">Tutup</BaseButton>
        <BaseButton variant="primary" size="sm" @click="triggerPrintBukti">
          <template #icon-left><Printer class="w-4 h-4" /></template>
          Cetak Bukti Pembayaran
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
  #printable-bukti-bayar,
  #printable-bukti-bayar * {
    visibility: visible;
  }
  #printable-bukti-bayar {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    border: none !important;
    box-shadow: none !important;
  }
}
</style>
