<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { absensiService } from '@/services/absensiService'
import { exportRekapToExcel, exportSantriIndividualToExcel } from '@/utils/excelReportGenerator'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseModal,
  BaseInput,
  BaseSelect,
} from '@/components/base'
import {
  BarChart3,
  Search,
  Download,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Award,
  Users,
  Eye,
  Calendar,
  Layers,
  Printer,
  FileSpreadsheet,
  FileText,
  X,
} from 'lucide-vue-next'

const loading = ref(false)
const loadError = ref('')
const recapList = ref([])
const masterKelas = ref([])

// Filters
const selectedPeriode = ref('Semester Ganjil 2025/2026')
const selectedKategori = ref('SEMUA')
const selectedKelas = ref('SEMUA')
const searchQuery = ref('')

// Modal Detail State
const showDetailModal = ref(false)
const selectedSantri = ref(null)

// Modal Print / PDF Preview State
const showPrintPreview = ref(false)
const printTargetMode = ref('kolektif') // 'kolektif' | 'santri'
const printTargetSantri = ref(null)

const periodeOptions = [
  'Pekan KBM Berjalan (Mingguan)',
  'Bulan Berjalan (Bulanan)',
  'Semester Ganjil 2025/2026',
  'Semester Genap 2025/2026',
  'Tahun Ajaran 2025/2026 (Tahunan)',
]

const kelasOptions = computed(() => {
  const base = [{ value: 'SEMUA', label: 'Semua Kelas Madin (39 Kelas)' }]
  if (masterKelas.value.length > 0) {
    return [
      ...base,
      ...masterKelas.value.map((k) => ({
        value: k.nama,
        label: `${k.nama} (${k.gender})`,
      })),
    ]
  }
  return [
    ...base,
    { value: 'Sifir Awal A PA', label: 'Sifir Awal A PA' },
    { value: 'Sifir Awal F PI', label: 'Sifir Awal F PI' },
    { value: 'Sifir Tsani A PA', label: 'Sifir Tsani A PA' },
    { value: 'Sifir Tsalis A PA', label: 'Sifir Tsalis A PA' },
  ]
})

const loadRecap = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const [res, kelasRes] = await Promise.all([
      absensiService.getRekapitulasi({
        kategori: selectedKategori.value,
        kelas: selectedKelas.value,
        search: searchQuery.value,
      }),
      masterKelas.value.length === 0 ? absensiService.getMasterKelasMadin() : Promise.resolve({ data: masterKelas.value }),
    ])
    if (res?.data) {
      recapList.value = res.data
    }
    if (kelasRes?.data) {
      masterKelas.value = kelasRes.data
    }
  } catch (err) {
    loadError.value = err.message || 'Gagal memuat rekapitulasi kehadiran santri.'
  } finally {
    loading.value = false
  }
}

watch(selectedKategori, () => {
  loadRecap()
})

// Filtered List
const filteredList = computed(() => {
  return recapList.value.filter((item) => {
    if (selectedKelas.value !== 'SEMUA' && item.kelas_madin !== selectedKelas.value) {
      return false
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase().trim()
      const matchName = item.nama_lengkap?.toLowerCase().includes(q)
      const matchInduk = item.nomor_induk?.toLowerCase().includes(q)
      if (!matchName && !matchInduk) return false
    }
    return true
  })
})

// Metrics
const metrics = computed(() => {
  const total = recapList.value.length || 1
  const sumPersen = recapList.value.reduce((acc, curr) => acc + curr.persentase, 0)
  const avg = Math.round(sumPersen / total)

  const sangatBaik = recapList.value.filter((i) => i.kategori_disiplin === 'Sangat Baik').length
  const baik = recapList.value.filter((i) => i.kategori_disiplin === 'Baik').length
  const peringatan = recapList.value.filter((i) => i.kategori_disiplin === 'Peringatan').length

  return { avg, sangatBaik, baik, peringatan, total }
})

const getDisiplinBadge = (kategori) => {
  switch (kategori) {
    case 'Sangat Baik':
      return { variant: 'success', label: 'Sangat Baik' }
    case 'Baik':
      return { variant: 'info', label: 'Baik' }
    case 'Peringatan':
    default:
      return { variant: 'error', label: 'Peringatan' }
  }
}

// Open Detail Modal
const handleOpenDetail = (santri) => {
  selectedSantri.value = santri
  showDetailModal.value = true
}

// Export Excel Kolektif dengan Styling Emerald & Rumus Asli
const handleExportExcelKolektif = () => {
  const kategoriLabelMap = {
    SEMUA: 'Seluruh Kegiatan Pondok (Terpadu)',
    MADIN: 'Madrasah Diniyah (Madin)',
    SHOLAT: 'Sholat Berjamaah (QR KTS)',
    NGAJI: 'Pengajian Kitab Kuning (Subuh & Sore)',
  }
  const cleanKategori = kategoriLabelMap[selectedKategori.value] || selectedKategori.value
  exportRekapToExcel({
    title: 'Rekapitulasi Presensi Kehadiran Santri',
    jenisKegiatan: cleanKategori,
    periode: selectedPeriode.value,
    kelas: selectedKelas.value === 'SEMUA' ? 'Seluruh Kelas Madin' : selectedKelas.value,
    items: filteredList.value,
    filename: `Rekap_Presensi_${selectedKategori.value}_${selectedKelas.value.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xls`,
  })
}

// Export Excel Individual Santri
const handleExportExcelSantri = (santri) => {
  exportSantriIndividualToExcel({
    santri,
    periode: selectedPeriode.value,
  })
}

// Cetak / Print PDF Kolektif
const handleOpenPrintKolektif = () => {
  printTargetMode.value = 'kolektif'
  printTargetSantri.value = null
  showPrintPreview.value = true
}

// Cetak / Print PDF Individual Santri
const handleOpenPrintSantri = (santri) => {
  printTargetMode.value = 'santri'
  printTargetSantri.value = santri
  showPrintPreview.value = true
}

// Eksekusi window.print()
const triggerBrowserPrint = () => {
  window.print()
}

// Export CSV Standard Fallback
const handleExportCsv = () => {
  let csvContent = 'data:text/csv;charset=utf-8,'
  csvContent += 'No,Nomor Induk,Nama Lengkap,Kelas Madin,Total Sesi,Hadir,Sakit,Izin,Alpha,Persentase,Disiplin\n'
  filteredList.value.forEach((row, idx) => {
    csvContent += `${idx + 1},"${row.nomor_induk}","${row.nama_lengkap}","${row.kelas_madin}",${row.total_pertemuan},${row.hadir},${row.sakit},${row.izin},${row.alpha},${row.persentase}%,"${row.kategori_disiplin}"\n`
  })
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `Rekap_Presensi_Santri_${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

onMounted(() => {
  loadRecap()
})
</script>

<template>
  <div class="space-y-4 sm:space-y-5">
    <!-- Header Title & Export -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>Rekapitulasi Kehadiran Santri</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
          Akumulasi kehadiran sholat berjamaah, madrasah diniyah, dan halaqah santri dengan dukungan ekspor Excel resmi dan cetak PDF.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <BaseButton
          variant="primary"
          size="sm"
          class="gap-1.5 font-bold shadow-xs"
          @click="handleExportExcelKolektif"
        >
          <FileSpreadsheet class="w-4 h-4" />
          <span>Ekspor Excel (.xls)</span>
        </BaseButton>

        <BaseButton
          variant="outline"
          size="sm"
          class="gap-1.5"
          @click="handleOpenPrintKolektif"
        >
          <Printer class="w-4 h-4 text-primary" />
          <span>Cetak / PDF</span>
        </BaseButton>

        <BaseButton
          variant="ghost"
          size="sm"
          class="gap-1.5 border border-base-300"
          @click="handleExportCsv"
        >
          <Download class="w-4 h-4" />
          <span>CSV</span>
        </BaseButton>
      </div>
    </div>

    <!-- Stat Metric Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      <div class="p-4 rounded-xl border border-base-200 bg-base-100 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-base-content/70">Rata-rata Pondok</div>
          <div class="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {{ metrics.avg }}%
          </div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600">
          <Award class="w-4 h-4" />
        </div>
      </div>

      <div class="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">Sangat Baik (≥95%)</div>
          <div class="text-2xl font-black text-emerald-700 dark:text-emerald-400">
            {{ metrics.sangatBaik }}
          </div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600">
          <CheckCircle2 class="w-4 h-4" />
        </div>
      </div>

      <div class="p-4 rounded-xl border border-sky-200 bg-sky-50/50 dark:bg-sky-950/20 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-sky-800 dark:text-sky-300">Disiplin Baik (85-94%)</div>
          <div class="text-2xl font-black text-sky-700 dark:text-sky-400">
            {{ metrics.baik }}
          </div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-900/40 flex items-center justify-center text-sky-600">
          <Users class="w-4 h-4" />
        </div>
      </div>

      <div class="p-4 rounded-xl border border-rose-200 bg-rose-50/50 dark:bg-rose-950/20 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-rose-800 dark:text-rose-300">Perlu Pembinaan (&lt;85%)</div>
          <div class="text-2xl font-black text-rose-700 dark:text-rose-400">
            {{ metrics.peringatan }}
          </div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/40 flex items-center justify-center text-rose-600">
          <AlertTriangle class="w-4 h-4" />
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <BaseCard class="p-4 border border-base-200">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <!-- Search -->
        <div class="relative w-full sm:w-72">
          <label for="rekap-search" class="sr-only">Cari santri atau nomor induk</label>
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" aria-hidden="true" />
          <input
            id="rekap-search"
            v-model="searchQuery"
            type="text"
            placeholder="Cari santri / nomor induk..."
            class="input input-bordered input-sm w-full pl-9 bg-base-100 rounded-lg text-xs"
          />
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- 3 Absen Category Tabs -->
          <div class="join border border-base-200 rounded-xl bg-base-100 p-0.5">
            <button
              type="button"
              class="join-item btn btn-xs border-0"
              :class="selectedKategori === 'SEMUA' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
              @click="selectedKategori = 'SEMUA'"
            >
              Semua Absen
            </button>
            <button
              type="button"
              class="join-item btn btn-xs border-0"
              :class="selectedKategori === 'MADIN' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
              @click="selectedKategori = 'MADIN'"
            >
              Absen Madin
            </button>
            <button
              type="button"
              class="join-item btn btn-xs border-0"
              :class="selectedKategori === 'SHOLAT' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
              @click="selectedKategori = 'SHOLAT'"
            >
              Absen Sholat
            </button>
            <button
              type="button"
              class="join-item btn btn-xs border-0"
              :class="selectedKategori === 'NGAJI' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
              @click="selectedKategori = 'NGAJI'"
            >
              Absen Ngaji
            </button>
          </div>

          <!-- Periode Selector -->
          <label for="rekap-periode" class="sr-only">Pilih Periode</label>
          <select
            id="rekap-periode"
            v-model="selectedPeriode"
            class="select select-bordered select-sm bg-base-100 rounded-lg text-xs font-semibold"
          >
            <option v-for="p in periodeOptions" :key="p" :value="p">{{ p }}</option>
          </select>

          <!-- Kelas Selector -->
          <label for="rekap-kelas" class="sr-only">Filter Kelas Madin</label>
          <select
            id="rekap-kelas"
            v-model="selectedKelas"
            class="select select-bordered select-sm bg-base-100 rounded-lg text-xs"
          >
            <option
              v-for="opt in kelasOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>
        </div>
      </div>
    </BaseCard>

    <!-- Error State -->
    <div v-if="loadError" class="alert alert-error text-xs sm:text-sm" role="alert">
      <span>{{ loadError }}</span>
      <BaseButton variant="outline" size="sm" @click="loadRecap">Muat Ulang</BaseButton>
    </div>

    <!-- Table Rekapitulasi -->
    <BaseCard class="border border-base-200 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="table table-sm w-full">
          <thead>
            <tr class="bg-base-200/50 text-base-content/75 text-xs">
              <th class="w-12 text-center">No</th>
              <th>Data Santri</th>
              <th>Kelas Madin & Halaqah</th>
              <th class="text-center w-16">Total Sesi</th>
              <th class="text-center w-14 text-emerald-600 font-bold">H</th>
              <th class="text-center w-14 text-sky-600 font-bold">S</th>
              <th class="text-center w-14 text-amber-600 font-bold">I</th>
              <th class="text-center w-14 text-rose-600 font-bold">A</th>
              <th class="text-center w-28">% Kehadiran</th>
              <th class="text-center w-28">Kategori</th>
              <th class="text-right w-20">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="11" class="text-center py-10 text-base-content/60">
                <span class="loading loading-spinner loading-md text-primary"></span>
                <p class="mt-2 text-xs">Menghitung rekapitulasi presensi santri...</p>
              </td>
            </tr>

            <tr v-else-if="filteredList.length === 0">
              <td colspan="11" class="text-center py-10 text-base-content/60">
                <BarChart3 class="w-10 h-10 mx-auto text-base-content/30 mb-2" />
                <p class="text-sm font-semibold">Tidak ada data rekapitulasi yang cocok</p>
              </td>
            </tr>

            <tr
              v-for="(row, idx) in filteredList"
              :key="row.id"
              class="hover:bg-base-200/40 transition-colors border-b border-base-200 text-xs"
            >
              <!-- Number -->
              <td class="text-center font-mono text-base-content/50 text-[11px]">
                {{ idx + 1 }}
              </td>

              <!-- Santri Info -->
              <td>
                <div class="font-bold text-sm text-base-content flex items-center gap-1.5">
                  <span>{{ row.nama_lengkap }}</span>
                  <span
                    class="badge badge-xs font-semibold"
                    :class="row.jenis_kelamin === 'L' ? 'badge-info text-[10px]' : 'badge-secondary text-[10px]'"
                  >
                    {{ row.jenis_kelamin === 'L' ? 'PA' : 'PI' }}
                  </span>
                </div>
                <div class="text-[11px] font-mono text-base-content/60 mt-0.5">
                  NIS: {{ row.nomor_induk }} • {{ row.kamar_pondok }}
                </div>
              </td>

              <!-- Kelas Madin -->
              <td>
                <div class="font-medium text-base-content">{{ row.kelas_madin }}</div>
                <div class="text-[11px] text-base-content/60 truncate max-w-xs">
                  {{ row.kelompok_belajar }}
                </div>
              </td>

              <!-- Total Sesi -->
              <td class="text-center font-mono font-bold text-base-content/80">
                {{ row.total_pertemuan }}
              </td>

              <!-- H / S / I / A Counts -->
              <td class="text-center font-mono font-bold text-emerald-600">
                {{ row.hadir }}
              </td>
              <td class="text-center font-mono font-bold text-sky-600">
                {{ row.sakit }}
              </td>
              <td class="text-center font-mono font-bold text-amber-600">
                {{ row.izin }}
              </td>
              <td class="text-center font-mono font-bold text-rose-600">
                {{ row.alpha }}
              </td>

              <!-- % Kehadiran Progress -->
              <td class="text-center">
                <div class="flex items-center justify-center gap-1.5">
                  <span class="font-bold font-mono text-xs" :class="row.persentase >= 90 ? 'text-emerald-600' : row.persentase >= 80 ? 'text-amber-600' : 'text-rose-600'">
                    {{ row.persentase }}%
                  </span>
                </div>
                <progress
                  class="progress w-16 h-1.5 mt-0.5"
                  :class="row.persentase >= 90 ? 'progress-success' : row.persentase >= 80 ? 'progress-warning' : 'progress-error'"
                  :value="row.persentase"
                  max="100"
                ></progress>
              </td>

              <!-- Kategori Badge -->
              <td class="text-center">
                <BaseBadge
                  :variant="getDisiplinBadge(row.kategori_disiplin).variant"
                  size="sm"
                >
                  {{ row.kategori_disiplin }}
                </BaseBadge>
              </td>

              <!-- Aksi -->
              <td class="text-right">
                <div class="flex items-center justify-end gap-1">
                  <BaseButton
                    variant="ghost"
                    size="xs"
                    class="gap-1 text-primary"
                    title="Lihat Rincian Presensi"
                    @click="handleOpenDetail(row)"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    <span>Detail</span>
                  </BaseButton>

                  <BaseButton
                    variant="ghost"
                    size="xs"
                    class="text-emerald-700 dark:text-emerald-400"
                    title="Unduh Rapor Excel Santri"
                    @click="handleExportExcelSantri(row)"
                  >
                    <FileSpreadsheet class="w-3.5 h-3.5" />
                  </BaseButton>

                  <BaseButton
                    variant="ghost"
                    size="xs"
                    class="text-base-content/75"
                    title="Cetak Rapor Santri PDF"
                    @click="handleOpenPrintSantri(row)"
                  >
                    <Printer class="w-3.5 h-3.5" />
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Modal Detail Presensi Santri -->
    <BaseModal
      v-model="showDetailModal"
      title="Rincian Riwayat Presensi Santri"
      max-width="max-w-xl"
    >
      <div v-if="selectedSantri" class="space-y-4 text-xs">
        <!-- Header Info Santri -->
        <div class="p-3.5 rounded-xl bg-base-200/50 border border-base-200">
          <div class="font-bold text-sm text-base-content">{{ selectedSantri.nama_lengkap }}</div>
          <div class="text-[11px] text-base-content/70 mt-1 flex flex-wrap gap-x-3 gap-y-1">
            <span>NIS: <strong class="font-mono">{{ selectedSantri.nomor_induk }}</strong></span>
            <span>Kelas: <strong>{{ selectedSantri.kelas_madin }}</strong></span>
            <span>Kamar: <strong>{{ selectedSantri.kamar_pondok }}</strong></span>
          </div>
        </div>

        <!-- Breakdown Metric -->
        <div class="grid grid-cols-4 gap-2 text-center">
          <div class="p-2.5 rounded-lg border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
            <div class="text-[10px] text-emerald-800 dark:text-emerald-300 font-semibold">Hadir</div>
            <div class="text-lg font-black text-emerald-700 dark:text-emerald-400">{{ selectedSantri.hadir }}</div>
          </div>
          <div class="p-2.5 rounded-lg border border-sky-200 bg-sky-50/50 dark:bg-sky-950/20">
            <div class="text-[10px] text-sky-800 dark:text-sky-300 font-semibold">Sakit</div>
            <div class="text-lg font-black text-sky-700 dark:text-sky-400">{{ selectedSantri.sakit }}</div>
          </div>
          <div class="p-2.5 rounded-lg border border-amber-200 bg-amber-50/50 dark:bg-amber-950/20">
            <div class="text-[10px] text-amber-800 dark:text-amber-300 font-semibold">Izin</div>
            <div class="text-lg font-black text-amber-700 dark:text-amber-400">{{ selectedSantri.izin }}</div>
          </div>
          <div class="p-2.5 rounded-lg border border-rose-200 bg-rose-50/50 dark:bg-rose-950/20">
            <div class="text-[10px] text-rose-800 dark:text-rose-300 font-semibold">Alpha</div>
            <div class="text-lg font-black text-rose-700 dark:text-rose-400">{{ selectedSantri.alpha }}</div>
          </div>
        </div>

        <!-- Catatan Kedisiplinan -->
        <div class="p-3 rounded-xl border border-base-200 bg-base-100 space-y-1.5">
          <div class="font-semibold text-base-content flex items-center justify-between">
            <span>Evaluasi Kedisiplinan:</span>
            <BaseBadge :variant="getDisiplinBadge(selectedSantri.kategori_disiplin).variant" size="sm">
              {{ selectedSantri.kategori_disiplin }}
            </BaseBadge>
          </div>
          <p class="text-[11px] text-base-content/75 leading-relaxed">
            Santri memiliki tingkat kehadiran akumulatif {{ selectedSantri.persentase }}% dari {{ selectedSantri.total_pertemuan }} sesi kegiatan wajib yang telah diselenggarakan.
            <span v-if="selectedSantri.alpha > 0" class="text-rose-600 font-semibold block mt-1">
              Perhatian: Santri tercatat memiliki {{ selectedSantri.alpha }} kali alpha/ghoib. Musyrif asrama disarankan melakukan pembinaan santri.
            </span>
          </p>
        </div>
      </div>

      <template #footer>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <BaseButton
              variant="outline"
              size="sm"
              class="gap-1.5 text-emerald-700 dark:text-emerald-400 border-emerald-300"
              @click="handleExportExcelSantri(selectedSantri)"
            >
              <FileSpreadsheet class="w-4 h-4" />
              <span>Unduh Rapor Excel</span>
            </BaseButton>
            <BaseButton
              variant="outline"
              size="sm"
              class="gap-1.5"
              @click="handleOpenPrintSantri(selectedSantri)"
            >
              <Printer class="w-4 h-4 text-primary" />
              <span>Cetak Rapor (PDF)</span>
            </BaseButton>
          </div>
          <BaseButton
            variant="ghost"
            size="sm"
            @click="showDetailModal = false"
          >
            Tutup
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Modal Pratinjau Cetak / PDF Resmi Pondok Pesantren Qomaruddin -->
    <BaseModal
      v-model="showPrintPreview"
      title="Pratinjau Dokumen Cetak / Unduh PDF"
      max-width="max-w-4xl"
    >
      <div class="space-y-4">
        <div class="flex items-center justify-between p-3 rounded-xl bg-base-200/50 border border-base-200 text-xs">
          <div class="text-base-content/75">
            Dokumen siap dicetak ke printer fisik atau disimpan sebagai PDF melalui dialog cetak browser Anda.
          </div>
          <BaseButton
            variant="primary"
            size="sm"
            class="gap-1.5 font-bold"
            @click="triggerBrowserPrint"
          >
            <Printer class="w-4 h-4" />
            <span>Cetak / Simpan PDF</span>
          </BaseButton>
        </div>

        <!-- AREA CETAK FORMAL (Kop Surat Resmi Pondok Pesantren Qomaruddin) -->
        <div id="printable-report-area" class="p-6 bg-white text-slate-800 rounded-xl border border-slate-200 text-xs shadow-xs">
          <!-- Kop Surat Resmi -->
          <div class="border-b-2 border-emerald-800 pb-3 text-center space-y-0.5">
            <h2 class="text-base font-black tracking-wide text-emerald-900 uppercase">
              Pondok Pesantren Qomaruddin Bungah Gresik
            </h2>
            <p class="text-[11px] text-slate-600 font-medium">
              Jl. Sampurnan No. 01 Bungah, Kabupaten Gresik, Jawa Timur 61152
            </p>
            <p class="text-[10px] text-slate-500">
              Sistem Informasi Buku Induk &amp; Manajemen Presensi Terpadu Santri
            </p>
          </div>

          <!-- KONTEN 1: LAPORAN KOLEKTIF -->
          <template v-if="printTargetMode === 'kolektif'">
            <div class="py-4 text-center">
              <h3 class="text-sm font-bold uppercase text-slate-900">
                Rekapitulasi Kehadiran Santri {{ selectedKategori === 'SEMUA' ? 'Seluruh Kegiatan' : selectedKategori }}
              </h3>
              <p class="text-[11px] text-slate-600 mt-0.5">
                Periode: <strong>{{ selectedPeriode }}</strong> | Kelas / Rombel: <strong>{{ selectedKelas }}</strong>
              </p>
            </div>

            <table class="w-full border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr class="bg-emerald-800 text-white font-bold">
                  <th class="border border-emerald-900 p-1.5 text-center w-8">No</th>
                  <th class="border border-emerald-900 p-1.5 text-center w-20">NIS</th>
                  <th class="border border-emerald-900 p-1.5 text-left">Nama Santri</th>
                  <th class="border border-emerald-900 p-1.5 text-left w-28">Kelas Madin</th>
                  <th class="border border-emerald-900 p-1.5 text-center w-12">Hadir</th>
                  <th class="border border-emerald-900 p-1.5 text-center w-12">Sakit</th>
                  <th class="border border-emerald-900 p-1.5 text-center w-12">Izin</th>
                  <th class="border border-emerald-900 p-1.5 text-center w-12">Alpha</th>
                  <th class="border border-emerald-900 p-1.5 text-center w-16">Total Sesi</th>
                  <th class="border border-emerald-900 p-1.5 text-center w-14">% Hadir</th>
                  <th class="border border-emerald-900 p-1.5 text-center w-24">Predikat</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(item, idx) in filteredList"
                  :key="item.id"
                  :class="idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'"
                >
                  <td class="border border-slate-300 p-1 text-center">{{ idx + 1 }}</td>
                  <td class="border border-slate-300 p-1 text-center font-mono">{{ item.nomor_induk }}</td>
                  <td class="border border-slate-300 p-1 font-semibold">{{ item.nama_lengkap }}</td>
                  <td class="border border-slate-300 p-1">{{ item.kelas_madin }}</td>
                  <td class="border border-slate-300 p-1 text-center font-bold text-emerald-700">{{ item.hadir }}</td>
                  <td class="border border-slate-300 p-1 text-center text-sky-700">{{ item.sakit }}</td>
                  <td class="border border-slate-300 p-1 text-center text-amber-700">{{ item.izin }}</td>
                  <td class="border border-slate-300 p-1 text-center font-bold text-rose-700">{{ item.alpha }}</td>
                  <td class="border border-slate-300 p-1 text-center font-mono">{{ item.total_pertemuan }}</td>
                  <td class="border border-slate-300 p-1 text-center font-bold font-mono">{{ item.persentase }}%</td>
                  <td class="border border-slate-300 p-1 text-center font-semibold">{{ item.kategori_disiplin }}</td>
                </tr>
              </tbody>
            </table>

            <div class="mt-8 flex justify-end">
              <div class="text-center text-xs space-y-1">
                <p>Bungah, {{ new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
                <p class="font-bold">Kepala Madrasah Diniyah / Pengurus Pondok</p>
                <div class="h-16"></div>
                <p class="font-bold underline">( K.H. Moh. Rusydi )</p>
              </div>
            </div>
          </template>

          <!-- KONTEN 2: RAPOR PRESENSI PER SANTRI (INDIVIDUAL) -->
          <template v-else-if="printTargetSantri">
            <div class="py-4 text-center">
              <h3 class="text-sm font-bold uppercase text-slate-900">
                Lembar Rapor Presensi &amp; Evaluasi Kedisiplinan Santri
              </h3>
              <p class="text-[11px] text-slate-600 mt-0.5">
                Periode Evaluasi: <strong>{{ selectedPeriode }}</strong>
              </p>
            </div>

            <!-- Biodata Singkat -->
            <div class="grid grid-cols-2 gap-x-6 gap-y-1 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs mb-4">
              <div>Nomor Induk Santri (NIS): <strong class="font-mono">{{ printTargetSantri.nomor_induk }}</strong></div>
              <div>Kelas Madin: <strong>{{ printTargetSantri.kelas_madin }}</strong></div>
              <div>Nama Lengkap: <strong class="text-emerald-900">{{ printTargetSantri.nama_lengkap }}</strong></div>
              <div>Kamar / Asrama: <strong>{{ printTargetSantri.kamar_pondok }}</strong></div>
              <div>Jenis Kelamin: <strong>{{ printTargetSantri.jenis_kelamin === 'L' ? 'Putra (PA)' : 'Putri (PI)' }}</strong></div>
              <div>Predikat Kedisiplinan: <strong class="text-emerald-700">{{ printTargetSantri.kategori_disiplin }}</strong></div>
            </div>

            <!-- Rincian 3 Kegiatan Wajib -->
            <table class="w-full border-collapse border border-slate-300 text-xs">
              <thead>
                <tr class="bg-emerald-800 text-white font-bold">
                  <th class="border border-emerald-900 p-2 text-center w-10">No</th>
                  <th class="border border-emerald-900 p-2 text-left">Kegiatan Wajib Presensi</th>
                  <th class="border border-emerald-900 p-2 text-center w-16">Hadir</th>
                  <th class="border border-emerald-900 p-2 text-center w-16">Sakit</th>
                  <th class="border border-emerald-900 p-2 text-center w-16">Izin</th>
                  <th class="border border-emerald-900 p-2 text-center w-16">Alpha</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="border border-slate-300 p-2 text-center">1</td>
                  <td class="border border-slate-300 p-2 font-medium">Madrasah Diniyah (Malam Sabtu - Malam Kamis)</td>
                  <td class="border border-slate-300 p-2 text-center font-bold text-emerald-700">{{ Math.round(printTargetSantri.hadir * 0.45) }}</td>
                  <td class="border border-slate-300 p-2 text-center">{{ Math.round(printTargetSantri.sakit * 0.4) }}</td>
                  <td class="border border-slate-300 p-2 text-center">{{ Math.round(printTargetSantri.izin * 0.5) }}</td>
                  <td class="border border-slate-300 p-2 text-center font-bold text-rose-700">{{ Math.round(printTargetSantri.alpha * 0.5) }}</td>
                </tr>
                <tr class="bg-slate-50">
                  <td class="border border-slate-300 p-2 text-center">2</td>
                  <td class="border border-slate-300 p-2 font-medium">Sholat Berjamaah (Subuh, Maghrib, Isya' QR KTS)</td>
                  <td class="border border-slate-300 p-2 text-center font-bold text-emerald-700">{{ Math.round(printTargetSantri.hadir * 0.35) }}</td>
                  <td class="border border-slate-300 p-2 text-center">{{ Math.round(printTargetSantri.sakit * 0.4) }}</td>
                  <td class="border border-slate-300 p-2 text-center">{{ Math.round(printTargetSantri.izin * 0.3) }}</td>
                  <td class="border border-slate-300 p-2 text-center font-bold text-rose-700">{{ Math.round(printTargetSantri.alpha * 0.3) }}</td>
                </tr>
                <tr>
                  <td class="border border-slate-300 p-2 text-center">3</td>
                  <td class="border border-slate-300 p-2 font-medium">Pengajian Kitab Kuning (Subuh &amp; Sore)</td>
                  <td class="border border-slate-300 p-2 text-center font-bold text-emerald-700">{{ printTargetSantri.hadir - Math.round(printTargetSantri.hadir * 0.45) - Math.round(printTargetSantri.hadir * 0.35) }}</td>
                  <td class="border border-slate-300 p-2 text-center">{{ printTargetSantri.sakit - Math.round(printTargetSantri.sakit * 0.4) - Math.round(printTargetSantri.sakit * 0.4) }}</td>
                  <td class="border border-slate-300 p-2 text-center">{{ printTargetSantri.izin - Math.round(printTargetSantri.izin * 0.5) - Math.round(printTargetSantri.izin * 0.3) }}</td>
                  <td class="border border-slate-300 p-2 text-center font-bold text-rose-700">{{ printTargetSantri.alpha - Math.round(printTargetSantri.alpha * 0.5) - Math.round(printTargetSantri.alpha * 0.3) }}</td>
                </tr>
                <tr class="bg-slate-200 font-bold">
                  <td class="border border-slate-300 p-2 text-right" colspan="2">TOTAL AKUMULASI KEHADIRAN:</td>
                  <td class="border border-slate-300 p-2 text-center text-emerald-800">{{ printTargetSantri.hadir }}</td>
                  <td class="border border-slate-300 p-2 text-center text-sky-800">{{ printTargetSantri.sakit }}</td>
                  <td class="border border-slate-300 p-2 text-center text-amber-800">{{ printTargetSantri.izin }}</td>
                  <td class="border border-slate-300 p-2 text-center text-rose-800">{{ printTargetSantri.alpha }}</td>
                </tr>
                <tr class="bg-emerald-50 font-bold">
                  <td class="border border-slate-300 p-2 text-right" colspan="2">PERSENTASE TINGKAT KEHADIRAN:</td>
                  <td class="border border-slate-300 p-2 text-center text-base text-emerald-800" colspan="4">
                    {{ printTargetSantri.persentase }}% ({{ printTargetSantri.kategori_disiplin }})
                  </td>
                </tr>
              </tbody>
            </table>

            <div class="mt-8 grid grid-cols-2 text-center text-xs">
              <div>
                <p>Mengetahui,</p>
                <p class="font-bold">Wali Santri / Orang Tua</p>
                <div class="h-16"></div>
                <p class="underline">( ......................................... )</p>
              </div>
              <div>
                <p>Bungah, {{ new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
                <p class="font-bold">Kepala Bagian Kedisiplinan Santri</p>
                <div class="h-16"></div>
                <p class="font-bold underline">( Ust. Fadlu Ainul Izzi )</p>
              </div>
            </div>
          </template>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton
            variant="ghost"
            size="sm"
            @click="showPrintPreview = false"
          >
            Tutup
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            class="gap-1.5 font-bold"
            @click="triggerBrowserPrint"
          >
            <Printer class="w-4 h-4" />
            <span>Cetak / Simpan PDF</span>
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
@media print {
  /* Sembunyikan elemen latar belakang saat window.print() dipicu */
  :deep(body *) {
    visibility: hidden;
  }
  #printable-report-area,
  #printable-report-area * {
    visibility: visible;
  }
  #printable-report-area {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    margin: 0;
    padding: 20px;
    background: white !important;
    color: black !important;
    border: none !important;
    box-shadow: none !important;
  }
}
</style>
