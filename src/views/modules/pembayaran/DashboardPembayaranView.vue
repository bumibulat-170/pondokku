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
  Layers,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Users,
  School,
  Award,
  BookOpen,
  UserCheck,
  ShieldCheck,
  RefreshCw,
  FileCheck2,
  Calendar,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const errorMsg = ref('')
const summary = ref(null)

const currentUserName = computed(
  () => authStore.user?.name || authStore.userName || 'Abdullah Syauqillah, S.Kom.'
)
const currentRoleLabel = computed(
  () => authStore.user?.role_label || 'Administrator Pembayaran'
)

const maxDailyTotal = computed(() => {
  const list = summary.value?.trend_harian || []
  return Math.max(...list.map((d) => Number(d.total || 0)), 1)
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
  if (kode === 'TUNAI') return 'Tunai'
  if (kode === 'TRANSFER_BANK') return 'Transfer Bank'
  if (kode === 'QRIS') return 'QRIS'
  if (kode === 'VIRTUAL_ACCOUNT') return 'Virtual Account'
  return kode
}

const loadDashboard = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await pembayaranService.getDashboardSummary()
    summary.value = res.data
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat ringkasan pembayaran santri.'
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
            Dashboard Pembayaran Santri
          </h1>
          <BaseBadge variant="primary" size="sm">
            TA {{ summary?.tahun_ajaran || '2026/2027' }}
          </BaseBadge>
        </div>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Ringkasan administrasi syahriah, data santri penerima keringanan, dan transaksi pembayaran harian Pondok Pesantren Qomaruddin.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <BaseButton variant="outline" size="sm" :loading="loading" @click="loadDashboard">
          <template #icon-left><RefreshCw class="w-4 h-4" /></template>
          Muat Ulang
        </BaseButton>
        <BaseButton variant="secondary" size="sm" @click="router.push('/modules/pembayaran/cek-tagihan')">
          <template #icon-left><FileCheck2 class="w-4 h-4" /></template>
          Cek Tagihan
        </BaseButton>
        <BaseButton variant="primary" size="sm" @click="router.push('/modules/pembayaran/transaksi/bayar')">
          <template #icon-left><CreditCard class="w-4 h-4" /></template>
          Input Pembayaran Santri
        </BaseButton>
      </div>
    </div>

    <!-- Banner Status WhatsApp Notifikasi & Petugas Aktif -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-7 px-4 py-3.5 rounded-2xl bg-success/10 border border-success/30 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-success text-success-content flex items-center justify-center shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <div class="text-sm font-bold text-success">WhatsApp Notifikasi Online</div>
            <div class="text-xs text-base-content/75">
              Layanan kirim pengingat tagihan wali santri terpantau normal dan siap digunakan.
            </div>
          </div>
        </div>
        <BaseButton variant="outline" size="xs" @click="router.push('/modules/pembayaran/tagihan-santri')">
          Tagihan Santri
        </BaseButton>
      </div>

      <div class="lg:col-span-5 px-4 py-3.5 rounded-2xl bg-base-100 border border-base-300 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <ShieldCheck class="w-5 h-5" />
          </div>
          <div class="min-w-0">
            <div class="text-[11px] text-base-content/60">Petugas Aktif</div>
            <div class="text-sm font-bold text-base-content truncate">{{ currentUserName }}</div>
            <BaseBadge variant="neutral" size="xs" class="mt-0.5">{{ currentRoleLabel }}</BaseBadge>
          </div>
        </div>
      </div>
    </div>

    <!-- Error Alert -->
    <div v-if="errorMsg" class="alert alert-error rounded-xl text-sm border border-error/30">
      <AlertCircle class="w-5 h-5 shrink-0" />
      <span>{{ errorMsg }}</span>
    </div>

    <!-- Skeleton Loading -->
    <div v-if="loading" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="n in 8"
        :key="'skel-' + n"
        class="p-4 rounded-2xl bg-base-100 border border-base-300 animate-pulse space-y-3"
      >
        <div class="h-3.5 bg-base-300 rounded w-1/2"></div>
        <div class="h-7 bg-base-300 rounded w-2/3"></div>
      </div>
    </div>

    <template v-else-if="summary">
      <!-- 8 Kartu Ringkasan Akademik & Kelompok Keringanan (Mengacu Screenshot Dashboard) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center gap-3.5 shadow-xs">
          <div class="w-12 h-12 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
            <GraduationCap class="w-6 h-6" />
          </div>
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wide text-base-content/60 truncate">Tahun Ajaran Aktif</div>
            <div class="text-lg font-extrabold text-base-content tabular-nums">{{ summary.tahun_ajaran }}</div>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center gap-3.5 shadow-xs">
          <div class="w-12 h-12 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0">
            <Calendar class="w-6 h-6" />
          </div>
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wide text-base-content/60 truncate">Semester Aktif</div>
            <div class="text-lg font-extrabold text-base-content">{{ summary.semester_aktif }}</div>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center gap-3.5 shadow-xs">
          <div class="w-12 h-12 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <School class="w-6 h-6" />
          </div>
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wide text-base-content/60 truncate">Jumlah Kelas Madin</div>
            <div class="text-lg font-extrabold text-base-content tabular-nums">{{ summary.jumlah_kelas }} Kelas</div>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center gap-3.5 shadow-xs">
          <div class="w-12 h-12 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Users class="w-6 h-6" />
          </div>
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wide text-base-content/60 truncate">Jumlah Santri Aktif</div>
            <div class="text-lg font-extrabold text-base-content tabular-nums">{{ summary.jumlah_santri }} Santri</div>
          </div>
        </div>

        <div
          class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center gap-3.5 shadow-xs cursor-pointer hover:border-primary transition-colors"
          @click="router.push('/modules/pembayaran/master/keringanan')"
        >
          <div class="w-12 h-12 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <Users class="w-6 h-6" />
          </div>
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wide text-base-content/60 truncate">Yatim / Kurang Mampu</div>
            <div class="text-lg font-extrabold text-base-content tabular-nums">{{ summary.jumlah_yatim_kurang_mampu }} Santri</div>
          </div>
        </div>

        <div
          class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center gap-3.5 shadow-xs cursor-pointer hover:border-primary transition-colors"
          @click="router.push('/modules/pembayaran/master/keringanan')"
        >
          <div class="w-12 h-12 rounded-xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Award class="w-6 h-6" />
          </div>
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wide text-base-content/60 truncate">Santri Berprestasi</div>
            <div class="text-lg font-extrabold text-base-content tabular-nums">{{ summary.jumlah_berprestasi }} Santri</div>
          </div>
        </div>

        <div
          class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center gap-3.5 shadow-xs cursor-pointer hover:border-primary transition-colors"
          @click="router.push('/modules/pembayaran/master/keringanan')"
        >
          <div class="w-12 h-12 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
            <BookOpen class="w-6 h-6" />
          </div>
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wide text-base-content/60 truncate">Santri Tahfidz</div>
            <div class="text-lg font-extrabold text-base-content tabular-nums">{{ summary.jumlah_tahfidz }} Santri</div>
          </div>
        </div>

        <div
          class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center gap-3.5 shadow-xs cursor-pointer hover:border-primary transition-colors"
          @click="router.push('/modules/pembayaran/master/keringanan')"
        >
          <div class="w-12 h-12 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <UserCheck class="w-6 h-6" />
          </div>
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wide text-base-content/60 truncate">Putra / Putri Guru</div>
            <div class="text-lg font-extrabold text-base-content tabular-nums">{{ summary.jumlah_anak_guru }} Santri</div>
          </div>
        </div>
      </div>

      <!-- 4 Ringkasan Realisasi Pembayaran -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 space-y-1">
          <div class="flex items-center justify-between text-xs text-base-content/60">
            <span>Penerimaan Hari Ini</span>
            <Wallet class="w-4 h-4 text-primary" />
          </div>
          <div class="text-xl font-extrabold font-mono text-base-content tabular-nums">
            {{ formatRupiah(summary.penerimaan_hari_ini) }}
          </div>
          <div class="text-[11px] text-base-content/60">{{ summary.jumlah_trx_hari_ini }} transaksi masuk hari ini</div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 space-y-1">
          <div class="flex items-center justify-between text-xs text-base-content/60">
            <span>Total Pembayaran Diterima</span>
            <TrendingUp class="w-4 h-4 text-success" />
          </div>
          <div class="text-xl font-extrabold font-mono text-success tabular-nums">
            {{ formatRupiah(summary.total_penerimaan) }}
          </div>
          <div class="text-[11px] text-base-content/60">
            {{ summary.status_tagihan_count.lunas }} tagihan lunas &bull; {{ summary.status_tagihan_count.cicilan }} cicilan
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 space-y-1">
          <div class="flex items-center justify-between text-xs text-base-content/60">
            <span>Sisa Tagihan Santri</span>
            <AlertCircle class="w-4 h-4 text-error" />
          </div>
          <div class="text-xl font-extrabold font-mono text-error tabular-nums">
            {{ formatRupiah(summary.total_sisa_tagihan) }}
          </div>
          <div class="text-[11px] text-base-content/60">
            Pada {{ summary.jumlah_santri_belum_lunas }} santri belum lunas
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 space-y-1.5">
          <div class="flex items-center justify-between text-xs text-base-content/60">
            <span>Persentase Pelunasan</span>
            <CheckCircle2 class="w-4 h-4 text-secondary" />
          </div>
          <div class="text-xl font-extrabold text-base-content tabular-nums">
            {{ summary.kolektibilitas_persen }}%
          </div>
          <progress
            class="progress progress-primary w-full h-2"
            :value="summary.kolektibilitas_persen"
            max="100"
          ></progress>
        </div>
      </div>

      <!-- Tabel Transaksi Pembayaran Hari Ini (Mengacu Screenshot Dashboard) -->
      <BaseCard
        :title="summary.is_today_fallback ? 'Transaksi Pembayaran Terbaru' : 'Transaksi Pembayaran Hari Ini'"
        subtitle="Catatan setoran syahriah dan biaya santri yang masuk pada bagian administrasi pondok"
      >
        <template #header-action>
          <BaseButton variant="outline" size="xs" @click="router.push('/modules/pembayaran/transaksi')">
            Semua Riwayat
            <template #icon-right><ArrowRight class="w-3.5 h-3.5" /></template>
          </BaseButton>
        </template>

        <div class="overflow-x-auto">
          <table class="table table-sm w-full text-xs">
            <thead class="bg-base-200/80 text-base-content/80 border-b border-base-300">
              <tr>
                <th>Tanggal</th>
                <th>Tahun Ajaran</th>
                <th>Nama Santri</th>
                <th>Kelas</th>
                <th>Tipe Pembayaran</th>
                <th class="text-right">Total Tagihan</th>
                <th class="text-right">Nominal Bayar</th>
                <th>Keterangan</th>
                <th>Metode Pembayaran</th>
                <th>Petugas</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="trx in summary.transaksi_hari_ini"
                :key="trx.id"
                class="hover:bg-base-200/50 border-b border-base-200"
              >
                <td class="whitespace-nowrap text-base-content/75">{{ formatDateID(trx.tanggal_bayar) }}</td>
                <td class="whitespace-nowrap font-mono">{{ trx.tahun_ajaran || '2026/2027' }}</td>
                <td class="whitespace-nowrap">
                  <div class="font-bold text-base-content">{{ trx.nama_santri }}</div>
                  <div class="text-[10px] font-mono text-base-content/60">NIS {{ trx.nomor_induk }}</div>
                </td>
                <td class="whitespace-nowrap">{{ trx.kelas_madin }}</td>
                <td class="max-w-[200px] truncate" :title="trx.tipe_pembayaran">
                  {{ trx.tipe_pembayaran || 'Syahriah Bulanan' }}
                </td>
                <td class="text-right font-mono whitespace-nowrap tabular-nums">
                  {{ formatRupiah(trx.total_tagihan_awal || trx.total_bayar) }}
                </td>
                <td class="text-right font-mono font-bold text-success whitespace-nowrap tabular-nums">
                  {{ formatRupiah(trx.total_bayar) }}
                </td>
                <td class="max-w-[160px] truncate text-base-content/70" :title="trx.catatan">
                  {{ trx.catatan || '-' }}
                </td>
                <td class="whitespace-nowrap">
                  <BaseBadge variant="neutral" size="xs">{{ getMetodeLabel(trx.metode_pembayaran) }}</BaseBadge>
                </td>
                <td class="whitespace-nowrap text-base-content/80">{{ trx.petugas_nama }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>

      <!-- Baris Analitik: Arus Penerimaan 7 Hari + Realisasi Kategori VIP/Reguler/Biasa -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <BaseCard
          title="Tren Penerimaan 7 Hari Terakhir"
          subtitle="Akumulasi pembayaran harian dari seluruh metode transaksi"
          class="lg:col-span-7"
        >
          <template #header-action>
            <BaseButton variant="ghost" size="xs" @click="router.push('/modules/pembayaran/laporan?tab=harian')">
              Lihat Laporan
              <template #icon-right><BarChart3 class="w-3.5 h-3.5" /></template>
            </BaseButton>
          </template>

          <div class="pt-4">
            <div class="h-48 flex items-end justify-between gap-2 sm:gap-4 px-2 pb-2 border-b border-base-300">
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
              <div v-for="day in summary.trend_harian" :key="'lbl-' + day.date" class="flex-1 text-center">
                <div class="text-[11px] font-semibold text-base-content/80 truncate">{{ day.label }}</div>
                <div class="text-[10px] text-base-content/50">{{ day.count }} trx</div>
              </div>
            </div>
          </div>
        </BaseCard>

        <BaseCard
          title="Realisasi per Kategori Santri"
          subtitle="Status pelunasan tagihan kategori VIP, Reguler, dan Biasa"
          class="lg:col-span-5"
        >
          <div class="space-y-3.5">
            <div
              v-for="kat in summary.kategori_breakdown"
              :key="kat.kategori"
              class="p-3.5 rounded-xl bg-base-200/60 border border-base-300 space-y-2"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <BaseBadge :variant="getKategoriBadge(kat.kategori)" size="sm">{{ kat.kategori }}</BaseBadge>
                  <span class="text-xs text-base-content/70">{{ kat.jumlah_santri }} santri</span>
                </div>
                <span class="text-xs font-bold font-mono text-base-content">{{ kat.persen_lunas }}% Lunas</span>
              </div>

              <progress
                class="progress w-full h-2"
                :class="kat.kategori === 'VIP' ? 'progress-warning' : kat.kategori === 'BIASA' ? 'progress-info' : 'progress-primary'"
                :value="kat.persen_lunas"
                max="100"
              ></progress>

              <div class="flex items-center justify-between text-[11px] tabular-nums">
                <span class="text-success font-semibold">Terbayar: {{ formatRupiah(kat.terbayar) }}</span>
                <span class="text-error font-medium">Sisa Tagihan: {{ formatRupiah(kat.sisa_tagihan) }}</span>
              </div>
            </div>
          </div>
        </BaseCard>
      </div>
    </template>
  </div>
</template>
