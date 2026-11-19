<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { pembayaranService } from '@/services/pembayaranService'
import { useAuthStore } from '@/stores/authStore'
import { safeSetJSON, safeSetItem } from '@/utils/storage'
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
  ShieldCheck,
  Plus,
  Edit,
  Key,
  Trash2,
  LogIn,
  CheckCircle2,
  AlertCircle,
  Save,
  Search,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const userList = ref([])
const feedbackMsg = ref(null)

// Filter
const searchQuery = ref('')
const filterRole = ref('SEMUA')

// Modal Form
const showFormModal = ref(false)
const isEditMode = ref(false)
const formLoading = ref(false)
const formData = ref({
  id: null,
  username: '',
  password: '',
  nama: '',
  role: 'PETUGAS_PEMBAYARAN',
  unit_tugas: 'Bagian Administrasi Putra Al-Fattah',
  no_wa: '',
  status: 'AKTIF',
})

// Modal Reset Password
const showResetModal = ref(false)
const userToReset = ref(null)
const newPasswordInput = ref('password123')

// Modal Hapus
const showDeleteModal = ref(false)
const userToDelete = ref(null)

const roleOptions = [
  { value: 'SUPERADMIN_IT', label: 'Superadmin IT Keuangan' },
  { value: 'BENDAHARA_PONDOK', label: 'Bendahara Umum Pondok' },
  { value: 'PETUGAS_PEMBAYARAN', label: 'Petugas Pembayaran Santri' },
  { value: 'PETUGAS_BANK_MINI', label: 'Petugas Bank Mini & Transfer' },
]

const roleFilterOptions = [
  { value: 'SEMUA', label: 'Semua Peran Petugas' },
  ...roleOptions,
]

const statusOptions = [
  { value: 'AKTIF', label: 'Aktif' },
  { value: 'NONAKTIF', label: 'Nonaktif' },
]

const tableColumns = [
  { key: 'nama', label: 'Petugas & Username' },
  { key: 'role', label: 'Peran Akses', class: 'text-center' },
  { key: 'unit_tugas', label: 'Unit Penugasan' },
  { key: 'no_wa', label: 'Kontak WA' },
  { key: 'status', label: 'Status', class: 'text-center' },
]

const showToast = (msg, type = 'success') => {
  feedbackMsg.value = { msg, type }
  setTimeout(() => {
    feedbackMsg.value = null
  }, 4000)
}

const getRoleBadgeVariant = (role) => {
  if (role === 'SUPERADMIN_IT') return 'neutral'
  if (role === 'BENDAHARA_PONDOK') return 'primary'
  if (role === 'PETUGAS_PEMBAYARAN') return 'success'
  return 'secondary'
}

const filteredUsers = computed(() => {
  return userList.value.filter((u) => {
    if (filterRole.value !== 'SEMUA' && u.role !== filterRole.value) return false
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim()
      const matchNama = u.nama?.toLowerCase().includes(q)
      const matchUser = u.username?.toLowerCase().includes(q)
      const matchUnit = u.unit_tugas?.toLowerCase().includes(q)
      if (!matchNama && !matchUser && !matchUnit) return false
    }
    return true
  })
})

const loadUsers = async () => {
  loading.value = true
  try {
    const res = await pembayaranService.getUsersKeuangan()
    userList.value = res.data || []
  } catch (err) {
    showToast(err?.message || 'Gagal memuat daftar user pembayaran.', 'error')
  } finally {
    loading.value = false
  }
}

const openAddModal = () => {
  isEditMode.value = false
  formData.value = {
    id: null,
    username: '',
    password: 'password123',
    nama: '',
    role: 'PETUGAS_PEMBAYARAN',
    unit_tugas: 'Bagian Administrasi Putra Al-Fattah',
    no_wa: '',
    status: 'AKTIF',
  }
  showFormModal.value = true
}

const openEditModal = (item) => {
  isEditMode.value = true
  formData.value = {
    ...item,
    password: '',
  }
  showFormModal.value = true
}

const handleSaveUser = async () => {
  formLoading.value = true
  try {
    const res = await pembayaranService.saveUserKeuangan(formData.value)
    showToast(res.message, 'success')
    showFormModal.value = false
    await loadUsers()
  } catch (err) {
    showToast(err?.message || 'Gagal menyimpan akun petugas.', 'error')
  } finally {
    formLoading.value = false
  }
}

const openResetModal = (item) => {
  userToReset.value = item
  newPasswordInput.value = 'password123'
  showResetModal.value = true
}

const confirmResetPassword = async () => {
  if (!userToReset.value) return
  try {
    const res = await pembayaranService.resetPasswordUserKeuangan(
      userToReset.value.id,
      newPasswordInput.value
    )
    showToast(res.message, 'success')
    showResetModal.value = false
  } catch (err) {
    showToast(err?.message || 'Gagal mereset password.', 'error')
  }
}

const openDeleteModal = (item) => {
  userToDelete.value = item
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  if (!userToDelete.value) return
  try {
    const res = await pembayaranService.deleteUserKeuangan(userToDelete.value.id)
    showToast(res.message, 'success')
    showDeleteModal.value = false
    await loadUsers()
  } catch (err) {
    showToast(err?.message || 'Gagal menghapus akun petugas.', 'error')
  }
}

const handleInstantLogin = (userItem) => {
  const newProfile = {
    id: userItem.id,
    username: userItem.username,
    name: userItem.nama,
    email: `${userItem.username}@qomaruddin.ponpes.id`,
    role: userItem.role,
    role_label: userItem.role_label,
    unit_tugas: userItem.unit_tugas,
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(userItem.nama)}`,
  }

  authStore.user = newProfile
  if (!authStore.token) {
    authStore.token = 'mock-pembayaran-session-token-2026'
    safeSetItem('access_token', authStore.token)
  }
  safeSetJSON('user_profile', newProfile)

  showToast(`Berhasil beralih sesi aktif sebagai ${userItem.nama} (${userItem.role_label}).`, 'success')

  setTimeout(() => {
    if (userItem.role === 'PETUGAS_PEMBAYARAN') {
      router.push('/modules/pembayaran/transaksi/bayar')
    } else {
      router.push('/modules/pembayaran/dashboard')
    }
  }, 600)
}

onMounted(() => {
  loadUsers()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Halaman -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content">
          Manajemen User Pembayaran Pondok
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Pengelolaan akun terisolasi untuk Bendahara Umum, Petugas Pembayaran Putra/Putri, dan Petugas Bank Mini dengan 1-klik Login Akun.
        </p>
      </div>

      <BaseButton variant="primary" size="sm" @click="openAddModal">
        <template #icon-left><Plus class="w-4 h-4" /></template>
        Tambah Petugas Pembayaran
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

    <!-- Sesi Aktif -->
    <div class="p-4 rounded-2xl bg-base-100 border border-base-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
          <ShieldCheck class="w-5 h-5" />
        </div>
        <div>
          <div class="text-xs text-base-content/60">Sesi Login Saat Ini</div>
          <div class="text-sm font-bold text-base-content flex items-center gap-2 flex-wrap">
            <span>{{ authStore.userName }}</span>
            <BaseBadge variant="primary" size="xs">{{ authStore.userRoleLabel }}</BaseBadge>
          </div>
        </div>
      </div>
      <div class="text-xs text-base-content/65">
        Total Akun Terdaftar: <strong class="text-base-content">{{ userList.length }} Petugas</strong>
      </div>
    </div>

    <!-- Tabel Daftar User -->
    <BaseCard>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div class="sm:col-span-2">
          <BaseInput
            v-model="searchQuery"
            size="sm"
            placeholder="Cari nama petugas, username, atau unit penugasan..."
          >
            <template #icon-left><Search class="w-4 h-4" /></template>
          </BaseInput>
        </div>
        <BaseSelect v-model="filterRole" size="sm" :options="roleFilterOptions" />
      </div>

      <BaseTable
        :columns="tableColumns"
        :items="filteredUsers"
        :loading="loading"
        empty-text="Belum ada akun petugas pembayaran sesuai filter."
      >
        <template #cell-nama="{ item }">
          <div class="font-bold text-xs text-base-content">{{ item.nama }}</div>
          <div class="text-[11px] font-mono text-base-content/60">@{{ item.username }}</div>
        </template>

        <template #cell-role="{ item }">
          <BaseBadge :variant="getRoleBadgeVariant(item.role)" size="xs">
            {{ item.role_label }}
          </BaseBadge>
        </template>

        <template #cell-unit_tugas="{ item }">
          <span class="text-xs text-base-content/80">{{ item.unit_tugas || '-' }}</span>
        </template>

        <template #cell-no_wa="{ item }">
          <span class="font-mono text-xs text-base-content/75">{{ item.no_wa || '-' }}</span>
        </template>

        <template #cell-status="{ item }">
          <BaseBadge :variant="item.status === 'AKTIF' ? 'success' : 'neutral'" size="xs">
            {{ item.status }}
          </BaseBadge>
        </template>

        <template #actions="{ item }">
          <div class="flex items-center gap-1">
            <BaseButton
              variant="primary"
              size="xs"
              title="Masuk langsung sebagai akun ini"
              @click="handleInstantLogin(item)"
            >
              <template #icon-left><LogIn class="w-3.5 h-3.5" /></template>
              Login Akun
            </BaseButton>
            <BaseButton variant="ghost" size="xs" title="Ubah Akun" @click="openEditModal(item)">
              <template #icon-left><Edit class="w-3.5 h-3.5 text-primary" /></template>
            </BaseButton>
            <BaseButton variant="ghost" size="xs" title="Reset Password" @click="openResetModal(item)">
              <template #icon-left><Key class="w-3.5 h-3.5 text-warning" /></template>
            </BaseButton>
            <BaseButton variant="ghost" size="xs" title="Hapus Akun" @click="openDeleteModal(item)">
              <template #icon-left><Trash2 class="w-3.5 h-3.5 text-error" /></template>
            </BaseButton>
          </div>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Modal Tambah / Edit Petugas -->
    <BaseModal
      v-model="showFormModal"
      :title="isEditMode ? 'Ubah Akun Petugas Pembayaran' : 'Tambah Akun Petugas Pembayaran'"
      max-width="lg"
    >
      <div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput
            v-model="formData.nama"
            label="Nama Lengkap & Gelar"
            placeholder="Contoh: Ust. Khoirul Anam"
            required
          />
          <BaseInput
            v-model="formData.username"
            label="Username Login"
            placeholder="Contoh: admin.bayar.putra"
            required
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseSelect
            v-model="formData.role"
            label="Peran / Hak Akses"
            :options="roleOptions"
            required
          />
          <BaseSelect
            v-model="formData.status"
            label="Status Akun"
            :options="statusOptions"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput
            v-model="formData.unit_tugas"
            label="Unit Penugasan"
            placeholder="Contoh: Bagian Administrasi Putra Al-Fattah"
          />
          <BaseInput
            v-model="formData.no_wa"
            label="No. WhatsApp"
            placeholder="08xxxxxxxxxx"
          />
        </div>

        <BaseInput
          v-model="formData.password"
          type="password"
          :label="isEditMode ? 'Password Baru (Opsional)' : 'Password Awal'"
          :placeholder="isEditMode ? 'Kosongkan jika tidak ingin mengganti' : 'Default: password123'"
        />
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showFormModal = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" :loading="formLoading" @click="handleSaveUser">
          <template #icon-left><Save class="w-4 h-4" /></template>
          Simpan Akun
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Modal Reset Password -->
    <BaseModal v-model="showResetModal" title="Reset Password Petugas" max-width="sm">
      <div v-if="userToReset" class="space-y-3 text-xs">
        <p class="text-base-content/80">
          Masukkan password baru untuk <strong>{{ userToReset.nama }}</strong> (@{{ userToReset.username }}):
        </p>
        <BaseInput v-model="newPasswordInput" label="Password Baru" required />
      </div>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showResetModal = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" @click="confirmResetPassword">Reset Password</BaseButton>
      </template>
    </BaseModal>

    <!-- Modal Hapus Akun -->
    <BaseModal v-model="showDeleteModal" title="Hapus Akun Petugas" max-width="sm">
      <p v-if="userToDelete" class="text-xs leading-relaxed text-base-content/80">
        Apakah Anda yakin ingin menghapus akun petugas pembayaran <strong>{{ userToDelete.nama }}</strong>?
      </p>
      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="showDeleteModal = false">Batal</BaseButton>
        <BaseButton variant="error" size="sm" @click="confirmDelete">Ya, Hapus</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
