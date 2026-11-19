<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { pembayaranService } from '@/services/pembayaranService'
import { exportTunggakanToExcel } from '@/utils/excelReportGenerator'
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
  AlertCircle,
  Search,
  Printer,
  FileSpreadsheet,
  CreditCard,
  MessageCircle,
  Copy,
  CheckCircle2,
  Users,
  FileCheck2,
} from 'lucide-vue-next'

const router = useRouter()

const loading = ref(true)
const tagihanSantriList = ref([])
const feedbackMsg = ref(null)

// Filter
const searchQuery = ref('')
const filterKategori = ref('SEMUA')
const filterMinBulan = ref('0')

// Modal Surat Pemberitahuan Tagihan Wali Santri
const showSuratModal = ref(false)
const activeSuratSantri = ref(null)

const kategoriOptions = [
  { value: 'SEMUA', label: 'Semua Kategori' },
  { value: 'VIP', label: 'Santri VIP' },
  { value: 'REGULER', label: 'Santri Reguler' },
  { value: 'BIASA', label: 'Santri Biasa' },
]

const minBulanOptions = [
  { value: '0', label: 'Semua Santri Belum Lunas' },
  { value: '2', label: 'Belum Lunas >= 2 Pos / Bulan' },
  { value: '3', label: 'Belum Lunas >= 3 Pos / Bulan (Prioritas)' },
]

const tableColumns = [
  { key: 'nama_santri', label: 'Santri & Asrama' },
  { key: 'kategori_santri', label: 'Kategori', class: 'text-center' },
  { key: 'jumlah_tagihan_belum', label: 'Pos Belum Lunas', class: 'text-center' },
  { key: 'total_kewajiban', label: 'Total Tagihan', class: 'text-right' },
  { key: 'total_terbayar', label: 'Sudah Dibayar', class: 'text-right' },
  { key: 'sisa_tagihan', label: 'Sisa Tagihan', class: 'text-right' },
]

const showToast = (msg, type = 'success') => {
  feedbackMsg.value = { msg, type }
  setTimeout(() => {
    feedbackMsg.value = null
  }, 4000)
}

const getKategoriBadge = (kat) => {
  if (kat === 'VIP') return 'accent'
  if (kat === 'BIASA') return 'secondary'
  return 'primary'
}

const loadTagihanSantri = async () => {
  loading.value = true
  try {
    const res = await pembayaranService.getTagihanSantriList({
      kategori: filterKategori.value,
      min_bulan: Number(filterMinBulan.value || 0),
      search: searchQuery.value,
    })
    tagihanSantriList.value = res.data || []
  } catch (err) {
    showToast(err?.message || 'Gagal memuat daftar tagihan santri.', 'error')
  } finally {
    loading.value = false
  }
}

const totalRingkasan = computed(() => {
  const santriCount = tagihanSantriList.value.length
  const totalSisa = tagihanSantriList.value.reduce((s, r) => s + Number(r.sisa_tagihan || 0), 0)
  const prioritasCount = tagihanSantriList.value.filter((r) => r.jumlah_tagihan_belum >= 3).length
  return { santriCount, totalSisa, prioritasCount }
})

const openSuratTagihan = (item) => {
  activeSuratSantri.value = item
  showSuratModal.value = true
}

const goToPembayaran = (item) => {
  router.push({ path: '/modules/pembayaran/transaksi/bayar', query: { nis: item.nomor_induk } })
}

const goToCekMatriks = (item) => {
  router.push({ path: '/modules/pembayaran/cek-tagihan', query: { nis: item.nomor_induk } })
}

const buildWaReminderText = (item) => {
  const rincianText = (item.rincian_tagihan || [])
    .map((r, i) => `${i + 1}. ${r.judul_tagihan}: ${formatRupiah(r.sisa_tagihan)}`)
    .join('\n')
  return `Assalamu'alaikum Wr. Wb.\nYth. Bapak/Ibu ${item.nama_wali || 'Wali Santri'},\n\nDengan hormat, kami dari Bagian Administrasi Pembayaran Pondok Pesantren Qomaruddin Bungah Gresik menginformasikan rincian tagihan syahriah santri atas nama:\nNama: ${item.nama_santri}\nNIS: ${item.nomor_induk}\nKelas: ${item.kelas_madin}\n\nRincian tagihan yang belum terselesaikan:\n${rincianText}\n\nTotal Sisa Tagihan: ${formatRupiah(item.sisa_tagihan)}\n\nPembayaran dapat dilakukan melalui Bagian Administrasi Pondok atau transfer resmi rekening Pesantren. Terima kasih atas perhatian dan kerja samanya.\nWassalamu'alaikum Wr. Wb.`
}

const copyWaReminder = async (item) => {
  const text = buildWaReminderText(item)
  try {
    await navigator.clipboard.writeText(text)
    showToast(`Pesan pemberitahuan untuk wali ${item.nama_santri} berhasil disalin.`, 'success')
  } catch {
    showToast('Gagal menyalin otomatis. Silakan gunakan tombol Kirim WhatsApp.', 'error')
  }
}

const openWhatsAppWali = (item) => {
  const cleanPhone = String(item.telepon_wali || '').replace(/[^0-9]/g, '')
  const intlPhone = cleanPhone.startsWith('0') ? '62' + cleanPhone.slice(1) : cleanPhone || '6285645312755'
  const text = encodeURIComponent(buildWaReminderText(item))
  window.open(`https://wa.me/${intlPhone}?text=${text}`, '_blank', 'noopener,noreferrer')
}

const handleExportExcel = () => {
  if (tagihanSantriList.value.length === 0) {
    showToast('Tidak ada data tagihan santri untuk diekspor.', 'error')
    return
  }
  exportTunggakanToExcel({
    title: 'Rekapitulasi Daftar Tagihan Santri Belum Lunas',
    periode: 'Tahun Ajaran 2026/2027',
    items: tagihanSantriList.value,
    filename: `Daftar_Tagihan_Santri_PPQ_${new Date().toISOString().slice(0, 10)}.xls`,
  })
}

const triggerPrintSurat = () => {
  window.print()
}

watch([filterKategori, filterMinBulan], () => {
  loadTagihanSantri()
})

onMounted(() => {
  loadTagihanSantri()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Halaman -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Daftar Tagihan Santri
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Pemantauan santri yang masih memiliki sisa tagihan syahriah/umum, cetak surat tagihan wali santri, dan pengingat WhatsApp.
        </p>
      </div>

      <BaseButton variant="outline" size="sm" @click="handleExportExcel">
        <template #icon-left><FileSpreadsheet class="w-4 h-4 text-success" /></template>
        Ekspor Excel Tagihan (.xls)
      </BaseButton>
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

    <!-- 3 Kartu Ringkasan Tagihan Santri -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center justify-between">
        <div>
          <div class="text-xs text-base-content/60">Santri Memiliki Sisa Tagihan</div>
          <div class="text-2xl font-extrabold text-base-content tabular-nums mt-0.5">
            {{ totalRingkasan.santriCount }} Santri
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-warning/15 text-warning flex items-center justify-center">
          <Users class="w-5 h-5" />
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-base-100 border border-base-300 flex items-center justify-between">
        <div>
          <div class="text-xs text-base-content/60">Prioritas (&gt;= 3 Pos Belum Lunas)</div>
          <div class="text-2xl font-extrabold text-error tabular-nums mt-0.5">
            {{ totalRingkasan.prioritasCount }} Santri
          </div>
        </div>
        <div class="w-10 h-10 rounded-xl bg-error/10 text-error flex items-center justify-center">
          <AlertCircle class="w-5 h-5" />
        </div>
      </div>

      <div class="p-4 rounded-2xl bg-base-100 border border-base-300">
        <div class="text-xs text-base-content/60">Total Akumulasi Sisa Tagihan</div>
        <div class="text-2xl font-extrabold font-mono text-error tabular-nums mt-0.5">
          {{ formatRupiah(totalRingkasan.totalSisa) }}
        </div>
      </div>
    </div>

    <!-- Filter & Tabel Daftar Tagihan Santri -->
    <BaseCard>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <div class="lg:col-span-2">
          <BaseInput
            v-model="searchQuery"
            size="sm"
            placeholder="Cari Nama Santri, NIS, Kelas Madin, atau Kamar Asrama..."
            @keyup.enter="loadTagihanSantri"
            @blur="loadTagihanSantri"
          >
            <template #icon-left><Search class="w-4 h-4" /></template>
          </BaseInput>
        </div>

        <BaseSelect v-model="filterKategori" size="sm" :options="kategoriOptions" />
        <BaseSelect v-model="filterMinBulan" size="sm" :options="minBulanOptions" />
      </div>

      <BaseTable
        :columns="tableColumns"
        :items="tagihanSantriList"
        :loading="loading"
        paginated
        :page-size="10"
        empty-text="Alhamdulillah, tidak ada santri yang memiliki sisa tagihan sesuai filter."
      >
        <template #cell-nama_santri="{ item }">
          <div class="font-bold text-xs text-base-content">{{ item.nama_santri }}</div>
          <div class="text-[11px] text-base-content/60">
            NIS <span class="font-mono">{{ item.nomor_induk }}</span> &bull; {{ item.kelas_madin }}
          </div>
          <div class="text-[10px] text-base-content/50">
            Wali: {{ item.nama_wali }} ({{ item.telepon_wali }})
          </div>
        </template>

        <template #cell-kategori_santri="{ item }">
          <BaseBadge :variant="getKategoriBadge(item.kategori_santri)" size="xs">
            {{ item.kategori_santri }}
          </BaseBadge>
        </template>

        <template #cell-jumlah_tagihan_belum="{ item }">
          <BaseBadge
            :variant="item.jumlah_tagihan_belum >= 3 ? 'error' : item.jumlah_tagihan_belum >= 2 ? 'warning' : 'neutral'"
            size="xs"
          >
            {{ item.jumlah_tagihan_belum }} Pos
          </BaseBadge>
        </template>

        <template #cell-total_kewajiban="{ item }">
          <span class="font-mono text-xs tabular-nums">{{ formatRupiah(item.total_kewajiban) }}</span>
        </template>

        <template #cell-total_terbayar="{ item }">
          <span class="font-mono text-xs text-success tabular-nums">{{ formatRupiah(item.total_terbayar) }}</span>
        </template>

        <template #cell-sisa_tagihan="{ item }">
          <span class="font-mono font-extrabold text-xs text-error tabular-nums">
            {{ formatRupiah(item.sisa_tagihan) }}
          </span>
        </template>

        <template #actions="{ item }">
          <BaseActionMenu label="Aksi" :menu-width="235">
            <template #default="{ close }">
              <button
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left hover:bg-primary/10 text-primary font-semibold"
                @click="goToPembayaran(item); close()"
              >
                <CreditCard class="w-4 h-4" />
                <span>Input Pembayaran Santri</span>
              </button>

              <button
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left hover:bg-base-200 text-base-content font-medium"
                @click="goToCekMatriks(item); close()"
              >
                <FileCheck2 class="w-4 h-4 text-primary" />
                <span>Lihat Matriks 12 Bulan</span>
              </button>

              <button
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left hover:bg-base-200 text-base-content font-medium"
                @click="openSuratTagihan(item); close()"
              >
                <Printer class="w-4 h-4 text-secondary" />
                <span>Cetak Surat Tagihan Resmi</span>
              </button>

              <button
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left hover:bg-success/10 text-success font-medium"
                @click="openWhatsAppWali(item); close()"
              >
                <MessageCircle class="w-4 h-4" />
                <span>Kirim Tagihan WhatsApp</span>
              </button>

              <button
                type="button"
                class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left hover:bg-base-200 text-base-content/80 font-medium"
                @click="copyWaReminder(item); close()"
              >
                <Copy class="w-4 h-4" />
                <span>Salin Teks Pemberitahuan</span>
              </button>
            </template>
          </BaseActionMenu>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Modal Pratinjau & Cetak Surat Pemberitahuan Tagihan Resmi -->
    <BaseModal
      v-model="showSuratModal"
      title="Surat Pemberitahuan Tagihan Santri"
      max-width="3xl"
    >
      <div v-if="activeSuratSantri" class="space-y-4">
        <div
          id="printable-surat-tagihan"
          class="p-7 bg-white text-slate-800 rounded-xl border border-slate-300 text-xs space-y-5 leading-relaxed"
        >
          <!-- Kop Surat Resmi PP. Qomaruddin -->
          <div class="flex items-center gap-4 border-b-2 border-emerald-800 pb-3.5">
            <img
              src="/images/Logo_Qomaruddin.png"
              alt="Logo Pondok Pesantren Qomaruddin"
              class="w-14 h-14 object-contain"
            />
            <div class="text-center flex-1">
              <div class="text-[11px] font-bold uppercase text-emerald-800 tracking-wider">
                Yayasan Pondok Pesantren Qomaruddin
              </div>
              <h2 class="text-base font-black text-emerald-950 uppercase tracking-wide">
                Pondok Pesantren Qomaruddin Bungah Gresik
              </h2>
              <p class="text-[11px] text-slate-600">
                Jl. Sampurnan No. 01 Bungah, Kabupaten Gresik, Jawa Timur 61152 &bull; Telp. (031) 3949231
              </p>
            </div>
          </div>

          <div class="flex justify-between gap-4">
            <div class="space-y-0.5">
              <div>Nomor : <strong>{{ `042/KEU-PPQ/${new Date().getFullYear()}` }}</strong></div>
              <div>Perihal : <strong>Pemberitahuan Tagihan Administrasi Santri</strong></div>
            </div>
            <div class="text-right">
              Bungah, {{ formatDateLongID() }}
            </div>
          </div>

          <div>
            Kepada Yth.<br />
            <strong>Bapak/Ibu {{ activeSuratSantri.nama_wali || 'Wali Santri' }}</strong><br />
            Orang Tua / Wali dari Santri <strong>{{ activeSuratSantri.nama_santri }}</strong><br />
            di Tempat
          </div>

          <p>
            <em>Assalamu'alaikum Warahmatullahi Wabarakatuh.</em><br />
            Semoga rahmat dan karunia Allah SWT senantiasa menyertai Bapak/Ibu sekeluarga. Bersama surat ini, kami dari Bagian Administrasi Pembayaran Pondok Pesantren Qomaruddin Bungah Gresik menyampaikan rincian tagihan santri yang tercatat belum terselesaikan hingga tanggal surat ini diterbitkan:
          </p>

          <div class="grid grid-cols-2 gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200">
            <div>Nama Santri: <strong>{{ activeSuratSantri.nama_santri }}</strong></div>
            <div>Nomor Induk (NIS): <strong class="font-mono">{{ activeSuratSantri.nomor_induk }}</strong></div>
            <div>Kelas Madin: <strong>{{ activeSuratSantri.kelas_madin }}</strong></div>
            <div>Kategori Tarif: <strong class="text-emerald-800">{{ activeSuratSantri.kategori_santri }}</strong></div>
          </div>

          <table class="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr class="bg-emerald-800 text-white font-bold">
                <th class="border border-emerald-900 p-2 text-center w-8">No</th>
                <th class="border border-emerald-900 p-2 text-left">Uraian Tagihan</th>
                <th class="border border-emerald-900 p-2 text-center w-24">Jatuh Tempo</th>
                <th class="border border-emerald-900 p-2 text-right w-28">Tagihan</th>
                <th class="border border-emerald-900 p-2 text-right w-28">Sisa Tagihan</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(r, idx) in activeSuratSantri.rincian_tagihan"
                :key="r.id"
                :class="idx % 2 === 1 ? 'bg-slate-50' : 'bg-white'"
              >
                <td class="border border-slate-300 p-2 text-center">{{ idx + 1 }}</td>
                <td class="border border-slate-300 p-2 font-semibold">{{ r.judul_tagihan }}</td>
                <td class="border border-slate-300 p-2 text-center">{{ formatDateID(r.jatuh_tempo) }}</td>
                <td class="border border-slate-300 p-2 text-right font-mono">{{ formatRupiah(r.nominal_tagihan) }}</td>
                <td class="border border-slate-300 p-2 text-right font-mono font-bold text-rose-700">
                  {{ formatRupiah(r.sisa_tagihan) }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="bg-rose-50 font-extrabold text-rose-900">
                <td colspan="4" class="border border-slate-300 p-2 text-right uppercase">
                  Total Sisa Tagihan Santri
                </td>
                <td class="border border-slate-300 p-2 text-right font-mono text-sm">
                  {{ formatRupiah(activeSuratSantri.sisa_tagihan) }}
                </td>
              </tr>
            </tfoot>
          </table>

          <p class="italic text-[11px] text-slate-700">
            Terbilang: <strong>"{{ terbilangRupiah(activeSuratSantri.sisa_tagihan) }}"</strong>
          </p>

          <p>
            Mohon kiranya Bapak/Ibu dapat menyelesaikan tagihan tersebut melalui Bagian Administrasi Pondok Pesantren Qomaruddin atau transfer ke Rekening Resmi Bank Syariah Indonesia (BSI) Yayasan Pondok Pesantren Qomaruddin. Apabila Bapak/Ibu telah menyelesaikan pembayaran sebelum surat ini diterima, mohon abaikan surat ini dan berkenan menunjukkan bukti transfer kepada petugas administrasi pondok.
          </p>

          <p><em>Wassalamu'alaikum Warahmatullahi Wabarakatuh.</em></p>

          <div class="flex justify-end pt-3">
            <div class="text-center space-y-1">
              <p>Mengetahui,</p>
              <p class="font-bold">Bendahara Umum Pondok Pesantren Qomaruddin</p>
              <div class="h-14"></div>
              <p class="font-bold underline">( H. Ahmad Munir, S.E. )</p>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showSuratModal = false">Tutup</BaseButton>
        <BaseButton variant="primary" size="sm" @click="triggerPrintSurat">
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
  #printable-surat-tagihan,
  #printable-surat-tagihan * {
    visibility: visible;
  }
  #printable-surat-tagihan {
    position: fixed;
    left: 0;
    top: 0;
    width: 100%;
    border: none !important;
  }
}
</style>
