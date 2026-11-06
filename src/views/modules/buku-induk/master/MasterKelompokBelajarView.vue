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
  BookOpen,
  Plus,
  Users,
  Search,
  Eye,
  School,
} from 'lucide-vue-next'

// 12 Kelompok Belajar / Rombel (Matches exactly 12 Kelas & 301 Santri)
const rombelList = ref([
  { id: 'rb-01', kode: 'VII-A', nama: 'Kelas VII-A (MTs)', tingkat: 'MTs', wali_kelas: 'Ustadz Hasan Basri, Lc.', kuota: 30, terisi: 26, ruangan: 'Gedung Al-Farabi Lt. 1' },
  { id: 'rb-02', kode: 'VII-B', nama: 'Kelas VII-B (MTs)', tingkat: 'MTs', wali_kelas: 'Ustadzah Nurul Izzah, S.Si.', kuota: 30, terisi: 25, ruangan: 'Gedung Al-Farabi Lt. 1' },
  { id: 'rb-03', kode: 'VIII-A', nama: 'Kelas VIII-A (MTs)', tingkat: 'MTs', wali_kelas: 'Ustadz Nur Hidayat, S.Pd.', kuota: 30, terisi: 24, ruangan: 'Gedung Al-Farabi Lt. 2' },
  { id: 'rb-04', kode: 'VIII-B', nama: 'Kelas VIII-B (MTs)', tingkat: 'MTs', wali_kelas: 'Ustadz Zainal Abidin, S.Ag.', kuota: 30, terisi: 28, ruangan: 'Gedung Al-Farabi Lt. 2' },
  { id: 'rb-05', kode: 'IX-A', nama: 'Kelas IX-A (MTs)', tingkat: 'MTs', wali_kelas: 'Ustadzah Fatimah, M.Pd.', kuota: 30, terisi: 25, ruangan: 'Gedung Al-Ghazali Lt. 1' },
  { id: 'rb-06', kode: 'IX-B', nama: 'Kelas IX-B (MTs)', tingkat: 'MTs', wali_kelas: 'Ustadz Ridwan Kamil, S.Kom.', kuota: 30, terisi: 26, ruangan: 'Gedung Al-Ghazali Lt. 1' },
  { id: 'rb-07', kode: 'X-IPA', nama: 'Kelas X-IPA (MA)', tingkat: 'MA', wali_kelas: 'Ustadz M. Yusuf, S.Th.I.', kuota: 30, terisi: 25, ruangan: 'Gedung Ibnu Sina Lt. 1' },
  { id: 'rb-08', kode: 'X-IPS', nama: 'Kelas X-IPS (MA)', tingkat: 'MA', wali_kelas: 'Ustadzah Aminah, S.Pd.I.', kuota: 30, terisi: 24, ruangan: 'Gedung Ibnu Sina Lt. 1' },
  { id: 'rb-09', kode: 'XI-IPA', nama: 'Kelas XI-IPA (MA)', tingkat: 'MA', wali_kelas: 'Ustadz Dahlan, Lc.', kuota: 30, terisi: 26, ruangan: 'Gedung Ibnu Sina Lt. 2' },
  { id: 'rb-10', kode: 'XI-IPS', nama: 'Kelas XI-IPS (MA)', tingkat: 'MA', wali_kelas: 'Ustadzah Halimah, M.Ag.', kuota: 30, terisi: 23, ruangan: 'Gedung Ibnu Sina Lt. 2' },
  { id: 'rb-11', kode: 'XII-IPA', nama: 'Kelas XII-IPA (MA)', tingkat: 'MA', wali_kelas: 'Ustadz Syukri, M.A.', kuota: 30, terisi: 27, ruangan: 'Gedung Ibnu Rushd Lt. 1' },
  { id: 'rb-12', kode: 'XII-IPS', nama: 'Kelas XII-IPS (MA)', tingkat: 'MA', wali_kelas: 'Ustadz Bilal, M.Pd.', kuota: 30, terisi: 22, ruangan: 'Gedung Ibnu Rushd Lt. 1' },
])

const columns = [
  { key: 'kode', label: 'Rombel', class: 'font-mono font-bold' },
  { key: 'nama', label: 'Nama Kelompok Belajar' },
  { key: 'tingkat', label: 'Jenjang' },
  { key: 'wali_kelas', label: 'Wali Kelas' },
  { key: 'terisi', label: 'Jumlah Santri', class: 'font-bold' },
  { key: 'ruangan', label: 'Ruang / Gedung' },
]

const isModalOpen = ref(false)
const form = ref({
  kode: '',
  nama: '',
  tingkat: 'MTs',
  wali_kelas: '',
  ruangan: '',
})

const handleOpenCreate = () => {
  form.value = {
    kode: 'Takhasus-1',
    nama: 'Kelas Takhasus Tahfidz',
    tingkat: 'Takhasus',
    wali_kelas: 'Ustadz Tahfidz',
    ruangan: 'Gedung Tahfidz',
  }
  isModalOpen.value = true
}

const handleSaveRombel = () => {
  if (!form.value.kode) return
  rombelList.value.push({
    id: `rb-${Date.now()}`,
    ...form.value,
    kuota: 30,
    terisi: 0,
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
          <BookOpen class="w-6 h-6 text-warning" />
          Master Kelompok Belajar (12 Rombel)
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Manajemen rombongan belajar tingkat MTs & MA. Total: <strong>12 Rombel (301 Santri Terdistribusi)</strong>.
        </p>
      </div>

      <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
        <template #icon-left>
          <Plus class="w-4 h-4" />
        </template>
        Tambah Rombel
      </BaseButton>
    </div>

    <!-- Stats Highlight -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
        <span class="text-xs text-base-content/60">Total Rombel Aktif</span>
        <p class="text-2xl font-black text-base-content mt-1">12 Kelas</p>
      </div>
      <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
        <span class="text-xs text-base-content/60">Santri Terdaftar</span>
        <p class="text-2xl font-black text-primary mt-1">301 Santri</p>
      </div>
      <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
        <span class="text-xs text-base-content/60">Rata-rata per Kelas</span>
        <p class="text-2xl font-black text-success mt-1">25 Santri / Kelas</p>
      </div>
    </div>

    <!-- Table Card -->
    <BaseCard>
      <BaseTable
        :columns="columns"
        :items="rombelList"
      >
        <template #cell-tingkat="{ value }">
          <BaseBadge :variant="value === 'MA' ? 'primary' : 'warning'" size="xs">
            {{ value }}
          </BaseBadge>
        </template>

        <template #cell-terisi="{ value, item }">
          <span class="font-bold text-base-content">{{ value }}</span>
          <span class="text-xs text-base-content/60"> / {{ item.kuota }}</span>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Create Modal -->
    <BaseModal
      v-model="isModalOpen"
      title="Tambah Kelompok Belajar (Rombel)"
      max-width="md"
    >
      <form class="space-y-4 py-2" @submit.prevent="handleSaveRombel">
        <BaseInput
          v-model="form.kode"
          label="Kode Rombel *"
          placeholder="Contoh: VII-C / X-IPA-2"
          required
        />
        <BaseInput
          v-model="form.nama"
          label="Nama Lengkap Kelompok Belajar *"
          placeholder="Kelas VII-C (MTs)"
          required
        />
        <BaseInput
          v-model="form.wali_kelas"
          label="Wali Kelas"
          placeholder="Nama Asatidz Wali Kelas"
        />
        <BaseInput
          v-model="form.ruangan"
          label="Ruangan / Gedung"
          placeholder="Gedung Al-Farabi Lt. 2"
        />
      </form>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" @click="handleSaveRombel">Simpan Rombel</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

