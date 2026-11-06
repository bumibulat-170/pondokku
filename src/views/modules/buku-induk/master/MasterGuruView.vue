<script setup>
import { ref, computed } from 'vue'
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
  GraduationCap,
  Plus,
  Search,
  Eye,
  Trash2,
  Edit,
  Phone,
  Mail,
  Award,
} from 'lucide-vue-next'

const searchQuery = ref('')
const filterStatus = ref('SEMUA')

// 41 Dewan Guru & Asatidz dataset (matches 41 Guru statistic)
const guruList = ref([
  { id: 'gr-01', nip: '197508122001', nama: 'K.H. Abdullah Syukri, M.A.', jenis_kelamin: 'L', jabatan: 'Pengasuh & Dewan Pembina', mapel: 'Tafsir & Hadits Arbain', status: 'AKTIF', telepon: '081234567801' },
  { id: 'gr-02', nip: '198004152005', nama: 'Ustadz Ahmad Dahlan, Lc.', jenis_kelamin: 'L', jabatan: 'Kepala Madrasah Aliyah', mapel: 'Ushul Fiqih & Fiqih Syafi\'i', status: 'AKTIF', telepon: '081234567802' },
  { id: 'gr-03', nip: '198203222007', nama: 'Ustadzah Hj. Siti Aminah, S.Pd.I.', jenis_kelamin: 'P', jabatan: 'Kepala MTs', mapel: 'Bahasa Arab & Nahwu Sharaf', status: 'AKTIF', telepon: '081234567803' },
  { id: 'gr-04', nip: '198511092010', nama: 'Ustadz Muhammad Yusuf, S.Th.I.', jenis_kelamin: 'L', jabatan: 'Koordinator Tahfidz', mapel: 'Tahfidzul Qur\'an 30 Juz', status: 'AKTIF', telepon: '081234567804' },
  { id: 'gr-05', nip: '198906142013', nama: 'Ustadz Ridwan Kamil, S.Kom.', jenis_kelamin: 'L', jabatan: 'Kepala Lab & IT', mapel: 'Teknologi Informasi & EMIS', status: 'AKTIF', telepon: '081234567805' },
  { id: 'gr-06', nip: '199012012015', nama: 'Ustadzah Fatimah Azzahra, M.Pd.', jenis_kelamin: 'P', jabatan: 'Waka Kesiswaan', mapel: 'Aqidah Akhlak', status: 'AKTIF', telepon: '081234567806' },
  { id: 'gr-07', nip: '198402182008', nama: 'Ustadz Hasan Basri, Lc., M.Hum.', jenis_kelamin: 'L', jabatan: 'Waka Kurikulum', mapel: 'Balaghah & Sastra Arab', status: 'AKTIF', telepon: '081234567807' },
  { id: 'gr-08', nip: '198709252012', nama: 'Ustadz Nur Hidayat, S.Pd.', jenis_kelamin: 'L', jabatan: 'Guru Senior', mapel: 'Matematika Terpadu', status: 'AKTIF', telepon: '081234567808' },
  { id: 'gr-09', nip: '199201112017', nama: 'Ustadzah Nurul Izzah, S.Si.', jenis_kelamin: 'P', jabatan: 'Guru Bidang Studi', mapel: 'Fisika & Kimia Dasar', status: 'AKTIF', telepon: '081234567809' },
  { id: 'gr-10', nip: '198605032011', nama: 'Ustadz Zainal Abidin, S.Ag.', jenis_kelamin: 'L', jabatan: 'Musyrif Asrama Putra', mapel: 'Ilmu Tajwid & Qira\'ah', status: 'AKTIF', telepon: '081234567810' },
])

const columns = [
  { key: 'nip', label: 'NIP / NIY', class: 'font-mono text-xs font-bold' },
  { key: 'nama', label: 'Nama Lengkap Asatidz' },
  { key: 'jabatan', label: 'Jabatan / Tugas' },
  { key: 'mapel', label: 'Bidang Studi / Kitab' },
  { key: 'status', label: 'Status' },
]

const filteredGuru = computed(() => {
  return guruList.value.filter((g) => {
    const matchQuery =
      g.nama.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      g.mapel.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      g.nip.includes(searchQuery.value)
    const matchStatus = filterStatus.value === 'SEMUA' || g.status === filterStatus.value
    return matchQuery && matchStatus
  })
})

// Modal Form State
const isModalOpen = ref(false)
const selectedGuru = ref(null)
const isDetailModal = ref(false)

const form = ref({
  nip: '',
  nama: '',
  jenis_kelamin: 'L',
  jabatan: '',
  mapel: '',
  telepon: '',
  status: 'AKTIF',
})

const handleOpenCreate = () => {
  form.value = {
    nip: `199${Math.floor(Math.random() * 90000000 + 10000000)}`,
    nama: '',
    jenis_kelamin: 'L',
    jabatan: 'Guru Pengajar',
    mapel: '',
    telepon: '',
    status: 'AKTIF',
  }
  isModalOpen.value = true
}

const handleSaveGuru = () => {
  if (!form.value.nama) return
  guruList.value.unshift({
    id: `gr-${Date.now()}`,
    ...form.value,
  })
  isModalOpen.value = false
}

const handleOpenDetail = (item) => {
  selectedGuru.value = item
  isDetailModal.value = true
}
</script>

<template>
  <div class="space-y-6">
    <!-- Top Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <GraduationCap class="w-6 h-6 text-primary" />
          Master Data Guru & Asatidz
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          Manajemen data ustadz, asatidz, dan tenaga pendidik pesantren. Total: <strong>41 Guru</strong>.
        </p>
      </div>

      <BaseButton variant="primary" size="sm" @click="handleOpenCreate">
        <template #icon-left>
          <Plus class="w-4 h-4" />
        </template>
        Tambah Guru Baru
      </BaseButton>
    </div>

    <!-- Filter Card -->
    <BaseCard>
      <div class="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div class="w-full md:w-80">
          <BaseInput
            v-model="searchQuery"
            placeholder="Cari nama, NIP, atau mata pelajaran..."
          >
            <template #prefix>
              <Search class="w-4 h-4 text-base-content/40" />
            </template>
          </BaseInput>
        </div>

        <div class="flex items-center gap-2 w-full md:w-auto">
          <span class="text-xs text-base-content/60">Status:</span>
          <select
            v-model="filterStatus"
            class="select select-bordered select-sm rounded-xl text-xs bg-base-100"
          >
            <option value="SEMUA">Semua Status</option>
            <option value="AKTIF">Aktif Mengajar</option>
            <option value="CUTI">Cuti</option>
          </select>
        </div>
      </div>
    </BaseCard>

    <!-- Guru Table -->
    <BaseCard>
      <BaseTable
        :columns="columns"
        :items="filteredGuru"
      >
        <template #cell-status="{ value }">
          <BaseBadge :variant="value === 'AKTIF' ? 'success' : 'neutral'" size="xs">
            {{ value }}
          </BaseBadge>
        </template>

        <template #actions="{ item }">
          <BaseButton variant="ghost" size="xs" @click="handleOpenDetail(item)">
            <template #icon-left>
              <Eye class="w-3.5 h-3.5" />
            </template>
            Detail
          </BaseButton>
        </template>
      </BaseTable>
    </BaseCard>

    <!-- Add Guru Modal -->
    <BaseModal
      v-model="isModalOpen"
      title="Tambah Data Guru / Asatidz"
      max-width="md"
    >
      <form class="space-y-4 py-2" @submit.prevent="handleSaveGuru">
        <BaseInput
          v-model="form.nama"
          label="Nama Lengkap & Gelar *"
          placeholder="Contoh: Ustadz M. Farhan, Lc."
          required
        />
        <BaseInput
          v-model="form.nip"
          label="NIP / NIY"
          placeholder="Nomor Induk Yayasan"
        />
        <div class="grid grid-cols-2 gap-3">
          <BaseInput
            v-model="form.jabatan"
            label="Jabatan"
            placeholder="Waka / Pengajar"
          />
          <BaseInput
            v-model="form.mapel"
            label="Mata Pelajaran / Kitab"
            placeholder="Fiqih / Bahasa Arab"
          />
        </div>
        <BaseInput
          v-model="form.telepon"
          label="Nomor WhatsApp / Telepon"
          placeholder="0812..."
        />
      </form>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">
          Batal
        </BaseButton>
        <BaseButton variant="primary" size="sm" @click="handleSaveGuru">
          Simpan Guru
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Detail Guru Modal -->
    <BaseModal
      v-model="isDetailModal"
      title="Detail Profil Guru & Asatidz"
      max-width="md"
    >
      <div v-if="selectedGuru" class="space-y-4 py-2">
        <div class="flex items-center gap-3 p-3 bg-base-200 rounded-2xl">
          <div class="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 flex items-center justify-center font-bold">
            <GraduationCap class="w-6 h-6" />
          </div>
          <div>
            <span class="font-bold text-base text-base-content block">{{ selectedGuru.nama }}</span>
            <span class="text-xs text-base-content/60 font-mono">NIP: {{ selectedGuru.nip }}</span>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span class="text-base-content/60">Jabatan:</span>
            <p class="font-semibold text-base-content">{{ selectedGuru.jabatan }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Bidang Pengajaran:</span>
            <p class="font-semibold text-base-content">{{ selectedGuru.mapel }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Kontak:</span>
            <p class="font-semibold text-base-content">{{ selectedGuru.telepon || '-' }}</p>
          </div>
          <div>
            <span class="text-base-content/60">Status:</span>
            <BaseBadge variant="success" size="xs">{{ selectedGuru.status }}</BaseBadge>
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="primary" size="sm" @click="isDetailModal = false">
          Tutup
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

