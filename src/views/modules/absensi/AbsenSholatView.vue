<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { absensiService } from '@/services/absensiService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
} from '@/components/base'
import {
  Clock,
  GraduationCap,
  BookOpen,
  Search,
  CheckCircle2,
  CheckCheck,
  AlertCircle,
  FileCheck2,
  XCircle,
  Save,
  Home,
} from 'lucide-vue-next'

const selectedSesi = ref('sh-01')
const selectedTanggal = ref('2026-11-17')
const searchQuery = ref('')
const selectedKamar = ref('SEMUA')
const selectedGender = ref('SEMUA')
const selectedStatus = ref('SEMUA')

const loading = ref(false)
const saving = ref(false)
const notification = ref(null)

const attendanceList = ref([])

const sesiSholatOptions = [
  { value: 'sh-01', label: 'Sholat Shubuh Berjamaah (04:30 - 05:15)' },
  { value: 'sh-02', label: 'Sholat Ashar Berjamaah (15:15 - 15:45)' },
  { value: 'sh-03', label: 'Sholat Maghrib Berjamaah (17:45 - 18:20)' },
  { value: 'sh-04', label: 'Sholat Isya & Absen Asrama (19:15 - 20:15)' },
]

const kamarOptions = [
  { value: 'SEMUA', label: 'Semua Komplek Asrama' },
  { value: 'Al-Fattah', label: 'Komplek Al-Fattah (Putra)' },
  { value: 'Al-Ghazali', label: 'Komplek Al-Ghazali (Putra)' },
  { value: 'Khadijah', label: 'Komplek Khadijah (Putri)' },
]

const statusFilterOptions = [
  { value: 'SEMUA', label: 'Semua Status' },
  { value: 'HADIR', label: 'Hadir di Masjid/Saf' },
  { value: 'SAKIT', label: 'Sakit di Kamar' },
  { value: 'IZIN', label: 'Izin Pulang' },
  { value: 'ALPHA', label: 'Alpha / Tidak Sholat' },
]

const loadData = async () => {
  loading.value = true
  try {
    const res = await absensiService.getPresensiHarian({
      tipe: 'SHOLAT',
      kegiatan_id: selectedSesi.value,
      tanggal: selectedTanggal.value,
    })
    if (res?.data) {
      attendanceList.value = res.data.map((item) => ({
        ...item,
        status: item.status_sholat || item.status || 'HADIR',
        keterangan: item.keterangan || 'Hadir berjamaah di masjid',
      }))
    }
  } catch (err) {
    console.error('Gagal memuat absen sholat:', err)
  } finally {
    loading.value = false
  }
}

const filteredList = computed(() => {
  return attendanceList.value.filter((item) => {
    if (selectedKamar.value !== 'SEMUA' && !(item.kamar_pondok || '').includes(selectedKamar.value)) {
      return false
    }
    if (selectedGender.value !== 'SEMUA' && item.jenis_kelamin !== selectedGender.value) {
      return false
    }
    if (selectedStatus.value !== 'SEMUA' && item.status !== selectedStatus.value) {
      return false
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase().trim()
      const matchName = item.nama_lengkap?.toLowerCase().includes(q)
      const matchInduk = item.nomor_induk?.toLowerCase().includes(q)
      const matchKamar = item.kamar_pondok?.toLowerCase().includes(q)
      if (!matchName && !matchInduk && !matchKamar) return false
    }
    return true
  })
})

const counts = computed(() => {
  const total = attendanceList.value.length
  const hadir = attendanceList.value.filter((i) => i.status === 'HADIR').length
  const sakit = attendanceList.value.filter((i) => i.status === 'SAKIT').length
  const izin = attendanceList.value.filter((i) => i.status === 'IZIN').length
  const alpha = attendanceList.value.filter((i) => i.status === 'ALPHA').length
  return { total, hadir, sakit, izin, alpha }
})

const handleMarkAllHadir = () => {
  filteredList.value.forEach((item) => {
    item.status = 'HADIR'
    if (!item.keterangan || item.keterangan === 'Tidak ada keterangan / belum hadir') {
      item.keterangan = 'Hadir berjamaah di saf masjid'
    }
  })
  showNotification('Semua santri yang ditampilkan berhasil ditandai HADIR SHOLAT.', 'success')
}

const setStatus = (row, newStatus) => {
  row.status = newStatus
  if (newStatus === 'HADIR') {
    row.keterangan = 'Hadir berjamaah tepat waktu'
  } else if (newStatus === 'SAKIT') {
    row.keterangan = 'Sakit di asrama / poskestren'
  } else if (newStatus === 'IZIN') {
    row.keterangan = 'Izin pulang resmi'
  } else if (newStatus === 'ALPHA') {
    row.keterangan = 'Tidak hadir sholat berjamaah'
  }
}

const handleSave = async () => {
  saving.value = true
  try {
    await absensiService.savePresensiHarian(attendanceList.value, 'SHOLAT')
    showNotification('Presensi Absen Sholat Berjamaah berhasil disimpan.', 'success')
  } catch (err) {
    console.error('Gagal menyimpan absen sholat:', err)
    showNotification('Gagal menyimpan presensi sholat.', 'error')
  } finally {
    saving.value = false
  }
}

const showNotification = (msg, type = 'success') => {
  notification.value = { msg, type }
  setTimeout(() => {
    notification.value = null
  }, 4000)
}

watch([selectedSesi, selectedTanggal], () => {
  loadData()
})

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-4 sm:space-y-5 pb-16">
    <!-- 3 Attendance Navigation Tabs -->
    <div class="flex items-center gap-2 border-b border-base-200 pb-3">
      <router-link
        to="/modules/absensi/madin"
        class="btn btn-sm btn-ghost text-base-content/70 hover:bg-base-200 gap-2"
      >
        <GraduationCap class="w-4 h-4" />
        <span>1. Absen Madin</span>
      </router-link>
      <router-link
        to="/modules/absensi/sholat"
        class="btn btn-sm btn-primary text-white shadow-sm gap-2"
      >
        <Clock class="w-4 h-4" />
        <span>2. Absen Sholat</span>
      </router-link>
      <router-link
        to="/modules/absensi/ngaji"
        class="btn btn-sm btn-ghost text-base-content/70 hover:bg-base-200 gap-2"
      >
        <BookOpen class="w-4 h-4" />
        <span>3. Absen Ngaji</span>
      </router-link>
    </div>

    <!-- Header Title & Controls -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>Absen Sholat Berjamaah 5 Waktu</span>
          <span class="badge badge-accent badge-sm font-semibold">Ibadah & Asrama</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
          Pencatatan ketertiban sholat fardhu berjamaah di Masjid Jami' dan apel malam santri mukim.
        </p>
      </div>

      <!-- Sesi Selector & Date -->
      <div class="flex flex-wrap items-center gap-2.5">
        <input
          v-model="selectedTanggal"
          type="date"
          class="input input-bordered input-sm bg-base-100 rounded-lg text-xs font-medium"
        />

        <select
          v-model="selectedSesi"
          class="select select-bordered select-sm bg-base-100 rounded-lg text-xs font-semibold"
        >
          <option
            v-for="sesi in sesiSholatOptions"
            :key="sesi.value"
            :value="sesi.value"
          >
            {{ sesi.label }}
          </option>
        </select>
      </div>
    </div>

    <!-- Notification Toast -->
    <div
      v-if="notification"
      class="alert rounded-xl text-xs font-medium shadow-md transition-all"
      :class="notification.type === 'success' ? 'alert-success text-white' : 'alert-error text-white'"
    >
      <CheckCircle2 v-if="notification.type === 'success'" class="w-4 h-4" />
      <AlertCircle v-else class="w-4 h-4" />
      <span>{{ notification.msg }}</span>
    </div>

    <!-- Quick Stats Bar -->
    <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
      <div class="p-3 rounded-xl border border-base-200 bg-base-100 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-base-content/70">Wajib Sholat</div>
          <div class="text-xl font-bold text-base-content">{{ counts.total }}</div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-base-200 flex items-center justify-center text-base-content/70">
          <Clock class="w-4 h-4" />
        </div>
      </div>

      <div class="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">Hadir di Saf</div>
          <div class="text-xl font-bold text-emerald-700 dark:text-emerald-400">{{ counts.hadir }}</div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600">
          <CheckCircle2 class="w-4 h-4" />
        </div>
      </div>

      <div class="p-3 rounded-xl border border-sky-200 bg-sky-50/50 dark:bg-sky-950/20 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-sky-800 dark:text-sky-300">Sakit di Kamar</div>
          <div class="text-xl font-bold text-sky-700 dark:text-sky-400">{{ counts.sakit }}</div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-900/40 flex items-center justify-center text-sky-600">
          <AlertCircle class="w-4 h-4" />
        </div>
      </div>

      <div class="p-3 rounded-xl border border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-amber-800 dark:text-amber-300">Izin Pulang</div>
          <div class="text-xl font-bold text-amber-700 dark:text-amber-400">{{ counts.izin }}</div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-600">
          <FileCheck2 class="w-4 h-4" />
        </div>
      </div>

      <div class="p-3 rounded-xl border border-rose-200 bg-rose-50/50 dark:bg-rose-950/20 flex items-center justify-between col-span-2 sm:col-span-1">
        <div>
          <div class="text-[11px] font-medium text-rose-800 dark:text-rose-300">Alpha / Masbuq</div>
          <div class="text-xl font-bold text-rose-700 dark:text-rose-400">{{ counts.alpha }}</div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-900/40 flex items-center justify-center text-rose-600">
          <XCircle class="w-4 h-4" />
        </div>
      </div>
    </div>

    <!-- Filter & Search Controls -->
    <BaseCard class="p-4 border border-base-200">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5 flex-1">
          <div class="relative w-full sm:w-64">
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari santri / kamar..."
              class="input input-bordered input-sm w-full pl-9 bg-base-100 rounded-lg text-xs"
            />
          </div>

          <select
            v-model="selectedKamar"
            class="select select-bordered select-sm bg-base-100 rounded-lg text-xs"
          >
            <option
              v-for="opt in kamarOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>

          <select
            v-model="selectedGender"
            class="select select-bordered select-sm bg-base-100 rounded-lg text-xs"
          >
            <option value="SEMUA">Semua Santri (PA & PI)</option>
            <option value="L">Putra Saja (Masjid Utama)</option>
            <option value="P">Putri Saja (Musholla Komplek)</option>
          </select>

          <select
            v-model="selectedStatus"
            class="select select-bordered select-sm bg-base-100 rounded-lg text-xs"
          >
            <option
              v-for="opt in statusFilterOptions"
              :key="opt.value"
              :value="opt.value"
            >
              {{ opt.label }}
            </option>
          </select>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton
            variant="outline"
            size="sm"
            class="gap-1.5 text-xs text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 border-emerald-300"
            @click="handleMarkAllHadir"
          >
            <CheckCheck class="w-4 h-4 text-emerald-600" />
            <span>Tandai Semua Hadir</span>
          </BaseButton>

          <BaseButton
            variant="primary"
            size="sm"
            class="gap-1.5 text-xs"
            :loading="saving"
            @click="handleSave"
          >
            <Save class="w-4 h-4" />
            <span>Simpan Absen Sholat</span>
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- Table Absen Sholat -->
    <BaseCard class="border border-base-200 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="table table-sm w-full">
          <thead>
            <tr class="bg-base-200/50 text-base-content/75 text-xs">
              <th class="w-12 text-center">No</th>
              <th>Data Santri</th>
              <th>Komplek & Kamar Asrama</th>
              <th class="w-72 text-center">Status Kehadiran Sholat</th>
              <th class="w-64">Catatan Keamanan / Uzur</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="5" class="text-center py-10 text-base-content/60">
                <span class="loading loading-spinner loading-md text-primary"></span>
                <p class="mt-2 text-xs">Memuat daftar absen sholat berjamaah...</p>
              </td>
            </tr>

            <tr v-else-if="filteredList.length === 0">
              <td colspan="5" class="text-center py-10 text-base-content/60">
                <Clock class="w-10 h-10 mx-auto text-base-content/30 mb-2" />
                <p class="text-sm font-semibold">Tidak ada santri yang cocok dengan filter asrama</p>
              </td>
            </tr>

            <tr
              v-for="(row, idx) in filteredList"
              :key="row.id || row.santri_id"
              class="hover:bg-base-200/40 transition-colors border-b border-base-200 text-xs"
            >
              <td class="text-center font-mono text-base-content/50 text-[11px]">
                {{ idx + 1 }}
              </td>

              <td>
                <div class="font-bold text-sm text-base-content flex items-center gap-1.5">
                  <span>{{ row.nama_lengkap }}</span>
                  <span
                    class="badge badge-xs font-semibold"
                    :class="row.jenis_kelamin === 'L' ? 'badge-info text-[10px]' : 'badge-secondary text-[10px]'"
                  >
                    {{ row.jenis_kelamin === 'L' ? 'PA' : 'PI' }}
                  </span>
                </div>
                <div class="text-[11px] font-mono text-base-content/60 mt-0.5">
                  NIS: {{ row.nomor_induk }}
                </div>
              </td>

              <td>
                <div class="font-bold text-xs text-base-content flex items-center gap-1">
                  <Home class="w-3.5 h-3.5 text-primary" />
                  <span>{{ row.kamar_pondok }}</span>
                </div>
                <div class="text-[11px] text-base-content/60 mt-0.5">
                  Santri Mukim Aktif
                </div>
              </td>

              <td>
                <div class="flex items-center justify-center gap-1 bg-base-200/60 p-1 rounded-xl">
                  <button
                    type="button"
                    class="px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all flex items-center gap-1"
                    :class="row.status === 'HADIR'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-base-content/70 hover:bg-base-100'"
                    @click="setStatus(row, 'HADIR')"
                  >
                    <CheckCircle2 class="w-3 h-3" />
                    <span>Hadir</span>
                  </button>

                  <button
                    type="button"
                    class="px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all flex items-center gap-1"
                    :class="row.status === 'SAKIT'
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-base-content/70 hover:bg-base-100'"
                    @click="setStatus(row, 'SAKIT')"
                  >
                    <AlertCircle class="w-3 h-3" />
                    <span>Sakit</span>
                  </button>

                  <button
                    type="button"
                    class="px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all flex items-center gap-1"
                    :class="row.status === 'IZIN'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-base-content/70 hover:bg-base-100'"
                    @click="setStatus(row, 'IZIN')"
                  >
                    <FileCheck2 class="w-3 h-3" />
                    <span>Izin</span>
                  </button>

                  <button
                    type="button"
                    class="px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-all flex items-center gap-1"
                    :class="row.status === 'ALPHA'
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'text-base-content/70 hover:bg-base-100'"
                    @click="setStatus(row, 'ALPHA')"
                  >
                    <XCircle class="w-3 h-3" />
                    <span>Alpha</span>
                  </button>
                </div>
              </td>

              <td>
                <input
                  v-model="row.keterangan"
                  type="text"
                  placeholder="Catatan sholat / uzur syar'i..."
                  class="input input-bordered input-xs w-full bg-base-100 rounded-lg text-xs"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Floating Sticky Save Bar -->
    <div class="fixed bottom-3 right-4 sm:right-8 z-30 flex items-center gap-3 bg-base-100/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-xl border border-base-200">
      <span class="text-xs text-base-content/70 font-medium hidden sm:inline">
        {{ filteredList.length }} Santri Mukim
      </span>
      <BaseButton
        variant="primary"
        size="sm"
        class="gap-1.5 shadow-md"
        :loading="saving"
        @click="handleSave"
      >
        <Save class="w-4 h-4" />
        <span>Simpan Absen Sholat</span>
      </BaseButton>
    </div>
  </div>
</template>
