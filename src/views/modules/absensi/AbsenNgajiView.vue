<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { absensiService } from '@/services/absensiService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
  BaseModal,
} from '@/components/base'
import {
  BookOpen,
  Search,
  CheckCircle2,
  CheckCheck,
  AlertCircle,
  Save,
  UserPlus,
  Award,
  Users,
} from 'lucide-vue-next'

const router = useRouter()

const selectedTanggal = ref(new Date().toISOString().split('T')[0])
const selectedWaktuNgaji = ref('SUBUH')
const selectedKelompok = ref('Ngaji Subuh Tafsir & Hadits Putra')
const selectedPengampu = ref("K.H. Muh. Ala'uddin")
const materiHarian = ref('')

const searchQuery = ref('')
const selectedStatusFilter = ref('SEMUA')

const loading = ref(true)
const errorMsg = ref('')
const saving = ref(false)
const notification = ref(null)
const lastSavedAt = ref('')

const kelompokList = ref([])
const guruList = ref([])
const attendanceRows = ref([])

// Modal Pilih Santri Peserta Ngaji dari Buku Induk
const isPesertaModalOpen = ref(false)
const pesertaModalLoading = ref(false)
const santriSearch = ref('')
const allSantriBi = ref([])
const selectedSantriIds = ref([])
const savingPeserta = ref(false)

const waktuNgajiOptions = [
  { label: 'Ngaji Subuh (05:00 - 06:00 WIB)', value: 'SUBUH' },
  { label: 'Ngaji Sore (16:00 - 17:00 WIB)', value: 'SORE' },
]

const statusFilterOptions = [
  { label: 'Semua Status Kehadiran', value: 'SEMUA' },
  { label: 'Hadir (H)', value: 'HADIR' },
  { label: 'Sakit (S)', value: 'SAKIT' },
  { label: 'Izin (I)', value: 'IZIN' },
  { label: 'Alpha (A)', value: 'ALPHA' },
]

const filteredKelompokByWaktu = computed(() =>
  kelompokList.value.filter((k) => k.waktu_ngaji === selectedWaktuNgaji.value)
)

const kelompokOptions = computed(() =>
  filteredKelompokByWaktu.value.map((k) => ({
    label: `${k.nama} (${k.terisi || 0} santri)`,
    value: k.nama,
  }))
)

const guruOptions = computed(() =>
  guruList.value.map((g) => ({
    label: `${g.nama} (${g.jenis_kelamin === 'P' ? 'Ustadzah' : 'Ustadz'} - ${g.mapel})`,
    value: g.nama,
  }))
)

const showNotification = (msg, type = 'success') => {
  notification.value = { msg, type }
  setTimeout(() => {
    notification.value = null
  }, 4000)
}

const loadReferences = async () => {
  try {
    const [resKlp, resGuru] = await Promise.all([
      absensiService.getMasterKelompokBelajar(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
    ])
    kelompokList.value = resKlp.data || []
    guruList.value = resGuru.data || []

    const available = kelompokList.value.filter((k) => k.waktu_ngaji === selectedWaktuNgaji.value)
    if (available.length > 0 && !available.some((k) => k.nama === selectedKelompok.value)) {
      selectedKelompok.value = available[0].nama
    }
  } catch (err) {
    console.error('Gagal memuat referensi kelompok ngaji:', err)
  }
}

const loadSheet = async () => {
  if (!selectedKelompok.value) {
    attendanceRows.value = []
    loading.value = false
    return
  }

  loading.value = true
  errorMsg.value = ''
  try {
    const res = await absensiService.getAbsenNgajiSheet({
      tanggal: selectedTanggal.value,
      waktu_sesi: selectedWaktuNgaji.value,
      kelompok_belajar: selectedKelompok.value,
    })

    const payload = res.data || {}
    attendanceRows.value = payload.rows || []

    if (payload.savedMeta) {
      selectedPengampu.value = payload.savedMeta.pengampu || payload.kelompok?.pengampu || ''
      materiHarian.value = payload.savedMeta.materi_harian || ''
      lastSavedAt.value = payload.savedMeta.updated_at || ''
    } else {
      selectedPengampu.value = payload.kelompok?.pengampu || selectedPengampu.value
      materiHarian.value = payload.kelompok?.materi || ''
      lastSavedAt.value = ''
    }
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat daftar presensi pengajian.'
  } finally {
    loading.value = false
  }
}

watch(selectedWaktuNgaji, (newWaktu) => {
  const available = kelompokList.value.filter((k) => k.waktu_ngaji === newWaktu)
  if (available.length > 0) {
    selectedKelompok.value = available[0].nama
  } else {
    selectedKelompok.value = ''
    attendanceRows.value = []
  }
})

watch([selectedTanggal, selectedKelompok], () => {
  loadSheet()
})

const filteredRows = computed(() => {
  return attendanceRows.value.filter((row) => {
    if (selectedStatusFilter.value !== 'SEMUA' && row.status !== selectedStatusFilter.value) return false
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim()
      return (
        row.nama_lengkap?.toLowerCase().includes(q) ||
        row.nomor_induk?.toLowerCase().includes(q) ||
        row.kelas_madin?.toLowerCase().includes(q)
      )
    }
    return true
  })
})

const counts = computed(() => {
  const total = attendanceRows.value.length
  const hadir = attendanceRows.value.filter((r) => r.status === 'HADIR').length
  const sakit = attendanceRows.value.filter((r) => r.status === 'SAKIT').length
  const izin = attendanceRows.value.filter((r) => r.status === 'IZIN').length
  const alpha = attendanceRows.value.filter((r) => r.status === 'ALPHA').length
  return { total, hadir, sakit, izin, alpha }
})

const setStatus = (row, status) => {
  row.status = status
}

const handleMarkAllHadir = () => {
  filteredRows.value.forEach((row) => {
    row.status = 'HADIR'
  })
  showNotification(`Seluruh santri peserta ngaji (${filteredRows.value.length} santri) ditandai Hadir.`)
}

const handleSavePresensi = async () => {
  if (!selectedKelompok.value) return
  saving.value = true
  try {
    const res = await absensiService.saveAbsenNgajiSheet({
      tanggal: selectedTanggal.value,
      waktu_sesi: selectedWaktuNgaji.value,
      kelompok_belajar: selectedKelompok.value,
      pengampu: selectedPengampu.value,
      materi_harian: materiHarian.value,
      records: attendanceRows.value,
    })
    lastSavedAt.value = res.data?.updated_at || ''
    showNotification(res.message || 'Presensi pengajian berhasil disimpan.')
  } catch (err) {
    showNotification(err?.message || 'Gagal menyimpan presensi pengajian.', 'error')
  } finally {
    saving.value = false
  }
}

const openPilihPesertaModal = async () => {
  isPesertaModalOpen.value = true
  pesertaModalLoading.value = true
  santriSearch.value = ''
  try {
    const res = await absensiService.getSantriBukuInduk({ status: 'AKTIF' })
    allSantriBi.value = res.data || []
    selectedSantriIds.value = allSantriBi.value
      .filter((s) => s.kelompok_belajar === selectedKelompok.value)
      .map((s) => s.id)
  } catch (err) {
    console.error('Gagal memuat data santri buku induk:', err)
  } finally {
    pesertaModalLoading.value = false
  }
}

const filteredModalSantri = computed(() => {
  const q = santriSearch.value.toLowerCase().trim()
  const isPutriGroup = selectedKelompok.value.toLowerCase().includes('putri')
  const isPutraGroup = selectedKelompok.value.toLowerCase().includes('putra')

  return allSantriBi.value.filter((s) => {
    if (isPutriGroup && s.jenis_kelamin !== 'P') return false
    if (isPutraGroup && s.jenis_kelamin !== 'L') return false
    if (!q) return true
    return (
      s.nama_lengkap?.toLowerCase().includes(q) ||
      s.nomor_induk?.toLowerCase().includes(q) ||
      s.kelas_madin?.toLowerCase().includes(q)
    )
  })
})

const toggleSantriSelection = (id) => {
  const idx = selectedSantriIds.value.indexOf(id)
  if (idx === -1) {
    selectedSantriIds.value.push(id)
  } else {
    selectedSantriIds.value.splice(idx, 1)
  }
}

const handleSavePesertaKelompok = async () => {
  savingPeserta.value = true
  try {
    const previousIds = allSantriBi.value
      .filter((s) => s.kelompok_belajar === selectedKelompok.value)
      .map((s) => s.id)

    const removedIds = previousIds.filter((id) => !selectedSantriIds.value.includes(id))
    if (removedIds.length > 0) {
      await absensiService.removeSantriFromKelompok(removedIds)
    }
    if (selectedSantriIds.value.length > 0) {
      await absensiService.assignSantriToKelompok(selectedSantriIds.value, selectedKelompok.value)
    }

    isPesertaModalOpen.value = false
    await loadReferences()
    await loadSheet()
    showNotification(`Daftar peserta ${selectedKelompok.value} berhasil diperbarui dari Buku Induk.`)
  } catch {
    showNotification('Gagal memperbarui peserta kelompok ngaji.', 'error')
  } finally {
    savingPeserta.value = false
  }
}

onMounted(async () => {
  await loadReferences()
  await loadSheet()
})
</script>

<template>
  <div class="space-y-5 pb-24">
    <!-- Page Header -->
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex flex-wrap items-center gap-2.5">
          <BookOpen class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span>Absensi Pengajian Santri (Subuh & Sore)</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Presensi khusus peserta <strong>Ngaji Subuh</strong> dan <strong>Ngaji Sore</strong> bersama ustadz/ustadzah pengampu masing-masing.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          class="min-h-[44px] sm:min-h-9"
          :disabled="!selectedKelompok"
          @click="openPilihPesertaModal"
        >
          <template #icon-left>
            <UserPlus class="w-4 h-4 text-primary" aria-hidden="true" />
          </template>
          Pilih Santri Peserta (Buku Induk)
        </BaseButton>

        <BaseButton
          variant="ghost"
          size="sm"
          class="min-h-[44px] sm:min-h-9 border border-base-300"
          @click="router.push('/modules/absensi/master/kelompok-belajar')"
        >
          <template #icon-left>
            <Users class="w-4 h-4" aria-hidden="true" />
          </template>
          Master Kelompok Belajar
        </BaseButton>
      </div>
    </div>

    <!-- Notification Alert -->
    <div
      v-if="notification"
      role="status"
      class="alert rounded-xl text-xs sm:text-sm font-medium border shadow-sm"
      :class="notification.type === 'success' ? 'alert-success text-white border-success' : 'alert-error text-white border-error'"
    >
      <CheckCircle2 v-if="notification.type === 'success'" class="w-4 h-4 shrink-0" aria-hidden="true" />
      <AlertCircle v-else class="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{{ notification.msg }}</span>
    </div>

    <!-- Context Card: Waktu Ngaji (Subuh / Sore), Kelompok & Ustadz/Ustadzah Pengampu -->
    <BaseCard title="Sesi Pengajian & Pengampu Halaqah" subtitle="Tidak semua santri ikut; daftar hadir hanya memuat santri peserta kelompok terpilih">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        <BaseInput
          v-model="selectedTanggal"
          type="date"
          label="Tanggal Pengajian"
          required
        />

        <BaseSelect
          v-model="selectedWaktuNgaji"
          label="Waktu Ngaji (2 Sesi)"
          :options="waktuNgajiOptions"
        />

        <BaseSelect
          v-model="selectedKelompok"
          label="Kelompok Belajar / Halaqah"
          :options="kelompokOptions"
        />

        <BaseSelect
          v-model="selectedPengampu"
          label="Ustadz / Ustadzah Pengampu (Buku Induk)"
          :options="guruOptions"
        />
      </div>

      <div class="mt-4 pt-4 border-t border-base-200 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <div class="lg:col-span-8">
          <BaseInput
            v-model="materiHarian"
            label="Kitab / Batas Bacaan Ngaji Hari Ini"
            placeholder="Contoh: Fathul Qorib Fasal Sholat Jama'ah atau Setoran Juz 4"
          />
        </div>
        <div class="lg:col-span-4 flex items-center justify-between lg:justify-end gap-3 text-xs text-base-content/75 pb-1">
          <div class="flex items-center gap-2">
            <Award class="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>Pengampu: <strong class="text-base-content">{{ selectedPengampu }}</strong></span>
          </div>
          <BaseBadge v-if="lastSavedAt" variant="success" size="sm">
            Tersimpan {{ lastSavedAt }}
          </BaseBadge>
        </div>
      </div>
    </BaseCard>

    <!-- Summary Counters -->
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100">
        <div class="text-xs font-medium text-base-content/70">Santri Ikut Ngaji</div>
        <div class="text-xl font-bold text-base-content mt-0.5">{{ counts.total }}</div>
      </div>
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100">
        <div class="text-xs font-medium text-emerald-700 dark:text-emerald-400">Hadir (H)</div>
        <div class="text-xl font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">{{ counts.hadir }}</div>
      </div>
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100">
        <div class="text-xs font-medium text-sky-700 dark:text-sky-400">Sakit (S)</div>
        <div class="text-xl font-bold text-sky-700 dark:text-sky-400 mt-0.5">{{ counts.sakit }}</div>
      </div>
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100">
        <div class="text-xs font-medium text-amber-700 dark:text-amber-400">Izin (I)</div>
        <div class="text-xl font-bold text-amber-700 dark:text-amber-400 mt-0.5">{{ counts.izin }}</div>
      </div>
      <div class="p-3.5 rounded-xl border border-base-300 bg-base-100 col-span-2 sm:col-span-1">
        <div class="text-xs font-medium text-rose-700 dark:text-rose-400">Alpha (A)</div>
        <div class="text-xl font-bold text-rose-700 dark:text-rose-400 mt-0.5">{{ counts.alpha }}</div>
      </div>
    </div>

    <!-- Attendance List Card -->
    <BaseCard>
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 max-w-2xl">
          <BaseInput
            v-model="searchQuery"
            type="search"
            label="Cari Peserta Ngaji"
            placeholder="Ketik nama santri atau NIS..."
          />
          <BaseSelect
            v-model="selectedStatusFilter"
            label="Filter Status"
            :options="statusFilterOptions"
          />
        </div>

        <BaseButton
          variant="outline"
          size="sm"
          class="min-h-[44px] sm:min-h-9"
          :disabled="filteredRows.length === 0"
          @click="handleMarkAllHadir"
        >
          <template #icon-left>
            <CheckCheck class="w-4 h-4 text-primary" aria-hidden="true" />
          </template>
          Tandai Semua Hadir
        </BaseButton>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="py-12 text-center space-y-3">
        <span class="loading loading-spinner loading-md text-primary"></span>
        <p class="text-sm text-base-content/75">Memuat peserta kelompok {{ selectedKelompok }}...</p>
      </div>

      <!-- Error -->
      <div v-else-if="errorMsg" class="py-10 text-center space-y-3">
        <AlertCircle class="w-8 h-8 text-error mx-auto" aria-hidden="true" />
        <p class="text-sm font-semibold text-base-content">{{ errorMsg }}</p>
        <BaseButton variant="outline" size="sm" @click="loadSheet">Muat Ulang</BaseButton>
      </div>

      <!-- Empty -->
      <div v-else-if="filteredRows.length === 0" class="py-12 text-center space-y-3 border border-dashed border-base-300 rounded-xl p-6">
        <Users class="w-8 h-8 text-base-content/40 mx-auto" aria-hidden="true" />
        <div class="space-y-1">
          <p class="text-sm font-bold text-base-content">
            Belum ada santri yang didaftarkan pada kelompok {{ selectedKelompok || 'ini' }}
          </p>
          <p class="text-xs text-base-content/70 max-w-md mx-auto">
            Karena tidak semua santri mengikuti kelompok ngaji ini, silakan pilih siapa saja santri yang ikut dari data Buku Induk.
          </p>
        </div>
        <BaseButton variant="primary" size="sm" :disabled="!selectedKelompok" @click="openPilihPesertaModal">
          <template #icon-left>
            <UserPlus class="w-4 h-4" aria-hidden="true" />
          </template>
          Pilih Santri yang Ikut (Buku Induk)
        </BaseButton>
      </div>

      <!-- Mobile Stacked Cards (< md) -->
      <div v-else class="space-y-3 md:hidden">
        <div
          v-for="(row, idx) in filteredRows"
          :key="row.santri_id"
          class="p-4 rounded-xl border border-base-300 bg-base-100 space-y-3"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="text-xs font-mono text-base-content/70">#{{ idx + 1 }} • NIS {{ row.nomor_induk }}</span>
              <h3 class="font-bold text-sm text-base-content mt-0.5">{{ row.nama_lengkap }}</h3>
              <p class="text-xs text-base-content/70">{{ row.kelas_madin }}</p>
            </div>
            <BaseBadge
              :variant="row.status === 'HADIR' ? 'success' : row.status === 'SAKIT' ? 'info' : row.status === 'IZIN' ? 'warning' : 'error'"
              size="sm"
            >
              {{ row.status }}
            </BaseBadge>
          </div>

          <div class="grid grid-cols-4 gap-2" role="group" :aria-label="`Status ngaji ${row.nama_lengkap}`">
            <button
              type="button"
              class="btn btn-sm min-h-[44px] rounded-lg font-bold text-xs"
              :class="row.status === 'HADIR' ? 'btn-success text-white' : 'btn-outline border-base-300'"
              @click="setStatus(row, 'HADIR')"
            >
              Hadir
            </button>
            <button
              type="button"
              class="btn btn-sm min-h-[44px] rounded-lg font-bold text-xs"
              :class="row.status === 'SAKIT' ? 'btn-info text-white' : 'btn-outline border-base-300'"
              @click="setStatus(row, 'SAKIT')"
            >
              Sakit
            </button>
            <button
              type="button"
              class="btn btn-sm min-h-[44px] rounded-lg font-bold text-xs"
              :class="row.status === 'IZIN' ? 'btn-warning text-slate-900' : 'btn-outline border-base-300'"
              @click="setStatus(row, 'IZIN')"
            >
              Izin
            </button>
            <button
              type="button"
              class="btn btn-sm min-h-[44px] rounded-lg font-bold text-xs"
              :class="row.status === 'ALPHA' ? 'btn-error text-white' : 'btn-outline border-base-300'"
              @click="setStatus(row, 'ALPHA')"
            >
              Alpha
            </button>
          </div>

          <div>
            <label :for="`cap-ngj-m-${row.santri_id}`" class="sr-only">Capaian ngaji {{ row.nama_lengkap }}</label>
            <input
              :id="`cap-ngj-m-${row.santri_id}`"
              v-model="row.capaian"
              type="text"
              placeholder="Capaian ayat / halaman kitab..."
              class="input input-bordered input-sm w-full rounded-lg text-xs bg-base-100"
            />
          </div>
        </div>
      </div>

      <!-- Desktop Table (>= md) -->
      <div v-if="!loading && !errorMsg && filteredRows.length > 0" class="hidden md:block overflow-x-auto border border-base-300 rounded-xl">
        <table class="table table-zebra w-full text-xs">
          <thead class="bg-base-200/80 text-base-content">
            <tr>
              <th class="w-12 text-center">No</th>
              <th class="w-28">NIS</th>
              <th>Nama Santri Peserta</th>
              <th>Kelas Madin</th>
              <th class="text-center w-56">Status Kehadiran</th>
              <th class="w-64">Capaian Kitab / Sorogan</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, idx) in filteredRows" :key="row.santri_id">
              <td class="text-center font-mono">{{ idx + 1 }}</td>
              <td class="font-mono font-bold">{{ row.nomor_induk }}</td>
              <td class="font-bold text-base-content">{{ row.nama_lengkap }}</td>
              <td>{{ row.kelas_madin }}</td>
              <td>
                <div class="flex items-center justify-center gap-1.5" role="group" :aria-label="`Status ${row.nama_lengkap}`">
                  <button
                    type="button"
                    class="btn btn-xs min-h-[32px] px-2.5 rounded-lg font-bold"
                    :class="row.status === 'HADIR' ? 'btn-success text-white' : 'btn-outline border-base-300'"
                    @click="setStatus(row, 'HADIR')"
                  >
                    H
                  </button>
                  <button
                    type="button"
                    class="btn btn-xs min-h-[32px] px-2.5 rounded-lg font-bold"
                    :class="row.status === 'SAKIT' ? 'btn-info text-white' : 'btn-outline border-base-300'"
                    @click="setStatus(row, 'SAKIT')"
                  >
                    S
                  </button>
                  <button
                    type="button"
                    class="btn btn-xs min-h-[32px] px-2.5 rounded-lg font-bold"
                    :class="row.status === 'IZIN' ? 'btn-warning text-slate-900' : 'btn-outline border-base-300'"
                    @click="setStatus(row, 'IZIN')"
                  >
                    I
                  </button>
                  <button
                    type="button"
                    class="btn btn-xs min-h-[32px] px-2.5 rounded-lg font-bold"
                    :class="row.status === 'ALPHA' ? 'btn-error text-white' : 'btn-outline border-base-300'"
                    @click="setStatus(row, 'ALPHA')"
                  >
                    A
                  </button>
                </div>
              </td>
              <td>
                <label :for="`cap-ngj-d-${row.santri_id}`" class="sr-only">Capaian {{ row.nama_lengkap }}</label>
                <input
                  :id="`cap-ngj-d-${row.santri_id}`"
                  v-model="row.capaian"
                  type="text"
                  placeholder="Halaman / surat setoran..."
                  class="input input-bordered input-xs w-full rounded-lg bg-base-100 text-xs"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Sticky Save Bar -->
    <div class="fixed bottom-0 left-0 right-0 lg:left-64 z-20 bg-base-100/95 backdrop-blur-md border-t border-base-300 px-4 py-3 shadow-lg">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="text-xs text-base-content/80">
          <strong>Ngaji {{ selectedWaktuNgaji === 'SUBUH' ? 'Subuh' : 'Sore' }}</strong> • <strong>{{ selectedKelompok }}</strong> • Pengampu: <strong>{{ selectedPengampu }}</strong>
        </div>
        <BaseButton
          variant="primary"
          size="md"
          class="min-h-[44px] w-full sm:w-auto"
          :loading="saving"
          :disabled="attendanceRows.length === 0"
          @click="handleSavePresensi"
        >
          <template #icon-left>
            <Save class="w-4 h-4" aria-hidden="true" />
          </template>
          Simpan Absen Ngaji
        </BaseButton>
      </div>
    </div>

    <!-- Modal Pilih Peserta Santri Ngaji dari Buku Induk -->
    <BaseModal
      v-model="isPesertaModalOpen"
      :title="`Pilih Peserta ${selectedKelompok}`"
      max-width="2xl"
    >
      <div class="space-y-4">
        <p class="text-xs text-base-content/75">
          Pilih siapa saja santri aktif dari Buku Induk yang mengikuti kelompok <strong>{{ selectedKelompok }}</strong>.
        </p>

        <div class="relative">
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50" aria-hidden="true" />
          <label for="modal-search-santri-ngaji" class="sr-only">Cari santri</label>
          <input
            id="modal-search-santri-ngaji"
            v-model="santriSearch"
            type="search"
            placeholder="Cari nama santri, NIS, atau kelas madin..."
            class="input input-bordered input-sm w-full pl-9 rounded-xl text-xs bg-base-100"
          />
        </div>

        <div v-if="pesertaModalLoading" class="py-8 text-center">
          <span class="loading loading-spinner loading-md text-primary"></span>
        </div>

        <div v-else class="max-h-80 overflow-y-auto divide-y divide-base-200 border border-base-300 rounded-xl">
          <label
            v-for="s in filteredModalSantri"
            :key="s.id"
            :for="`chk-ngj-${s.id}`"
            class="flex items-center justify-between gap-3 p-3 hover:bg-base-200/60 transition-colors cursor-pointer"
          >
            <div class="flex items-center gap-3 min-w-0">
              <input
                :id="`chk-ngj-${s.id}`"
                type="checkbox"
                class="checkbox checkbox-primary checkbox-sm rounded"
                :checked="selectedSantriIds.includes(s.id)"
                @change="toggleSantriSelection(s.id)"
              />
              <div class="min-w-0">
                <div class="font-bold text-xs text-base-content truncate">{{ s.nama_lengkap }}</div>
                <div class="text-[11px] text-base-content/70 font-mono">
                  NIS {{ s.nomor_induk }} • {{ s.kelas_madin }} • {{ s.kelompok_belajar || 'Belum ikut kelompok ngaji' }}
                </div>
              </div>
            </div>
            <BaseBadge :variant="selectedSantriIds.includes(s.id) ? 'primary' : 'neutral'" size="xs">
              {{ selectedSantriIds.includes(s.id) ? 'Ikut Ngaji' : s.jenis_kelamin }}
            </BaseBadge>
          </label>
        </div>

        <div class="text-xs text-base-content/75 pt-1">
          Total peserta terpilih: <strong>{{ selectedSantriIds.length }} santri</strong>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isPesertaModalOpen = false">Batal</BaseButton>
        <BaseButton variant="primary" size="sm" :loading="savingPeserta" @click="handleSavePesertaKelompok">
          Simpan Peserta Ngaji
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
