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
  Layers,
  Users,
  Home,
  School,
  CheckCircle2,
  Plus,
} from 'lucide-vue-next'

const kelompokList = ref([
  { id: 'kp-01', tipe: 'ASRAMA', nama_kelompok: 'Komplek Putra Al-Fattah (Kamar A.01 - A.06)', pembina: 'Ustadz Zainal Abidin, S.Ag.', kapasitas: 80, terisi: 75 },
  { id: 'kp-02', tipe: 'ASRAMA', nama_kelompok: 'Komplek Putra Al-Ghazali (Kamar B.01 - B.06)', pembina: 'Ustadz Hasan Basri, Lc.', kapasitas: 80, terisi: 76 },
  { id: 'kp-03', tipe: 'ASRAMA', nama_kelompok: 'Komplek Putri Khadijah (Kamar D.01 - D.06)', pembina: 'Ustadzah Fatimah, M.Pd.', kapasitas: 80, terisi: 74 },
  { id: 'kp-04', tipe: 'ASRAMA', nama_kelompok: 'Komplek Putri Aisyah (Kamar E.01 - E.06)', pembina: 'Ustadzah Aminah, S.Pd.I.', kapasitas: 80, terisi: 76 },
  { id: 'kp-05', tipe: 'KELOMPOK_BELAJAR', nama_kelompok: 'Kelompok Sifir Awal (Tahsin & Pegon)', pembina: 'Ustadz Nur Hidayat, S.Pd.', kapasitas: 30, terisi: 28 },
  { id: 'kp-06', tipe: 'HALAQAH', nama_kelompok: 'Halaqah Kitab Fathul Qorib & Jurumiyah', pembina: 'Ustadz Ahmad Dahlan, Lc.', kapasitas: 30, terisi: 26 },
  { id: 'kp-07', tipe: 'HALAQAH', nama_kelompok: 'Halaqah Tahfidzul Qur\'an Juz 1 - 10', pembina: 'Ustadz Muhammad Yusuf, S.Th.I.', kapasitas: 30, terisi: 24 },
])

const columns = [
  { key: 'nama_kelompok', label: 'Nama Kelompok / Asrama', class: 'font-bold' },
  { key: 'tipe', label: 'Jenis Kelompok' },
  { key: 'pembina', label: 'Ustadz Pembina / Musyrif' },
  { key: 'terisi', label: 'Jumlah Santri Terdaftar' },
  { key: 'status', label: 'Kondisi Kuota' },
]

const isModalOpen = ref(false)
const form = ref({
  tipe: 'ASRAMA',
  nama_kelompok: '',
  pembina: '',
  kapasitas: 40,
})

const handleSaveKelompok = () => {
  if (!form.value.nama_kelompok) return
  kelompokList.value.push({
    id: `kp-${Date.now()}`,
    ...form.value,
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
          <Layers class="w-6 h-6 text-primary" />
          Set Data - Kelompok Santri
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Penetapan asrama santri mukim, kamar santri, dan kelompok halaqah tahfidz. Total: <strong>301 Santri</strong>.
        </p>
      </div>

      <BaseButton variant="primary" size="sm" @click="isModalOpen = true">
        <template #icon-left>
          <Plus class="w-4 h-4" />
        </template>
        Tambah Kelompok Santri
      </BaseButton>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
        <span class="text-xs text-base-content/60">Santri Mukim di Asrama</span>
        <p class="text-2xl font-black text-primary mt-1">301 Santri (100%)</p>
      </div>
      <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
        <span class="text-xs text-base-content/60">Gedung Asrama Putra & Putri</span>
        <p class="text-2xl font-black text-base-content mt-1">4 Komplek Asrama</p>
      </div>
      <div class="p-4 rounded-2xl glass-panel bg-base-200/40 border border-base-300">
        <span class="text-xs text-base-content/60">Kelompok Halaqah</span>
        <p class="text-2xl font-black text-secondary mt-1">12 Kelompok</p>
      </div>
    </div>

    <!-- Table of Groups -->
    <BaseCard
      title="Daftar Pembagian Kelompok & Asrama Santri"
      subtitle="Data penempatan kamar santri dan halaqah tahfidz aktif"
    >
      <BaseTable
        :columns="columns"
        :items="kelompokList"
      >
        <template #cell-tipe="{ value }">
          <BaseBadge :variant="value === 'ASRAMA' ? 'primary' : 'secondary'" size="xs">
            {{ value }}
          </BaseBadge>
        </template>

        <template #cell-terisi="{ value, item }">
          <span class="font-bold text-base-content">{{ value }}</span>
          <span class="text-xs text-base-content/60"> / {{ item.kapasitas }} santri</span>
        </template>

        <template #cell-status="{ item }">
          <BaseBadge
            :variant="item.terisi >= item.kapasitas ? 'error' : 'success'"
            size="xs"
          >
            {{ item.terisi >= item.kapasitas ? 'Penuh' : 'Tersedia' }}
          </BaseBadge>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Create Modal -->
    <BaseModal
      v-model="isModalOpen"
      title="Tambah Kelompok Santri / Asrama"
      max-width="md"
    >
      <form class="space-y-4 py-2" @submit.prevent="handleSaveKelompok">
        <div class="form-control">
          <label class="label text-xs font-semibold">Tipe Kelompok</label>
          <select v-model="form.tipe" class="select select-bordered select-sm rounded-xl text-xs">
            <option value="ASRAMA">Asrama / Kamar Mukim</option>
            <option value="HALAQAH">Halaqah Tahfidz</option>
          </select>
        </div>
        <BaseInput
          v-model="form.nama_kelompok"
          label="Nama Kelompok / Kamar *"
          placeholder="Contoh: Asrama Putra Al-Kindi (Kamar 1)"
          required
        />
        <BaseInput
          v-model="form.pembina"
          label="Ustadz Pembina / Musyrif"
          placeholder="Nama Musyrif Pendamping"
        />
      </form>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" @click="handleSaveKelompok">Simpan</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

