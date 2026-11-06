<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
  BaseModal,
  BaseInput,
} from '@/components/base'
import {
  UserCheck,
  UserX,
  GraduationCap,
  ArrowRightLeft,
  Plus,
  ArrowRight,
  Filter,
} from 'lucide-vue-next'

const router = useRouter()
const activeTab = ref('semua')

// Status Summary Dataset (Matches 301 Aktif, 196 Lulus, 37 Keluar)
const statusSummary = [
  { status: 'AKTIF', label: 'Santri Aktif Mukim', count: 301, badge: 'success', icon: UserCheck, desc: 'Santri aktif belajar dan menetap di asrama pondok' },
  { status: 'LULUS', label: 'Alumni Lulus', count: 196, badge: 'info', icon: GraduationCap, desc: 'Santri yang telah tamat pendidikan tingkat MTs & MA' },
  { status: 'MUTASI_KELUAR', label: 'Santri Keluar (Mutasi)', count: 37, badge: 'neutral', icon: UserX, desc: 'Santri pindah sekolah keluar dengan surat resmi' },
]

// Sample status records
const statusRecords = ref([
  { id: 'st-01', nis: '2026001', nama: 'Ahmad Fauzan Pratama', rombel: 'X-IPA', status_awal: 'MENUNGGU', status_sekarang: 'AKTIF', tanggal: '15 Juli 2026', nomor_sk: 'SK-DIR/081/2026' },
  { id: 'st-02', nis: '2024089', nama: 'Dimas Aditya Nugroho', rombel: 'XI-IPS', status_awal: 'AKTIF', status_sekarang: 'MUTASI_KELUAR', tanggal: '15 Jan 2026', nomor_sk: '421.3/088/PONDOK/2026' },
  { id: 'st-03', nis: '2023012', nama: 'Zulfikar Ali Murtadha', rombel: 'XII-IPA', status_awal: 'AKTIF', status_sekarang: 'LULUS', tanggal: '20 Juni 2026', nomor_sk: 'SK-LULUS/099/2026' },
  { id: 'st-04', nis: '2026002', nama: 'Siti Nabila Azzahra', rombel: 'X-IPA', status_awal: 'MENUNGGU', status_sekarang: 'AKTIF', tanggal: '15 Juli 2026', nomor_sk: 'SK-DIR/082/2026' },
  { id: 'st-05', nis: '2024045', nama: 'Rian Syahputra', rombel: 'XI-IPA', status_awal: 'AKTIF', status_sekarang: 'MUTASI_KELUAR', tanggal: '10 Feb 2026', nomor_sk: '421.3/014/PONDOK/2026' },
])

const columns = [
  { key: 'nis', label: 'No. Induk (NIS)', class: 'font-mono font-bold' },
  { key: 'nama', label: 'Nama Santri' },
  { key: 'rombel', label: 'Kelas' },
  { key: 'status_awal', label: 'Status Awal' },
  { key: 'status_sekarang', label: 'Status Sekarang' },
  { key: 'tanggal', label: 'Tanggal SK / Mutasi' },
  { key: 'nomor_sk', label: 'No. Surat Keputusan' },
]

const isModalOpen = ref(false)
const form = ref({
  nis: '',
  nama: '',
  status_sekarang: 'MUTASI_KELUAR',
  nomor_sk: '',
  alasan: '',
})

const handleSaveStatus = () => {
  if (!form.value.nama) return
  statusRecords.value.unshift({
    id: `st-${Date.now()}`,
    ...form.value,
    status_awal: 'AKTIF',
    rombel: 'X-IPA',
    tanggal: 'Hari ini',
  })
  isModalOpen.value = false
}
</script>

<template>
  <div class="space-y-6">
    <!-- Top Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <ArrowRightLeft class="w-6 h-6 text-primary" />
          Set Data - Status Santri
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Pengaturan status aktif, kelulusan, dan riwayat mutasi santri keluar.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          @click="router.push('/modules/buku-induk/data-pokok/mutasi')"
        >
          Riwayat Mutasi Lengkap
        </BaseButton>

        <BaseButton variant="primary" size="sm" @click="isModalOpen = true">
          <template #icon-left>
            <Plus class="w-4 h-4" />
          </template>
          Ubah Status Santri
        </BaseButton>
      </div>
    </div>

    <!-- 3 Core Status Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div
        v-for="item in statusSummary"
        :key="item.status"
        class="rounded-3xl p-5 glass-panel bg-base-200/40 border border-base-300 shadow-md flex items-center justify-between cursor-pointer hover:border-primary/50 transition-all"
        @click="router.push({ path: '/modules/buku-induk/data-pokok/list', query: { status: item.status } })"
      >
        <div class="space-y-1">
          <span class="text-xs text-base-content/60 font-medium block uppercase tracking-wider">{{ item.label }}</span>
          <span class="text-3xl font-black text-base-content">{{ item.count }} Santri</span>
          <p class="text-[11px] text-base-content/60 pt-1">{{ item.desc }}</p>
        </div>
        <div class="w-12 h-12 rounded-2xl bg-base-300/60 flex items-center justify-center flex-shrink-0 text-primary">
          <component :is="item.icon" class="w-6 h-6" />
        </div>
      </div>
    </div>

    <!-- Table of Status Updates -->
    <BaseCard
      title="Daftar Perubahan Status & Mutasi Santri"
      subtitle="Arsip penetapan status santri aktif, alumni, dan mutasi keluar"
    >
      <BaseTable
        :columns="columns"
        :items="statusRecords"
      >
        <template #cell-status_sekarang="{ value }">
          <BaseBadge
            :variant="value === 'AKTIF' ? 'success' : value === 'LULUS' ? 'info' : 'neutral'"
            size="xs"
          >
            {{ value }}
          </BaseBadge>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Change Status Modal -->
    <BaseModal
      v-model="isModalOpen"
      title="Ubah Status Santri"
      max-width="md"
    >
      <form class="space-y-4 py-2" @submit.prevent="handleSaveStatus">
        <BaseInput
          v-model="form.nama"
          label="Nama Lengkap Santri *"
          placeholder="Nama santri yang diubah statusnya"
          required
        />
        <BaseInput
          v-model="form.nis"
          label="Nomor Induk Santri (NIS)"
          placeholder="2026..."
        />
        <div class="form-control">
          <label class="label text-xs font-semibold">Status Baru *</label>
          <select v-model="form.status_sekarang" class="select select-bordered select-sm rounded-xl text-xs">
            <option value="AKTIF">Aktif Belajar</option>
            <option value="MUTASI_KELUAR">Mutasi Keluar</option>
            <option value="LULUS">Alumni Lulus</option>
          </select>
        </div>
        <BaseInput
          v-model="form.nomor_sk"
          label="Nomor Surat Keputusan / Surat Pindah"
          placeholder="Contoh: 421.3/PONDOK/2026"
        />
      </form>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" @click="handleSaveStatus">Simpan Perubahan</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

