<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { pembayaranService } from '@/services/pembayaranService'
import { useAuthStore } from '@/stores/authStore'
import { formatRupiah, formatDateID } from '@/utils/formatCurrency'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
} from '@/components/base'
import {
  Wallet,
  CreditCard,
  AlertCircle,
  TrendingUp,
  Receipt,
  Layers,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Clock,
  Banknote,
  Building2,
  QrCode,
  ShieldCheck,
  RefreshCw,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const errorMsg = ref('')
const summary = ref(null)

const currentUserRole = computed(() =>
  String(authStore.user?.role || 'ADMIN_UTAMA').toUpperCase()
)
const currentUserName = computed(
  () => authStore.user?.name || authStore.userName || 'Abdullah Syauqillah, S.Kom.'
)
const currentRoleLabel = computed(
  () => authStore.user?.role_label || 'Administrator Keuangan'
)

const isKasir = computed(() => currentUserRole.value.includes('KASIR'))
const isBankMini = computed(() => currentUserRole.value.includes('BANK_MINI'))

const maxDailyTotal = computed(() => {
  const list = summary.value?.trend_harian || []
  const max = Math.max(...list.map((d) => Number(d.total || 0)), 1)
  return max
})

const getBarHeightPercent = (val) => {
  const ratio = (Number(val || 0) / maxDailyTotal.value) * 100
  return Math.max(8, Math.round(ratio))
}

const getKategoriBadge = (kat) => {
  if (kat === 'VIP') return 'accent'
  if (kat === 'BIASA') return 'secondary'
  return 'primary'
}

const getMetodeLabel = (kode) => {
  if (kode === 'TUNAI') return 'Tunai Loket'
  if (kode === 'TRANSFER_BANK') return 'Transfer Bank'
  if (kode === 'QRIS') return 'QRIS'
  if (kode === 'VIRTUAL_ACCOUNT') return 'Virtual Account'
  return kode
}

const getMetodeIcon = (kode) => {
  if (kode === 'TUNAI') return Banknote
  if (kode === 'TRANSFER_BANK') return Building2
  if (kode === 'QRIS') return QrCode
  return CreditCard
}

const loadDashboard = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await pembayaranService.getDashboardSummary()
    summary.value = res.data
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat ringkasan keuangan santri.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboard()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Halaman -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2.5 flex-wrap">
          <h1 class="text-xl sm:text-2xl font-bold text-base-content">
            Dashboard Keuangan Santri
          </h1>
          <BaseBadge variant="primary" size="sm">
            TA {{ summary?.tahun_ajaran || '2026/2027' }}
          </BaseBadge>
        </div>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Ikhtisar arus kas syahriah, piutang asrama, dan realisasi pembayaran santri Pondok Pesantren Qomaruddin.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          :loading="loading"
          @click="loadDashboard"
        >
          <template #icon-left>
            <RefreshCw class="w-4 h-4" />
          </template>
          Muat Ulang
        </BaseButton>

        <BaseButton
          variant="primary"
          size="sm"
          @click="router.push('/modules/pembayaran/kasir')"
        >
          <template #icon-left>
            <CreditCard class="w-4 h-4" />
          </template>
          Buka Loket Kasir
        </BaseButton>
      </div>
    </div>

    <!-- Banner Konteks Peran Petugas Aktif -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-base-100 border border-base-300 shadow-xs">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <ShieldCheck class="w-5 h-5" />
        </div>
        <div>
          <div class="text-xs text-base-content/60">Petugas Keuangan Aktif</div>
          <div class="text-sm font-bold text-base-content flex items-center gap-2 flex-wrap">
            <span>{{ currentUserName }}</span>
            <BaseBadge variant="neutral" size="xs">{{ currentRoleLabel }}</BaseBadge>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <BaseButton
          v-if="!isKasir && !isBankMini"
          variant="ghost"
          size="xs"
          @click="router.push('/modules/pembayaran/tagihan')"
        >
          <template #icon-left><Layers class="w-3.5 h-3.5" /></template>
          Generate Tagihan
        </BaseButton>
        <BaseButton
          variant="ghost"
          size="xs"
          @click="router.push('/modules/pembayaran/tunggakan')"
        >
          <template #icon-left><AlertCircle class="w-3.5 h-3.5 text-error" /></template>
          Cek Tunggakan
        </BaseButton>
        <BaseButton
          variant="ghost"
          size="xs"
          @click="router.push('/modules/pembayaran/laporan')"
        >
          <template #icon-left><BarChart3 class="w-3.5 h-3.5 text-primary" /></template>
          Ekspor Laporan
        </BaseButton>
      </div>
    </div>

    <!-- Error Alert -->
    <div
      v-if="errorMsg"
      class="alert alert-error rounded-xl text-sm border border-error/30"
    >
      <AlertCircle class="w-5 h-5 shrink-0" />
      <span>{{ errorMsg }}</span>
    </div>

    <!-- Skeleton Loading -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div
        v-for="n in 4"
        :key="'kpi-skel-' + n"
        class="p-5 rounded-2xl bg-base-100 border border-base-300 animate-pulse space-y-3"
      >
        <div class="h-4 bg-base-300 rounded w-1/2"></div>
        <div class="h-8 bg-base-300 rounded w-3/4"></div>
        <div class="h-3 bg-base-300 rounded w-2/3"></div>
      </div>
    </div>

    <!-- Main Dashboard Content -->
    <template v-else-if="summary">
      <!-- 4 KPI Cards Utama -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <!-- KPI 1: Kas Masuk Hari Ini -->
        <div class="p-5 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex flex-col justify-between gap-3">
          <div class="flex items-start justify-between gap-2">
            <span class="text-xs font-semibold uppercase tracking-wide text-base-content/60">
              Kas Masuk Hari Ini
            </span>
            <div class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Wallet class="w-5 h-5" />
            </div>
          </div>
          <div>
            <div class="text-2xl font-extrabold text-base-content tabular-nums tracking-tight">
              {{ formatRupiah(summary.kas_masuk_hari_ini) }}
            </div>
            <p class="text-xs text-base-content/65 mt-1">
              {{ summary.jumlah_trx_hari_ini }} transaksi diterima loket &amp; non-tunai
            </p>
          </div>
        </div>

        <!-- KPI 2: Penerimaan Periode Berjalan -->
        <div class="p-5 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex flex-col justify-between gap-3">
          <div class="flex items-start justify-between gap-2">
            <span class="text-xs font-semibold uppercase tracking-wide text-base-content/60">
              Total Kas Masuk Akumulatif
            </span>
            <div class="w-9 h-9 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
              <TrendingUp class="w-5 h-5" />
            </div>
          </div>
          <div>
            <div class="text-2xl font-extrabold text-success tabular-nums tracking-tight">
              {{ formatRupiah(summary.total_kas_masuk) }}
            </div>
            <p class="text-xs text-base-content/65 mt-1">
              {{ summary.status_tagihan_count.lunas }} tagihan lunas &bull; {{ summary.status_tagihan_count.cicilan }} cicilan
            </p>
          </div>
        </div>

        <!-- KPI 3: Total Piutang / Tunggakan -->
        <div class="p-5 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex flex-col justify-between gap-3">
          <div class="flex items-start justify-between gap-2">
            <span class="text-xs font-semibold uppercase tracking-wide text-base-content/60">
              Sisa Piutang / Tunggakan
            </span>
            <div class="w-9 h-9 rounded-xl bg-error/10 text-error flex items-center justify-center shrink-0">
              <AlertCircle class="w-5 h-5" />
            </div>
          </div>
          <div>
            <div class="text-2xl font-extrabold text-error tabular-nums tracking-tight">
              {{ formatRupiah(summary.total_piutang) }}
            </div>
            <p class="text-xs text-base-content/65 mt-1">
              Tersebar pada <strong>{{ summary.jumlah_santri_menunggak }}</strong> santri aktif
            </p>
          </div>
        </div>

        <!-- KPI 4: Rasio Kolektibilitas -->
        <div class="p-5 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex flex-col justify-between gap-3">
          <div class="flex items-start justify-between gap-2">
            <span class="text-xs font-semibold uppercase tracking-wide text-base-content/60">
              Kolektibilitas Syahriah
            </span>
            <div class="w-9 h-9 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0">
              <CheckCircle2 class="w-5 h-5" />
            </div>
          </div>
          <div>
            <div class="flex items-baseline gap-2">
              <span class="text-2xl font-extrabold text-base-content tabular-nums">
                {{ summary.kolektibilitas_persen }}%
              </span>
              <span class="text-xs text-base-content/60">tertagih</span>
            </div>
            <progress
              class="progress progress-primary w-full h-2 mt-2"
              :value="summary.kolektibilitas_persen"
              max="100"
            ></progress>
          </div>
        </div>
      </div>

      <!-- Baris Tengah: Arus Kas 7 Hari + Realisasi Kategori Santri -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Grafik Arus Kas 7 Hari Terakhir (7 kolom) -->
        <BaseCard
          title="Arus Kas Masuk 7 Hari Terakhir"
          subtitle="Total penerimaan harian dari seluruh loket kasir dan kanal transfer"
          class="lg:col-span-7"
        >
          <template #header-action>
            <BaseButton
              variant="ghost"
              size="xs"
              @click="router.push('/modules/pembayaran/laporan')"
            >
              Lihat Laporan
              <template #icon-right><ArrowRight class="w-3.5 h-3.5" /></template>
            </BaseButton>
          </template>

          <div class="pt-4">
            <div class="h-52 flex items-end justify-between gap-2 sm:gap-4 px-2 pb-2 border-b border-base-300">
              <div
                v-for="day in summary.trend_harian"
                :key="day.date"
                class="flex-1 flex flex-col items-center justify-end h-full gap-1.5 group"
              >
                <div class="text-[10px] font-mono font-semibold text-base-content/70 text-center truncate max-w-full">
                  {{ day.total > 0 ? formatRupiah(day.total, false) : '0' }}
                </div>
                <div class="w-full max-w-[44px] flex-1 flex items-end">
                  <div
                    class="w-full rounded-t-lg transition-all duration-300 bg-primary/85 group-hover:bg-primary"
                    :style="{ height: `${getBarHeightPercent(day.total)}%` }"
                    :title="`${day.label}: ${formatRupiah(day.total)} (${day.count} transaksi)`"
                  ></div>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between gap-2 sm:gap-4 px-2 pt-2.5">
              <div
                v-for="day in summary.trend_harian"
                :key="'lbl-' + day.date"
                class="flex-1 text-center"
              >
                <div class="text-[11px] font-semibold text-base-content/80 truncate">
                  {{ day.label }}
                </div>
                <div class="text-[10px] text-base-content/50">
                  {{ day.count }} trx
                </div>
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Realisasi per Kategori Santri (5 kolom) -->
        <BaseCard
          title="Realisasi per Kategori Santri"
          subtitle="Perbandingan tagihan lunas vs piutang (VIP, Reguler, Biasa)"
          class="lg:col-span-5"
        >
          <div class="space-y-4">
            <div
              v-for="kat in summary.kategori_breakdown"
              :key="kat.kategori"
              class="p-3.5 rounded-xl bg-base-200/60 border border-base-300 space-y-2"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <BaseBadge :variant="getKategoriBadge(kat.kategori)" size="sm">
                    {{ kat.kategori }}
                  </BaseBadge>
                  <span class="text-xs text-base-content/70">
                    {{ kat.jumlah_santri }} santri
                  </span>
                </div>
                <span class="text-xs font-bold font-mono text-base-content">
                  {{ kat.persen_lunas }}% Lunas
                </span>
              </div>

              <progress
                class="progress w-full h-2"
                :class="
                  kat.kategori === 'VIP'
                    ? 'progress-warning'
                    : kat.kategori === 'BIASA'
                    ? 'progress-info'
                    : 'progress-primary'
                "
                :value="kat.persen_lunas"
                max="100"
              ></progress>

              <div class="flex items-center justify-between text-[11px] tabular-nums">
                <span class="text-success font-semibold">
                  Masuk: {{ formatRupiah(kat.terbayar) }}
                </span>
                <span class="text-error font-medium">
                  Piutang: {{ formatRupiah(kat.piutang) }}
                </span>
              </div>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Baris Bawah: Kanal Pembayaran + Transaksi Terbaru -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Metode Pembayaran -->
        <BaseCard
          title="Distribusi Metode Pembayaran"
          subtitle="Proporsi setoran tunai loket vs kanal non-tunai"
          class="lg:col-span-4"
        >
          <div class="space-y-3">
            <div
              v-for="m in summary.metode_breakdown"
              :key="m.kode"
              class="flex items-center justify-between gap-3 p-3 rounded-xl border border-base-300 bg-base-100"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <component :is="getMetodeIcon(m.kode)" class="w-4 h-4" />
                </div>
                <div class="min-w-0">
                  <div class="text-xs font-bold text-base-content truncate">{{ m.label }}</div>
                  <div class="text-[11px] text-base-content/60">{{ m.count }} transaksi ({{ m.persen }}%)</div>
                </div>
              </div>
              <div class="text-xs font-bold font-mono text-base-content tabular-nums shrink-0">
                {{ formatRupiah(m.total) }}
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Transaksi Terakhir -->
        <BaseCard
          title="Transaksi Pembayaran Terbaru"
          subtitle="Setoran syahriah dan biaya pesantren yang terakhir tercatat"
          class="lg:col-span-8"
        >
          <template #header-action>
            <BaseButton
              variant="outline"
              size="xs"
              @click="router.push('/modules/pembayaran/transaksi')"
            >
              Semua Riwayat
              <template #icon-right><ArrowRight class="w-3.5 h-3.5" /></template>
            </BaseButton>
          </template>

          <div class="overflow-x-auto">
            <table class="table table-sm w-full text-xs">
              <thead>
                <tr class="text-base-content/65 border-b border-base-300">
                  <th>No. Kwitansi</th>
                  <th>Santri</th>
                  <th>Metode</th>
                  <th>Tanggal</th>
                  <th class="text-right">Nominal</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="trx in summary.transaksi_terbaru"
                  :key="trx.id"
                  class="hover:bg-base-200/50 border-b border-base-200"
                >
                  <td class="font-mono font-semibold text-primary whitespace-nowrap">
                    {{ trx.no_kwitansi }}
                  </td>
                  <td>
                    <div class="font-bold text-base-content">{{ trx.nama_santri }}</div>
                    <div class="text-[11px] text-base-content/60 flex items-center gap-1.5 mt-0.5">
                      <span>NIS {{ trx.nomor_induk }}</span>
                      <span>&bull;</span>
                      <BaseBadge :variant="getKategoriBadge(trx.kategori_santri)" size="xs">
                        {{ trx.kategori_santri }}
                      </BaseBadge>
                    </div>
                  </td>
                  <td class="whitespace-nowrap">
                    <span class="font-medium text-base-content/80">
                      {{ getMetodeLabel(trx.metode_pembayaran) }}
                    </span>
                  </td>
                  <td class="whitespace-nowrap text-base-content/70">
                    <div class="flex items-center gap-1">
                      <Clock class="w-3 h-3 opacity-60" />
                      {{ formatDateID(trx.tanggal_bayar) }}
                    </div>
                  </td>
                  <td class="text-right font-mono font-bold text-success whitespace-nowrap tabular-nums">
                    {{ formatRupiah(trx.total_bayar) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </BaseCard>
      </div>
    </template>
  </div>
</template>
