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
  CalendarCheck,
  Plus,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
} from 'lucide-vue-next'

const tahunList = ref([
  { id: 'th-01', tahun: '2026/2027', semester: 'Ganjil', tanggal_mulai: '15 Juli 2026', tanggal_selesai: '20 Desember 2026', status: 'AKTIF' },
  { id: 'th-02', tahun: '2025/2026', semester: 'Genap', tanggal_mulai: '05 Januari 2026', tanggal_selesai: '25 Juni 2026', status: 'SELESAI' },
  { id: 'th-03', tahun: '2025/2026', semester: 'Ganjil', tanggal_mulai: '16 Juli 2025', tanggal_selesai: '22 Desember 2025', status: 'SELESAI' },
  { id: 'th-04', tahun: '2024/2025', semester: 'Genap', tanggal_mulai: '06 Januari 2025', tanggal_selesai: '24 Juni 2025', status: 'SELESAI' },
])

const columns = [
  { key: 'tahun', label: 'Tahun Ajaran', class: 'font-bold' },
  { key: 'semester', label: 'Semester' },
  { key: 'tanggal_mulai', label: 'Mulai' },
  { key: 'tanggal_selesai', label: 'Selesai' },
  { key: 'status', label: 'Status Periode' },
]

const isModalOpen = ref(false)
const form = ref({
  tahun: '',
  semester: 'Ganjil',
  tanggal_mulai: '',
  tanggal_selesai: '',
})

const handleOpenCreate = () => {
  form.value = {
    tahun: '2027/2028',
    semester: 'Ganjil',
    tanggal_mulai: 'Juli 2027',
    tanggal_selesai: 'Desember 2027',
  }
  isModalOpen.value = true
}

const handleSaveTahun = () => {
  if (!form.value.tahun) return
  tahunList.value.unshift({
    id: `th-${Date.now()}`,
    ...form.value,
    status: 'MENDATANG',
  })
  isModalOpen.value = false
}

const setActiveTahun = (item) => {
  tahunList.value.forEach((t) => {
    t.status = t.id === item.id ? 'AKTIF' : 'SELESAI'
  })
}
</script>

<template>
  <div class="space-y-6">
    <!-- Top Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <CalendarCheck class="w-6 h-6 text-info" />
          Master Tahun Ajaran
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Pengaturan periode akademik aktif pesantren. Tahun ajaran aktif: <strong>2026/2027</strong>.
        </p>
      </div>

      <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
        <template #icon-left>
          <Plus class="w-4 h-4" />
        </template>
        Tambah Tahun Ajaran
      </BaseButton>
    </div>

    <!-- Active Banner Card -->
    <div class="p-5 rounded-3xl glass-panel bg-info/10 border border-info/30 flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-2xl bg-info text-info-content flex items-center justify-center font-bold">
          <CalendarCheck class="w-6 h-6" />
        </div>
        <div>
          <span class="text-xs text-base-content/60 font-semibold block uppercase tracking-wider">Periode Aktif Saat Ini</span>
          <span class="text-xl sm:text-2xl font-black text-base-content">Tahun Ajaran 2026/2027 (Semester Ganjil)</span>
        </div>
      </div>
      <BaseBadge variant="info" size="md">SEDANG BERJALAN</BaseBadge>
    </div>

    <!-- Table Card -->
    <BaseCard>
      <BaseTable
        :columns="columns"
        :items="tahunList"
      >
        <template #cell-status="{ value }">
          <BaseBadge
            :variant="value === 'AKTIF' ? 'success' : value === 'MENDATANG' ? 'info' : 'neutral'"
            size="xs"
          >
            {{ value }}
          </BaseBadge>
        </template>

        <template #actions="{ item }">
          <BaseButton
            v-if="item.status !== 'AKTIF'"
            variant="outline"
            size="xs"
            @click="setActiveTahun(item)"
          >
            Jadikan Aktif
          </BaseButton>
          <span v-else class="text-xs font-semibold text-success flex items-center gap-1">
            <CheckCircle2 class="w-3.5 h-3.5" />
            Aktif
          </span>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Create Modal -->
    <BaseModal
      v-model="isModalOpen"
      title="Tambah Periode Tahun Ajaran"
      max-width="md"
    >
      <form class="space-y-4 py-2" @submit.prevent="handleSaveTahun">
        <BaseInput
          v-model="form.tahun"
          label="Tahun Ajaran *"
          placeholder="Contoh: 2027/2028"
          required
        />
        <div class="grid grid-cols-2 gap-3">
          <BaseInput
            v-model="form.tanggal_mulai"
            label="Tanggal Mulai"
            placeholder="Juli 2027"
          />
          <BaseInput
            v-model="form.tanggal_selesai"
            label="Tanggal Selesai"
            placeholder="Desember 2027"
          />
        </div>
      </form>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" @click="handleSaveTahun">Simpan</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

