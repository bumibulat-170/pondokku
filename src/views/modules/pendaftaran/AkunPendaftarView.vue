<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  BaseCard,
  BaseButton,
  BaseInput,
  BaseBadge,
  BaseTable,
  BaseModal,
} from '@/components/base'
import {
  Users,
  Search,
  KeyRound,
  ShieldCheck,
  RefreshCw,
  Plus,
  Lock,
  Unlock,
  Copy,
  Check,
  Download,
  Phone,
} from 'lucide-vue-next'

const router = useRouter()

// Filter and search state
const searchQuery = ref('')
const selectedStatus = ref('SEMUA')

// Sample applicant user accounts (derived from official mock data)
const accountList = ref([
  {
    id: 'acc-001',
    nama_lengkap: 'AQILAH PUTRI ASY SYIFAH',
    username: '3525106606130002',
    nisn: '3130003981',
    email: 'pujianis803@gmail.com',
    no_wa: '083830250483',
    status: 'AKTIF',
    last_login: '15/11/2026 09:24',
    created_at: '27/01/2026',
  },
  {
    id: 'acc-002',
    nama_lengkap: 'NUR ANDINI AZZAHRAH',
    username: '3525094405140001',
    nisn: '0146657897',
    email: 'andini.azzahra@gmail.com',
    no_wa: '081234567891',
    status: 'AKTIF',
    last_login: '14/11/2026 14:10',
    created_at: '28/01/2026',
  },
  {
    id: 'acc-003',
    nama_lengkap: 'MUHAMMAD RIZKY PRATAMA',
    username: '3525081102140003',
    nisn: '0148892102',
    email: 'rizky.pratama@gmail.com',
    no_wa: '085712345678',
    status: 'AKTIF',
    last_login: '13/11/2026 11:05',
    created_at: '28/01/2026',
  },
  {
    id: 'acc-004',
    nama_lengkap: 'FATIMAH AZ ZAHRA',
    username: '3525075503140002',
    nisn: '0145521980',
    email: 'zahra.fatimah@gmail.com',
    no_wa: '082198765432',
    status: 'AKTIF',
    last_login: '12/11/2026 16:40',
    created_at: '29/01/2026',
  },
  {
    id: 'acc-005',
    nama_lengkap: 'ACHMAD DANI SAPUTRA',
    username: '3525062208130001',
    nisn: '0139987211',
    email: 'dani.saputra@gmail.com',
    no_wa: '081345678901',
    status: 'BELUM AKTIVASI',
    last_login: '-',
    created_at: '30/01/2026',
  },
  {
    id: 'acc-006',
    nama_lengkap: 'NAILA ZULFA AZKADINA',
    username: '3525114909130004',
    nisn: '0137781203',
    email: 'naila.azkadina@gmail.com',
    no_wa: '087812340987',
    status: 'TERKUNCI',
    last_login: '08/11/2026 08:12',
    created_at: '30/01/2026',
  },
])

// Columns definition for BaseTable (Cleaned: removed redundant login terakhir)
const columns = [
  { key: 'nama_lengkap', label: 'Nama Calon Santri' },
  { key: 'username', label: 'Username (NIK / NISN)', class: 'font-mono text-xs' },
  { key: 'no_wa', label: 'Kontak WhatsApp', class: 'text-xs' },
  { key: 'status', label: 'Status Akun' },
]

// Filtered Accounts
const filteredAccounts = computed(() => {
  return accountList.value.filter((item) => {
    const matchesSearch =
      !searchQuery.value ||
      item.nama_lengkap.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      item.username.includes(searchQuery.value) ||
      item.nisn.includes(searchQuery.value) ||
      item.no_wa.includes(searchQuery.value)

    const matchesStatus =
      selectedStatus.value === 'SEMUA' || item.status === selectedStatus.value

    return matchesSearch && matchesStatus
  })
})

// Quick statistics
const stats = computed(() => {
  const total = accountList.value.length
  const aktif = accountList.value.filter((a) => a.status === 'AKTIF').length
  const belumAktivasi = accountList.value.filter((a) => a.status === 'BELUM AKTIVASI').length
  const terkunci = accountList.value.filter((a) => a.status === 'TERKUNCI').length
  return { total, aktif, belumAktivasi, terkunci }
})

// Modal Reset Password
const isResetModalOpen = ref(false)
const selectedAccountForReset = ref(null)
const tempPassword = ref('')
const isCopied = ref(false)

const openResetModal = (account) => {
  selectedAccountForReset.value = account
  // Generate friendly randomized temporary password
  const randomPin = Math.floor(100000 + Math.random() * 900000)
  tempPassword.value = `SPMB#${randomPin}`
  isCopied.value = false
  isResetModalOpen.value = true
}

const copyPassword = () => {
  navigator.clipboard.writeText(tempPassword.value)
  isCopied.value = true
  setTimeout(() => {
    isCopied.value = false
  }, 2000)
}

const toggleStatus = (account) => {
  if (account.status === 'AKTIF') {
    account.status = 'TERKUNCI'
  } else {
    account.status = 'AKTIF'
  }
}

// Export CSV
const exportData = () => {
  const headers = ['Nama Lengkap', 'Username (NIK)', 'NISN', 'WhatsApp', 'Email', 'Status', 'Dibuat']
  const rows = filteredAccounts.value.map((a) => [
    `"${a.nama_lengkap}"`,
    `"${a.username}"`,
    `"${a.nisn}"`,
    `"${a.no_wa}"`,
    `"${a.email}"`,
    `"${a.status}"`,
    `"${a.created_at}"`,
  ])
  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `Akun_Pendaftar_SPMB_${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<template>
  <div class="space-y-5">
    <!-- Header Page (Concise & Bold) -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <Users class="w-6 h-6 text-primary" />
          <span>Akun Pendaftar</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Kelola kredensial dan hak akses calon santri baru.
        </p>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <BaseButton variant="outline" size="sm" @click="exportData">
          <template #icon-left>
            <Download class="w-4 h-4" />
          </template>
          Ekspor Akun
        </BaseButton>
        <BaseButton variant="primary" size="sm" @click="router.push('/modules/pendaftaran/verifikasi')">
          <template #icon-left>
            <ShieldCheck class="w-4 h-4" />
          </template>
          Biodata Pendaftar
        </BaseButton>
      </div>
    </div>

    <!-- Quick Metric Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Users class="w-5 h-5" />
        </div>
        <div class="min-w-0">
          <span class="text-[10px] font-bold text-base-content/60 uppercase block">Total Akun</span>
          <span class="text-lg sm:text-xl font-black text-base-content">{{ stats.total }}</span>
        </div>
      </div>

      <div class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-success/10 text-success flex items-center justify-center shrink-0">
          <ShieldCheck class="w-5 h-5" />
        </div>
        <div class="min-w-0">
          <span class="text-[10px] font-bold text-base-content/60 uppercase block">Akun Aktif</span>
          <span class="text-lg sm:text-xl font-black text-success">{{ stats.aktif }}</span>
        </div>
      </div>

      <div class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center shrink-0">
          <RefreshCw class="w-5 h-5" />
        </div>
        <div class="min-w-0">
          <span class="text-[10px] font-bold text-base-content/60 uppercase block">Belum Aktivasi</span>
          <span class="text-lg sm:text-xl font-black text-warning">{{ stats.belumAktivasi }}</span>
        </div>
      </div>

      <div class="rounded-2xl p-3.5 sm:p-4 bg-base-100 border border-base-300 shadow-sm flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-error/10 text-error flex items-center justify-center shrink-0">
          <Lock class="w-5 h-5" />
        </div>
        <div class="min-w-0">
          <span class="text-[10px] font-bold text-base-content/60 uppercase block">Terkunci</span>
          <span class="text-lg sm:text-xl font-black text-error">{{ stats.terkunci }}</span>
        </div>
      </div>
    </div>

    <!-- Filter & Table Card -->
    <BaseCard>
      <!-- Filters Row -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div class="w-full sm:w-72">
          <BaseInput
            v-model="searchQuery"
            placeholder="Cari nama, NIK, NISN, WA..."
            size="sm"
          >
            <template #icon-left>
              <Search class="w-4 h-4 text-base-content/50" />
            </template>
          </BaseInput>
        </div>

        <div class="flex items-center gap-2 self-end sm:self-auto">
          <div class="join">
            <button
              v-for="st in ['SEMUA', 'AKTIF', 'BELUM AKTIVASI', 'TERKUNCI']"
              :key="st"
              type="button"
              class="join-item btn btn-xs sm:btn-sm"
              :class="selectedStatus === st ? 'btn-primary font-bold' : 'btn-ghost border border-base-300'"
              @click="selectedStatus = st"
            >
              {{ st }}
            </button>
          </div>
        </div>
      </div>

      <!-- Accounts Table -->
      <BaseTable
        :columns="columns"
        :items="filteredAccounts"
      >
        <!-- Custom Nama with Email subtext -->
        <template #cell-nama_lengkap="{ item }">
          <div class="flex flex-col">
            <span class="font-bold text-sm text-base-content">{{ item.nama_lengkap }}</span>
            <span class="text-[11px] text-base-content/60">{{ item.email }}</span>
          </div>
        </template>

        <!-- Custom Kontak WA -->
        <template #cell-no_wa="{ value }">
          <div class="inline-flex items-center gap-1.5 text-xs text-base-content/80">
            <Phone class="w-3.5 h-3.5 text-success" />
            <span>{{ value }}</span>
          </div>
        </template>

        <!-- Custom Status Badge -->
        <template #cell-status="{ value }">
          <BaseBadge
            :variant="value === 'AKTIF' ? 'success' : value === 'TERKUNCI' ? 'error' : 'warning'"
            size="sm"
          >
            {{ value }}
          </BaseBadge>
        </template>

        <!-- Row Actions (Grouped DaisyUI Join matching Buku Induk style) -->
        <template #actions="{ item }">
          <div class="join border border-base-300 bg-base-100 shadow-2xs">
            <!-- Reset Password Button -->
            <BaseButton
              variant="ghost"
              size="xs"
              class="join-item btn-square hover:bg-base-200"
              title="Reset Password Akun"
              @click="openResetModal(item)"
            >
              <KeyRound class="w-3.5 h-3.5 text-warning" />
            </BaseButton>

            <!-- Kunci / Buka Kunci Akun Button -->
            <BaseButton
              variant="ghost"
              size="xs"
              class="join-item btn-square hover:bg-base-200"
              :class="item.status === 'AKTIF' ? 'text-error hover:bg-error/15' : 'text-success hover:bg-success/15'"
              :title="item.status === 'AKTIF' ? 'Kunci Akun Pengguna' : 'Buka Kunci Akun'"
              @click="toggleStatus(item)"
            >
              <component :is="item.status === 'AKTIF' ? Lock : Unlock" class="w-3.5 h-3.5" />
            </BaseButton>
          </div>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Modal Reset Password -->
    <BaseModal
      v-model="isResetModalOpen"
      title="Reset Password Akun Calon Santri"
      size="sm"
    >
      <div v-if="selectedAccountForReset" class="space-y-4 py-2">
        <p class="text-xs text-base-content/70">
          Password sementara untuk akun <strong>{{ selectedAccountForReset.nama_lengkap }}</strong>:
        </p>

        <div class="p-3.5 rounded-xl bg-base-200 border border-base-300 flex items-center justify-between gap-2">
          <span class="font-mono font-black text-lg text-primary tracking-wider">
            {{ tempPassword }}
          </span>
          <button
            type="button"
            class="btn btn-xs btn-primary gap-1"
            @click="copyPassword"
          >
            <component :is="isCopied ? Check : Copy" class="w-3.5 h-3.5" />
            <span>{{ isCopied ? 'Tersalin' : 'Salin' }}</span>
          </button>
        </div>

        <div class="alert alert-info text-xs py-2 px-3">
          <span>Kirim password baru ini kepada wali santri melalui WhatsApp agar calon santri dapat login kembali.</span>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isResetModalOpen = false">
            Tutup
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
