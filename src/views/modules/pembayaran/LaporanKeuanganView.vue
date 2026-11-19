<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  pembayaranService,
  METODE_BAYAR_OPTIONS,
  BULAN_TAHUN_AJARAN,
} from '@/services/pembayaranService'
import { exportLaporanKeuanganToExcel } from '@/utils/excelReportGenerator'
import { formatRupiah, formatDateID, formatDateLongID } from '@/utils/formatCurrency'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
  BaseTable,
  BaseModal,
} from '@/components/base'
import {
  FileSpreadsheet,
  Printer,
  Wallet,
  Banknote,
  Building2,
  Receipt,
  AlertCircle,
  Clock,
  CalendarCheck,
  FileText,
  Check,
  X,
  Search,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const activeTab = ref('harian') // 'harian' | 'bulanan' | 'umum'
const loading = ref(true)
const errorMsg = ref('')

// State Tab 1: Harian
const modeRentangHarian = ref('SEMUA') // 'TANGGAL' | 'SEMUA'
const selectedTanggal = ref(new Date().toISOString().slice(0, 10))
const harianKategori = ref('SEMUA')
const harianMetode = ref('SEMUA')
const laporanHarian = ref(null)

// State Tab 2: Bulanan (Matriks 12 Bulan)
const bulananKategori = ref('SEMUA')
const bulananSearch = ref('')
const laporanBulanan = ref(null)

// State Tab 3: Umum / Non-Bulanan
const umumKategori = ref('SEMUA')
const umumStatus = ref('SEMUA')
const umumSearch = ref('')
const laporanUmum = ref(null)

// Modal Cetak Laporan Resmi
const showPrintModal = ref(false)

const rentangHarianOptions = [
  { value: 'SEMUA', label: 'Seluruh Riwayat Pembayaran' },
  { value: 'TANGGAL', label: 'Filter Tanggal Tertentu' },
]

const kategoriOptions = [
  { value: 'SEMUA', label: 'Semua Kategori' },
  { value: 'VIP', label: 'Santri VIP' },
  { value: 'REGULER', label: 'Santri Reguler' },
  { value: 'BIASA', label: 'Santri Biasa' },
]

const metodeOptions = [
  { value: 'SEMUA', label: 'Semua Metode' },
  ...METODE_BAYAR_OPTIONS,
]

const statusOptions = [
  { value: 'SEMUA', label: 'Semua Status' },
  { value: 'LUNAS', label: 'Lunas' },
  { value: 'CICILAN', label: 'Cicilan' },
  { value: 'BELUM_LUNAS', label: 'Belum Lunas' },
]

const harianColumns = [
  { key: 'no_kwitansi', label: 'No. Bukti' },
  { key: 'tanggal_bayar', label: 'Tanggal' },
  { key: 'nama_santri', label: 'Santri' },
  { key: 'kategori_santri', label: 'Kategori', class: 'text-center' },
  { key: 'metode_pembayaran', label: 'Metode Bayar' },
  { key: 'petugas_nama', label: 'Petugas' },
  { key: 'total_bayar', label: 'Nominal Masuk', class: 'text-right' },
]

const umumColumns = [
  { key: 'kode_tagihan', label: 'Kode & Tipe' },
  { key: 'nama_santri', label: 'Santri & Kelas' },
  { key: 'kategori_santri', label: 'Kategori', class: 'text-center' },
  { key: 'nominal_tagihan', label: 'Tagihan', class: 'text-right' },
  { key: 'nominal_terbayar', label: 'Terbayar', class: 'text-right' },
  { key: 'sisa_tagihan', label: 'Sisa Tagihan', class: 'text-right' },
  { key: 'status', label: 'Status', class: 'text-center' },
]

const getKategoriBadge = (kat) => {
  if (kat === 'VIP') return 'accent'
  if (kat === 'BIASA') return 'secondary'
  return 'primary'
}

const switchTab = (tab) => {
  activeTab.value = tab
  router.replace({ path: '/modules/pembayaran/laporan', query: { tab } })
}

const loadCurrentTab = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    if (activeTab.value === 'harian') {
      const res = await pembayaranService.getLaporanHarian({
        mode_rentang: modeRentangHarian.value,
        tanggal: selectedTanggal.value,
        kategori: harianKategori.value,
        metode: harianMetode.value,
      })
      laporanHarian.value = res.data
    } else if (activeTab.value === 'bulanan') {
      const res = await pembayaranService.getLaporanBulananMatrix({
        kategori: bulananKategori.value,
        search: bulananSearch.value,
      })
      laporanBulanan.value = res.data
    } else {
      const res = await pembayaranService.getLaporanPembayaranUmum({
        kategori: umumKategori.value,
        status: umumStatus.value,
        search: umumSearch.value,
      })
      laporanUmum.value = res.data
    }
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat data laporan pembayaran.'
  } finally {
    loading.value = false
  }
}

const periodeHarianLabel = computed(() =>
  modeRentangHarian.value === 'TANGGAL'
    ? `Tanggal ${formatDateLongID(selectedTanggal.value)}`
    : 'Seluruh Periode Tahun Ajaran 2026/2027'
)

const handleExportExcelHarian = () => {
  const items = laporanHarian.value?.items || []
  if (items.length === 0) return
  exportLaporanKeuanganToExcel({
    title: 'Laporan Pembayaran Harian Santri',
    periode: periodeHarianLabel.value,
    kategori: harianKategori.value,
    metode: harianMetode.value,
    items,
    filename: `Laporan_Pembayaran_Harian_PPQ_${new Date().toISOString().slice(0, 10)}.xls`,
  })
}

const triggerPrint = () => {
  window.print()
}

watch(
  () => route.query.tab,
  (newTab) => {
    const valid = ['harian', 'bulanan', 'umum'].includes(newTab) ? newTab : 'harian'
    if (activeTab.value !== valid) {
      activeTab.value = valid
    }
    loadCurrentTab()
  }
)

watch([modeRentangHarian, selectedTanggal, harianKategori, harianMetode], () => {
  if (activeTab.value === 'harian') loadCurrentTab()
})

watch([bulananKategori], () => {
  if (activeTab.value === 'bulanan') loadCurrentTab()
})

watch([umumKategori, umumStatus], () => {
  if (activeTab.value === 'umum') loadCurrentTab()
})

onMounted(() => {
  const qTab = route.query?.tab
  if (['harian', 'bulanan', 'umum'].includes(qTab)) {
    activeTab.value = qTab
  }
  loadCurrentTab()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header & Tab Switcher (Harian | Pembayaran Bulanan | Pembayaran Umum) -->
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Laporan Pembayaran Santri
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Rekapitulasi pembayaran harian, matriks pembayaran bulanan 12 bulan (Jul-Jun), dan laporan pembayaran umum.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-1.5 bg-base-100 p-1.5 rounded-xl border border-base-300">
        <BaseButton
          :variant="activeTab === 'harian' ? 'primary' : 'ghost'"
          size="sm"
          @click="switchTab('harian')"
        >
          <template #icon-left><Clock class="w-4 h-4" /></template>
          Harian
        </BaseButton>
        <BaseButton
          :variant="activeTab === 'bulanan' ? 'primary' : 'ghost'"
          size="sm"
          @click="switchTab('bulanan')"
        >
          <template #icon-left><CalendarCheck class="w-4 h-4" /></template>
          Pembayaran Bulanan
        </BaseButton>
        <BaseButton
          :variant="activeTab === 'umum' ? 'primary' : 'ghost'"
          size="sm"
          @click="switchTab('umum')"
        >
          <template #icon-left><FileText class="w-4 h-4" /></template>
          Pembayaran Umum
        </BaseButton>
      </div>
    </div>

    <div v-if="errorMsg" class="alert alert-error rounded-xl text-sm">
      <AlertCircle class="w-5 h-5" />
      <span>{{ errorMsg }}</span>
    </div>

    <!-- ================================================ -->
    <!-- TAB 1: LAPORAN HARIAN -->
    <!-- ================================================ -->
    <template v-if="activeTab === 'harian'">
      <BaseCard>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <BaseSelect v-model="modeRentangHarian" label="Cakupan" size="sm" :options="rentangHarianOptions" />
          <BaseInput
            v-if="modeRentangHarian === 'TANGGAL'"
            v-model="selectedTanggal"
            type="date"
            label="Tanggal"
            size="sm"
          />
          <BaseSelect v-model="harianKategori" label="Kategori Santri" size="sm" :options="kategoriOptions" />
          <BaseSelect v-model="harianMetode" label="Metode Bayar" size="sm" :options="metodeOptions" />
          <div class="flex items-center gap-2">
            <BaseButton
              variant="outline"
              size="sm"
              class="flex-1"
              :disabled="!laporanHarian?.items?.length"
              @click="handleExportExcelHarian"
            >
              <template #icon-left><FileSpreadsheet class="w-4 h-4 text-success" /></template>
              Excel
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              class="flex-1"
              :disabled="!laporanHarian?.items?.length"
              @click="showPrintModal = true"
            >
              <template #icon-left><Printer class="w-4 h-4" /></template>
              PDF
            </BaseButton>
          </div>
        </div>
      </BaseCard>

      <template v-if="laporanHarian">
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
            <div class="flex items-center justify-between text-xs text-base-content/60">
              <span>Total Penerimaan</span>
              <Wallet class="w-4 h-4 text-primary" />
            </div>
            <div class="text-xl font-extrabold font-mono text-success tabular-nums mt-1.5">
              {{ formatRupiah(laporanHarian.ringkasan.total_masuk) }}
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
            <div class="flex items-center justify-between text-xs text-base-content/60">
              <span>Jumlah Bukti Pembayaran</span>
              <Receipt class="w-4 h-4 text-secondary" />
            </div>
            <div class="text-xl font-extrabold text-base-content tabular-nums mt-1.5">
              {{ laporanHarian.ringkasan.jumlah_transaksi }} Transaksi
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
            <div class="flex items-center justify-between text-xs text-base-content/60">
              <span>Pembayaran Tunai</span>
              <Banknote class="w-4 h-4 text-primary" />
            </div>
            <div class="text-xl font-extrabold font-mono text-base-content tabular-nums mt-1.5">
              {{ formatRupiah(laporanHarian.ringkasan.tunai_total) }}
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
            <div class="flex items-center justify-between text-xs text-base-content/60">
              <span>Non-Tunai (Transfer/QRIS/VA)</span>
              <Building2 class="w-4 h-4 text-accent" />
            </div>
            <div class="text-xl font-extrabold font-mono text-base-content tabular-nums mt-1.5">
              {{ formatRupiah(laporanHarian.ringkasan.non_tunai_total) }}
            </div>
          </div>
        </div>

        <BaseCard title="Rincian Pembayaran Harian" :subtitle="periodeHarianLabel">
          <BaseTable
            :columns="harianColumns"
            :items="laporanHarian.items"
            :loading="loading"
            paginated
            :page-size="10"
            empty-text="Tidak ada transaksi pembayaran pada tanggal / filter tersebut."
          >
            <template #cell-no_kwitansi="{ item }">
              <span class="font-mono font-bold text-xs text-primary">{{ item.no_kwitansi }}</span>
            </template>
            <template #cell-tanggal_bayar="{ item }">
              <span class="text-xs text-base-content/80">{{ formatDateID(item.tanggal_bayar) }}</span>
            </template>
            <template #cell-nama_santri="{ item }">
              <div class="font-bold text-xs text-base-content">{{ item.nama_santri }}</div>
              <div class="text-[10px] font-mono text-base-content/60">NIS {{ item.nomor_induk }}</div>
            </template>
            <template #cell-kategori_santri="{ item }">
              <BaseBadge :variant="getKategoriBadge(item.kategori_santri)" size="xs">
                {{ item.kategori_santri }}
              </BaseBadge>
            </template>
            <template #cell-metode_pembayaran="{ item }">
              <span class="text-xs font-medium">{{ item.metode_pembayaran }}</span>
            </template>
            <template #cell-petugas_nama="{ item }">
              <span class="text-xs text-base-content/75">{{ item.petugas_nama }}</span>
            </template>
            <template #cell-total_bayar="{ item }">
              <span class="font-mono font-extrabold text-xs text-success tabular-nums">
                {{ formatRupiah(item.total_bayar) }}
              </span>
            </template>
          </BaseTable>
        </BaseCard>
      </template>
    </template>

    <!-- ================================================ -->
    <!-- TAB 2: LAPORAN PEMBAYARAN BULANAN (MATRIKS 12 BULAN) -->
    <!-- ================================================ -->
    <template v-else-if="activeTab === 'bulanan'">
      <div v-if="laporanBulanan" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="text-xs text-base-content/60">Total Syahriah Bulanan Terkumpul</div>
          <div class="text-2xl font-extrabold font-mono text-success tabular-nums mt-1">
            {{ formatRupiah(laporanBulanan.total_terkumpul) }}
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="text-xs text-base-content/60">Total Sisa Tagihan Bulanan</div>
          <div class="text-2xl font-extrabold font-mono text-error tabular-nums mt-1">
            {{ formatRupiah(laporanBulanan.total_belum_lunas) }}
          </div>
        </div>
      </div>

      <BaseCard
        title="Matriks Pembayaran Bulanan (Tahun Ajaran 2026/2027)"
        subtitle="Pantau status pelunasan syahriah Juli s/d Juni seluruh santri dalam satu tabel"
      >
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div class="sm:col-span-2">
            <BaseInput
              v-model="bulananSearch"
              size="sm"
              placeholder="Cari nama santri, NIS, atau kelas madin..."
              @keyup.enter="loadCurrentTab"
              @blur="loadCurrentTab"
            >
              <template #icon-left><Search class="w-4 h-4" /></template>
            </BaseInput>
          </div>
          <BaseSelect v-model="bulananKategori" size="sm" :options="kategoriOptions" />
        </div>

        <div class="overflow-x-auto rounded-xl border border-base-300">
          <table class="table table-xs w-full text-center">
            <thead class="bg-base-200 text-base-content font-bold border-b border-base-300">
              <tr>
                <th class="text-left px-3 py-3 min-w-[200px]">Santri &amp; Kelas</th>
                <th class="px-2 py-3">Kategori</th>
                <th v-for="b in BULAN_TAHUN_AJARAN" :key="'lb-' + b.key" class="px-1.5 py-3 w-10">
                  {{ b.key }}
                </th>
                <th class="text-right px-3 py-3">Sisa Tagihan</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="loading">
                <td :colspan="15" class="py-8 text-base-content/55">Memuat matriks pembayaran bulanan...</td>
              </tr>
              <tr
                v-else
                v-for="row in (laporanBulanan?.items || []).slice(0, 30)"
                :key="row.id"
                class="border-b border-base-200 hover:bg-base-200/40"
              >
                <td class="text-left px-3 py-2">
                  <div class="font-bold text-base-content">{{ row.nama_santri }}</div>
                  <div class="text-[10px] text-base-content/60 font-mono">{{ row.nomor_induk }} | {{ row.kelas_madin }}</div>
                </td>
                <td>
                  <BaseBadge :variant="getKategoriBadge(row.kategori_santri)" size="xs">
                    {{ row.kategori_santri }}
                  </BaseBadge>
                </td>
                <td v-for="b in BULAN_TAHUN_AJARAN" :key="row.id + '-' + b.key" class="p-1">
                  <div
                    :class="[
                      'w-7 h-7 mx-auto rounded flex items-center justify-center',
                      row.months[b.key] === 'LUNAS'
                        ? 'bg-success text-success-content'
                        : row.months[b.key] === 'CICILAN'
                        ? 'bg-warning text-warning-content'
                        : row.months[b.key] === 'BELUM_LUNAS'
                        ? 'bg-error text-error-content'
                        : 'bg-base-200 text-base-content/35',
                    ]"
                  >
                    <Check v-if="row.months[b.key] === 'LUNAS'" class="w-3.5 h-3.5 stroke-[3]" />
                    <Clock v-else-if="row.months[b.key] === 'CICILAN'" class="w-3 h-3" />
                    <X v-else-if="row.months[b.key] === 'BELUM_LUNAS'" class="w-3.5 h-3.5 stroke-[3]" />
                    <span v-else class="text-[10px]">-</span>
                  </div>
                </td>
                <td
                  class="text-right px-3 py-2 font-mono font-bold tabular-nums whitespace-nowrap"
                  :class="row.total_sisa > 0 ? 'text-error' : 'text-success'"
                >
                  {{ formatRupiah(row.total_sisa) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>
    </template>

    <!-- ================================================ -->
    <!-- TAB 3: LAPORAN PEMBAYARAN UMUM (NON-BULANAN) -->
    <!-- ================================================ -->
    <template v-else>
      <div v-if="laporanUmum" class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="text-xs text-base-content/60">Total Tagihan Umum ({{ laporanUmum.ringkasan.jumlah_item }} item)</div>
          <div class="text-xl font-extrabold font-mono text-base-content tabular-nums mt-1">
            {{ formatRupiah(laporanUmum.ringkasan.total_tagihan) }}
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="text-xs text-base-content/60">Sudah Terbayar</div>
          <div class="text-xl font-extrabold font-mono text-success tabular-nums mt-1">
            {{ formatRupiah(laporanUmum.ringkasan.total_terbayar) }}
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="text-xs text-base-content/60">Sisa Tagihan Umum</div>
          <div class="text-xl font-extrabold font-mono text-error tabular-nums mt-1">
            {{ formatRupiah(laporanUmum.ringkasan.total_sisa) }}
          </div>
        </div>
      </div>

      <BaseCard
        title="Rekapitulasi Pembayaran Umum / Insidental"
        subtitle="Paket Kitab Kuning & Seragam, Uang Gedung, Ujian Semester, dan Poskestren"
      >
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
          <div class="sm:col-span-2">
            <BaseInput
              v-model="umumSearch"
              size="sm"
              placeholder="Cari nama santri, NIS, atau nama tipe pembayaran..."
              @keyup.enter="loadCurrentTab"
              @blur="loadCurrentTab"
            >
              <template #icon-left><Search class="w-4 h-4" /></template>
            </BaseInput>
          </div>
          <BaseSelect v-model="umumKategori" size="sm" :options="kategoriOptions" />
          <BaseSelect v-model="umumStatus" size="sm" :options="statusOptions" />
        </div>

        <BaseTable
          :columns="umumColumns"
          :items="laporanUmum?.items || []"
          :loading="loading"
          paginated
          :page-size="10"
          empty-text="Belum ada data tagihan pembayaran umum sesuai filter."
        >
          <template #cell-kode_tagihan="{ item }">
            <div class="font-bold text-xs text-base-content">{{ item.judul_tagihan }}</div>
            <div class="text-[10px] font-mono text-primary">{{ item.kode_tagihan }}</div>
          </template>
          <template #cell-nama_santri="{ item }">
            <div class="font-bold text-xs text-base-content">{{ item.nama_santri }}</div>
            <div class="text-[10px] text-base-content/60">NIS {{ item.nomor_induk }} | {{ item.kelas_madin }}</div>
          </template>
          <template #cell-kategori_santri="{ item }">
            <BaseBadge :variant="getKategoriBadge(item.kategori_santri)" size="xs">{{ item.kategori_santri }}</BaseBadge>
          </template>
          <template #cell-nominal_tagihan="{ item }">
            <span class="font-mono text-xs tabular-nums">{{ formatRupiah(item.nominal_tagihan) }}</span>
          </template>
          <template #cell-nominal_terbayar="{ item }">
            <span class="font-mono text-xs text-success tabular-nums">{{ formatRupiah(item.nominal_terbayar) }}</span>
          </template>
          <template #cell-sisa_tagihan="{ item }">
            <span class="font-mono font-bold text-xs tabular-nums" :class="item.sisa_tagihan > 0 ? 'text-error' : 'text-success'">
              {{ formatRupiah(item.sisa_tagihan) }}
            </span>
          </template>
          <template #cell-status="{ item }">
            <BaseBadge :variant="item.status === 'LUNAS' ? 'success' : item.status === 'CICILAN' ? 'warning' : 'error'" size="xs">
              {{ item.status === 'LUNAS' ? 'Lunas' : item.status === 'CICILAN' ? 'Cicilan' : 'Belum Lunas' }}
            </BaseBadge>
          </template>
        </BaseTable>
      </BaseCard>
    </template>

    <!-- Modal Pratinjau & Cetak Laporan Resmi (PDF) -->
    <BaseModal
      v-model="showPrintModal"
      title="Pratinjau Dokumen Laporan Pembayaran Resmi"
      max-width="4xl"
    >
      <div v-if="laporanHarian" class="space-y-4">
        <div
          id="printable-laporan-keuangan"
          class="p-6 bg-white text-slate-800 rounded-xl border border-slate-300 text-xs space-y-5"
        >
          <div class="flex items-center gap-4 border-b-2 border-emerald-800 pb-3.5">
            <img src="/images/Logo_Qomaruddin.png" alt="Logo PP Qomaruddin" class="w-14 h-14 object-contain" />
            <div class="text-center flex-1">
              <div class="text-[11px] font-bold uppercase text-emerald-800">Yayasan Pondok Pesantren Qomaruddin</div>
              <h2 class="text-base font-black text-emerald-950 uppercase">Pondok Pesantren Qomaruddin Bungah Gresik</h2>
              <p class="text-[11px] text-slate-600">Jl. Sampurnan No. 01 Bungah, Kabupaten Gresik, Jawa Timur 61152</p>
            </div>
          </div>

          <div class="text-center space-y-0.5">
            <h3 class="text-sm font-extrabold uppercase text-slate-900">Laporan Rekapitulasi Pembayaran Santri</h3>
            <p class="text-[11px] text-slate-600">
              Periode: <strong>{{ periodeHarianLabel }}</strong> | Kategori: <strong>{{ harianKategori }}</strong> | Metode: <strong>{{ harianMetode }}</strong>
            </p>
          </div>

          <table class="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr class="bg-emerald-800 text-white font-bold">
                <th class="border border-emerald-900 p-1.5 text-center w-8">No</th>
                <th class="border border-emerald-900 p-1.5 text-center w-32">No. Bukti</th>
                <th class="border border-emerald-900 p-1.5 text-center w-24">Tanggal</th>
                <th class="border border-emerald-900 p-1.5 text-left">Nama Santri (NIS)</th>
                <th class="border border-emerald-900 p-1.5 text-center w-16">Kategori</th>
                <th class="border border-emerald-900 p-1.5 text-center w-24">Metode</th>
                <th class="border border-emerald-900 p-1.5 text-right w-28">Nominal</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, idx) in laporanHarian.items"
                :key="item.id"
                :class="idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'"
              >
                <td class="border border-slate-300 p-1.5 text-center">{{ idx + 1 }}</td>
                <td class="border border-slate-300 p-1.5 text-center font-mono">{{ item.no_kwitansi }}</td>
                <td class="border border-slate-300 p-1.5 text-center">{{ formatDateID(item.tanggal_bayar) }}</td>
                <td class="border border-slate-300 p-1.5 font-semibold">
                  {{ item.nama_santri }} <span class="font-mono font-normal text-slate-500">({{ item.nomor_induk }})</span>
                </td>
                <td class="border border-slate-300 p-1.5 text-center">{{ item.kategori_santri }}</td>
                <td class="border border-slate-300 p-1.5 text-center">{{ item.metode_pembayaran }}</td>
                <td class="border border-slate-300 p-1.5 text-right font-mono font-bold">{{ formatRupiah(item.total_bayar) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-emerald-50 font-extrabold text-emerald-900">
                <td colspan="6" class="border border-slate-300 p-2 text-right uppercase">Total Penerimaan</td>
                <td class="border border-slate-300 p-2 text-right font-mono text-sm">
                  {{ formatRupiah(laporanHarian.ringkasan.total_masuk) }}
                </td>
              </tr>
            </tfoot>
          </table>

          <div class="grid grid-cols-2 gap-6 pt-4">
            <div class="text-center space-y-1">
              <p>Mengetahui,</p>
              <p class="font-bold">Pengasuh / Kepala Pondok Pesantren</p>
              <div class="h-14"></div>
              <p class="font-bold underline">( K.H. Moh. Iklil Sholeh )</p>
            </div>
            <div class="text-center space-y-1">
              <p>Bungah, {{ formatDateLongID() }}</p>
              <p class="font-bold">Bendahara Umum Pondok</p>
              <div class="h-14"></div>
              <p class="font-bold underline">( H. Ahmad Munir, S.E. )</p>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showPrintModal = false">Tutup</BaseButton>
        <BaseButton variant="primary" size="sm" @click="triggerPrint">
          <template #icon-left><Printer class="w-4 h-4" /></template>
          Cetak / Simpan PDF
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
  #printable-laporan-keuangan,
  #printable-laporan-keuangan * {
    visibility: visible;
  }
  #printable-laporan-keuangan {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    border: none !important;
  }
}
</style>
