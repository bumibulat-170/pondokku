<script setup>
import { ref, computed } from 'vue'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
  BaseInput,
  BaseSelect,
  BaseModal,
} from '@/components/base'
import {
  Users,
  Plus,
  ShieldCheck,
  Key,
  Edit,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  Save,
  Search,
  Lock,
  Mail,
  UserCheck,
  ChevronDown,
} from 'lucide-vue-next'

const userList = ref([
  {
    id: 'usr-01',
    username: 'admin',
    nama: 'Abdullah Syauqillah, S.Kom.',
    email: 'admin@institusi.sch.id',
    role: 'ADMIN',
    role_label: 'Administrator Sistem',
    status: 'AKTIF',
    last_login: 'Hari ini, 08:30',
  },
  {
    id: 'usr-02',
    username: 'akademik',
    nama: 'Ustadzah Fatimah, M.Pd.',
    email: 'fatimah@institusi.sch.id',
    role: 'STAF_AKADEMIK',
    role_label: 'Petugas Buku Induk',
    status: 'AKTIF',
    last_login: 'Kemarin, 14:15',
  },
  {
    id: 'usr-03',
    username: 'psb_operator',
    nama: 'Ahmad Fauzi, S.Sos.',
    email: 'fauzi.psb@institusi.sch.id',
    role: 'PETUGAS_PSB',
    role_label: 'Panitia Pendaftaran PSB',
    status: 'AKTIF',
    last_login: '2 hari lalu',
  },
  {
    id: 'usr-04',
    username: 'pengasuh',
    nama: 'K.H. Abdullah Syukri, M.A.',
    email: 'pengasuh@institusi.sch.id',
    role: 'PENGASUH',
    role_label: 'Pimpinan & Pengasuh',
    status: 'AKTIF',
    last_login: '3 hari lalu',
  },
])

// View Mode: 'list' | 'form'
const viewMode = ref('list')
const isEdit = ref(false)
const currentEditId = ref(null)

// Toast & Delete States
const notificationMessage = ref('')
const itemToDelete = ref(null)

const showNotification = (msg) => {
  notificationMessage.value = msg
  setTimeout(() => {
    notificationMessage.value = ''
  }, 3500)
}

// Search & Filtering
const searchQuery = ref('')
const filteredUserList = computed(() => {
  if (!searchQuery.value.trim()) return userList.value
  const q = searchQuery.value.toLowerCase().trim()
  return userList.value.filter(
    (u) =>
      u.nama.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.role_label.toLowerCase().includes(q)
  )
})

const columns = [
  { key: 'username', label: 'Username', class: 'font-mono font-bold whitespace-nowrap min-w-[120px]' },
  { key: 'nama', label: 'Nama Lengkap Pengguna', class: 'whitespace-nowrap min-w-[180px]' },
  { key: 'email', label: 'Email Resmi', class: 'whitespace-nowrap min-w-[180px]' },
  { key: 'role_label', label: 'Hak Akses / Peran', class: 'whitespace-nowrap min-w-[160px]' },
  { key: 'last_login', label: 'Login Terakhir', class: 'whitespace-nowrap min-w-[130px]' },
  { key: 'status', label: 'Status Akun', class: 'whitespace-nowrap min-w-[120px]' },
]

// Form State
const form = ref({
  username: '',
  nama: '',
  email: '',
  role: 'STAF_AKADEMIK',
  password: '',
  status: 'AKTIF',
})

const roleOptions = [
  { label: 'Administrator Sistem (Akses Penuh)', value: 'ADMIN' },
  { label: 'Staf Buku Induk & Akademik', value: 'STAF_AKADEMIK' },
  { label: 'Panitia Pendaftaran PSB', value: 'PETUGAS_PSB' },
  { label: 'Pimpinan & Pengasuh Pondok', value: 'PENGASUH' },
]

const statusOptions = [
  { label: 'Aktif Dapat Mengakses', value: 'AKTIF' },
  { label: 'Nonaktif / Dinonaktifkan', value: 'NONAKTIF' },
]

const getRoleLabel = (role) => {
  const match = roleOptions.find((r) => r.value === role)
  return match ? match.label.split(' (')[0] : role
}

// Switch to Add Mode
const handleOpenCreate = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = false
  currentEditId.value = null
  form.value = {
    username: '',
    nama: '',
    email: '',
    role: 'STAF_AKADEMIK',
    password: '',
    status: 'AKTIF',
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Switch to Edit Mode
const handleOpenEdit = (item) => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  isEdit.value = true
  currentEditId.value = item.id
  form.value = {
    username: item.username,
    nama: item.nama,
    email: item.email || `${item.username}@institusi.sch.id`,
    role: item.role,
    password: '',
    status: item.status || 'AKTIF',
  }
  viewMode.value = 'form'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleCancelForm = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
  viewMode.value = 'list'
  isEdit.value = false
  currentEditId.value = null
}

const isSubmitting = ref(false)
const handleSaveUser = () => {
  if (!form.value.username || !form.value.nama) return
  isSubmitting.value = true

  setTimeout(() => {
    if (isEdit.value && currentEditId.value) {
      const idx = userList.value.findIndex((u) => u.id === currentEditId.value)
      if (idx !== -1) {
        userList.value[idx] = {
          ...userList.value[idx],
          username: form.value.username,
          nama: form.value.nama,
          email: form.value.email,
          role: form.value.role,
          role_label: getRoleLabel(form.value.role),
          status: form.value.status,
        }
        showNotification(`Akun pengguna "${form.value.nama}" berhasil diperbarui.`)
      }
    } else {
      userList.value.push({
        id: `usr-${Date.now()}`,
        username: form.value.username,
        nama: form.value.nama,
        email: form.value.email || `${form.value.username}@institusi.sch.id`,
        role: form.value.role,
        role_label: getRoleLabel(form.value.role),
        status: form.value.status,
        last_login: 'Belum pernah',
      })
      showNotification(`Akun pengguna "${form.value.nama}" berhasil ditambahkan.`)
    }
    isSubmitting.value = false
    viewMode.value = 'list'
  }, 250)
}

// Delete Confirmation Modal
const isDeleteModalOpen = ref(false)
const promptDelete = (item) => {
  itemToDelete.value = item
  isDeleteModalOpen.value = true
}

const cancelDelete = () => {
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}

const confirmDelete = () => {
  if (!itemToDelete.value) return
  const deletedName = itemToDelete.value.nama
  userList.value = userList.value.filter((u) => u.id !== itemToDelete.value.id)
  showNotification(`Akun pengguna "${deletedName}" berhasil dihapus.`)
  itemToDelete.value = null
  isDeleteModalOpen.value = false
}
</script>

<template>
  <div class="space-y-6">
    <!-- Notification Banner -->
    <transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="notificationMessage"
        class="p-4 bg-success text-success-content rounded-xl shadow-lg flex items-center justify-between text-sm font-medium"
      >
        <div class="flex items-center gap-2">
          <CheckCircle2 class="w-5 h-5 flex-shrink-0" />
          <span>{{ notificationMessage }}</span>
        </div>
      </div>
    </transition>

    <!-- ==================== VIEW 1: LIST TABLE MODE ==================== -->
    <template v-if="viewMode === 'list'">
      <!-- Header Section -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <ShieldCheck class="w-6 h-6 text-primary" />
            Master Manajemen User
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Kelola akun pengguna dan hak akses sistem.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
            <template #icon-left>
              <Plus class="w-4 h-4" />
            </template>
            Tambah User Baru
          </BaseButton>
        </div>
      </div>

      <!-- Quick Roles Summary -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Total Pengguna</span>
            <span class="text-xl font-black text-base-content">{{ userList.length }} Akun</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-info/15 text-info flex items-center justify-center shrink-0">
            <Key class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Administrator</span>
            <span class="text-xl font-black text-info">
              {{ userList.filter((u) => u.role === 'ADMIN').length }} Admin
            </span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
            <UserCheck class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Staf Akademik</span>
            <span class="text-xl font-black text-secondary">
              {{ userList.filter((u) => u.role === 'STAF_AKADEMIK').length }} Staf
            </span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-base-100 border border-base-300 shadow-sm flex items-center gap-3 hover:-translate-y-0.5 transition-all">
          <div class="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center shrink-0">
            <CheckCircle2 class="w-5 h-5" />
          </div>
          <div>
            <span class="text-[11px] text-base-content/60 font-semibold block uppercase">Akun Aktif</span>
            <span class="text-xl font-black text-success">
              {{ userList.filter((u) => u.status === 'AKTIF').length }} Aktif
            </span>
          </div>
        </div>
      </div>

      <!-- Search Toolbar Card -->
      <BaseCard>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div class="relative w-full sm:w-80">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari nama, username, atau peran pengguna..."
              class="input input-sm input-bordered w-full pl-9 rounded-xl text-xs bg-base-100"
            />
          </div>

          <span class="text-xs text-base-content/60 self-center">
            Menampilkan <strong>{{ filteredUserList.length }}</strong> dari {{ userList.length }} pengguna
          </span>
        </div>
      </BaseCard>

      <!-- User Table Card -->
      <BaseCard no-padding>
        <div class="p-4 sm:p-5">
          <BaseTable
            :columns="columns"
            :items="filteredUserList"
            paginated
            :page-size="10"
            :page-size-options="[5, 10, 20]"
          >
            <!-- Custom Cell Username -->
            <template #cell-username="{ value }">
              <span class="font-mono text-xs font-bold text-primary px-2 py-0.5 rounded bg-primary/10">
                @{{ value }}
              </span>
            </template>

            <!-- Custom Cell Role Badge -->
            <template #cell-role_label="{ value, item }">
              <BaseBadge
                :variant="item.role === 'ADMIN' ? 'primary' : item.role === 'PENGASUH' ? 'accent' : item.role === 'PETUGAS_PSB' ? 'info' : 'neutral'"
                size="sm"
              >
                {{ value }}
              </BaseBadge>
            </template>

            <!-- Custom Cell Status -->
            <template #cell-status="{ value }">
              <BaseBadge :variant="value === 'AKTIF' ? 'success' : 'error'" size="sm">
                {{ value }}
              </BaseBadge>
            </template>

            <!-- Actions Slot: Ubah & Hapus -->
            <template #actions="{ item, index }">
              <div :class="['dropdown dropdown-end', index >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
                <button
                  tabindex="0"
                  type="button"
                  class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                  title="Menu Aksi Pengguna"
                >
                  <span class="leading-none select-none">Aksi</span>
                  <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                </button>
                <ul
                  tabindex="0"
                  class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-44 border border-base-200 text-xs space-y-0.5 my-1"
                >
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="handleOpenEdit(item)"
                    >
                      <Edit class="w-4 h-4 text-warning shrink-0" />
                      <span>Edit User</span>
                    </button>
                  </li>
                  <li class="border-t border-base-200 my-1"></li>
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                      @click.stop="promptDelete(item)"
                    >
                      <Trash2 class="w-4 h-4 text-error shrink-0" />
                      <span>Hapus User</span>
                    </button>
                  </li>
                </ul>
              </div>
            </template>
          </BaseTable>
        </div>
      </BaseCard>
    </template>

    <!-- ==================== VIEW 2: DEDICATED FORM VIEW MODE (NO POPUP) ==================== -->
    <template v-else-if="viewMode === 'form'">
      <!-- Form Navigation Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <!-- Breadcrumb Navigation -->
          <div class="breadcrumbs text-xs text-base-content/60">
            <ul>
              <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
              <li><span>Master</span></li>
              <li><a class="cursor-pointer" @click="handleCancelForm">Manajemen User</a></li>
              <li class="font-semibold text-primary">
                {{ isEdit ? 'Ubah Akun Pengguna' : 'Tambah User Baru' }}
              </li>
            </ul>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2 mt-1">
            <ShieldCheck class="w-6 h-6 text-primary" />
            {{ isEdit ? `Ubah Akun: ${form.nama}` : 'Tambah Akun Pengguna Baru' }}
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Pengaturan identitas dan hak akses akun.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="handleCancelForm">
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Batal
          </BaseButton>
        </div>
      </div>

      <!-- Main Form Card (Full-width, Modern, Consistent) -->
      <div class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-2xl overflow-hidden">
        <div class="p-6 sm:p-8 space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="font-bold text-base text-base-content flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-primary"></span>
              Informasi Akun & Otoritas Sistem
            </h3>
            <p class="text-xs text-base-content/60 mt-0.5">
              Atur hak akses login staf ke sistem buku induk dan modul pendukung pondok.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Nama Lengkap -->
            <div>
              <BaseInput
                v-model="form.nama"
                label="Nama Lengkap Pengguna *"
                placeholder="Contoh: Abdullah Syauqillah, S.Kom."
                required
              />
            </div>

            <!-- Username -->
            <div>
              <BaseInput
                v-model="form.username"
                label="Username Login (Unik) *"
                placeholder="Contoh: abdullah_akademik"
                required
              />
            </div>

            <!-- Email -->
            <div>
              <BaseInput
                v-model="form.email"
                type="email"
                label="Email Resmi Pengguna"
                placeholder="abdullah@institusi.sch.id"
              />
            </div>

            <!-- Hak Akses / Role -->
            <div>
              <BaseSelect
                v-model="form.role"
                label="Hak Akses / Peran Akun *"
                :options="roleOptions"
                required
              />
            </div>

            <!-- Password -->
            <div>
              <BaseInput
                v-model="form.password"
                type="password"
                label="Kata Sandi (Password)"
                :placeholder="isEdit ? 'Kosongkan jika tidak ingin mengubah sandi' : 'Minimal 8 karakter'"
              />
            </div>

            <!-- Status Akun -->
            <div>
              <BaseSelect
                v-model="form.status"
                label="Status Keaktifan Akun *"
                :options="statusOptions"
                required
              />
            </div>
          </div>

          <!-- Bottom Actions inside card -->
          <div class="pt-6 border-t border-base-200 flex items-center justify-end gap-3">
            <BaseButton variant="ghost" size="sm" @click="handleCancelForm">
              Batal
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              :loading="isSubmitting"
              @click="handleSaveUser"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              {{ isEdit ? 'Simpan Perubahan Akun' : 'Simpan Akun Pengguna' }}
            </BaseButton>
          </div>
        </div>
      </div>
    </template>

    <!-- Delete Confirmation Modal (Focused & Clean) -->
    <BaseModal
      v-model="isDeleteModalOpen"
      title="Konfirmasi Hapus Akun Pengguna"
      max-width="md"
      @close="cancelDelete"
    >
      <div v-if="itemToDelete" class="space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-12 h-12 rounded-2xl bg-error/15 text-error flex items-center justify-center shrink-0">
            <Trash2 class="w-6 h-6" />
          </div>
          <div>
            <h4 class="font-bold text-base text-base-content">Hapus Akun Pengguna?</h4>
            <p class="text-sm text-base-content/70 mt-1">
              Apakah Anda yakin ingin menghapus akun <strong>{{ itemToDelete.nama }}</strong> ({{ itemToDelete.username }})?
            </p>
            <p class="text-xs text-error/90 font-medium mt-1">
              Akses login staf ini akan dicabut secara permanen.
            </p>
          </div>
        </div>

        <div class="modal-action border-t border-base-200 pt-3">
          <BaseButton variant="ghost" size="sm" @click="cancelDelete">
            Batal
          </BaseButton>
          <BaseButton variant="error" size="sm" @click="confirmDelete">
            <template #icon-left>
              <Trash2 class="w-4 h-4" />
            </template>
            Ya, Hapus Akun
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>
