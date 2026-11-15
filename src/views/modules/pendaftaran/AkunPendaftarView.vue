<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  BaseCard,
  BaseButton,
  BaseInput,
  BaseSelect,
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
  Send,
  SquarePen,
  Printer,
  Trash2,
  ChevronDown,
  AlertTriangle,
  ExternalLink,
  MessageCircle,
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

// 1. Action: Kirim User & Password via WhatsApp
const isSendModalOpen = ref(false)
const selectedAccountForSend = ref(null)
const isMsgCopied = ref(false)

const getWhatsAppMessage = (account) => {
  if (!account) return ''
  return `Assalamu'alaikum Wr. Wb.
Yth. Bapak/Ibu Wali dari *${account.nama_lengkap}*,

Berikut informasi akun resmi Penerimaan Santri Baru (PSB) Pondok Pesantren Qomaruddin:
• Username (NIK) : *${account.username}*
• Password Awal  : *santri2027*
• NISN           : ${account.nisn || '-'}
• Tautan Login   : ${window.location.origin}/login

Simpan informasi ini dengan baik untuk memantau status verifikasi berkas dan pengumuman seleksi.
Wassalamu'alaikum Wr. Wb.
Panitia PSB Pondok Pesantren Qomaruddin`
}

const handleSendUserPass = (account) => {
  selectedAccountForSend.value = account
  isMsgCopied.value = false
  isSendModalOpen.value = true
}

const copyWhatsAppMessage = () => {
  if (!selectedAccountForSend.value) return
  const msg = getWhatsAppMessage(selectedAccountForSend.value)
  navigator.clipboard.writeText(msg)
  isMsgCopied.value = true
  setTimeout(() => {
    isMsgCopied.value = false
  }, 2000)
}

const openWhatsAppWeb = () => {
  if (!selectedAccountForSend.value) return
  const rawPhone = String(selectedAccountForSend.value.no_wa || '').replace(/\D/g, '')
  let formattedPhone = rawPhone
  if (formattedPhone.startsWith('0')) {
    formattedPhone = '62' + formattedPhone.slice(1)
  }
  const msg = getWhatsAppMessage(selectedAccountForSend.value)
  const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

// 2. Action: Edit User
const isEditModalOpen = ref(false)
const editForm = ref({
  id: '',
  nama_lengkap: '',
  username: '',
  nisn: '',
  email: '',
  no_wa: '',
  status: 'AKTIF',
  password_baru: '',
})

const openEditModal = (account) => {
  editForm.value = {
    id: account.id,
    nama_lengkap: account.nama_lengkap,
    username: account.username,
    nisn: account.nisn,
    email: account.email,
    no_wa: account.no_wa,
    status: account.status,
    password_baru: '',
  }
  isEditModalOpen.value = true
}

const saveEditUser = () => {
  const idx = accountList.value.findIndex((a) => a.id === editForm.value.id)
  if (idx !== -1) {
    accountList.value[idx].nama_lengkap = editForm.value.nama_lengkap.trim()
    accountList.value[idx].username = editForm.value.username.trim()
    accountList.value[idx].nisn = editForm.value.nisn.trim()
    accountList.value[idx].email = editForm.value.email.trim()
    accountList.value[idx].no_wa = editForm.value.no_wa.trim()
    accountList.value[idx].status = editForm.value.status
  }
  isEditModalOpen.value = false
}

// 3. Action: Print User
const isPrintModalOpen = ref(false)
const selectedAccountForPrint = ref(null)

const openPrintModal = (account) => {
  selectedAccountForPrint.value = account
  isPrintModalOpen.value = true
}

const triggerPrint = () => {
  window.print()
}

// 4. Action: Download User
const downloadUser = (account) => {
  const content = `======================================================================
YAYASAN PONDOK PESANTREN QOMARUDDIN
KARTU KREDENSIAL AKUN SANTRI BARU (PSB)
======================================================================
Nama Calon Santri : ${account.nama_lengkap}
Username (NIK)    : ${account.username}
Password Awal     : santri2027
NISN              : ${account.nisn || '-'}
No. WhatsApp      : ${account.no_wa || '-'}
Alamat Email      : ${account.email || '-'}
Status Akun       : ${account.status}
Tanggal Registrasi: ${account.created_at}
----------------------------------------------------------------------
Tautan Portal     : ${window.location.origin}/login
Instruksi         : Simpan Username dan Password di atas dengan aman.
                    Gunakan untuk masuk ke sistem pendaftaran santri baru.
======================================================================`

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `Kredensial_Akun_${account.username}.txt`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// 5. Action: Hapus User
const isDeleteModalOpen = ref(false)
const selectedAccountForDelete = ref(null)

const openDeleteModal = (account) => {
  selectedAccountForDelete.value = account
  isDeleteModalOpen.value = true
}

const confirmDeleteUser = () => {
  if (selectedAccountForDelete.value) {
    accountList.value = accountList.value.filter((a) => a.id !== selectedAccountForDelete.value.id)
  }
  isDeleteModalOpen.value = false
  selectedAccountForDelete.value = null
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
        <BaseButton variant="outline" size="sm" class="border-primary/40 text-primary hover:bg-primary/10" @click="router.push('/portal-santri')">
          <template #icon-left>
            <ExternalLink class="w-4 h-4" />
          </template>
          Buka Portal Santri
        </BaseButton>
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

        <!-- Row Actions (Dropdown Menu Aksi Lengkap sesuai Screenshot) -->
        <template #actions="{ item, index }">
          <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
            <button
              tabindex="0"
              type="button"
              class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
              title="Menu Aksi User"
            >
              <span class="leading-none select-none">Aksi</span>
              <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
            </button>
            <ul
              tabindex="0"
              class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-56 border border-base-200 text-xs space-y-0.5 my-1"
            >
              <!-- 1. Kirim User & Password -->
              <li>
                <button
                  type="button"
                  class="flex items-center gap-3 py-2 px-3 font-semibold text-base-content hover:bg-primary/10 hover:text-primary rounded-xl transition-colors"
                  @click="handleSendUserPass(item)"
                >
                  <Send class="w-4 h-4 text-primary shrink-0" />
                  <span>Kirim User & Password</span>
                </button>
              </li>

              <li class="border-t border-base-200 my-1"></li>

              <!-- 2. Edit User -->
              <li>
                <button
                  type="button"
                  class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                  @click="openEditModal(item)"
                >
                  <SquarePen class="w-4 h-4 text-base-content/75 shrink-0" />
                  <span>Edit User</span>
                </button>
              </li>

              <!-- 3. Print User -->
              <li>
                <button
                  type="button"
                  class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                  @click="openPrintModal(item)"
                >
                  <Printer class="w-4 h-4 text-base-content/75 shrink-0" />
                  <span>Print User</span>
                </button>
              </li>

              <!-- 4. Download User -->
              <li>
                <button
                  type="button"
                  class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                  @click="downloadUser(item)"
                >
                  <Download class="w-4 h-4 text-base-content/70 shrink-0" />
                  <span>Download User</span>
                </button>
              </li>

              <li class="border-t border-base-200 my-1"></li>

              <!-- 5. Hapus User -->
              <li>
                <button
                  type="button"
                  class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                  @click="openDeleteModal(item)"
                >
                  <Trash2 class="w-4 h-4 text-error shrink-0" />
                  <span>Hapus User</span>
                </button>
              </li>
            </ul>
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

    <!-- Modal 1: Kirim User & Password via WhatsApp -->
    <BaseModal
      v-model="isSendModalOpen"
      title="Kirim Kredensial Akun via WhatsApp"
      size="md"
    >
      <div v-if="selectedAccountForSend" class="space-y-4 py-2">
        <div class="flex items-center gap-3 p-3 bg-base-200/60 border border-base-300 rounded-2xl">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <Phone class="w-5 h-5" />
          </div>
          <div class="min-w-0 flex-1">
            <h4 class="font-bold text-sm text-base-content truncate">
              {{ selectedAccountForSend.nama_lengkap }}
            </h4>
            <p class="text-xs text-base-content/65">
              WhatsApp: <span class="font-semibold text-success">{{ selectedAccountForSend.no_wa }}</span> • NIK: {{ selectedAccountForSend.username }}
            </p>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-base-content/75 mb-1.5">
            Pratinjau Pesan Kredensial:
          </label>
          <div class="p-4 rounded-2xl bg-base-200 border border-base-300 text-xs font-mono whitespace-pre-line leading-relaxed text-base-content/90 max-h-60 overflow-y-auto">
            {{ getWhatsAppMessage(selectedAccountForSend) }}
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex flex-wrap items-center justify-between gap-2 w-full">
          <button
            type="button"
            class="btn btn-sm btn-ghost gap-1.5"
            @click="copyWhatsAppMessage"
          >
            <component :is="isMsgCopied ? Check : Copy" class="w-4 h-4 text-primary" />
            <span>{{ isMsgCopied ? 'Pesan Tersalin!' : 'Salin Pesan' }}</span>
          </button>

          <div class="flex items-center gap-2">
            <BaseButton variant="ghost" size="sm" @click="isSendModalOpen = false">
              Tutup
            </BaseButton>
            <button
              type="button"
              class="btn btn-sm btn-success text-white gap-2"
              @click="openWhatsAppWeb"
            >
              <Send class="w-4 h-4" />
              <span>Buka WhatsApp</span>
            </button>
          </div>
        </div>
      </template>
    </BaseModal>

    <!-- Modal 2: Edit User Data -->
    <BaseModal
      v-model="isEditModalOpen"
      title="Edit Data Akun Calon Santri"
      size="md"
    >
      <form class="space-y-3.5 py-2" @submit.prevent="saveEditUser">
        <BaseInput
          v-model="editForm.nama_lengkap"
          label="Nama Lengkap Calon Santri"
          placeholder="Nama santri..."
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="editForm.username"
            label="Username (NIK)"
            placeholder="16 digit NIK..."
            required
          />
          <BaseInput
            v-model="editForm.nisn"
            label="NISN"
            placeholder="10 digit NISN..."
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="editForm.no_wa"
            label="Nomor WhatsApp"
            placeholder="08xxxxxxxxxx"
            required
          />
          <BaseInput
            v-model="editForm.email"
            type="email"
            label="Alamat Email"
            placeholder="email@contoh.com"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseSelect
            v-model="editForm.status"
            label="Status Akun"
            :options="['AKTIF', 'BELUM AKTIVASI', 'TERKUNCI']"
            required
          />
          <BaseInput
            v-model="editForm.password_baru"
            type="password"
            label="Ganti Password (Opsional)"
            placeholder="Kosongkan jika tidak diubah"
          />
        </div>
      </form>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isEditModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton variant="primary" size="sm" @click="saveEditUser">
            Simpan Perubahan
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Modal 3: Print User Slip -->
    <BaseModal
      v-model="isPrintModalOpen"
      title="Cetak Kredensial Akun Calon Santri"
      size="md"
    >
      <div v-if="selectedAccountForPrint" class="py-2 space-y-4">
        <!-- Printable Slip Card -->
        <div id="user-credential-slip" class="p-6 bg-base-100 border-2 border-dashed border-base-300 rounded-2xl space-y-4">
          <!-- Kop Lembaga Mini -->
          <div class="flex items-center gap-3 border-b border-base-300 pb-3">
            <div class="w-12 h-12 rounded-xl bg-white p-1 border border-base-200 shadow-xs flex items-center justify-center shrink-0">
              <img src="/images/Logo_Qomaruddin.png" alt="Logo PP. Qomaruddin" class="w-full h-full object-contain" />
            </div>
            <div>
              <h4 class="font-black text-sm text-base-content uppercase tracking-tight">
                PONDOK PESANTREN QOMARUDDIN
              </h4>
              <p class="text-[11px] font-semibold text-primary">
                Kartu Kredensial Akun Santri Baru (PSB)
              </p>
            </div>
          </div>

          <!-- Data Grid -->
          <div class="grid grid-cols-2 gap-2.5 text-xs">
            <div>
              <span class="text-base-content/60 block text-[10px] uppercase font-bold">Nama Santri:</span>
              <span class="font-bold text-base-content">{{ selectedAccountForPrint.nama_lengkap }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[10px] uppercase font-bold">Username (NIK):</span>
              <span class="font-mono font-bold text-base-content">{{ selectedAccountForPrint.username }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[10px] uppercase font-bold">Password Default:</span>
              <span class="font-mono font-bold text-primary">santri2027</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[10px] uppercase font-bold">NISN:</span>
              <span class="font-mono text-base-content">{{ selectedAccountForPrint.nisn || '-' }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[10px] uppercase font-bold">WhatsApp:</span>
              <span class="text-base-content">{{ selectedAccountForPrint.no_wa }}</span>
            </div>
            <div>
              <span class="text-base-content/60 block text-[10px] uppercase font-bold">Status Akun:</span>
              <span class="font-bold text-success">{{ selectedAccountForPrint.status }}</span>
            </div>
          </div>

          <div class="p-2.5 bg-base-200/60 rounded-xl text-[10px] text-base-content/70">
            * Kredensial ini bersifat rahasia. Gunakan untuk login ke portal resmi pendaftaran santri baru.
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isPrintModalOpen = false">
            Tutup
          </BaseButton>
          <BaseButton variant="primary" size="sm" @click="triggerPrint">
            <template #icon-left>
              <Printer class="w-4 h-4" />
            </template>
            Cetak Sekarang
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Modal 4: Konfirmasi Hapus User -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Akun Calon Santri"
      size="sm"
    >
      <div v-if="selectedAccountForDelete" class="space-y-3 py-2">
        <div class="flex items-start gap-3 p-3 bg-error/10 border border-error/20 rounded-2xl text-error text-xs">
          <AlertTriangle class="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <span class="font-bold block">Tindakan ini tidak dapat dibatalkan!</span>
            <span>Akun calon santri yang dihapus akan dicabut hak akses loginnya dari portal pendaftaran.</span>
          </div>
        </div>

        <p class="text-xs text-base-content/80">
          Apakah Anda yakin ingin menghapus akun:
        </p>
        <div class="p-3 bg-base-200 rounded-xl border border-base-300 text-xs">
          <div class="font-bold text-base-content">{{ selectedAccountForDelete.nama_lengkap }}</div>
          <div class="text-base-content/60 font-mono text-[11px]">Username: {{ selectedAccountForDelete.username }}</div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton variant="error" size="sm" @click="confirmDeleteUser">
            <template #icon-left>
              <Trash2 class="w-4 h-4" />
            </template>
            Hapus Akun
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
/* Prevent closed dropdowns from causing scroll overflow in table containers */
:deep(.dropdown:not(:focus-within):not(.dropdown-open) > .dropdown-content) {
  display: none !important;
}
</style>
