<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { absensiService } from '@/services/absensiService'
import { useAuthStore } from '@/stores/authStore'
import { safeSetJSON, safeSetItem } from '@/utils/storage'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
  BaseModal,
} from '@/components/base'
import {
  Users,
  ShieldCheck,
  Key,
  Edit,
  Trash2,
  Plus,
  Search,
  LogIn,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Clock,
  BookOpen,
  Crown,
  UserCheck,
  Check,
  Save,
  Phone,
  Sparkles,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const userList = ref([])
const guruReferensi = ref([])

// Toast Feedback Notification
const toastMessage = ref('')
const toastType = ref('success')

const showToast = (msg, type = 'success') => {
  toastMessage.value = msg
  toastType.value = type
  setTimeout(() => {
    toastMessage.value = ''
  }, 4000)
}

// Filters & Search
const searchQuery = ref('')
const selectedRoleFilter = ref('SEMUA')
const selectedGenderFilter = ref('SEMUA')

// Role Options untuk Form & Filter
const roleOptions = [
  { value: 'SUPERADMIN_IT', label: 'Superadmin IT Presensi' },
  { value: 'PENGURUS_ABSENSI', label: 'Admin Pengurus Presensi' },
  { value: 'GURU_MADIN', label: 'Guru / Ustadz Madin' },
  { value: 'USTADZ_NGAJI', label: 'Ustadz Pengampu Ngaji' },
  { value: 'KEPALA_MADIN', label: 'Kepala Madin / Pengasuh' },
  { value: 'PETUGAS_SHOLAT', label: 'Petugas Pos Scan Sholat QR' },
]

const roleFilterOptions = [
  { value: 'SEMUA', label: 'Semua Peran Presensi' },
  ...roleOptions,
]

const genderFilterOptions = [
  { value: 'SEMUA', label: 'Semua Wilayah (PA & PI)' },
  { value: 'L', label: 'Putra (PA)' },
  { value: 'P', label: 'Putri (PI)' },
]

// Modal Form Tambah / Edit State
const showFormModal = ref(false)
const isEditMode = ref(false)
const formLoading = ref(false)
const formData = ref({
  id: null,
  username: '',
  password: '',
  nama: '',
  role: 'GURU_MADIN',
  role_label: 'Guru / Ustadz Madin',
  gender: 'L',
  mapel: '',
  no_wa: '',
  status: 'AKTIF',
})

// Modal Reset Password State
const showResetModal = ref(false)
const userToReset = ref(null)
const newPasswordInput = ref('password123')

// Modal Hapus State
const showDeleteModal = ref(false)
const userToDelete = ref(null)

const loadUsers = async () => {
  loading.value = true
  try {
    const [resUsers, resGuru] = await Promise.all([
      absensiService.getUsersAbsensi(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
    ])
    userList.value = resUsers.data || []
    guruReferensi.value = resGuru.data || []
  } catch (err) {
    showToast('Gagal memuat daftar user presensi: ' + err.message, 'error')
  } finally {
    loading.value = false
  }
}

// Filtered Users
const filteredUsers = computed(() => {
  return userList.value.filter((user) => {
    if (selectedRoleFilter.value !== 'SEMUA' && user.role !== selectedRoleFilter.value) {
      return false
    }
    if (selectedGenderFilter.value !== 'SEMUA' && user.gender !== selectedGenderFilter.value) {
      return false
    }
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim()
      const matchNama = user.nama?.toLowerCase().includes(q)
      const matchUser = user.username?.toLowerCase().includes(q)
      const matchMapel = user.mapel?.toLowerCase().includes(q)
      if (!matchNama && !matchUser && !matchMapel) return false
    }
    return true
  })
})

// Stats Counter
const stats = computed(() => {
  const total = userList.value.length
  const guru = userList.value.filter((u) => u.role === 'GURU_MADIN').length
  const ngaji = userList.value.filter((u) => u.role === 'USTADZ_NGAJI').length
  const pengurus = userList.value.filter((u) => u.role === 'PENGURUS_ABSENSI' || u.role === 'PETUGAS_SHOLAT').length
  return { total, guru, ngaji, pengurus }
})

// Current Logged-In User
const currentActiveUsername = computed(() => authStore.user?.username || '')

// Aksi Login Sebagai User Ini
const handleSwitchLogin = (user) => {
  const profilePayload = {
    id: user.id,
    username: user.username,
    name: user.nama,
    role: user.role,
    role_label: user.role_label,
    email: `${user.username}@qomaruddin.sch.id`,
    avatar: user.avatar,
    gender: user.gender,
    mapel: user.mapel,
  }

  authStore.user = profilePayload
  safeSetJSON('user_profile', profilePayload)
  safeSetItem('access_token', 'mock-token-' + user.username)

  showToast(`Sesi login berhasil beralih ke: ${user.nama} (${user.role_label}).`, 'success')
}

// Buka Modal Tambah User
const handleOpenCreateModal = () => {
  isEditMode.value = false
  formData.value = {
    id: null,
    username: '',
    password: 'password123',
    nama: '',
    role: 'GURU_MADIN',
    role_label: 'Guru / Ustadz Madin',
    gender: 'L',
    mapel: '',
    no_wa: '',
    status: 'AKTIF',
  }
  showFormModal.value = true
}

// Buka Modal Edit User
const handleOpenEditModal = (user) => {
  isEditMode.value = true
  formData.value = {
    id: user.id,
    username: user.username,
    password: '',
    nama: user.nama,
    role: user.role,
    role_label: user.role_label,
    gender: user.gender || 'L',
    mapel: user.mapel || '',
    no_wa: user.no_wa || '',
    status: user.status || 'AKTIF',
  }
  showFormModal.value = true
}

// Sinkronkan Nama dari Dropdown Guru Buku Induk
const handleGuruSelect = (guruNama) => {
  const found = guruReferensi.value.find((g) => g.nama === guruNama)
  if (found) {
    formData.value.nama = found.nama
    formData.value.gender = found.jenis_kelamin || 'L'
    if (found.mapel) formData.value.mapel = found.mapel
    if (found.no_wa) formData.value.no_wa = found.no_wa
    if (!formData.value.username) {
      formData.value.username = 'guru_' + found.nama.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8)
    }
  }
}

// Simpan Data User
const handleSaveUser = async () => {
  if (!formData.value.nama.trim() || !formData.value.username.trim()) {
    showToast('Nama lengkap dan username wajib diisi.', 'error')
    return
  }

  formLoading.value = true
  try {
    const roleObj = roleOptions.find((r) => r.value === formData.value.role)
    const roleLabel = roleObj ? roleObj.label : formData.value.role

    await absensiService.saveUserAbsensi({
      ...formData.value,
      role_label: roleLabel,
    })

    showFormModal.value = false
    await loadUsers()
    showToast(isEditMode.value ? 'Data user presensi berhasil diperbarui.' : 'User presensi baru berhasil didaftarkan.', 'success')
  } catch (err) {
    showToast('Gagal menyimpan user: ' + err.message, 'error')
  } finally {
    formLoading.value = false
  }
}

// Buka Modal Reset Password
const handleOpenResetModal = (user) => {
  userToReset.value = user
  newPasswordInput.value = 'password123'
  showResetModal.value = true
}

// Eksekusi Reset Password
const handleExecuteResetPassword = async () => {
  if (!userToReset.value) return
  try {
    const res = await absensiService.resetUserPassword(userToReset.value.id, newPasswordInput.value)
    showResetModal.value = false
    showToast(res.message || 'Kata sandi berhasil direset.', 'success')
  } catch (err) {
    showToast('Gagal mereset kata sandi: ' + err.message, 'error')
  }
}

// Buka Modal Hapus
const handleOpenDeleteModal = (user) => {
  userToDelete.value = user
  showDeleteModal.value = true
}

// Eksekusi Hapus User
const handleExecuteDelete = async () => {
  if (!userToDelete.value) return
  try {
    await absensiService.deleteUserAbsensi(userToDelete.value.id)
    showDeleteModal.value = false
    await loadUsers()
    showToast(`User ${userToDelete.value.nama} berhasil dihapus.`, 'success')
  } catch (err) {
    showToast('Gagal menghapus user: ' + err.message, 'error')
  }
}

// Helper Badge Peran
const getRoleBadgeVariant = (role) => {
  switch (role) {
    case 'SUPERADMIN_IT':
      return { variant: 'primary', label: 'Superadmin IT' }
    case 'PENGURUS_ABSENSI':
      return { variant: 'info', label: 'Admin Pengurus' }
    case 'GURU_MADIN':
      return { variant: 'success', label: 'Guru Madin' }
    case 'USTADZ_NGAJI':
      return { variant: 'accent', label: 'Ustadz Ngaji' }
    case 'KEPALA_MADIN':
      return { variant: 'warning', label: 'Kepala Madin' }
    case 'PETUGAS_SHOLAT':
      return { variant: 'neutral', label: 'Petugas Sholat' }
    default:
      return { variant: 'ghost', label: role }
  }
}

onMounted(() => {
  loadUsers()
})
</script>

<template>
  <div class="space-y-5 pb-20">
    <!-- Feedback Toast Notification -->
    <div
      v-if="toastMessage"
      role="status"
      class="alert rounded-xl text-xs sm:text-sm font-medium border shadow-sm transition-all"
      :class="toastType === 'success' ? 'alert-success text-white border-success' : 'alert-error text-white border-error'"
    >
      <CheckCircle2 v-if="toastType === 'success'" class="w-4 h-4 shrink-0" />
      <AlertCircle v-else class="w-4 h-4 shrink-0" />
      <span>{{ toastMessage }}</span>
    </div>

    <!-- Page Header (Clean, Standard Enterprise) -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <ShieldCheck class="w-6 h-6 text-primary shrink-0" />
          <span>User Presensi &amp; Hak Akses</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-1">
          Kelola akun dewan guru madin, ustadz ngaji, pengurus pos sholat, dan kepala pondok khusus untuk Modul Presensi.
        </p>
      </div>

      <BaseButton
        variant="primary"
        size="sm"
        class="gap-1.5 font-bold shadow-xs self-start sm:self-center"
        @click="handleOpenCreateModal"
      >
        <Plus class="w-4 h-4" />
        <span>Tambah User Presensi</span>
      </BaseButton>
    </div>

    <!-- Active User Session Indicator -->
    <div class="p-3.5 sm:p-4 rounded-2xl bg-base-100 border border-base-300 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <UserCheck class="w-5 h-5" />
        </div>
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-base-content">Sesi Login Anda Saat Ini:</span>
            <span class="badge badge-success badge-xs text-white font-semibold">
              {{ authStore.user?.name || authStore.userName }}
            </span>
          </div>
          <p class="text-[11px] text-base-content/65 mt-0.5">
            Peran aktif: <strong>{{ authStore.user?.role_label || authStore.userRoleLabel }}</strong>. Seluruh modul presensi dan dashboard otomatis menyesuaikan dengan akun ini.
          </p>
        </div>
      </div>

      <div class="text-[11px] text-base-content/70 flex items-center gap-1.5 self-start md:self-center">
        <Sparkles class="w-3.5 h-3.5 text-primary" />
        <span>Pilih tombol <strong>"Login Akun Ini"</strong> pada tabel untuk beralih akun.</span>
      </div>
    </div>

    <!-- 4 Metrik Kartu Ringkasan -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      <div class="p-4 rounded-xl bg-base-100 border border-base-200 shadow-xs flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Users class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-base-content/60 block truncate">Total User</span>
          <strong class="text-lg font-black text-base-content block">{{ stats.total }} Akun</strong>
        </div>
      </div>

      <div class="p-4 rounded-xl bg-base-100 border border-base-200 shadow-xs flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
          <GraduationCap class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-base-content/60 block truncate">Guru Madin</span>
          <strong class="text-lg font-black text-emerald-700 dark:text-emerald-400 block">{{ stats.guru }} Pengampu</strong>
        </div>
      </div>

      <div class="p-4 rounded-xl bg-base-100 border border-base-200 shadow-xs flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
          <BookOpen class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-base-content/60 block truncate">Ustadz Ngaji</span>
          <strong class="text-lg font-black text-base-content block">{{ stats.ngaji }} Pengampu</strong>
        </div>
      </div>

      <div class="p-4 rounded-xl bg-base-100 border border-base-200 shadow-xs flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
          <Clock class="w-5 h-5" />
        </div>
        <div>
          <span class="text-[11px] font-semibold uppercase tracking-wider text-base-content/60 block truncate">Pengurus &amp; Pos</span>
          <strong class="text-lg font-black text-base-content block">{{ stats.pengurus }} Petugas</strong>
        </div>
      </div>
    </div>

    <!-- Filter & Search Toolbar -->
    <BaseCard class="p-3.5 sm:p-4 border border-base-200">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full md:w-80">
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari nama, username, atau mapel..."
            class="input input-bordered input-sm w-full pl-9 rounded-lg text-xs"
          />
        </div>

        <!-- Filter Selectors -->
        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="selectedRoleFilter"
            class="select select-bordered select-sm rounded-lg text-xs"
          >
            <option v-for="opt in roleFilterOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>

          <select
            v-model="selectedGenderFilter"
            class="select select-bordered select-sm rounded-lg text-xs"
          >
            <option v-for="opt in genderFilterOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>
      </div>
    </BaseCard>

    <!-- Tabel Daftar User Presensi -->
    <BaseCard class="overflow-hidden border border-base-200 p-0">
      <div v-if="loading" class="p-12 text-center text-xs text-base-content/75 space-y-2">
        <span class="loading loading-spinner loading-md text-primary"></span>
        <p>Memuat daftar pengguna modul presensi...</p>
      </div>

      <div v-else-if="filteredUsers.length === 0" class="p-12 text-center text-xs text-base-content/70">
        Tidak ada user presensi yang cocok dengan kriteria pencarian Anda.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="table table-xs sm:table-sm w-full">
          <thead>
            <tr class="bg-base-200/60 text-base-content/75">
              <th class="w-12 text-center">No</th>
              <th>Nama Pengguna &amp; Akun</th>
              <th>Peran Presensi</th>
              <th class="text-center">Gender / Wilayah</th>
              <th>Mapel / Penugasan Khusus</th>
              <th>Kontak WhatsApp</th>
              <th class="text-center">Status</th>
              <th class="text-right">Aksi &amp; Login</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-base-200">
            <tr
              v-for="(user, idx) in filteredUsers"
              :key="user.id"
              class="hover:bg-base-200/30 transition-colors"
              :class="user.username === currentActiveUsername ? 'bg-primary/5' : ''"
            >
              <td class="text-center font-mono text-base-content/60">{{ idx + 1 }}</td>

              <!-- Nama & Akun -->
              <td>
                <div class="flex items-center gap-2.5">
                  <div class="avatar">
                    <div class="w-8 h-8 rounded-full bg-base-300">
                      <img :src="user.avatar" :alt="user.nama" />
                    </div>
                  </div>
                  <div>
                    <div class="font-bold text-base-content flex items-center gap-1.5">
                      <span>{{ user.nama }}</span>
                      <span
                        v-if="user.username === currentActiveUsername"
                        class="badge badge-success badge-xs text-white font-semibold"
                      >
                        Anda
                      </span>
                    </div>
                    <div class="text-[11px] text-base-content/60 font-mono">
                      @{{ user.username }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- Peran Presensi -->
              <td>
                <BaseBadge
                  :variant="getRoleBadgeVariant(user.role).variant"
                  size="xs"
                  class="font-semibold"
                >
                  {{ user.role_label }}
                </BaseBadge>
              </td>

              <!-- Gender PA / PI -->
              <td class="text-center">
                <span
                  class="badge badge-xs font-semibold"
                  :class="user.gender === 'P' ? 'badge-secondary text-white' : 'badge-primary text-white'"
                >
                  {{ user.gender === 'P' ? 'Putri (PI)' : 'Putra (PA)' }}
                </span>
              </td>

              <!-- Mapel / Tugas -->
              <td>
                <span class="text-xs text-base-content/85 block truncate max-w-xs">
                  {{ user.mapel || '-' }}
                </span>
              </td>

              <!-- WhatsApp -->
              <td>
                <div class="text-xs font-mono text-base-content/80 flex items-center gap-1">
                  <Phone class="w-3 h-3 text-emerald-600" />
                  <span>{{ user.no_wa || '-' }}</span>
                </div>
              </td>

              <!-- Status -->
              <td class="text-center">
                <span
                  class="badge badge-xs font-semibold"
                  :class="user.status === 'AKTIF' ? 'badge-success text-white' : 'badge-error text-white'"
                >
                  {{ user.status }}
                </span>
              </td>

              <!-- Aksi -->
              <td class="text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <!-- Tombol Switch / Login Sebagai User Ini -->
                  <button
                    type="button"
                    class="btn btn-xs rounded-lg gap-1 font-bold"
                    :class="user.username === currentActiveUsername ? 'btn-success text-white' : 'btn-outline btn-success'"
                    :title="user.username === currentActiveUsername ? 'Sedang aktif digunakan' : 'Ganti sesi login ke user ini'"
                    @click="handleSwitchLogin(user)"
                  >
                    <LogIn class="w-3.5 h-3.5" />
                    <span>{{ user.username === currentActiveUsername ? 'Aktif' : 'Login Akun' }}</span>
                  </button>

                  <!-- Tombol Edit -->
                  <BaseButton
                    variant="ghost"
                    size="xs"
                    class="text-base-content/70 hover:text-base-content"
                    title="Ubah Data User"
                    @click="handleOpenEditModal(user)"
                  >
                    <Edit class="w-3.5 h-3.5" />
                  </BaseButton>

                  <!-- Tombol Reset Sandi -->
                  <BaseButton
                    variant="ghost"
                    size="xs"
                    class="text-amber-600 dark:text-amber-400"
                    title="Reset Kata Sandi"
                    @click="handleOpenResetModal(user)"
                  >
                    <Key class="w-3.5 h-3.5" />
                  </BaseButton>

                  <!-- Tombol Hapus -->
                  <BaseButton
                    variant="ghost"
                    size="xs"
                    class="text-error"
                    title="Hapus Akun"
                    @click="handleOpenDeleteModal(user)"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Modal Form Tambah / Edit User Presensi -->
    <BaseModal
      v-model="showFormModal"
      :title="isEditMode ? 'Ubah Data User Presensi' : 'Tambah User Presensi Baru'"
      max-width="max-w-2xl"
    >
      <div class="space-y-4 text-xs">
        <!-- Opsi Ambil Data dari Dewan Guru Buku Induk -->
        <div v-if="!isEditMode && guruReferensi.length > 0" class="p-3 rounded-xl bg-base-200/50 border border-base-200">
          <label class="font-bold text-base-content block mb-1">
            Pilih dari Dewan Guru Buku Induk (Otomatis Isi Nama &amp; Mapel):
          </label>
          <select
            class="select select-bordered select-sm w-full text-xs rounded-lg bg-base-100"
            @change="handleGuruSelect($event.target.value)"
          >
            <option value="">- Pilih nama guru dari Buku Induk atau ketik manual di bawah -</option>
            <option v-for="g in guruReferensi" :key="g.id" :value="g.nama">
              {{ g.nama }} ({{ g.mapel }})
            </option>
          </select>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <BaseInput
            v-model="formData.nama"
            label="Nama Lengkap User & Gelar"
            placeholder="Contoh: Ust. Fadlu Ainul Izzi"
            required
          />

          <BaseInput
            v-model="formData.username"
            label="Username Login"
            placeholder="Contoh: guru_fadlu"
            required
          />

          <BaseSelect
            v-model="formData.role"
            label="Peran / Hak Akses Presensi"
            :options="roleOptions"
          />

          <BaseSelect
            v-model="formData.gender"
            label="Wilayah Penugasan"
            :options="[
              { value: 'L', label: 'Putra (PA) - Ustadz' },
              { value: 'P', label: 'Putri (PI) - Ustadzah' },
            ]"
          />

          <BaseInput
            v-model="formData.mapel"
            label="Mata Pelajaran / Sesi Khusus"
            placeholder="Contoh: Tajwid & Fasholatan"
          />

          <BaseInput
            v-model="formData.no_wa"
            label="Nomor WhatsApp"
            placeholder="Contoh: 085712345678"
          />

          <div v-if="!isEditMode">
            <BaseInput
              v-model="formData.password"
              type="password"
              label="Kata Sandi Awal"
              placeholder="Minimal 6 karakter"
            />
          </div>

          <BaseSelect
            v-model="formData.status"
            label="Status Akun"
            :options="[
              { value: 'AKTIF', label: 'Aktif (Dapat Login)' },
              { value: 'NONAKTIF', label: 'Nonaktif (Diblokir)' },
            ]"
          />
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton
            variant="ghost"
            size="sm"
            @click="showFormModal = false"
          >
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            class="gap-1.5 font-bold"
            :loading="formLoading"
            @click="handleSaveUser"
          >
            <Save class="w-4 h-4" />
            <span>Simpan Data User</span>
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Modal Reset Password -->
    <BaseModal
      v-model="showResetModal"
      title="Reset Kata Sandi Akun"
      max-width="max-w-md"
    >
      <div v-if="userToReset" class="space-y-3 text-xs">
        <p class="text-base-content/80">
          Anda akan mereset kata sandi login untuk pengguna <strong>{{ userToReset.nama }}</strong> (<code>@{{ userToReset.username }}</code>).
        </p>
        <BaseInput
          v-model="newPasswordInput"
          label="Kata Sandi Baru"
          placeholder="Ketik sandi baru..."
          required
        />
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton
            variant="ghost"
            size="sm"
            @click="showResetModal = false"
          >
            Batal
          </BaseButton>
          <BaseButton
            variant="warning"
            size="sm"
            class="font-bold text-white"
            @click="handleExecuteResetPassword"
          >
            Reset Sandi Sekarang
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Modal Konfirmasi Hapus -->
    <BaseModal
      v-model="showDeleteModal"
      title="Konfirmasi Hapus User Presensi"
      max-width="max-w-md"
    >
      <div v-if="userToDelete" class="space-y-2 text-xs">
        <p class="text-base-content/80">
          Apakah Anda yakin ingin menghapus akun <strong>{{ userToDelete.nama }}</strong> (<code>@{{ userToDelete.username }}</code>)?
        </p>
        <p class="text-error font-medium">
          Tindakan ini akan mencabut akses login pengguna dari modul presensi.
        </p>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton
            variant="ghost"
            size="sm"
            @click="showDeleteModal = false"
          >
            Batal
          </BaseButton>
          <BaseButton
            variant="error"
            size="sm"
            class="font-bold text-white"
            @click="handleExecuteDelete"
          >
            Hapus User
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
