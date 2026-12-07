<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { absensiService } from '@/services/absensiService'
import { useAuthStore } from '@/stores/authStore'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
} from '@/components/base'
import {
  GraduationCap,
  Search,
  CheckCircle2,
  CheckCheck,
  AlertCircle,
  Save,
  UserPlus,
  BookOpen,
  Award,
  Settings,
  ArrowLeft,
  Users,
  Check,
  X,
  CheckSquare,
  Square,
  SearchX,
  Info,
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const currentUserRole = computed(() => String(authStore.user?.role || 'ADMIN').toUpperCase())
const isGuru = computed(() => currentUserRole.value.includes('GURU'))
const loggedInGuruName = computed(() => authStore.user?.name || '')

const selectedTanggal = ref(new Date().toISOString().split('T')[0])
const selectedHari = ref('Malam Sabtu')
const selectedJamKe = ref('I')
const selectedKelas = ref('Sifir Awal A PA')
const selectedMapel = ref('Tajwid')
const selectedMapel2 = ref('')
const selectedGuru = ref('Ust. Fadlu Ainul Izzi')
const materiPokok = ref('')

const searchQuery = ref('')
const selectedStatusFilter = ref('SEMUA')

const loading = ref(true)
const errorMsg = ref('')
const saving = ref(false)
const notification = ref(null)
const lastSavedAt = ref('')

const kelasList = ref([])
const mapelList = ref([])
const guruList = ref([])
const attendanceRows = ref([])

// View mode: 'sheet' | 'atur-santri' (Bebas dari popup modal)
const viewMode = ref('sheet')
const santriModalLoading = ref(false)
const santriSearch = ref('')
const activeTabSantri = ref('semua') // 'semua' | 'terpilih' | 'belum_kelas'
const allSantriBi = ref([])
const selectedSantriIds = ref([])
const savingRoster = ref(false)

const hariOptions = [
  { label: 'Malam Sabtu', value: 'Malam Sabtu' },
  { label: 'Malam Ahad', value: 'Malam Ahad' },
  { label: 'Malam Senin', value: 'Malam Senin' },
  { label: 'Malam Selasa', value: 'Malam Selasa' },
  { label: 'Malam Rabu', value: 'Malam Rabu' },
  { label: 'Malam Kamis', value: 'Malam Kamis' },
]

const jamOptions = [
  { label: 'Jam I (19:30 - 20:15 WIB)', value: 'I' },
  { label: 'Jam II (20:15 - 21:00 WIB)', value: 'II' },
]

const statusFilterOptions = [
  { label: 'Semua Status Kehadiran', value: 'SEMUA' },
  { label: 'Hadir (H)', value: 'HADIR' },
  { label: 'Sakit (S)', value: 'SAKIT' },
  { label: 'Izin (I)', value: 'IZIN' },
  { label: 'Alpha (A)', value: 'ALPHA' },
]

const kelasOptions = computed(() =>
  kelasList.value.map((k) => ({
    label: k.wali_kelas ? `${k.nama} (Wali: ${k.wali_kelas})` : k.nama,
    value: k.nama,
  }))
)

const mapelOptions = computed(() =>
  mapelList.value.map((m) => ({
    label: `[${m.kode}] ${m.nama} - ${m.kitab_rujukan}`,
    value: m.nama,
  }))
)

const mapel2Options = computed(() => [
  { label: '- Tidak ada (Hanya 1 Mapel) -', value: '' },
  ...mapelList.value.map((m) => ({
    label: `[${m.kode}] ${m.nama} - ${m.kitab_rujukan}`,
    value: m.nama,
  })),
])

const isKelasPutri = computed(() => selectedKelas.value.includes(' PI'))

const guruOptions = computed(() => {
  if (guruList.value.length === 0) return []
  return guruList.value.map((g) => {
    const isPi = g.jenis_kelamin === 'P' || g.nama.startsWith('Ustd.') || g.nama.startsWith('Nyai')
    const prefix = isPi ? '[Ustd/PI]' : '[Ust/PA]'
    return {
      label: `${prefix} ${g.nama} (${g.kode_guru || 'Guru'} - ${g.mapel})`,
      value: g.nama,
    }
  })
})

const showNotification = (msg, type = 'success') => {
  notification.value = { msg, type }
  setTimeout(() => {
    notification.value = null
  }, 4000)
}

const loadMasterReferences = async () => {
  try {
    const [resKelas, resMapel, resGuru] = await Promise.all([
      absensiService.getMasterKelasMadin(),
      absensiService.getMasterMapel(),
      absensiService.getGuruBukuInduk({ status: 'AKTIF' }),
    ])
    kelasList.value = resKelas.data || []
    mapelList.value = resMapel.data || []
    guruList.value = resGuru.data || []
  } catch (err) {
    console.error('Gagal memuat referensi master madin:', err)
  }
}

const loadSheet = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await absensiService.getAbsenMadinSheet({
      tanggal: selectedTanggal.value,
      hari: selectedHari.value,
      jam_ke: selectedJamKe.value,
      kelas_madin: selectedKelas.value,
    })

    const payload = res.data || {}
    attendanceRows.value = payload.rows || []

    if (payload.savedMeta) {
      selectedMapel.value = payload.savedMeta.mapel || selectedMapel.value
      selectedGuru.value = payload.savedMeta.guru_pengampu || selectedGuru.value
      materiPokok.value = payload.savedMeta.materi_pokok || ''
      lastSavedAt.value = payload.savedMeta.updated_at || ''
    } else if (payload.jadwalDefault) {
      selectedMapel.value = payload.jadwalDefault.mapel
      selectedGuru.value = payload.jadwalDefault.guru_pengampu
      materiPokok.value = ''
      lastSavedAt.value = ''
    } else {
      const currentKelasObj = kelasList.value.find((k) => k.nama === selectedKelas.value)
      if (currentKelasObj?.wali_kelas) {
        selectedGuru.value = currentKelasObj.wali_kelas
      }
      materiPokok.value = ''
      lastSavedAt.value = ''
    }
  } catch (err) {
    errorMsg.value = err?.message || 'Gagal memuat lembar presensi Madrasah Diniyah.'
  } finally {
    loading.value = false
  }
}

const filteredRows = computed(() => {
  return attendanceRows.value.filter((row) => {
    if (selectedStatusFilter.value !== 'SEMUA' && row.status !== selectedStatusFilter.value) {
      return false
    }
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim()
      const matchNama = row.nama_lengkap?.toLowerCase().includes(q)
      const matchNis = row.nomor_induk?.toLowerCase().includes(q)
      if (!matchNama && !matchNis) return false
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
  showNotification(`Seluruh santri pada daftar (${filteredRows.value.length} santri) ditandai Hadir.`)
}

const handleSavePresensi = async () => {
  if (!selectedGuru.value) {
    showNotification('Pilih guru pengampu terlebih dahulu sebelum menyimpan.', 'error')
    return
  }
  saving.value = true
  try {
    const res = await absensiService.saveAbsenMadinSheet({
      tanggal: selectedTanggal.value,
      hari: selectedHari.value,
      jam_ke: selectedJamKe.value,
      kelas_madin: selectedKelas.value,
      mapel: selectedMapel.value,
      mapel_2: selectedMapel2.value,
      guru_pengampu: selectedGuru.value,
      materi_pokok: materiPokok.value,
      records: attendanceRows.value,
    })
    lastSavedAt.value = res.data?.updated_at || ''
    showNotification(res.message || 'Presensi Madrasah Diniyah berhasil disimpan.')
  } catch (err) {
    showNotification(err?.message || 'Gagal menyimpan presensi Madrasah Diniyah.', 'error')
  } finally {
    saving.value = false
  }
}

const openPilihSantriModal = async () => {
  santriModalLoading.value = true
  santriSearch.value = ''
  activeTabSantri.value = 'semua'
  try {
    const res = await absensiService.getSantriBukuInduk({ status: 'AKTIF' })
    allSantriBi.value = res.data || []
    selectedSantriIds.value = allSantriBi.value
      .filter((s) => s.kelas_madin === selectedKelas.value)
      .map((s) => s.id)
    viewMode.value = 'atur-santri'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (err) {
    console.error('Gagal memuat santri buku induk:', err)
  } finally {
    santriModalLoading.value = false
  }
}

const santriCounts = computed(() => {
  const isPutriKelas = selectedKelas.value.includes(' PI')
  const isPutraKelas = selectedKelas.value.includes(' PA')
  const pool = allSantriBi.value.filter((s) => {
    if (isPutriKelas && s.jenis_kelamin !== 'P') return false
    if (isPutraKelas && s.jenis_kelamin !== 'L') return false
    return true
  })
  const total = pool.length
  const terpilih = pool.filter((s) => selectedSantriIds.value.includes(s.id)).length
  const belum_kelas = pool.filter((s) => !s.kelas_madin || s.kelas_madin === '-').length
  return { total, terpilih, belum_kelas }
})

const filteredModalSantri = computed(() => {
  const q = santriSearch.value.toLowerCase().trim()
  const isPutriKelas = selectedKelas.value.includes(' PI')
  const isPutraKelas = selectedKelas.value.includes(' PA')

  return allSantriBi.value.filter((s) => {
    if (isPutriKelas && s.jenis_kelamin !== 'P') return false
    if (isPutraKelas && s.jenis_kelamin !== 'L') return false

    if (activeTabSantri.value === 'terpilih' && !selectedSantriIds.value.includes(s.id)) return false
    if (activeTabSantri.value === 'belum_kelas' && s.kelas_madin && s.kelas_madin !== '-') return false

    if (!q) return true
    return (
      s.nama_lengkap?.toLowerCase().includes(q) ||
      s.nomor_induk?.toLowerCase().includes(q) ||
      s.kelas_madin?.toLowerCase().includes(q) ||
      s.kamar_pondok?.toLowerCase().includes(q)
    )
  })
})

const selectAllFiltered = () => {
  const currentFilteredIds = filteredModalSantri.value.map((s) => s.id)
  const combined = Array.from(new Set([...selectedSantriIds.value, ...currentFilteredIds]))
  selectedSantriIds.value = combined
}

const deselectAll = () => {
  selectedSantriIds.value = []
}

const toggleSantriSelection = (id) => {
  const idx = selectedSantriIds.value.indexOf(id)
  if (idx === -1) {
    selectedSantriIds.value.push(id)
  } else {
    selectedSantriIds.value.splice(idx, 1)
  }
}

const handleSaveSantriKelas = async () => {
  savingRoster.value = true
  try {
    const currentInClassIds = allSantriBi.value
      .filter((s) => s.kelas_madin === selectedKelas.value)
      .map((s) => s.id)

    const removedIds = currentInClassIds.filter((id) => !selectedSantriIds.value.includes(id))
    if (removedIds.length > 0) {
      await absensiService.removeSantriFromKelas(removedIds)
    }
    if (selectedSantriIds.value.length > 0) {
      await absensiService.assignSantriToKelas(selectedSantriIds.value, selectedKelas.value)
    }

    viewMode.value = 'sheet'
    await loadSheet()
    showNotification(`Daftar peserta kelas ${selectedKelas.value} berhasil diperbarui dari Buku Induk.`)
  } catch (err) {
    showNotification('Gagal memperbarui peserta santri kelas.', 'error')
  } finally {
    savingRoster.value = false
  }
}

watch([selectedTanggal, selectedHari, selectedJamKe, selectedKelas], () => {
  loadSheet()
})

onMounted(async () => {
  await loadMasterReferences()
  if (route.query.kelas) selectedKelas.value = String(route.query.kelas)
  if (route.query.mapel) selectedMapel.value = String(route.query.mapel)
  if (route.query.guru) selectedGuru.value = String(route.query.guru)
  if (route.query.hari) selectedHari.value = String(route.query.hari)
  if (isGuru.value && loggedInGuruName.value) {
    selectedGuru.value = loggedInGuruName.value
  }
  await loadSheet()
})
</script>

<template>
  <div class="space-y-5 pb-24">
    <!-- MODE 1: LEMBAR PRESENSI -->
    <template v-if="viewMode === 'sheet'">
      <!-- Banner Khusus Mode Guru Pengampu -->
      <div
        v-if="isGuru"
        class="p-3.5 sm:p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3"
      >
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <GraduationCap class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-bold text-base-content flex items-center gap-2">
              <span>Sesi Login Guru Pengampu</span>
              <span class="badge badge-success badge-xs text-white">{{ loggedInGuruName }}</span>
            </div>
            <p class="text-[11px] text-base-content/75 mt-0.5">
              Jadwal dan kelas telah otomatis disesuaikan dengan akun login Anda. Silakan periksa daftar santri di bawah lalu klik Simpan Presensi.
            </p>
          </div>
        </div>
        <BaseButton
          variant="ghost"
          size="xs"
          class="text-xs text-emerald-700 dark:text-emerald-400 font-semibold"
          @click="router.push('/modules/absensi')"
        >
          Lihat Jadwal Hari Ini
        </BaseButton>
      </div>

      <!-- Page Header -->
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex flex-wrap items-center gap-2.5">
          <GraduationCap class="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
          <span>Absen Madrasah Diniyah (Madin)</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 mt-1">
          Diisi oleh guru pengampu sesuai jadwal mata pelajaran dan kelas sifir santri dari Buku Induk.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <BaseButton
          variant="outline"
          size="sm"
          class="min-h-[44px] sm:min-h-9"
          @click="openPilihSantriModal"
        >
          <template #icon-left>
            <UserPlus class="w-4 h-4 text-primary" aria-hidden="true" />
          </template>
          Pilih Santri (Buku Induk)
        </BaseButton>

        <BaseButton
          variant="ghost"
          size="sm"
          class="min-h-[44px] sm:min-h-9 border border-base-300"
          @click="router.push('/modules/absensi/master/jadwal-pelajaran')"
        >
          <template #icon-left>
            <Settings class="w-4 h-4" aria-hidden="true" />
          </template>
          Atur Jadwal Mapel
        </BaseButton>
      </div>
    </div>

    <!-- Feedback Alert -->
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

    <!-- Context Card: Kelas, Mata Pelajaran & Guru Pengampu (Buku Induk) -->
    <BaseCard title="Konteks Mengajar & Pengampu Madin" subtitle="Pilih kelas sifir, mata pelajaran, dan ustadz/ustadzah pengampu sesi ini">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
        <BaseInput
          v-model="selectedTanggal"
          type="date"
          label="Tanggal Pertemuan"
          required
        />

        <BaseSelect
          v-model="selectedHari"
          label="Malam Kegiatan Madin"
          :options="hariOptions"
        />

        <BaseSelect
          v-model="selectedJamKe"
          label="Jam Pelajaran"
          :options="jamOptions"
        />

        <div>
          <BaseSelect
            v-model="selectedKelas"
            label="Kelas Madin (Sifir)"
            :options="kelasOptions"
          />
          <div class="mt-1 text-[11px] text-base-content/60 flex items-center gap-1.5">
            <span>Rombel:</span>
            <span
              class="badge badge-xs font-semibold"
              :class="isKelasPutri ? 'badge-secondary text-white' : 'badge-primary text-white'"
            >
              {{ isKelasPutri ? 'Putri (PI)' : 'Putra (PA)' }}
            </span>
          </div>
        </div>

        <BaseSelect
          v-model="selectedMapel"
          label="Mata Pelajaran Utama"
          :options="mapelOptions"
        />

        <BaseSelect
          v-model="selectedMapel2"
          label="Mata Pelajaran Ke-2 (Opsional: 1 Guru 2 Matkul)"
          :options="mapel2Options"
        />

        <div class="sm:col-span-2 lg:col-span-3">
          <BaseSelect
            v-model="selectedGuru"
            label="Guru Pengampu (Data Dewan Guru Buku Induk)"
            :options="guruOptions"
          />
        </div>
      </div>

      <div class="mt-4 pt-4 border-t border-base-200 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <div class="lg:col-span-8">
          <BaseInput
            v-model="materiPokok"
            label="Pokok Bahasan / Bab Kitab Malam Ini"
            placeholder="Contoh: Bab Kalam & Pembagian Isim Fi'il Huruf (hal. 4-6)"
          />
        </div>
        <div class="lg:col-span-4 flex items-center justify-between lg:justify-end gap-3 text-xs text-base-content/75 pb-1">
          <div class="flex items-center gap-2">
            <Award class="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <span>Pengabsen: <strong class="text-base-content">{{ selectedGuru }}</strong></span>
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
        <div class="text-xs font-medium text-base-content/70">Peserta Kelas</div>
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

    <!-- Filter & Bulk Action Toolbar -->
    <BaseCard>
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 max-w-2xl">
          <BaseInput
            v-model="searchQuery"
            type="search"
            label="Cari Santri"
            placeholder="Ketik nama atau nomor induk..."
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

      <!-- State 1: Loading -->
      <div v-if="loading" class="py-12 text-center space-y-3">
        <span class="loading loading-spinner loading-md text-primary"></span>
        <p class="text-sm text-base-content/75">Memuat daftar santri kelas {{ selectedKelas }} dari Buku Induk...</p>
      </div>

      <!-- State 2: Error -->
      <div v-else-if="errorMsg" class="py-10 text-center space-y-3">
        <AlertCircle class="w-8 h-8 text-error mx-auto" aria-hidden="true" />
        <p class="text-sm font-semibold text-base-content">{{ errorMsg }}</p>
        <BaseButton variant="outline" size="sm" @click="loadSheet">Muat Ulang Lembar</BaseButton>
      </div>

      <!-- State 3: Empty -->
      <div v-else-if="filteredRows.length === 0" class="py-12 text-center space-y-3 border border-dashed border-base-300 rounded-xl p-6">
        <BookOpen class="w-8 h-8 text-base-content/40 mx-auto" aria-hidden="true" />
        <div class="space-y-1">
          <p class="text-sm font-bold text-base-content">
            Belum ada santri yang terdaftar atau cocok pada kelas {{ selectedKelas }}
          </p>
          <p class="text-xs text-base-content/70 max-w-md mx-auto">
            Tambahkan santri dari database Buku Induk ke kelas ini atau ubah kata kunci pencarian di atas.
          </p>
        </div>
        <BaseButton variant="primary" size="sm" @click="openPilihSantriModal">
          <template #icon-left>
            <UserPlus class="w-4 h-4" aria-hidden="true" />
          </template>
          Pilih Santri dari Buku Induk
        </BaseButton>
      </div>

      <!-- Data View: Mobile Stacked Cards (< md) -->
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
              <p class="text-xs text-base-content/70">{{ row.sekolah_tujuan }} • {{ row.jenis_kelamin === 'L' ? 'Putra' : 'Putri' }}</p>
            </div>
            <BaseBadge
              :variant="row.status === 'HADIR' ? 'success' : row.status === 'SAKIT' ? 'info' : row.status === 'IZIN' ? 'warning' : 'error'"
              size="sm"
            >
              {{ row.status }}
            </BaseBadge>
          </div>

          <div class="grid grid-cols-4 gap-2" role="group" :aria-label="`Pilih status kehadiran ${row.nama_lengkap}`">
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
            <label :for="`cat-mdn-m-${row.santri_id}`" class="sr-only">Catatan presensi {{ row.nama_lengkap }}</label>
            <input
              :id="`cat-mdn-m-${row.santri_id}`"
              v-model="row.catatan"
              type="text"
              placeholder="Catatan guru (opsional)..."
              class="input input-bordered input-sm w-full rounded-lg text-xs bg-base-100"
            />
          </div>
        </div>
      </div>

      <!-- Data View: Desktop Table (>= md) -->
      <div v-if="!loading && !errorMsg && filteredRows.length > 0" class="hidden md:block overflow-x-auto border border-base-300 rounded-xl">
        <table class="table table-zebra w-full text-xs">
          <thead class="bg-base-200/80 text-base-content">
            <tr>
              <th class="w-12 text-center">No</th>
              <th class="w-28">NIS</th>
              <th>Nama Santri</th>
              <th>Sekolah Formal</th>
              <th class="text-center w-64">Status Kehadiran</th>
              <th class="w-64">Catatan Guru</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, idx) in filteredRows" :key="row.santri_id">
              <td class="text-center font-mono">{{ idx + 1 }}</td>
              <td class="font-mono font-bold">{{ row.nomor_induk }}</td>
              <td>
                <div class="font-bold text-base-content">{{ row.nama_lengkap }}</div>
                <div class="text-[11px] text-base-content/70">{{ row.kelas_madin }}</div>
              </td>
              <td>{{ row.sekolah_tujuan }}</td>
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
                <label :for="`cat-mdn-d-${row.santri_id}`" class="sr-only">Catatan {{ row.nama_lengkap }}</label>
                <input
                  :id="`cat-mdn-d-${row.santri_id}`"
                  v-model="row.catatan"
                  type="text"
                  placeholder="Keterangan tambahan..."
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
          <strong>{{ selectedKelas }}</strong> • Mapel <strong>{{ selectedMapel }}</strong> • Pengampu: <strong>{{ selectedGuru }}</strong>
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
          Simpan Absen Madin
        </BaseButton>
      </div>
    </div>
    </template>

    <!-- ========================================== -->
    <!-- MODE 2: ATUR SANTRI KELAS (BEBAS POPUP) -->
    <!-- ========================================== -->
    <template v-else-if="viewMode === 'atur-santri'">
      <!-- Navigasi Atas -->
      <div class="flex items-center justify-start">
        <BaseButton
          variant="ghost"
          size="sm"
          class="gap-1.5 -ml-2 text-xs text-base-content/70 hover:text-base-content"
          @click="viewMode = 'sheet'"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Kembali ke Lembar Absen</span>
        </BaseButton>
      </div>

      <!-- Main Allocation Card -->
      <BaseCard class="p-4 sm:p-6 border border-base-200 shadow-sm space-y-5">
        <!-- Header Info Kelas -->
        <div class="border-b border-base-200 pb-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center">
                <Users class="w-5 h-5" />
              </div>
              <div>
                <h2 class="text-base sm:text-lg font-bold text-base-content">
                  Pilih Peserta Kelas: {{ selectedKelas }}
                </h2>
                <p class="text-xs text-base-content/65 mt-0.5">
                  Centang santri aktif dari Buku Induk yang dimasukkan ke dalam daftar presensi kelas ini.
                </p>
              </div>
            </div>

            <!-- Badges -->
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="px-3 py-1.5 rounded-xl bg-base-200/80 font-medium">
                Mapel: <strong>{{ selectedMapel }}</strong>
              </span>
              <span class="px-3 py-1.5 rounded-xl bg-base-200/80 font-medium">
                Pengampu: <strong>{{ selectedGuru }}</strong>
              </span>
              <span class="px-3 py-1.5 rounded-xl font-bold border bg-emerald-50 text-emerald-700 border-emerald-200">
                Terpilih: {{ selectedSantriIds.length }} Santri
              </span>
            </div>
          </div>
        </div>

        <!-- Filter & Search Toolbar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-base-200/40 p-3 rounded-2xl border border-base-200">
          <!-- Search Input -->
          <div class="relative w-full sm:w-80">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/45" aria-hidden="true" />
            <input
              v-model="santriSearch"
              type="text"
              placeholder="Cari nama santri, NIS, atau kamar..."
              class="input input-sm input-bordered w-full pl-9 pr-7 rounded-xl text-xs bg-base-100 focus:border-primary"
            />
            <button
              v-if="santriSearch"
              type="button"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content p-0.5"
              @click="santriSearch = ''"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Filter Tabs & Bulk Actions -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- Tabs -->
            <div class="join border border-base-300 rounded-xl bg-base-100 p-0.5 text-xs">
              <button
                type="button"
                class="join-item btn btn-xs border-0"
                :class="activeTabSantri === 'semua' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
                @click="activeTabSantri = 'semua'"
              >
                Semua ({{ santriCounts.total }})
              </button>
              <button
                type="button"
                class="join-item btn btn-xs border-0"
                :class="activeTabSantri === 'terpilih' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
                @click="activeTabSantri = 'terpilih'"
              >
                Terpilih ({{ selectedSantriIds.length }})
              </button>
              <button
                type="button"
                class="join-item btn btn-xs border-0"
                :class="activeTabSantri === 'belum_kelas' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
                @click="activeTabSantri = 'belum_kelas'"
              >
                Belum Kelas ({{ santriCounts.belum_kelas }})
              </button>
            </div>

            <!-- Bulk Select Buttons -->
            <button
              type="button"
              class="btn btn-xs btn-outline rounded-xl gap-1"
              @click="selectAllFiltered"
            >
              <CheckSquare class="w-3.5 h-3.5" />
              <span>Pilih Semua</span>
            </button>
            <button
              v-if="selectedSantriIds.length > 0"
              type="button"
              class="btn btn-xs btn-ghost text-error rounded-xl gap-1"
              @click="deselectAll"
            >
              <Square class="w-3.5 h-3.5" />
              <span>Batal Centang</span>
            </button>
          </div>
        </div>

        <!-- Santri Grid Cards (Scrollable Container) -->
        <div v-if="filteredModalSantri.length === 0" class="py-12 text-center space-y-2 border border-dashed border-base-300 rounded-2xl">
          <SearchX class="w-8 h-8 mx-auto text-base-content/40" />
          <p class="font-semibold text-sm text-base-content">Tidak Ada Santri Ditemukan</p>
          <p class="text-xs text-base-content/60">Coba ubah kata kunci pencarian atau tab filter di atas.</p>
        </div>

        <div v-else class="max-h-[520px] overflow-y-auto pr-1">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <div
              v-for="s in filteredModalSantri"
              :key="s.id"
              class="relative flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer select-none"
              :class="selectedSantriIds.includes(s.id)
                ? 'border-primary/50 bg-primary/5 ring-1 ring-primary/20 shadow-xs'
                : 'border-base-200 bg-base-100 hover:border-base-300 hover:bg-base-200/30'"
              @click="toggleSantriSelection(s.id)"
            >
              <!-- Checkbox -->
              <div class="pt-0.5">
                <input
                  type="checkbox"
                  class="checkbox checkbox-primary checkbox-sm rounded-lg"
                  :checked="selectedSantriIds.includes(s.id)"
                  @click.stop
                  @change="toggleSantriSelection(s.id)"
                />
              </div>

              <!-- Santri Meta -->
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-2">
                  <span class="font-bold text-xs text-base-content leading-tight truncate">
                    {{ s.nama_lengkap }}
                  </span>
                  <span
                    class="badge badge-xs font-mono font-medium shrink-0"
                    :class="s.jenis_kelamin === 'P' ? 'badge-secondary' : 'badge-primary'"
                  >
                    {{ s.jenis_kelamin === 'P' ? 'PI' : 'PA' }}
                  </span>
                </div>

                <div class="text-[11px] font-mono text-base-content/60 mt-1">
                  NIS: {{ s.nomor_induk }}
                </div>

                <div class="flex flex-wrap items-center gap-1.5 mt-2">
                  <span
                    class="text-[10px] px-2 py-0.5 rounded-md font-medium"
                    :class="s.kelas_madin === selectedKelas
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60'
                      : s.kelas_madin ? 'bg-base-200 text-base-content/75' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60'"
                  >
                    {{ s.kelas_madin ? `Kelas: ${s.kelas_madin}` : 'Belum Ada Kelas' }}
                  </span>
                  <span v-if="s.kamar_pondok" class="text-[10px] text-base-content/50">
                    {{ s.kamar_pondok }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sticky Bottom Save Bar for Alokasi -->
        <div class="sticky bottom-0 z-10 -mx-4 -mb-4 sm:-mx-6 sm:-mb-6 p-4 bg-base-100/95 backdrop-blur-md border-t border-base-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-b-2xl shadow-lg">
          <div class="flex items-center gap-2 text-xs text-base-content/80">
            <Check class="w-4 h-4 text-primary" />
            <span>Total santri terpilih: <strong class="text-primary font-bold">{{ selectedSantriIds.length }} santri</strong></span>
          </div>

          <div class="flex items-center justify-end gap-2">
            <BaseButton variant="ghost" size="sm" @click="viewMode = 'sheet'">
              Batal
            </BaseButton>
            <BaseButton
              variant="primary"
              size="sm"
              class="gap-1.5"
              :loading="savingRoster"
              @click="handleSaveSantriKelas"
            >
              <Save class="w-4 h-4" />
              <span>Simpan Peserta Kelas</span>
            </BaseButton>
          </div>
        </div>
      </BaseCard>
    </template>
  </div>
</template>
