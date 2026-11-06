<script setup>
import { ref } from 'vue'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
  BaseModal,
  BaseInput,
} from '@/components/base'
import {
  Users,
  Plus,
  ShieldCheck,
  Key,
} from 'lucide-vue-next'

const userList = ref([
  { id: 'usr-01', username: 'admin', nama: 'Budi Santoso, S.Kom.', role: 'ADMIN', role_label: 'Administrator Sistem', status: 'AKTIF', last_login: 'Hari ini, 08:30' },
  { id: 'usr-02', username: 'akademik', nama: 'Ustadzah Fatimah, M.Pd.', role: 'STAF_AKADEMIK', role_label: 'Petugas Buku Induk', status: 'AKTIF', last_login: 'Kemarin, 14:15' },
  { id: 'usr-03', username: 'psb_operator', nama: 'Ahmad Fauzi, S.Sos.', role: 'PETUGAS_PSB', role_label: 'Panitia Pendaftaran PSB', status: 'AKTIF', last_login: '2 hari lalu' },
  { id: 'usr-04', username: 'pengasuh', nama: 'K.H. Abdullah Syukri, M.A.', role: 'PENGASUH', role_label: 'Pimpinan & Pengasuh', status: 'AKTIF', last_login: '3 hari lalu' },
])

const columns = [
  { key: 'username', label: 'Username', class: 'font-mono font-bold' },
  { key: 'nama', label: 'Nama Lengkap Pengguna' },
  { key: 'role_label', label: 'Hak Akses / Peran' },
  { key: 'last_login', label: 'Login Terakhir' },
  { key: 'status', label: 'Status Akun' },
]

const isModalOpen = ref(false)
const form = ref({
  username: '',
  nama: '',
  role: 'STAF_AKADEMIK',
  role_label: 'Petugas Buku Induk',
})

const handleOpenCreate = () => {
  form.value = {
    username: '',
    nama: '',
    role: 'STAF_AKADEMIK',
    role_label: 'Petugas Buku Induk',
  }
  isModalOpen.value = true
}

const handleSaveUser = () => {
  if (!form.value.username) return
  userList.value.push({
    id: `usr-${Date.now()}`,
    ...form.value,
    status: 'AKTIF',
    last_login: 'Belum pernah',
  })
  isModalOpen.value = false
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <ShieldCheck class="w-6 h-6 text-primary" />
          Master Manajemen User
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Kelola akun staf, administrator, dan hak akses pengguna sistem pondok.
        </p>
      </div>

      <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
        <template #icon-left>
          <Plus class="w-4 h-4" />
        </template>
        Tambah User Baru
      </BaseButton>
    </div>

    <BaseCard>
      <BaseTable
        :columns="columns"
        :items="userList"
      >
        <template #cell-role_label="{ value, item }">
          <BaseBadge :variant="item.role === 'ADMIN' ? 'primary' : 'neutral'" size="xs">
            {{ value }}
          </BaseBadge>
        </template>

        <template #cell-status="{ value }">
          <BaseBadge variant="success" size="xs">
            {{ value }}
          </BaseBadge>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Create User Modal -->
    <BaseModal
      v-model="isModalOpen"
      title="Tambah Akun Pengguna"
      max-width="md"
    >
      <form class="space-y-4 py-2" @submit.prevent="handleSaveUser">
        <BaseInput
          v-model="form.nama"
          label="Nama Lengkap *"
          placeholder="Nama Staf / Asatidz"
          required
        />
        <BaseInput
          v-model="form.username"
          label="Username Login *"
          placeholder="username_staf"
          required
        />
      </form>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" @click="handleSaveUser">Simpan User</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

