<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { pembayaranService, METODE_BAYAR_OPTIONS } from '@/services/pembayaranService'
import { exportLaporanKeuanganToExcel } from '@/utils/excelReportGenerator'
import { formatRupiah, formatDateID, formatDateLongID, terbilangRupiah } from '@/utils/formatCurrency'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
  BaseTable,
  BaseModal,
  BaseActionMenu,
} from '@/components/base'
import {
  Search,
  Printer,
  FileSpreadsheet,
  Ban,
  CheckCircle2,
  AlertCircle,
  Receipt,
  RotateCcw,
} from 'lucide-vue-next'

const loading = ref(true)
const transaksiList = ref([])
const feedbackMsg = ref(null)

// Filters
const searchQuery = ref('')
const filterMetode = ref('SEMUA')
const filterKategori = ref('SEMUA')
const filterStatus = ref('SEMUA')
const filterDari = ref('')
const filterSampai = ref('')

// Modal Kwitansi & Void
const showKwitansiModal = ref(false)
const activeKwitansi = ref(null)

const showVoidModal = ref(false)
const trxToVoid = ref(null)
const voidReason = ref('')
const voidLoading = ref(false)

const metodeFilterOptions = [
  { value: 'SEMUA', label: 'Semua Metode Bayar' },
  ...METODE_BAYAR_OPTIONS,
]

const kategoriFilterOptions = [
  { value: 'SEMUA', label: 'Semua Kategori' },
  { value: 'VIP', label: 'Santri VIP' },
  { value: 'REGULER', label: 'Santri Reguler' },
  { value: 'BIASA', label: 'Santri Biasa' },
]

const statusFilterOptions = [
  { value: 'SEMUA', label: 'Semua Status' },
  { value: 'BERHASIL', label: 'Berhasil (Sah)' },
  { value: 'DIBATALKAN', label: 'Dibatalkan (Void)' },
]

const tableColumns = [
  { key: 'no_kwitansi', label: 'No. Bukti' },
  { key: 'tanggal_bayar', label: 'Tanggal' },
  { key: 'nama_santri', label: 'Santri & Kategori' },
  { key: 'metode_pembayaran', label: 'Metode & Petugas' },
  { key: 'total_bayar', label: 'Nominal', class: 'text-right' },
  { key: 'status_transaksi', label: 'Status', class: 'text-center' },
]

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

const loadTransaksi = async () => {
  loading.value = true
  try {
    const res = await pembayaranService.getTransaksiList({
      search: searchQuery.value,
      metode: filterMetode.value,
      kategori: filterKategori.value,
      status: filterStatus.value,
      dari_tanggal: filterDari.value,
      sampai_tanggal: filterSampai.value,
    })
    transaksiList.value = res.data || []
  } catch (err) {
    showToast(err?.message || 'Gagal memuat riwayat transaksi.', 'error')
  } finally {
    loading.value = false
  }
}

const totalNominalSah = computed(() =>
  transaksiList.value
    .filter((t) => t.status_transaksi === 'BERHASIL')
    .reduce((sum, t) => sum + Number(t.total_bayar || 0), 0)
)

const totalTrxSah = computed(
  () => transaksiList.value.filter((t) => t.status_transaksi === 'BERHASIL').length
)

const resetFilters = () => {
  searchQuery.value = ''
  filterMetode.value = 'SEMUA'
  filterKategori.value = 'SEMUA'
  filterStatus.value = 'SEMUA'
  filterDari.value = ''
  filterSampai.value = ''
  loadTransaksi()
}

const openKwitansi = (trx) => {
  activeKwitansi.value = trx
  showKwitansiModal.value = true
}

const openVoidConfirm = (trx) => {
  trxToVoid.value = trx
  voidReason.value = 'Koreksi pencatatan nominal / metode pembayaran petugas'
  showVoidModal.value = true
}

const confirmVoid = async () => {
  if (!trxToVoid.value) return
  voidLoading.value = true
  try {
    const res = await pembayaranService.voidTransaksi(trxToVoid.value.id, voidReason.value)
    showToast(res.message, 'success')
    showVoidModal.value = false
    trxToVoid.value = null
    await loadTransaksi()
  } catch (err) {
    showToast(err?.message || 'Gagal membatalkan transaksi.', 'error')
  } finally {
    voidLoading.value = false
  }
}

const handleExportExcel = () => {
  const validItems = transaksiList.value.filter((t) => t.status_transaksi === 'BERHASIL')
  if (validItems.length === 0) {
    showToast('Tidak ada data transaksi sah untuk diekspor.', 'error')
    return
  }
  exportLaporanKeuanganToExcel({
    title: 'Riwayat Transaksi & Kwitansi Pembayaran Santri',
    periode:
      filterDari.value || filterSampai.value
        ? `${filterDari.value || 'Awal'} s/d ${filterSampai.value || 'Sekarang'}`
        : 'Seluruh Periode Aktif',
    kategori: filterKategori.value,
    metode: filterMetode.value,
    items: validItems,
    filename: `Riwayat_Transaksi_PPQ_${new Date().toISOString().slice(0, 10)}.xls`,
  })
}

const triggerPrint = () => {
  window.print()
}

watch([filterMetode, filterKategori, filterStatus, filterDari, filterSampai], () => {
  loadTransaksi()
})

onMounted(() => {
  loadTransaksi()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Halaman -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Riwayat Transaksi &amp; Kwitansi
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Arsip lengkap seluruh setoran pembayaran santri, cetak ulang kwitansi resmi, dan pengelolaan pembatalan (void).
        </p>
      </div>

      <div class="flex items-center gap-2">
        <BaseButton variant="outline" size="sm" @click="handleExportExcel">
          <template #icon-left><FileSpreadsheet class="w-4 h-4 text-success" /></template>
          Ekspor Excel (.xls)
        </BaseButton>
      </div>
    </div>

    <!-- Feedback Toast -->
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

    <!-- Bar Ringkasan Hasil Filter -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center justify-between">
        <div>
          <div class="text-xs text-base-content/60">Transaksi Sah (Filter Aktif)</div>
          <div class="text-xl font-extrabold text-base-content tabular-nums mt-0.5">
            {{ totalTrxSah }} Kwitansi
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
          <Receipt class="w-5 h-5" />
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-base-100 border border-base-300 sm:col-span-2 flex items-center justify-between">
        <div>
          <div class="text-xs text-base-content/60">Total Kas Masuk Sah (Sesuai Filter)</div>
          <div class="text-2xl font-extrabold font-mono text-success tabular-nums mt-0.5">
            {{ formatRupiah(totalNominalSah) }}
          </div>
        </div>
        <BaseButton variant="ghost" size="xs" @click="resetFilters">
          <template #icon-left><RotateCcw class="w-3.5 h-3.5" /></template>
          Reset Filter
        </BaseButton>
      </div>
    </div>

    <!-- Filter & Tabel Transaksi -->
    <BaseCard>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-5">
        <div class="lg:col-span-2">
          <BaseInput
            v-model="searchQuery"
            size="sm"
            placeholder="Cari No. Kwitansi, Nama Santri, NIS..."
            @keyup.enter="loadTransaksi"
            @blur="loadTransaksi"
          >
            <template #icon-left><Search class="w-4 h-4" /></template>
          </BaseInput>
        </div>

        <BaseSelect
          v-model="filterMetode"
          size="sm"
          :options="metodeFilterOptions"
        />

        <BaseSelect
          v-model="filterKategori"
          size="sm"
          :options="kategoriFilterOptions"
        />

        <BaseSelect
          v-model="filterStatus"
          size="sm"
          :options="statusFilterOptions"
        />

        <BaseButton variant="primary" size="sm" @click="loadTransaksi">
          <template #icon-left><Search class="w-3.5 h-3.5" /></template>
          Terapkan
        </BaseButton>
      </div>

      <BaseTable
        :columns="tableColumns"
        :items="transaksiList"
        :loading="loading"
        paginated
        :page-size="10"
        empty-text="Belum ada transaksi pembayaran yang sesuai dengan filter."
      >
        <template #cell-no_kwitansi="{ item }">
          <div class="font-mono font-bold text-primary text-xs">{{ item.no_kwitansi }}</div>
          <div class="text-[10px] text-base-content/55">
            {{ item.rincian_bayar?.length || 1 }} item tagihan
          </div>
        </template>

        <template #cell-tanggal_bayar="{ item }">
          <div class="text-xs font-medium text-base-content">
            {{ formatDateID(item.tanggal_bayar, true) }}
          </div>
        </template>

        <template #cell-nama_santri="{ item }">
          <div class="font-bold text-xs text-base-content">{{ item.nama_santri }}</div>
          <div class="text-[11px] text-base-content/60 flex items-center gap-1.5 mt-0.5">
            <span class="font-mono">NIS {{ item.nomor_induk }}</span>
            <span>&bull;</span>
            <BaseBadge :variant="getKategoriBadge(item.kategori_santri)" size="xs">
              {{ item.kategori_santri }}
            </BaseBadge>
          </div>
        </template>

        <template #cell-metode_pembayaran="{ item }">
          <div class="text-xs font-semibold text-base-content">
            {{ getMetodeLabel(item.metode_pembayaran) }}
          </div>
          <div class="text-[11px] text-base-content/60">
            Petugas: {{ item.petugas_nama || '-' }}
          </div>
        </template>

        <template #cell-total_bayar="{ item }">
          <div
            class="font-mono font-extrabold text-xs tabular-nums"
            :class="item.status_transaksi === 'DIBATALKAN' ? 'line-through text-base-content/40' : 'text-success'"
          >
            {{ formatRupiah(item.total_bayar) }}
          </div>
        </template>

        <template #cell-status_transaksi="{ item }">
          <BaseBadge
            :variant="item.status_transaksi === 'BERHASIL' ? 'success' : 'error'"
            size="xs"
          >
            {{ item.status_transaksi === 'BERHASIL' ? 'Sah' : 'Void / Batal' }}
          </BaseBadge>
        </template>

        <template #actions="{ item }">
          <BaseActionMenu label="Aksi" :menu-width="210">
            <template #default="{ close }">
              <button
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left hover:bg-base-200 text-base-content font-medium"
                @click="openKwitansi(item); close()"
              >
                <Printer class="w-4 h-4 text-primary" />
                <span>Lihat &amp; Cetak Kwitansi</span>
              </button>

              <button
                v-if="item.status_transaksi === 'BERHASIL'"
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left hover:bg-error/10 text-error font-medium"
                @click="openVoidConfirm(item); close()"
              >
                <Ban class="w-4 h-4" />
                <span>Batalkan (Void)</span>
              </button>
            </template>
          </BaseActionMenu>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Modal Cetak Ulang Kwitansi -->
    <BaseModal
      v-model="showKwitansiModal"
      title="Pratinjau & Cetak Ulang Kwitansi"
      max-width="3xl"
    >
      <div v-if="activeKwitansi" class="space-y-4">
        <div
          id="printable-riwayat-kwitansi"
          class="p-6 bg-white text-slate-800 rounded-xl border-2 border-emerald-800/30 text-xs space-y-4"
        >
          <div class="flex items-center justify-between gap-4 border-b-2 border-emerald-800 pb-3">
            <div class="flex items-center gap-3">
              <img
                src="/images/Logo_Qomaruddin.png"
                alt="Logo PP Qomaruddin"
                class="w-11 h-11 object-contain"
              />
              <div>
                <h2 class="text-sm sm:text-base font-black text-emerald-900 uppercase">
                  Pondok Pesantren Qomaruddin Bungah Gresik
                </h2>
                <p class="text-[11px] text-slate-600">
                  Jl. Sampurnan No. 01 Bungah, Gresik, Jawa Timur 61152
                </p>
              </div>
            </div>
            <div class="text-right">
              <div class="text-[10px] font-bold uppercase text-slate-500">Salinan Kwitansi</div>
              <div class="font-mono font-extrabold text-sm text-emerald-800">
                {{ activeKwitansi.no_kwitansi }}
              </div>
              <div class="text-[10px] text-slate-500">
                {{ formatDateID(activeKwitansi.tanggal_bayar, true) }}
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div class="space-y-1">
              <div><span class="text-slate-500">Santri:</span> <strong>{{ activeKwitansi.nama_santri }}</strong></div>
              <div><span class="text-slate-500">NIS:</span> <strong class="font-mono">{{ activeKwitansi.nomor_induk }}</strong></div>
            </div>
            <div class="space-y-1">
              <div><span class="text-slate-500">Kategori:</span> <strong class="text-emerald-800">{{ activeKwitansi.kategori_santri }}</strong></div>
              <div><span class="text-slate-500">Metode:</span> <strong>{{ getMetodeLabel(activeKwitansi.metode_pembayaran) }}</strong></div>
            </div>
          </div>

          <table class="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr class="bg-emerald-800 text-white font-bold">
                <th class="border border-emerald-900 p-2 text-center w-8">No</th>
                <th class="border border-emerald-900 p-2 text-left">Uraian Tagihan</th>
                <th class="border border-emerald-900 p-2 text-center w-24">Periode</th>
                <th class="border border-emerald-900 p-2 text-right w-32">Nominal</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(item, idx) in activeKwitansi.rincian_bayar"
                :key="idx"
                :class="idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'"
              >
                <td class="border border-slate-300 p-2 text-center">{{ idx + 1 }}</td>
                <td class="border border-slate-300 p-2 font-semibold">{{ item.judul_tagihan }}</td>
                <td class="border border-slate-300 p-2 text-center">{{ item.periode_bulan }}</td>
                <td class="border border-slate-300 p-2 text-right font-mono font-bold">
                  {{ formatRupiah(item.nominal_dibayar) }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-emerald-50 font-extrabold text-emerald-900">
                <td colspan="3" class="border border-slate-300 p-2 text-right">TOTAL DITERIMA</td>
                <td class="border border-slate-300 p-2 text-right font-mono text-sm">
                  {{ formatRupiah(activeKwitansi.total_bayar) }}
                </td>
              </tr>
            </tfoot>
          </table>

          <div class="flex items-center justify-between gap-3 p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
            <div>
              <div class="text-[10px] font-bold uppercase text-emerald-800">Terbilang:</div>
              <div class="font-bold italic text-slate-900">"{{ terbilangRupiah(activeKwitansi.total_bayar) }}"</div>
            </div>
            <div
              class="px-3.5 py-1 rounded-lg border-2 font-black uppercase text-xs"
              :class="activeKwitansi.status_transaksi === 'BERHASIL' ? 'border-emerald-700 text-emerald-800' : 'border-rose-700 text-rose-700'"
            >
              {{ activeKwitansi.status_transaksi === 'BERHASIL' ? 'SAH / LUNAS' : 'DIBATALKAN' }}
            </div>
          </div>

          <div class="flex justify-end pt-2">
            <div class="text-center space-y-1">
              <p class="text-slate-600">Bungah, {{ formatDateLongID(activeKwitansi.tanggal_bayar) }}</p>
              <p class="font-semibold">Petugas Pembayaran Pondok,</p>
              <div class="h-10"></div>
              <p class="font-bold underline">( {{ activeKwitansi.petugas_nama || '-' }} )</p>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showKwitansiModal = false">Tutup</BaseButton>
        <BaseButton variant="primary" size="sm" @click="triggerPrint">
          <template #icon-left><Printer class="w-4 h-4" /></template>
          Cetak / PDF
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Modal Konfirmasi Pembatalan (Void) -->
    <BaseModal
      v-model="showVoidModal"
      title="Konfirmasi Pembatalan Transaksi (Void)"
      max-width="md"
    >
      <div v-if="trxToVoid" class="space-y-4 text-xs">
        <div class="p-3.5 rounded-xl bg-error/10 border border-error/30 text-error space-y-1">
          <div class="font-bold">Perhatian Pembatalan Kas Masuk</div>
          <p class="leading-relaxed">
            Membatalkan kwitansi <strong class="font-mono">{{ trxToVoid.no_kwitansi }}</strong> senilai
            <strong>{{ formatRupiah(trxToVoid.total_bayar) }}</strong> atas nama <strong>{{ trxToVoid.nama_santri }}</strong>
            akan mengembalikan status tagihan terkait menjadi Belum Lunas / Cicilan.
          </p>
        </div>

        <BaseInput
          v-model="voidReason"
          label="Alasan Pembatalan"
          placeholder="Tuliskan alasan pembatalan untuk jejak audit bendahara"
          required
        />
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showVoidModal = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" :loading="voidLoading" @click="confirmVoid">
          <template #icon-left><Ban class="w-4 h-4" /></template>
          Ya, Batalkan Transaksi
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
  #printable-riwayat-kwitansi,
  #printable-riwayat-kwitansi * {
    visibility: visible;
  }
  #printable-riwayat-kwitansi {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    border: none !important;
  }
}
</style>
