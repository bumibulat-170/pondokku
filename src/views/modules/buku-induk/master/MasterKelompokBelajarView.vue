<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseTable,
  BaseModal,
  BaseInput,
  BaseSelect,
} from '@/components/base'
import {
  BookOpen,
  Plus,
  Users,
  Search,
  Eye,
  School,
  CheckCircle2,
  Filter,
} from 'lucide-vue-next'

const router = useRouter()

// 12 Kelas Madin resmi PP. Qomaruddin (Total: 301 Santri Terdistribusi)
const kelasMadinList = ref([
  {
    id: 'km-01',
    kode: 'sifir_awal_a_pa',
    nama: 'Sifir Awal A PA',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Hasan Basri, Lc.',
    kuota: 30,
    terisi: 26,
    ruangan: 'Gedung Madin Putra Lt. 1',
  },
  {
    id: 'km-02',
    kode: 'sifir_awal_b_pi',
    nama: 'Sifir Awal B PI',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Nurul Izzah, S.Si.',
    kuota: 30,
    terisi: 25,
    ruangan: 'Gedung Madin Putri Lt. 1',
  },
  {
    id: 'km-03',
    kode: 'sifir_tsani_pa',
    nama: 'Sifir Tsani PA',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Nur Hidayat, S.Pd.',
    kuota: 30,
    terisi: 24,
    ruangan: 'Gedung Madin Putra Lt. 1',
  },
  {
    id: 'km-04',
    kode: 'sifir_tsani_pi',
    nama: 'Sifir Tsani PI',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Fatimah, M.Pd.',
    kuota: 30,
    terisi: 25,
    ruangan: 'Gedung Madin Putri Lt. 1',
  },
  {
    id: 'km-05',
    kode: '1_ula_a_pa',
    nama: '1 Ula A PA',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Zainal Abidin, S.Ag.',
    kuota: 30,
    terisi: 28,
    ruangan: 'Gedung Madin Putra Lt. 2',
  },
  {
    id: 'km-06',
    kode: '1_ula_b_pi',
    nama: '1 Ula B PI',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Aminah, S.Pd.I.',
    kuota: 30,
    terisi: 24,
    ruangan: 'Gedung Madin Putri Lt. 2',
  },
  {
    id: 'km-07',
    kode: '2_ula_pa',
    nama: '2 Ula PA',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz M. Yusuf, S.Th.I.',
    kuota: 30,
    terisi: 25,
    ruangan: 'Gedung Madin Putra Lt. 2',
  },
  {
    id: 'km-08',
    kode: '2_ula_pi',
    nama: '2 Ula PI',
    tingkat: 'Ula (Ibtidaiyah)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Halimah, M.Ag.',
    kuota: 30,
    terisi: 24,
    ruangan: 'Gedung Madin Putri Lt. 2',
  },
  {
    id: 'km-09',
    kode: '1_wustho_pa',
    nama: '1 Wustho PA',
    tingkat: 'Wustho (Tsanawiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Dahlan, Lc.',
    kuota: 30,
    terisi: 26,
    ruangan: 'Gedung Madin Putra Lt. 3',
  },
  {
    id: 'km-10',
    kode: '1_wustho_pi',
    nama: '1 Wustho PI',
    tingkat: 'Wustho (Tsanawiyah)',
    gender_group: 'PI',
    wali_kelas: 'Ustadzah Siti Maryam, M.Pd.',
    kuota: 30,
    terisi: 25,
    ruangan: 'Gedung Madin Putri Lt. 3',
  },
  {
    id: 'km-11',
    kode: '2_wustho_pa',
    nama: '2 Wustho PA',
    tingkat: 'Wustho (Tsanawiyah)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Syukri, M.A.',
    kuota: 30,
    terisi: 27,
    ruangan: 'Gedung Madin Putra Lt. 3',
  },
  {
    id: 'km-12',
    kode: '1_ulya_campur',
    nama: '1 Ulya (Aliyah)',
    tingkat: 'Ulya (Aliyah)',
    gender_group: 'Campur',
    wali_kelas: 'Ustadz Bilal, M.Pd.',
    kuota: 30,
    terisi: 22,
    ruangan: 'Gedung Madin Utama Lt. 1',
  },
])

// Filter Gender Tab
const activeGenderTab = ref('SEMUA') // 'SEMUA' | 'PA' | 'PI'
const searchQuery = ref('')

const filteredKelasList = computed(() => {
  return kelasMadinList.value.filter((item) => {
    const matchGender =
      activeGenderTab.value === 'SEMUA' ||
      item.gender_group === activeGenderTab.value ||
      (activeGenderTab.value === 'PA' && item.gender_group === 'Campur') ||
      (activeGenderTab.value === 'PI' && item.gender_group === 'Campur')

    const q = searchQuery.value.toLowerCase().trim()
    const matchSearch =
      !q ||
      item.nama.toLowerCase().includes(q) ||
      item.kode.toLowerCase().includes(q) ||
      item.wali_kelas.toLowerCase().includes(q) ||
      item.tingkat.toLowerCase().includes(q)

    return matchGender && matchSearch
  })
})

const paCount = computed(() => kelasMadinList.value.filter((k) => k.gender_group === 'PA' || k.gender_group === 'Campur').length)
const piCount = computed(() => kelasMadinList.value.filter((k) => k.gender_group === 'PI' || k.gender_group === 'Campur').length)

const columns = [
  { key: 'kode', label: 'Kode', class: 'font-mono text-xs font-bold' },
  { key: 'nama', label: 'Nama Kelas Madin' },
  { key: 'tingkat', label: 'Tingkat / Marhalah' },
  { key: 'gender_group', label: 'Kelompok Santri' },
  { key: 'wali_kelas', label: 'Wali Kelas / Ustadz' },
  { key: 'terisi', label: 'Jumlah Santri', class: 'font-bold' },
  { key: 'ruangan', label: 'Ruang Belajar' },
]

// Modal State
const isModalOpen = ref(false)
const isSubmitting = ref(false)

const form = ref({
  kode: '',
  nama: '',
  tingkat: 'Sifir (Persiapan)',
  gender_group: 'PA',
  wali_kelas: '',
  ruangan: '',
})

const tingkatOptions = [
  { label: 'Sifir (I\'dadiyah / Persiapan)', value: 'Sifir (Persiapan)' },
  { label: 'Ula (Madrasah Ibtidaiyah)', value: 'Ula (Ibtidaiyah)' },
  { label: 'Wustho (Madrasah Tsanawiyah)', value: 'Wustho (Tsanawiyah)' },
  { label: 'Ulya (Madrasah Aliyah)', value: 'Ulya (Aliyah)' },
]

const genderOptions = [
  { label: '👦 Putra (PA)', value: 'PA' },
  { label: '👧 Putri (PI)', value: 'PI' },
  { label: '👥 Campur (PA & PI)', value: 'Campur' },
]

const handleOpenCreate = () => {
  form.value = {
    kode: 'sifir_tsalits_pa',
    nama: 'Sifir Tsalits PA',
    tingkat: 'Sifir (Persiapan)',
    gender_group: 'PA',
    wali_kelas: 'Ustadz Ahmad Farhan, Lc.',
    ruangan: 'Gedung Madin Putra Lt. 1',
  }
  isModalOpen.value = true
}

const handleSaveKelas = () => {
  if (!form.value.nama) return
  isSubmitting.value = true
  setTimeout(() => {
    kelasMadinList.value.push({
      id: `km-${Date.now()}`,
      ...form.value,
      kuota: 30,
      terisi: 0,
    })
    isSubmitting.value = false
    isModalOpen.value = false
  }, 300)
}

// Quick filter santri by kelas in Data Pokok
const viewSantriInKelas = (kelasName) => {
  router.push({
    path: '/modules/buku-induk/data-pokok/list',
    query: { q: kelasName },
  })
}
</script>

<template>
  <div class="space-y-6">
    <!-- Top Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <BookOpen class="w-6 h-6 text-primary" />
            Master Kelas Madin
          </h1>
          <span class="badge badge-primary badge-sm font-semibold">12 Kelas</span>
        </div>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Struktur jenjang Madrasah Diniyah (Sifir, Ula, Wustho, Ulya), pembagian kelompok santri (PA/PI), dan ustadz pengampu. Total: <strong>301 Santri</strong>.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
          <template #icon-left>
            <Plus class="w-4 h-4" />
          </template>
          Tambah Kelas Madin
        </BaseButton>
      </div>
    </div>

    <!-- Stats Highlight -->
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <div class="p-4 rounded-2xl glass-panel bg-base-100 border border-base-200 shadow-sm">
        <span class="text-xs text-base-content/60 font-medium">Total Kelas Madin</span>
        <p class="text-2xl font-black text-base-content mt-1">12 Kelas</p>
        <span class="text-[11px] text-base-content/60">Sifir, Ula, Wustho, Ulya</span>
      </div>
      <div class="p-4 rounded-2xl glass-panel bg-base-100 border border-base-200 shadow-sm">
        <span class="text-xs text-base-content/60 font-medium">Santri Terdistribusi</span>
        <p class="text-2xl font-black text-primary mt-1">301 Santri</p>
        <span class="text-[11px] text-success font-medium">100% Terdaftar di Madin</span>
      </div>
      <div class="p-4 rounded-2xl glass-panel bg-base-100 border border-base-200 shadow-sm">
        <span class="text-xs text-base-content/60 font-medium">Kelompok Putra (PA)</span>
        <p class="text-2xl font-black text-info mt-1">{{ paCount }} Kelas</p>
        <span class="text-[11px] text-base-content/60">Gedung Madin Putra</span>
      </div>
      <div class="p-4 rounded-2xl glass-panel bg-base-100 border border-base-200 shadow-sm">
        <span class="text-xs text-base-content/60 font-medium">Kelompok Putri (PI)</span>
        <p class="text-2xl font-black text-secondary mt-1">{{ piCount }} Kelas</p>
        <span class="text-[11px] text-base-content/60">Gedung Madin Putri</span>
      </div>
    </div>

    <!-- Gender Tabs & Search Bar -->
    <BaseCard no-padding>
      <div class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-base-200 bg-base-200/30">
        <!-- Gender Filter Tabs -->
        <div class="tabs tabs-boxed bg-base-200 p-1">
          <button
            type="button"
            :class="['tab tab-sm font-semibold transition-all', activeGenderTab === 'SEMUA' ? 'tab-active bg-primary text-primary-content' : '']"
            @click="activeGenderTab = 'SEMUA'"
          >
            Semua Kelas (12)
          </button>
          <button
            type="button"
            :class="['tab tab-sm font-semibold transition-all', activeGenderTab === 'PA' ? 'tab-active bg-primary text-primary-content' : '']"
            @click="activeGenderTab = 'PA'"
          >
            👦 Putra (PA) ({{ paCount }})
          </button>
          <button
            type="button"
            :class="['tab tab-sm font-semibold transition-all', activeGenderTab === 'PI' ? 'tab-active bg-primary text-primary-content' : '']"
            @click="activeGenderTab = 'PI'"
          >
            👧 Putri (PI) ({{ piCount }})
          </button>
        </div>

        <!-- Search Input -->
        <div class="w-full sm:w-72">
          <BaseInput
            v-model="searchQuery"
            placeholder="Cari kelas (misal: Sifir, Ula, PA)..."
            size="sm"
          >
            <template #icon-left>
              <Search class="w-3.5 h-3.5" />
            </template>
          </BaseInput>
        </div>
      </div>

      <!-- Table Section -->
      <div class="p-4">
        <BaseTable
          :columns="columns"
          :items="filteredKelasList"
        >
          <!-- Custom Kode -->
          <template #cell-kode="{ value }">
            <span class="badge badge-sm badge-ghost font-mono text-xs">{{ value }}</span>
          </template>

          <!-- Custom Nama (Clickable to view students in Data Pokok) -->
          <template #cell-nama="{ item, value }">
            <button
              type="button"
              class="font-bold text-base-content hover:text-primary transition-colors text-left cursor-pointer"
              title="Klik untuk melihat santri di kelas ini"
              @click="viewSantriInKelas(value)"
            >
              {{ value }}
            </button>
          </template>

          <!-- Custom Tingkat -->
          <template #cell-tingkat="{ value }">
            <BaseBadge
              :variant="value.includes('Sifir') ? 'warning' : value.includes('Ula') ? 'primary' : value.includes('Wustho') ? 'info' : 'secondary'"
              size="xs"
            >
              {{ value }}
            </BaseBadge>
          </template>

          <!-- Custom Gender Group -->
          <template #cell-gender_group="{ value }">
            <span
              :class="[
                'badge badge-sm font-bold text-xs',
                value === 'PA'
                  ? 'badge-info text-info-content'
                  : value === 'PI'
                  ? 'badge-secondary text-secondary-content'
                  : 'badge-accent'
              ]"
            >
              {{ value === 'PA' ? '👦 Putra (PA)' : value === 'PI' ? '👧 Putri (PI)' : '👥 Campur' }}
            </span>
          </template>

          <!-- Custom Terisi -->
          <template #cell-terisi="{ value, item }">
            <div class="flex items-center gap-1.5">
              <span class="font-bold text-base-content">{{ value }}</span>
              <span class="text-xs text-base-content/60">/ {{ item.kuota }} santri</span>
            </div>
          </template>

          <!-- Actions Slot -->
          <template #actions="{ item }">
            <BaseButton
              variant="ghost"
              size="xs"
              title="Lihat Daftar Santri di Kelas Ini"
              @click="viewSantriInKelas(item.nama)"
            >
              <template #icon-left>
                <Eye class="w-3.5 h-3.5 text-primary" />
              </template>
              Santri
            </BaseButton>
          </template>
        </BaseTable>
      </div>
    </BaseCard>

    <!-- Create Modal (Kelas Madin) -->
    <BaseModal
      v-model="isModalOpen"
      title="Tambah Kelas Madin Baru"
      max-width="md"
    >
      <form class="space-y-4 py-2" @submit.prevent="handleSaveKelas">
        <BaseInput
          v-model="form.nama"
          label="Nama Kelas Madin *"
          placeholder="Contoh: Sifir Awal A PA / 1 Ula B PI"
          required
        />

        <BaseInput
          v-model="form.kode"
          label="Kode Kelas (Singkatan Unik) *"
          placeholder="Contoh: sifir_awal_a_pa"
          required
        />

        <BaseSelect
          v-model="form.tingkat"
          label="Tingkat / Marhalah Madin *"
          :options="tingkatOptions"
          required
        />

        <BaseSelect
          v-model="form.gender_group"
          label="Kelompok Santri & Gender *"
          :options="genderOptions"
          required
        />

        <BaseInput
          v-model="form.wali_kelas"
          label="Wali Kelas / Ustadz Pengampu"
          placeholder="Contoh: Ustadz M. Yusuf, S.Th.I."
        />

        <BaseInput
          v-model="form.ruangan"
          label="Ruangan / Gedung Madin"
          placeholder="Contoh: Gedung Madin Putra Lt. 2"
        />
      </form>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">Batal</BaseButton>
        <BaseButton
          variant="primary"
          size="sm"
          :loading="isSubmitting"
          @click="handleSaveKelas"
        >
          Simpan Data Kelas
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
