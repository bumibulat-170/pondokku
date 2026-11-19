<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { pembayaranService, PERIODE_BULAN_OPTIONS } from '@/services/pembayaranService'
import { formatRupiah, formatDateID } from '@/utils/formatCurrency'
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
  Layers,
  FileText,
  Search,
  CreditCard,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Users,
  CheckSquare,
  Square,
} from 'lucide-vue-next'

const router = useRouter()

// Mode Tab Utama (Inline Full-Page Workspace - bebas nested modal)
const activeTab = ref('daftar') // 'daftar' | 'generate'

// Feedback Toast
const feedbackMsg = ref(null)
const showToast = (msg, type = 'success') => {
  feedbackMsg.value = { msg, type }
  setTimeout(() => {
    feedbackMsg.value = null
  }, 5000)
}

// ==========================================
// TAB 1: DAFTAR TAGIHAN
// ==========================================
const loadingList = ref(true)
const tagihanList = ref([])
const filterPeriode = ref('SEMUA')
const filterKategori = ref('SEMUA')
const filterStatus = ref('SEMUA')
const searchTagihan = ref('')

// Konfirmasi hapus tagihan
const showDeleteModal = ref(false)
const billToDelete = ref(null)
const deleteLoading = ref(false)

const periodeFilterOptions = [
  { value: 'SEMUA', label: 'Semua Periode' },
  ...PERIODE_BULAN_OPTIONS.map((p) => ({ value: p, label: p })),
  { value: 'Tahun Ajaran 2026/2027', label: 'Pos Tahunan 2026/2027' },
]

const kategoriFilterOptions = [
  { value: 'SEMUA', label: 'Semua Kategori' },
  { value: 'VIP', label: 'Santri VIP' },
  { value: 'REGULER', label: 'Santri Reguler' },
  { value: 'BIASA', label: 'Santri Biasa' },
]

const statusFilterOptions = [
  { value: 'SEMUA', label: 'Semua Status' },
  { value: 'BELUM_LUNAS', label: 'Belum Lunas' },
  { value: 'CICILAN', label: 'Cicilan / Sebagian' },
  { value: 'LUNAS', label: 'Lunas' },
]

const tableColumns = [
  { key: 'kode_tagihan', label: 'Kode & Periode' },
  { key: 'nama_santri', label: 'Santri & Kategori' },
  { key: 'judul_tagihan', label: 'Uraian Tagihan' },
  { key: 'nominal_tagihan', label: 'Tagihan', class: 'text-right' },
  { key: 'sisa_tagihan', label: 'Sisa Bayar', class: 'text-right' },
  { key: 'status', label: 'Status', class: 'text-center' },
]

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

const loadTagihanList = async () => {
  loadingList.value = true
  try {
    const res = await pembayaranService.getTagihanList({
      periode_bulan: filterPeriode.value,
      kategori_santri: filterKategori.value,
      status: filterStatus.value,
      search: searchTagihan.value,
    })
    tagihanList.value = res.data || []
  } catch (err) {
    showToast(err?.message || 'Gagal memuat daftar tagihan.', 'error')
  } finally {
    loadingList.value = false
  }
}

const summaryFiltered = computed(() => {
  const total = tagihanList.value.reduce((s, t) => s + Number(t.nominal_tagihan || 0), 0)
  const terbayar = tagihanList.value.reduce((s, t) => s + Number(t.nominal_terbayar || 0), 0)
  const sisa = tagihanList.value.reduce((s, t) => s + Number(t.sisa_tagihan || 0), 0)
  return { count: tagihanList.value.length, total, terbayar, sisa }
})

const goToPembayaranForSantri = (item) => {
  router.push({ path: '/modules/pembayaran/transaksi/bayar', query: { nis: item.nomor_induk } })
}

const confirmDeleteBill = (item) => {
  billToDelete.value = item
  showDeleteModal.value = true
}

const executeDeleteBill = async () => {
  if (!billToDelete.value) return
  deleteLoading.value = true
  try {
    const res = await pembayaranService.deleteTagihan(billToDelete.value.id)
    showToast(res.message, 'success')
    showDeleteModal.value = false
    billToDelete.value = null
    await loadTagihanList()
  } catch (err) {
    showToast(err?.message || 'Gagal menghapus tagihan.', 'error')
  } finally {
    deleteLoading.value = false
  }
}

// ==========================================
// TAB 2: BULK BILLING GENERATOR (INLINE WORKSPACE)
// ==========================================
const santriMaster = ref([])
const tarifMaster = ref([])
const paketRingkasan = ref([])
const keringananMaster = ref([])

const bulkMode = ref('PAKET_BULANAN') // 'PAKET_BULANAN' | 'INSIDENTAL'
const bulkPeriode = ref('Desember 2026')
const bulkTahunAjaran = ref('2026/2027')
const bulkJatuhTempo = ref('2026-12-10')
const bulkPosInsidentalId = ref('')
const generatingBulk = ref(false)

// Filter & Seleksi Santri Target Inline
const bulkSearchSantri = ref('')
const bulkFilterKategori = ref('SEMUA')
const selectedSantriIds = ref(new Set())

const bulkModeOptions = [
  { value: 'PAKET_BULANAN', label: 'Paket Syahriah Bulanan Otomatis (Sesuai Kategori VIP / Reguler / Biasa)' },
  { value: 'INSIDENTAL', label: 'Pos Biaya Insidental / Tahunan / Semesteran' },
]

const bulkPeriodeOptions = PERIODE_BULAN_OPTIONS.map((p) => ({ value: p, label: p }))

const posInsidentalOptions = computed(() =>
  tarifMaster.value
    .filter((t) => t.aktif && t.frekuensi !== 'BULANAN')
    .map((t) => ({
      value: t.id,
      label: `${t.nama} - ${formatRupiah(t.nominal)} (${t.frekuensi})`,
    }))
)

const filteredSantriForBulk = computed(() => {
  return santriMaster.value.filter((s) => {
    if (s.status && s.status !== 'AKTIF') return false
    if (bulkFilterKategori.value !== 'SEMUA' && s.kategori_santri !== bulkFilterKategori.value) {
      return false
    }
    if (bulkSearchSantri.value.trim()) {
      const q = bulkSearchSantri.value.toLowerCase().trim()
      const matchNama = s.nama_lengkap?.toLowerCase().includes(q)
      const matchNis = String(s.nomor_induk || '').toLowerCase().includes(q)
      const matchKelas = s.kelas_madin?.toLowerCase().includes(q)
      if (!matchNama && !matchNis && !matchKelas) return false
    }
    return true
  })
})

const getEstimasiSantri = (santri) => {
  if (bulkMode.value === 'INSIDENTAL') {
    const pos = tarifMaster.value.find((t) => t.id === bulkPosInsidentalId.value)
    return { bruto: Number(pos?.nominal || 0), potongan: 0, net: Number(pos?.nominal || 0) }
  }
  const paket = paketRingkasan.value.find((p) => p.kategori === santri.kategori_santri)
  const bruto = Number(paket?.total_bulanan || 0)
  const krg = keringananMaster.value.find((k) => k.santri_id === santri.id && k.status === 'AKTIF')
  let potongan = 0
  if (krg) {
    potongan =
      krg.tipe_potongan === 'PERSEN'
        ? Math.round((bruto * Number(krg.nilai_potongan || 0)) / 100)
        : Math.min(bruto, Number(krg.nilai_potongan || 0))
  }
  return { bruto, potongan, net: Math.max(0, bruto - potongan) }
}

const toggleSantriSelection = (santriId) => {
  const next = new Set(selectedSantriIds.value)
  if (next.has(santriId)) next.delete(santriId)
  else next.add(santriId)
  selectedSantriIds.value = next
}

const selectAllFilteredSantri = () => {
  const next = new Set(selectedSantriIds.value)
  filteredSantriForBulk.value.forEach((s) => next.add(s.id))
  selectedSantriIds.value = next
}

const clearSantriSelection = () => {
  selectedSantriIds.value = new Set()
}

const estimasiTotalGenerate = computed(() => {
  let totalNet = 0
  santriMaster.value.forEach((s) => {
    if (selectedSantriIds.value.has(s.id)) {
      totalNet += getEstimasiSantri(s).net
    }
  })
  return totalNet
})

const loadGeneratorReferences = async () => {
  try {
    const [resSantri, resTarif, resKrg] = await Promise.all([
      pembayaranService.getSantriList(),
      pembayaranService.getTarifList(),
      pembayaranService.getKeringananList(),
    ])
    santriMaster.value = resSantri.data || []
    tarifMaster.value = resTarif.data?.items || []
    paketRingkasan.value = resTarif.data?.paket_ringkasan || []
    keringananMaster.value = resKrg.data || []

    if (!bulkPosInsidentalId.value && posInsidentalOptions.value.length > 0) {
      bulkPosInsidentalId.value = posInsidentalOptions.value[0].value
    }
  } catch (err) {
    showToast('Gagal memuat referensi tarif & santri.', 'error')
  }
}

const handleExecuteGenerate = async () => {
  const ids = Array.from(selectedSantriIds.value)
  if (ids.length === 0) {
    showToast('Pilih minimal satu santri target terlebih dahulu.', 'error')
    return
  }
  generatingBulk.value = true
  try {
    const res = await pembayaranService.generateBulkTagihan({
      mode: bulkMode.value,
      periodeBulan: bulkPeriode.value,
      tahunAjaran: bulkTahunAjaran.value,
      jatuhTempo: bulkJatuhTempo.value,
      posInsidentalId: bulkPosInsidentalId.value,
      targetSantriIds: ids,
    })
    showToast(res.message, 'success')
    selectedSantriIds.value = new Set()
    filterPeriode.value = bulkPeriode.value
    activeTab.value = 'daftar'
    await loadTagihanList()
  } catch (err) {
    showToast(err?.message || 'Gagal menerbitkan tagihan massal.', 'error')
  } finally {
    generatingBulk.value = false
  }
}

watch([filterPeriode, filterKategori, filterStatus], () => {
  loadTagihanList()
})

onMounted(async () => {
  await Promise.all([loadTagihanList(), loadGeneratorReferences()])
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header & Tab Switcher -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Tagihan &amp; Generate Billing Massal
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Kelola daftar tagihan santri atau terbitkan tagihan bulanan massal otomatis berdasarkan kategori VIP, Reguler, dan Biasa.
        </p>
      </div>

      <div class="flex items-center gap-2 bg-base-100 p-1.5 rounded-xl border border-base-300">
        <BaseButton
          :variant="activeTab === 'daftar' ? 'primary' : 'ghost'"
          size="sm"
          @click="activeTab = 'daftar'"
        >
          <template #icon-left><FileText class="w-4 h-4" /></template>
          Daftar Tagihan
        </BaseButton>
        <BaseButton
          :variant="activeTab === 'generate' ? 'primary' : 'ghost'"
          size="sm"
          @click="activeTab = 'generate'"
        >
          <template #icon-left><Layers class="w-4 h-4" /></template>
          Generate Massal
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

    <!-- ========================================== -->
    <!-- TAB 1: DAFTAR TAGIHAN SANTRI -->
    <!-- ========================================== -->
    <template v-if="activeTab === 'daftar'">
      <!-- Ringkasan Filter -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="text-xs text-base-content/60">Total Nominal Tagihan ({{ summaryFiltered.count }} invoice)</div>
          <div class="text-xl font-extrabold font-mono text-base-content tabular-nums mt-1">
            {{ formatRupiah(summaryFiltered.total) }}
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="text-xs text-base-content/60">Sudah Terbayar</div>
          <div class="text-xl font-extrabold font-mono text-success tabular-nums mt-1">
            {{ formatRupiah(summaryFiltered.terbayar) }}
          </div>
        </div>
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
          <div class="text-xs text-base-content/60">Sisa Belum Terbayar</div>
          <div class="text-xl font-extrabold font-mono text-error tabular-nums mt-1">
            {{ formatRupiah(summaryFiltered.sisa) }}
          </div>
        </div>
      </div>

      <BaseCard>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
          <div class="lg:col-span-2">
            <BaseInput
              v-model="searchTagihan"
              size="sm"
              placeholder="Cari Nama Santri, NIS, atau Kode Tagihan..."
              @keyup.enter="loadTagihanList"
              @blur="loadTagihanList"
            >
              <template #icon-left><Search class="w-4 h-4" /></template>
            </BaseInput>
          </div>
          <BaseSelect v-model="filterPeriode" size="sm" :options="periodeFilterOptions" />
          <BaseSelect v-model="filterKategori" size="sm" :options="kategoriFilterOptions" />
          <BaseSelect v-model="filterStatus" size="sm" :options="statusFilterOptions" />
        </div>

        <BaseTable
          :columns="tableColumns"
          :items="tagihanList"
          :loading="loadingList"
          paginated
          :page-size="10"
          empty-text="Belum ada tagihan sesuai filter yang dipilih."
        >
          <template #cell-kode_tagihan="{ item }">
            <div class="font-mono font-semibold text-xs text-primary">{{ item.kode_tagihan }}</div>
            <div class="text-[11px] text-base-content/60">{{ item.periode_bulan }}</div>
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

          <template #cell-judul_tagihan="{ item }">
            <div class="text-xs font-medium text-base-content">{{ item.judul_tagihan }}</div>
            <div v-if="item.potongan_keringanan > 0" class="text-[10px] text-success font-medium">
              Potongan {{ item.nama_keringanan }}: -{{ formatRupiah(item.potongan_keringanan) }}
            </div>
            <div class="text-[10px] text-base-content/55">
              Jatuh tempo: {{ formatDateID(item.jatuh_tempo) }}
            </div>
          </template>

          <template #cell-nominal_tagihan="{ item }">
            <span class="font-mono font-bold text-xs tabular-nums">
              {{ formatRupiah(item.nominal_tagihan) }}
            </span>
          </template>

          <template #cell-sisa_tagihan="{ item }">
            <span
              class="font-mono font-extrabold text-xs tabular-nums"
              :class="item.sisa_tagihan > 0 ? 'text-error' : 'text-success'"
            >
              {{ formatRupiah(item.sisa_tagihan) }}
            </span>
          </template>

          <template #cell-status="{ item }">
            <BaseBadge :variant="getStatusBadge(item.status)" size="xs">
              {{ item.status === 'LUNAS' ? 'Lunas' : item.status === 'CICILAN' ? 'Cicilan' : 'Belum Lunas' }}
            </BaseBadge>
          </template>

          <template #actions="{ item }">
            <div class="flex items-center gap-1.5">
              <BaseButton
                v-if="item.status !== 'LUNAS'"
                variant="primary"
                size="xs"
                @click="goToPembayaranForSantri(item)"
              >
                <template #icon-left><CreditCard class="w-3.5 h-3.5" /></template>
                Bayar
              </BaseButton>
              <BaseButton
                v-if="item.nominal_terbayar === 0"
                variant="ghost"
                size="xs"
                class="text-error"
                title="Hapus Tagihan"
                @click="confirmDeleteBill(item)"
              >
                <template #icon-left><Trash2 class="w-3.5 h-3.5" /></template>
              </BaseButton>
            </div>
          </template>
        </BaseTable>
      </BaseCard>
    </template>

    <!-- ========================================== -->
    <!-- TAB 2: GENERATOR TAGIHAN MASSAL (FULL-PAGE INLINE) -->
    <!-- ========================================== -->
    <template v-else>
      <div class="space-y-5">
        <!-- Konfigurasi Parameter Tagihan -->
        <BaseCard
          title="1. Pengaturan Parameter Tagihan Massal"
          subtitle="Sistem otomatis menyesuaikan besaran tagihan berdasarkan kategori santri (VIP, Reguler, Biasa) serta potongan beasiswa aktif."
        >
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div class="md:col-span-2">
              <BaseSelect
                v-model="bulkMode"
                label="Jenis Penerbitan Tagihan"
                :options="bulkModeOptions"
                required
              />
            </div>

            <BaseSelect
              v-model="bulkPeriode"
              label="Periode Bulan Tagihan"
              :options="bulkPeriodeOptions"
              required
            />

            <BaseInput
              v-model="bulkJatuhTempo"
              type="date"
              label="Tanggal Jatuh Tempo"
              required
            />

            <div v-if="bulkMode === 'INSIDENTAL'" class="md:col-span-2 lg:col-span-4">
              <BaseSelect
                v-model="bulkPosInsidentalId"
                label="Pilih Pos Biaya Insidental / Tahunan"
                :options="posInsidentalOptions"
                required
              />
            </div>
          </div>

          <!-- Ringkasan Acuan Paket Bulanan Aktif -->
          <div
            v-if="bulkMode === 'PAKET_BULANAN'"
            class="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-base-200"
          >
            <div
              v-for="p in paketRingkasan"
              :key="p.kategori"
              class="p-3.5 rounded-xl bg-base-200/60 border border-base-300 flex items-center justify-between"
            >
              <div>
                <BaseBadge :variant="getKategoriBadge(p.kategori)" size="xs">
                  Paket {{ p.kategori }}
                </BaseBadge>
                <div class="text-[11px] text-base-content/65 mt-1">
                  {{ p.komponen.length }} komponen aktif
                </div>
              </div>
              <div class="text-right font-mono font-extrabold text-sm text-base-content tabular-nums">
                {{ formatRupiah(p.total_bulanan) }}
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Inline Full-Page Workspace Seleksi Santri Target -->
        <BaseCard
          title="2. Pilih Santri Target Penerbitan Tagihan"
          subtitle="Gunakan filter atau pencarian instan untuk memilih santri target secara massal. Tagihan yang sudah pernah diterbitkan pada periode sama otomatis dilewati."
        >
          <template #header-action>
            <div class="flex flex-wrap items-center gap-2">
              <BaseButton variant="outline" size="xs" @click="selectAllFilteredSantri">
                <template #icon-left><CheckSquare class="w-3.5 h-3.5" /></template>
                Pilih Semua Terfilter ({{ filteredSantriForBulk.length }})
              </BaseButton>
              <BaseButton variant="ghost" size="xs" @click="clearSantriSelection">
                <template #icon-left><Square class="w-3.5 h-3.5" /></template>
                Kosongkan Pilihan
              </BaseButton>
            </div>
          </template>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div class="sm:col-span-2">
              <BaseInput
                v-model="bulkSearchSantri"
                size="sm"
                placeholder="Cari cepat santri berdasarkan nama, NIS, atau kelas madin..."
              >
                <template #icon-left><Search class="w-4 h-4" /></template>
              </BaseInput>
            </div>
            <BaseSelect
              v-model="bulkFilterKategori"
              size="sm"
              :options="kategoriFilterOptions"
            />
          </div>

          <!-- Daftar Santri Inline dengan Checkbox -->
          <div class="max-h-[420px] overflow-y-auto rounded-xl border border-base-300 divide-y divide-base-200">
            <label
              v-for="s in filteredSantriForBulk"
              :key="s.id"
              :class="[
                'flex items-center justify-between gap-3 px-4 py-3 cursor-pointer transition-colors text-xs',
                selectedSantriIds.has(s.id) ? 'bg-primary/5' : 'hover:bg-base-200/50',
              ]"
            >
              <div class="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  class="checkbox checkbox-primary checkbox-sm"
                  :checked="selectedSantriIds.has(s.id)"
                  @change="toggleSantriSelection(s.id)"
                />
                <div class="min-w-0">
                  <div class="font-bold text-base-content truncate">{{ s.nama_lengkap }}</div>
                  <div class="text-[11px] text-base-content/60 flex flex-wrap items-center gap-1.5 mt-0.5">
                    <span class="font-mono">NIS {{ s.nomor_induk }}</span>
                    <span>&bull;</span>
                    <span>{{ s.kelas_madin }}</span>
                    <span>&bull;</span>
                    <BaseBadge :variant="getKategoriBadge(s.kategori_santri)" size="xs">
                      {{ s.kategori_santri }}
                    </BaseBadge>
                  </div>
                </div>
              </div>

              <div class="text-right shrink-0">
                <div class="font-mono font-bold text-base-content tabular-nums">
                  {{ formatRupiah(getEstimasiSantri(s).net) }}
                </div>
                <div
                  v-if="getEstimasiSantri(s).potongan > 0"
                  class="text-[10px] text-success font-medium"
                >
                  Hemat -{{ formatRupiah(getEstimasiSantri(s).potongan) }}
                </div>
              </div>
            </label>
          </div>

          <!-- Footer Eksekusi Terbit Massal -->
          <template #footer>
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="flex items-center gap-3 text-xs">
                <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Users class="w-5 h-5" />
                </div>
                <div>
                  <div class="text-base-content/65">
                    Terpilih: <strong class="text-base-content">{{ selectedSantriIds.size }} Santri</strong> untuk periode <strong>{{ bulkPeriode }}</strong>
                  </div>
                  <div class="text-sm font-extrabold font-mono text-primary tabular-nums">
                    Estimasi Total Billing: {{ formatRupiah(estimasiTotalGenerate) }}
                  </div>
                </div>
              </div>

              <BaseButton
                variant="primary"
                size="md"
                :loading="generatingBulk"
                :disabled="selectedSantriIds.size === 0"
                @click="handleExecuteGenerate"
              >
                <template #icon-left><Sparkles class="w-4 h-4" /></template>
                Terbitkan {{ selectedSantriIds.size }} Tagihan Massal
              </BaseButton>
            </div>
          </template>
        </BaseCard>
      </div>
    </template>

    <!-- Modal Konfirmasi Hapus Tagihan -->
    <BaseModal v-model="showDeleteModal" title="Hapus Tagihan Santri" max-width="sm">
      <p v-if="billToDelete" class="text-xs leading-relaxed text-base-content/80">
        Apakah Anda yakin ingin menghapus tagihan <strong class="font-mono">{{ billToDelete.kode_tagihan }}</strong>
        atas nama <strong>{{ billToDelete.nama_santri }}</strong> senilai
        <strong>{{ formatRupiah(billToDelete.nominal_tagihan) }}</strong>?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showDeleteModal = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" :loading="deleteLoading" @click="executeDeleteBill">
          Ya, Hapus Tagihan
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
