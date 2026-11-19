<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import {
  pembayaranService,
  PERIODE_BULAN_OPTIONS,
  METODE_BAYAR_OPTIONS,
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
  BarChart3,
  FileSpreadsheet,
  Printer,
  Wallet,
  Banknote,
  Building2,
  Receipt,
  AlertCircle,
} from 'lucide-vue-next'

const loading = ref(true)
const errorMsg = ref('')
const laporan = ref(null)

// Filter Laporan
const modePeriode = ref('BULANAN') // HARIAN | BULANAN | TAHUNAN
const selectedTanggal = ref(new Date().toISOString().slice(0, 10))
const selectedBulan = ref('November 2026')
const selectedKategori = ref('SEMUA')
const selectedMetode = ref('SEMUA')

// Modal Cetak Laporan Resmi
const showPrintModal = ref(false)

const modeOptions = [
  { value: 'HARIAN', label: 'Rekap Kas Harian' },
  { value: 'BULANAN', label: 'Rekap Kas Bulanan' },
  { value: 'TAHUNAN', label: 'Rekap Kas Tahunan (TA 2026/2027)' },
]

const bulanOptions = [
  { value: 'SEMUA', label: 'Semua Bulan' },
  ...PERIODE_BULAN_OPTIONS.map((p) => ({ value: p, label: p })),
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

const tableColumns = [
  { key: 'no_kwitansi', label: 'No. Kwitansi' },
  { key: 'tanggal_bayar', label: 'Tanggal' },
  { key: 'nama_santri', label: 'Santri' },
  { key: 'kategori_santri', label: 'Kategori', class: 'text-center' },
  { key: 'metode_pembayaran', label: 'Metode Bayar' },
  { key: 'kasir_nama', label: 'Kasir' },
  { key: 'total_bayar', label: 'Nominal Masuk', class: 'text-right' },
]

const periodeLabelAktif = computed(() => {
  if (modePeriode.value === 'HARIAN') return `Harian (${formatDateLongID(selectedTanggal.value)})`
  if (modePeriode.value === 'BULANAN') {
    return selectedBulan.value === 'SEMUA'
      ? 'Bulanan (Semua Periode)'
      : `Bulan ${selectedBulan.value}`
  }
  return 'Tahun Ajaran 2026/2027 (Keseluruhan)'
})

const getKategoriBadge = (kat) => {
  if (kat === 'VIP') return 'accent'
  if (kat === 'BIASA') return 'secondary'
  return 'primary'
}

const loadLaporan = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await pembayaranService.getLaporanKeuangan({
      mode_periode: modePeriode.value,
      tanggal: selectedTanggal.value,
      periode_bulan: selectedBulan.value,
      kategori: selectedKategori.value,
      metode: selectedMetode.value,
    })
    laporan.value = res.data
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat laporan keuangan.'
  } finally {
    loading.value = false
  }
}

const handleExportExcel = () => {
  const items = laporan.value?.items || []
  if (items.length === 0) return
  exportLaporanKeuanganToExcel({
    title: `Laporan Keuangan Kas Masuk Santri (${modePeriode.value})`,
    periode: periodeLabelAktif.value,
    kategori: selectedKategori.value,
    metode: selectedMetode.value,
    items,
    filename: `Laporan_Keuangan_PPQ_${modePeriode.value}_${new Date().toISOString().slice(0, 10)}.xls`,
  })
}

const triggerPrintReport = () => {
  window.print()
}

watch([modePeriode, selectedTanggal, selectedBulan, selectedKategori, selectedMetode], () => {
  loadLaporan()
})

onMounted(() => {
  loadLaporan()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Halaman -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Laporan &amp; Rekapitulasi Keuangan
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Laporan penerimaan kas masuk harian, bulanan, dan tahunan lengkap dengan ekspor Excel berumus asli dan dokumen cetak resmi.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          :disabled="!laporan?.items?.length"
          @click="handleExportExcel"
        >
          <template #icon-left><FileSpreadsheet class="w-4 h-4 text-success" /></template>
          Ekspor Excel (.xls)
        </BaseButton>

        <BaseButton
          variant="primary"
          size="sm"
          :disabled="!laporan?.items?.length"
          @click="showPrintModal = true"
        >
          <template #icon-left><Printer class="w-4 h-4" /></template>
          Cetak Laporan Resmi (PDF)
        </BaseButton>
      </div>
    </div>

    <!-- Filter Panel -->
    <BaseCard>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <BaseSelect
          v-model="modePeriode"
          label="Cakupan Laporan"
          size="sm"
          :options="modeOptions"
        />

        <BaseInput
          v-if="modePeriode === 'HARIAN'"
          v-model="selectedTanggal"
          type="date"
          label="Pilih Tanggal"
          size="sm"
        />

        <BaseSelect
          v-else-if="modePeriode === 'BULANAN'"
          v-model="selectedBulan"
          label="Periode Bulan"
          size="sm"
          :options="bulanOptions"
        />

        <BaseSelect
          v-model="selectedKategori"
          label="Kategori Santri"
          size="sm"
          :options="kategoriOptions"
        />

        <BaseSelect
          v-model="selectedMetode"
          label="Metode Pembayaran"
          size="sm"
          :options="metodeOptions"
        />
      </div>
    </BaseCard>

    <div v-if="errorMsg" class="alert alert-error rounded-xl text-sm">
      <AlertCircle class="w-5 h-5" />
      <span>{{ errorMsg }}</span>
    </div>

    <!-- KPI Ringkasan Laporan -->
    <template v-if="laporan">
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="flex items-center justify-between text-xs text-base-content/60">
            <span>Total Kas Masuk</span>
            <Wallet class="w-4 h-4 text-primary" />
          </div>
          <div class="text-xl font-extrabold font-mono text-success tabular-nums mt-1.5">
            {{ formatRupiah(laporan.ringkasan.total_kas_masuk) }}
          </div>
          <div class="text-[11px] text-base-content/60 mt-1">{{ periodeLabelAktif }}</div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="flex items-center justify-between text-xs text-base-content/60">
            <span>Jumlah Kwitansi Sah</span>
            <Receipt class="w-4 h-4 text-secondary" />
          </div>
          <div class="text-xl font-extrabold text-base-content tabular-nums mt-1.5">
            {{ laporan.ringkasan.jumlah_transaksi }} Transaksi
          </div>
          <div class="text-[11px] text-base-content/60 mt-1">
            Rata-rata: {{ formatRupiah(laporan.ringkasan.rata_rata_transaksi) }}
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="flex items-center justify-between text-xs text-base-content/60">
            <span>Penerimaan Tunai Loket</span>
            <Banknote class="w-4 h-4 text-primary" />
          </div>
          <div class="text-xl font-extrabold font-mono text-base-content tabular-nums mt-1.5">
            {{ formatRupiah(laporan.ringkasan.tunai_total) }}
          </div>
          <div class="text-[11px] text-base-content/60 mt-1">Setoran fisik kasir pondok</div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="flex items-center justify-between text-xs text-base-content/60">
            <span>Penerimaan Non-Tunai</span>
            <Building2 class="w-4 h-4 text-accent" />
          </div>
          <div class="text-xl font-extrabold font-mono text-base-content tabular-nums mt-1.5">
            {{ formatRupiah(laporan.ringkasan.non_tunai_total) }}
          </div>
          <div class="text-[11px] text-base-content/60 mt-1">Transfer Bank, QRIS &amp; VA</div>
        </div>
      </div>

      <!-- Ringkasan Per Kategori & Metode -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <BaseCard title="Rekapitulasi per Kategori Santri" subtitle="Kontribusi kas masuk kategori VIP, Reguler, dan Biasa">
          <div class="space-y-2.5">
            <div
              v-for="kat in laporan.by_kategori"
              :key="kat.kategori"
              class="flex items-center justify-between p-3 rounded-xl bg-base-200/60 border border-base-300 text-xs"
            >
              <div class="flex items-center gap-2.5">
                <BaseBadge :variant="getKategoriBadge(kat.kategori)" size="sm">
                  {{ kat.kategori }}
                </BaseBadge>
                <span class="text-base-content/70">{{ kat.count }} transaksi</span>
              </div>
              <span class="font-mono font-extrabold text-base-content tabular-nums">
                {{ formatRupiah(kat.total) }}
              </span>
            </div>
          </div>
        </BaseCard>

        <BaseCard title="Rekapitulasi per Kanal Pembayaran" subtitle="Rincian kas berdasarkan metode transaksi">
          <div class="space-y-2.5">
            <div
              v-for="m in laporan.by_metode"
              :key="m.kode"
              class="flex items-center justify-between p-3 rounded-xl bg-base-200/60 border border-base-300 text-xs"
            >
              <div>
                <div class="font-bold text-base-content">{{ m.label }}</div>
                <div class="text-[11px] text-base-content/60">{{ m.count }} transaksi tercatat</div>
              </div>
              <span class="font-mono font-extrabold text-base-content tabular-nums">
                {{ formatRupiah(m.total) }}
              </span>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Tabel Rincian Jurnal Kas Masuk -->
      <BaseCard
        title="Rincian Jurnal Kas Masuk"
        :subtitle="`Periode aktif: ${periodeLabelAktif}`"
      >
        <BaseTable
          :columns="tableColumns"
          :items="laporan.items"
          :loading="loading"
          paginated
          :page-size="10"
          empty-text="Tidak ada transaksi kas masuk pada periode dan filter yang dipilih."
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
            <span class="text-xs font-medium text-base-content/80">{{ item.metode_pembayaran }}</span>
          </template>

          <template #cell-kasir_nama="{ item }">
            <span class="text-xs text-base-content/75">{{ item.kasir_nama }}</span>
          </template>

          <template #cell-total_bayar="{ item }">
            <span class="font-mono font-extrabold text-xs text-success tabular-nums">
              {{ formatRupiah(item.total_bayar) }}
            </span>
          </template>
        </BaseTable>
      </BaseCard>
    </template>

    <!-- Modal Pratinjau & Cetak Laporan Keuangan Resmi -->
    <BaseModal
      v-model="showPrintModal"
      title="Pratinjau Dokumen Laporan Keuangan Resmi"
      max-width="4xl"
    >
      <div v-if="laporan" class="space-y-4">
        <div
          id="printable-laporan-keuangan"
          class="p-6 bg-white text-slate-800 rounded-xl border border-slate-300 text-xs space-y-5"
        >
          <!-- Kop Surat Resmi PP. Qomaruddin -->
          <div class="flex items-center gap-4 border-b-2 border-emerald-800 pb-3.5">
            <img
              src="/images/Logo_Qomaruddin.png"
              alt="Logo PP Qomaruddin"
              class="w-14 h-14 object-contain"
            />
            <div class="text-center flex-1">
              <div class="text-[11px] font-bold uppercase text-emerald-800">
                Yayasan Pondok Pesantren Qomaruddin
              </div>
              <h2 class="text-base font-black text-emerald-950 uppercase">
                Pondok Pesantren Qomaruddin Bungah Gresik
              </h2>
              <p class="text-[11px] text-slate-600">
                Jl. Sampurnan No. 01 Bungah, Kabupaten Gresik, Jawa Timur 61152
              </p>
            </div>
          </div>

          <div class="text-center space-y-0.5">
            <h3 class="text-sm font-extrabold uppercase text-slate-900">
              Laporan Rekapitulasi Penerimaan Kas Santri
            </h3>
            <p class="text-[11px] text-slate-600">
              Periode: <strong>{{ periodeLabelAktif }}</strong> | Kategori: <strong>{{ selectedKategori }}</strong> | Metode: <strong>{{ selectedMetode }}</strong>
            </p>
          </div>

          <!-- Ringkasan Cepat -->
          <div class="grid grid-cols-3 gap-3 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-center">
            <div>
              <div class="text-[10px] text-emerald-800 font-semibold">Total Transaksi</div>
              <div class="text-sm font-black text-emerald-950">{{ laporan.ringkasan.jumlah_transaksi }} Kwitansi</div>
            </div>
            <div>
              <div class="text-[10px] text-emerald-800 font-semibold">Tunai / Non-Tunai</div>
              <div class="text-[11px] font-bold text-slate-800">
                {{ formatRupiah(laporan.ringkasan.tunai_total) }} / {{ formatRupiah(laporan.ringkasan.non_tunai_total) }}
              </div>
            </div>
            <div>
              <div class="text-[10px] text-emerald-800 font-semibold">Total Kas Masuk</div>
              <div class="text-sm font-black font-mono text-emerald-900">
                {{ formatRupiah(laporan.ringkasan.total_kas_masuk) }}
              </div>
            </div>
          </div>

          <table class="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr class="bg-emerald-800 text-white font-bold">
                <th class="border border-emerald-900 p-1.5 text-center w-8">No</th>
                <th class="border border-emerald-900 p-1.5 text-center w-32">No. Kwitansi</th>
                <th class="border border-emerald-900 p-1.5 text-center w-24">Tanggal</th>
                <th class="border border-emerald-900 p-1.5 text-left">Nama Santri (NIS)</th>
                <th class="border border-emerald-900 p-1.5 text-center w-16">Kategori</th>
                <th class="border border-emerald-900 p-1.5 text-center w-24">Metode</th>
                <th class="border border-emerald-900 p-1.5 text-right w-28">Nominal</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, idx) in laporan.items"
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
                <td class="border border-slate-300 p-1.5 text-right font-mono font-bold">
                  {{ formatRupiah(item.total_bayar) }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-emerald-50 font-extrabold text-emerald-900">
                <td colspan="6" class="border border-slate-300 p-2 text-right uppercase">
                  Total Keseluruhan Kas Masuk
                </td>
                <td class="border border-slate-300 p-2 text-right font-mono text-sm">
                  {{ formatRupiah(laporan.ringkasan.total_kas_masuk) }}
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
        <BaseButton variant="primary" size="sm" @click="triggerPrintReport">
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
