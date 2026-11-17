<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { absensiService } from '@/services/absensiService'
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

const periodeOptions = [
  'Semester Ganjil 2025/2026',
  'Semester Genap 2025/2026',
  'Bulan Berjalan',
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

// Export CSV
const handleExport = () => {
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
          Akumulasi kehadiran sholat berjamaah, madrasah diniyah, dan halaqah santri.
        </p>
      </div>

      <div class="flex items-center gap-2.5">
        <BaseButton
          variant="outline"
          size="sm"
          class="gap-1.5"
          @click="handleExport"
        >
          <Download class="w-4 h-4" />
          <span>Ekspor CSV / Excel</span>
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
                <BaseButton
                  variant="ghost"
                  size="xs"
                  class="gap-1 text-primary"
                  @click="handleOpenDetail(row)"
                >
                  <Eye class="w-3.5 h-3.5" />
                  <span>Detail</span>
                </BaseButton>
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
        <div class="flex justify-end">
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
  </div>
</template>
