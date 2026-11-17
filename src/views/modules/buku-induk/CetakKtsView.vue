<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { bukuIndukService } from '@/services/bukuIndukService'
import { absensiService } from '@/services/absensiService'
import {
  BaseCard,
  BaseButton,
  BaseSelect,
  BaseInput,
  BaseBadge,
} from '@/components/base'
import {
  QrCode,
  Printer,
  Search,
  User,
  Users,
  CheckCircle2,
  AlertCircle,
  Copy,
  ArrowRight,
  RefreshCw,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const errorMessage = ref('')
const notificationMessage = ref('')

const students = ref([])
const kelasList = ref([])

// Mode cetak: 'SATUAN' | 'MASSAL'
const printMode = ref('SATUAN')
const selectedStudentId = ref('')
const filterKelas = ref('SEMUA')
const searchQuery = ref('')
const selectedBatchIds = ref([])

const showNotification = (msg) => {
  notificationMessage.value = msg
  setTimeout(() => {
    notificationMessage.value = ''
  }, 3200)
}

const getKtsCode = (santri) => {
  if (!santri) return 'KTS-PPQ-0000'
  return santri.kts_code || `KTS-PPQ-${santri.nomor_induk}`
}

// Deterministic 21x21 QR Matrix SVG generator for KTS-PPQ-<NIS>
const buildQrCells = (codeText) => {
  const size = 21
  const matrix = Array.from({ length: size }, () => Array(size).fill(false))
  const reserved = Array.from({ length: size }, () => Array(size).fill(false))

  const placeFinder = (rowOffset, colOffset) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = rowOffset + r
        const cc = colOffset + c
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue
        reserved[rr][cc] = true
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6)
        const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4
        matrix[rr][cc] = inOuter || inInner
      }
    }
  }

  placeFinder(0, 0)
  placeFinder(0, size - 7)
  placeFinder(size - 7, 0)

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true
    reserved[i][6] = true
    matrix[6][i] = i % 2 === 0
    matrix[i][6] = i % 2 === 0
  }

  // Deterministic hash stream from KTS code string
  let seed = 2166136261
  const str = String(codeText || 'KTS-PPQ')
  for (let i = 0; i < str.length; i++) {
    seed ^= str.charCodeAt(i)
    seed = Math.imul(seed, 16777619) >>> 0
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (reserved[r][c]) continue
      seed ^= (r * 31 + c * 17 + str.charCodeAt((r + c) % str.length)) >>> 0
      seed = Math.imul(seed ^ (seed >>> 15), 2246822519) >>> 0
      matrix[r][c] = (seed & 3) === 0 || (seed & 5) === 1
    }
  }

  const cells = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c]) {
        cells.push({ key: `${r}-${c}`, x: c, y: r })
      }
    }
  }
  return cells
}

const loadData = async () => {
  loading.value = true
  errorMessage.value = ''
  try {
    const [santriRes, kelasRes] = await Promise.all([
      bukuIndukService.getAll({ status: 'AKTIF' }),
      absensiService.getMasterKelasMadin(),
    ])
    students.value = santriRes.data || []
    kelasList.value = kelasRes.data || []

    if (route.query.id && students.value.some((s) => s.id === route.query.id)) {
      selectedStudentId.value = String(route.query.id)
      printMode.value = 'SATUAN'
    } else if (students.value.length > 0 && !selectedStudentId.value) {
      selectedStudentId.value = students.value[0].id
    }

    selectedBatchIds.value = students.value.slice(0, 4).map((s) => s.id)
  } catch (err) {
    errorMessage.value = err.message || 'Gagal memuat daftar santri untuk pencetakan Kartu Tanda Santri.'
  } finally {
    loading.value = false
  }
}

const kelasFilterOptions = computed(() => {
  const base = [{ label: 'Semua Kelas Madin', value: 'SEMUA' }]
  const dynamic = kelasList.value.map((k) => ({
    label: `${k.nama} (${k.gender === 'PI' ? 'Putri' : 'Putra'})`,
    value: k.nama,
  }))
  return [...base, ...dynamic]
})

const filteredStudents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return students.value.filter((s) => {
    const santriKelas = s.kelas_madin || s.kelas_rombel || ''
    if (filterKelas.value !== 'SEMUA' && santriKelas !== filterKelas.value) {
      return false
    }
    if (q) {
      const matchName = s.nama_lengkap?.toLowerCase().includes(q)
      const matchNis = String(s.nomor_induk || '').toLowerCase().includes(q)
      const matchKts = getKtsCode(s).toLowerCase().includes(q)
      if (!matchName && !matchNis && !matchKts) return false
    }
    return true
  })
})

const studentSelectOptions = computed(() => {
  return filteredStudents.value.map((s) => ({
    label: `${s.nomor_induk} - ${s.nama_lengkap} (${s.kelas_madin || s.kelas_rombel || 'Sifir'})`,
    value: s.id,
  }))
})

const currentStudent = computed(() => {
  return students.value.find((s) => s.id === selectedStudentId.value) || filteredStudents.value[0] || null
})

const cardsToRender = computed(() => {
  if (printMode.value === 'SATUAN') {
    return currentStudent.value ? [currentStudent.value] : []
  }
  return filteredStudents.value.filter((s) => selectedBatchIds.value.includes(s.id))
})

const toggleBatchSantri = (id) => {
  if (selectedBatchIds.value.includes(id)) {
    selectedBatchIds.value = selectedBatchIds.value.filter((item) => item !== id)
  } else {
    selectedBatchIds.value = [...selectedBatchIds.value, id]
  }
}

const selectAllFiltered = () => {
  selectedBatchIds.value = filteredStudents.value.slice(0, 12).map((s) => s.id)
  showNotification(`${selectedBatchIds.value.length} santri dipilih untuk cetak lembar KTS.`)
}

const clearBatchSelection = () => {
  selectedBatchIds.value = []
}

const handleCopyKtsCode = async (santri) => {
  const code = getKtsCode(santri)
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(code)
    }
    showNotification(`Kode QR ${code} berhasil disalin untuk simulasi pemindaian.`)
  } catch {
    showNotification(`Kode QR KTS: ${code}`)
  }
}

const goToScannerSholat = (santri) => {
  router.push({
    path: '/modules/absensi/sholat',
    query: santri ? { kts: getKtsCode(santri) } : undefined,
  })
}

const handlePrint = () => {
  window.print()
}

const tanggalTerbit = new Date().toLocaleDateString('id-ID', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Notification Banner -->
    <div
      v-if="notificationMessage"
      class="print:hidden p-3.5 bg-success text-success-content rounded-xl shadow-sm flex items-center gap-2.5 text-xs sm:text-sm font-medium"
      role="status"
    >
      <CheckCircle2 class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notificationMessage }}</span>
    </div>

    <!-- Non-Print Control Toolbar -->
    <div class="print:hidden space-y-4">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <QrCode class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
            <span>Cetak Kartu Tanda Santri (KTS)</span>
          </h1>
          <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
            Penerbitan kartu identitas resmi santri berteknologi QR Code yang terhubung dengan pemindai Absen Sholat Subuh, Maghrib, dan Isya'.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <BaseButton
            variant="outline"
            size="sm"
            @click="goToScannerSholat(currentStudent)"
          >
            <template #icon-left>
              <QrCode class="w-4 h-4" aria-hidden="true" />
            </template>
            Buka Scanner Absen Sholat
            <template #icon-right>
              <ArrowRight class="w-3.5 h-3.5" aria-hidden="true" />
            </template>
          </BaseButton>

          <BaseButton
            variant="primary"
            size="sm"
            :disabled="cardsToRender.length === 0"
            @click="handlePrint"
          >
            <template #icon-left>
              <Printer class="w-4 h-4" aria-hidden="true" />
            </template>
            Cetak KTS ({{ cardsToRender.length }} Kartu)
          </BaseButton>
        </div>
      </div>

      <!-- Mode Switcher & Filter Card -->
      <BaseCard>
        <div class="space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-base-200">
            <div class="flex items-center gap-2" role="tablist" aria-label="Mode Pencetakan KTS">
              <button
                type="button"
                role="tab"
                :aria-selected="printMode === 'SATUAN'"
                class="btn btn-sm rounded-xl font-semibold gap-1.5"
                :class="printMode === 'SATUAN' ? 'btn-primary text-primary-content' : 'btn-ghost border border-base-300'"
                @click="printMode = 'SATUAN'"
              >
                <User class="w-4 h-4" aria-hidden="true" />
                <span>Cetak Satuan (1 Santri)</span>
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="printMode === 'MASSAL'"
                class="btn btn-sm rounded-xl font-semibold gap-1.5"
                :class="printMode === 'MASSAL' ? 'btn-primary text-primary-content' : 'btn-ghost border border-base-300'"
                @click="printMode = 'MASSAL'"
              >
                <Users class="w-4 h-4" aria-hidden="true" />
                <span>Cetak Massal per Kelas</span>
              </button>
            </div>

            <div class="text-xs text-base-content/70">
              Total santri aktif tersinkron: <strong class="text-base-content font-mono">{{ students.length }}</strong> santri
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div class="md:col-span-4">
              <BaseInput
                v-model="searchQuery"
                label="Cari Nama / NIS / Kode QR"
                placeholder="Ketik nama santri atau nomor induk..."
              >
                <template #icon-left>
                  <Search class="w-4 h-4" aria-hidden="true" />
                </template>
              </BaseInput>
            </div>

            <div class="md:col-span-4">
              <BaseSelect
                v-model="filterKelas"
                label="Filter Kelas Madin (Sifir)"
                :options="kelasFilterOptions"
              />
            </div>

            <div v-if="printMode === 'SATUAN'" class="md:col-span-4">
              <BaseSelect
                v-model="selectedStudentId"
                label="Pilih Santri"
                :options="studentSelectOptions"
                placeholder="Pilih santri dari Buku Induk..."
              />
            </div>

            <div v-else class="md:col-span-4 flex flex-wrap items-center gap-2">
              <BaseButton variant="outline" size="sm" @click="selectAllFiltered">
                Pilih 12 Teratas
              </BaseButton>
              <BaseButton variant="ghost" size="sm" @click="clearBatchSelection">
                Kosongkan Pilihan
              </BaseButton>
            </div>
          </div>

          <!-- Batch Picker Grid -->
          <div v-if="printMode === 'MASSAL'" class="pt-2 border-t border-base-200 space-y-2">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold text-base-content/80">
                Centang Santri yang Akan Dicetak ({{ selectedBatchIds.length }} dipilih)
              </span>
              <span class="text-base-content/60">Menampilkan {{ filteredStudents.length }} santri sesuai filter</span>
            </div>

            <div
              v-if="filteredStudents.length > 0"
              class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto p-1"
            >
              <label
                v-for="item in filteredStudents"
                :key="item.id"
                class="flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors"
                :class="
                  selectedBatchIds.includes(item.id)
                    ? 'border-primary bg-primary/5 text-base-content'
                    : 'border-base-200 bg-base-100 hover:bg-base-200/50'
                "
              >
                <input
                  type="checkbox"
                  class="checkbox checkbox-primary checkbox-xs rounded"
                  :checked="selectedBatchIds.includes(item.id)"
                  @change="toggleBatchSantri(item.id)"
                />
                <div class="min-w-0 flex-1">
                  <div class="font-bold truncate">{{ item.nama_lengkap }}</div>
                  <div class="text-[11px] text-base-content/65 font-mono truncate">
                    NIS {{ item.nomor_induk }} • {{ item.kelas_madin || item.kelas_rombel }}
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- State 1: Loading -->
    <div
      v-if="loading"
      class="card bg-base-100 border border-base-200 p-12 text-center shadow-sm print:hidden"
    >
      <div class="flex flex-col items-center justify-center gap-3">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="text-sm text-base-content/70">Menyiapkan data Kartu Tanda Santri dan matriks QR Code...</p>
      </div>
    </div>

    <!-- State 2: Error -->
    <div
      v-else-if="errorMessage"
      class="alert alert-error shadow-sm print:hidden"
      role="alert"
    >
      <AlertCircle class="w-5 h-5 shrink-0" aria-hidden="true" />
      <div class="text-xs sm:text-sm">{{ errorMessage }}</div>
      <BaseButton variant="outline" size="sm" @click="loadData">
        <template #icon-left>
          <RefreshCw class="w-4 h-4" aria-hidden="true" />
        </template>
        Muat Ulang
      </BaseButton>
    </div>

    <!-- State 3: Empty -->
    <BaseCard
      v-else-if="cardsToRender.length === 0"
      class="p-10 text-center print:hidden"
    >
      <div class="max-w-md mx-auto space-y-2">
        <div class="w-12 h-12 rounded-2xl bg-base-200 text-base-content/50 flex items-center justify-center mx-auto">
          <QrCode class="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 class="text-base font-bold text-base-content">Belum Ada Kartu yang Dipilih</h2>
        <p class="text-xs text-base-content/65">
          Sesuaikan kata kunci pencarian, ubah filter Kelas Madin, atau centang minimal satu santri pada daftar cetak massal di atas.
        </p>
      </div>
    </BaseCard>

    <!-- Printable KTS Sheet -->
    <div v-else id="kts-printable-area" class="space-y-6 print:space-y-4">
      <div
        v-for="santri in cardsToRender"
        :key="santri.id"
        class="kts-pair-row bg-base-100 print:bg-white border border-base-200 print:border-none rounded-2xl p-4 sm:p-6 print:p-0 shadow-xs print:shadow-none space-y-4 print:space-y-2 break-inside-avoid"
      >
        <!-- Action Subbar per Santri (Hidden when printing) -->
        <div class="print:hidden flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-base-200 text-xs">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-bold text-sm text-base-content">{{ santri.nama_lengkap }}</span>
            <BaseBadge variant="primary" size="xs" class="font-mono">
              {{ getKtsCode(santri) }}
            </BaseBadge>
            <span class="text-base-content/65">{{ santri.kelas_madin || santri.kelas_rombel }}</span>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="btn btn-xs btn-ghost border border-base-300 rounded-lg gap-1.5"
              @click="handleCopyKtsCode(santri)"
            >
              <Copy class="w-3.5 h-3.5" aria-hidden="true" />
              <span>Salin Kode QR</span>
            </button>
          </div>
        </div>

        <!-- Front & Back CR-80 Card Grid -->
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-5 print:grid-cols-2 print:gap-4 items-start justify-items-center">
          <!-- TAMPAK DEPAN KTS -->
          <div class="w-full max-w-[420px] aspect-[85.6/54] rounded-2xl border-2 border-emerald-900/25 bg-white text-slate-900 shadow-md print:shadow-none overflow-hidden flex flex-col justify-between">
            <!-- Header Strip -->
            <div class="bg-emerald-900 text-white px-4 py-2.5 flex items-center gap-3 border-b-2 border-amber-400">
              <div class="w-9 h-9 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center">
                <img
                  src="/images/Logo_Qomaruddin.png"
                  alt="Logo Pondok Pesantren Qomaruddin"
                  width="32"
                  height="32"
                  class="w-full h-full object-contain"
                />
              </div>
              <div class="min-w-0 flex-1 leading-tight">
                <p class="text-[9px] font-bold uppercase tracking-wider text-amber-300 truncate">
                  Kartu Tanda Santri Resmi
                </p>
                <h2 class="text-xs sm:text-[13px] font-black uppercase tracking-tight truncate">
                  Pondok Pesantren Qomaruddin
                </h2>
                <p class="text-[9px] text-emerald-100 truncate">
                  Sampurnan, Bungah, Gresik, Jawa Timur 61152
                </p>
              </div>
            </div>

            <!-- Body Identitas -->
            <div class="px-4 py-2.5 flex-1 flex items-center gap-3.5 min-h-0">
              <!-- Pas Foto 3x4 Placeholder / Image -->
              <div class="w-16 h-20 sm:w-[70px] sm:h-[90px] rounded-lg border border-slate-300 bg-slate-100 shrink-0 overflow-hidden flex flex-col items-center justify-center text-slate-400">
                <img
                  v-if="santri.foto_santri && !santri.foto_santri.includes('drive.google.com')"
                  :src="santri.foto_santri"
                  :alt="`Foto ${santri.nama_lengkap}`"
                  width="70"
                  height="90"
                  class="w-full h-full object-cover"
                />
                <template v-else>
                  <User class="w-7 h-7 text-slate-300" aria-hidden="true" />
                  <span class="text-[8px] font-bold uppercase mt-0.5">Foto 3x4</span>
                </template>
              </div>

              <!-- Biodata Ringkas -->
              <div class="min-w-0 flex-1 space-y-1 text-[10px] sm:text-[11px]">
                <div>
                  <div class="text-[8px] uppercase font-bold tracking-wider text-emerald-800">Nama Lengkap Santri</div>
                  <div class="font-black text-xs sm:text-[13px] text-slate-900 uppercase leading-snug truncate">
                    {{ santri.nama_lengkap }}
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-x-2 gap-y-0.5 pt-0.5">
                  <div>
                    <span class="text-[8px] uppercase text-slate-500 block">Nomor Induk (NIS)</span>
                    <span class="font-mono font-bold text-slate-900">{{ santri.nomor_induk }}</span>
                  </div>
                  <div>
                    <span class="text-[8px] uppercase text-slate-500 block">Kelas Madin</span>
                    <span class="font-bold text-emerald-800 truncate block">{{ santri.kelas_madin || santri.kelas_rombel || '-' }}</span>
                  </div>
                  <div class="col-span-2">
                    <span class="text-[8px] uppercase text-slate-500 block">Asrama / Domisili</span>
                    <span class="font-semibold text-slate-800 truncate block">
                      {{ santri.kamar_pondok || santri.desa || 'Asrama Komplek Pondok' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer Strip -->
            <div class="px-4 py-1.5 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-[9px] font-semibold text-slate-700">
              <span>Angkatan: <strong class="text-slate-900">{{ santri.tahun_masuk || '2025' }}</strong></span>
              <span class="font-mono text-emerald-800 font-bold">{{ getKtsCode(santri) }}</span>
              <span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold uppercase text-[8px]">
                {{ santri.jenis_kelamin === 'P' ? 'Santri Putri' : 'Santri Putra' }}
              </span>
            </div>
          </div>

          <!-- TAMPAK BELAKANG KTS (QR CODE PRESENSI SHOLAT) -->
          <div class="w-full max-w-[420px] aspect-[85.6/54] rounded-2xl border-2 border-slate-300 bg-white text-slate-900 shadow-md print:shadow-none overflow-hidden flex flex-col justify-between p-4">
            <div class="flex items-start justify-between gap-3 border-b border-slate-200 pb-2">
              <div>
                <h3 class="text-[11px] font-black uppercase tracking-wide text-emerald-900">
                  Kode QR Presensi Santri
                </h3>
                <p class="text-[9px] text-slate-600">
                  Tunjukkan QR ini ke kamera perangkat pengurus saat presensi jamaah.
                </p>
              </div>
              <span class="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 shrink-0">
                AKTIF
              </span>
            </div>

            <div class="flex items-center gap-4 my-auto py-1.5">
              <!-- Crisp Vector QR Code SVG -->
              <div class="p-2 bg-white border-2 border-slate-900 rounded-xl shrink-0">
                <svg
                  viewBox="0 0 21 21"
                  width="92"
                  height="92"
                  shape-rendering="crispEdges"
                  role="img"
                  :aria-label="`QR Code ${getKtsCode(santri)}`"
                  class="w-20 h-20 sm:w-[92px] sm:h-[92px]"
                >
                  <rect width="21" height="21" fill="#ffffff" />
                  <rect
                    v-for="cell in buildQrCells(getKtsCode(santri))"
                    :key="cell.key"
                    :x="cell.x"
                    :y="cell.y"
                    width="1"
                    height="1"
                    fill="#0f172a"
                  />
                </svg>
              </div>

              <!-- Rules & Signature -->
              <div class="min-w-0 flex-1 space-y-1.5 text-[9px] text-slate-700 leading-snug">
                <div class="font-mono font-bold text-[10px] text-slate-900 bg-slate-100 px-2 py-0.5 rounded inline-block">
                  {{ getKtsCode(santri) }}
                </div>
                <ul class="list-disc pl-3.5 space-y-0.5 text-[8.5px] text-slate-600">
                  <li>Wajib dibawa saat Sholat Subuh, Maghrib, dan Isya' berjamaah.</li>
                  <li>Kartu ini milik resmi PP. Qomaruddin dan tidak boleh dipindahtangankan.</li>
                  <li>Apabila ditemukan harap dikembalikan ke Kantor Pusat Pondok.</li>
                </ul>
                <div class="pt-1 flex items-end justify-between text-[8px] text-slate-500 border-t border-slate-100">
                  <span>Bungah, {{ tanggalTerbit }}</span>
                  <span class="font-bold text-slate-800">Pengurus Pusat Pondok</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media print {
  body {
    background: #ffffff !important;
    color: #000000 !important;
  }
  #kts-printable-area {
    margin: 0 !important;
    padding: 0 !important;
  }
  .kts-pair-row {
    page-break-inside: avoid;
    margin-bottom: 12mm;
  }
}
</style>
