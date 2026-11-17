<script setup>
import { ref, computed, onMounted } from 'vue'
import { absensiService } from '@/services/absensiService'
import { bukuIndukService } from '@/services/bukuIndukService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseModal,
  BaseInput,
  BaseSelect,
} from '@/components/base'
import {
  FileCheck2,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Printer,
  Edit,
  Trash2,
  ChevronDown,
  UserCheck,
  AlertTriangle,
  Calendar,
  Phone,
  User,
  X,
} from 'lucide-vue-next'

const loading = ref(false)
const loadError = ref('')
const perizinanList = ref([])
const allSantri = ref([])

// Filters
const searchQuery = ref('')
const selectedStatus = ref('SEMUA')
const selectedJenis = ref('SEMUA')

// Notification
const notification = ref(null)

// Modal State: Create / Edit
const showFormModal = ref(false)
const isEditing = ref(false)
const formSubmitting = ref(false)
const formError = ref('')

const formData = ref({
  id: '',
  santri_id: '',
  nama_santri: '',
  nomor_induk: '',
  jenis_kelamin: 'L',
  kelas_madin: '',
  kamar_pondok: '',
  jenis_izin: 'Izin Pulang Keluarga',
  tanggal_mulai: '',
  tanggal_kembali: '',
  alasan: '',
  penjemput: '',
  no_hp_wali: '',
  keterangan: '',
})

// Modal State: Print Preview
const showPrintModal = ref(false)
const printItem = ref(null)

// Jenis Izin Options
const jenisIzinOptions = [
  'Izin Pulang Keluarga',
  'Izin Sakit / Berobat',
  'Izin Kepentingan Keluarga',
  'Izin Pulang Sambang',
  'Dispensasi Kegiatan Luar',
]

const loadPerizinan = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const [res, santriRes] = await Promise.all([
      absensiService.getPerizinan(),
      allSantri.value.length === 0
        ? bukuIndukService.getAll({ status: 'AKTIF' })
        : Promise.resolve({ data: allSantri.value }),
    ])
    if (res?.data) {
      perizinanList.value = res.data
    }
    if (santriRes?.data) {
      allSantri.value = santriRes.data
    }
  } catch (err) {
    loadError.value = err.message || 'Gagal memuat daftar perizinan santri.'
  } finally {
    loading.value = false
  }
}

// Student picker list from bukuIndukService
const studentOptions = computed(() => {
  return allSantri.value.map((s) => ({
    id: s.id,
    nomor_induk: s.nomor_induk,
    nama_lengkap: s.nama_lengkap,
    kelas_madin: s.kelas_madin || s.kelas_rombel || 'Sifir Awal',
    jenis_kelamin: s.jenis_kelamin || 'L',
    kamar_pondok: s.kamar_pondok || 'Komplek Asrama',
  }))
})

// Filtered data
const filteredList = computed(() => {
  return perizinanList.value.filter((item) => {
    if (selectedStatus.value !== 'SEMUA' && item.status !== selectedStatus.value) {
      return false
    }
    if (selectedJenis.value !== 'SEMUA' && item.jenis_izin !== selectedJenis.value) {
      return false
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase().trim()
      const matchName = item.nama_santri?.toLowerCase().includes(q)
      const matchInduk = item.nomor_induk?.toLowerCase().includes(q)
      const matchSurat = item.nomor_surat?.toLowerCase().includes(q)
      const matchWali = item.penjemput?.toLowerCase().includes(q)
      if (!matchName && !matchInduk && !matchSurat && !matchWali) return false
    }
    return true
  })
})

// Counts
const counts = computed(() => {
  const total = perizinanList.value.length
  const disetujui = perizinanList.value.filter((i) => i.status === 'DISETUJUI').length
  const menunggu = perizinanList.value.filter((i) => i.status === 'MENUNGGU').length
  const kembali = perizinanList.value.filter((i) => i.status === 'KEMBALI').length
  return { total, disetujui, menunggu, kembali }
})

const getStatusBadgeVariant = (status) => {
  switch (status) {
    case 'DISETUJUI':
      return 'success'
    case 'MENUNGGU':
      return 'warning'
    case 'KEMBALI':
      return 'neutral'
    case 'TERLAMBAT':
      return 'error'
    default:
      return 'neutral'
  }
}

// Open Form Modal: Add New
const handleOpenAddModal = () => {
  isEditing.value = false
  formError.value = ''
  formData.value = {
    id: '',
    santri_id: '',
    nama_santri: '',
    nomor_induk: '',
    jenis_kelamin: 'L',
    kelas_madin: '',
    kamar_pondok: '',
    jenis_izin: 'Izin Pulang Keluarga',
    tanggal_mulai: '2026-11-17',
    tanggal_kembali: '2026-11-20',
    alasan: '',
    penjemput: '',
    no_hp_wali: '',
    keterangan: '',
  }
  showFormModal.value = true
}

// On student selected in Form
const handleSelectStudent = (event) => {
  const santriId = event.target.value
  const found = studentOptions.value.find((s) => s.id === santriId)
  if (found) {
    formData.value.santri_id = found.id
    formData.value.nama_santri = found.nama_lengkap
    formData.value.nomor_induk = found.nomor_induk
    formData.value.jenis_kelamin = found.jenis_kelamin
    formData.value.kelas_madin = found.kelas_madin
    formData.value.kamar_pondok = found.kamar_pondok
  }
}

// Open Form Modal: Edit
const handleOpenEditModal = (item) => {
  isEditing.value = true
  formError.value = ''
  formData.value = { ...item }
  showFormModal.value = true
}

// Submit Form
const handleSubmitForm = async () => {
  if (!formData.value.nama_santri) {
    formError.value = 'Silakan pilih santri terlebih dahulu.'
    return
  }
  if (!formData.value.tanggal_mulai || !formData.value.tanggal_kembali) {
    formError.value = 'Tanggal izin mulai dan kembali wajib diisi.'
    return
  }
  if (!formData.value.alasan) {
    formError.value = 'Alasan izin wajib diisi secara jelas.'
    return
  }

  formSubmitting.value = true
  try {
    if (isEditing.value) {
      await absensiService.updatePerizinan(formData.value.id, formData.value)
      showNotification('Surat perizinan santri berhasil diperbarui.')
    } else {
      await absensiService.createPerizinan(formData.value)
      showNotification('Surat perizinan santri berhasil diterbitkan.')
    }
    showFormModal.value = false
    await loadPerizinan()
  } catch (err) {
    console.error('Gagal menyimpan perizinan:', err)
    formError.value = 'Terjadi kesalahan sistem saat menyimpan data.'
  } finally {
    formSubmitting.value = false
  }
}

// Konfirmasi Santri Kembali
const handleKonfirmasiKembali = async (item) => {
  try {
    await absensiService.updatePerizinan(item.id, {
      status: 'KEMBALI',
      keterangan: `Kembali ke pesantren pada tanggal 17 Nov 2026 pukul 17:00 WIB divalidasi pos keamanan.`,
    })
    showNotification(`Santri ${item.nama_santri} berhasil dikonfirmasi KEMBALI ke pesantren.`)
    await loadPerizinan()
  } catch (err) {
    console.error('Gagal konfirmasi kembali:', err)
  }
}

// Setujui Izin
const handleApprove = async (item) => {
  try {
    await absensiService.updatePerizinan(item.id, {
      status: 'DISETUJUI',
      keterangan: 'Surat izin telah diverifikasi dan disetujui pengurus keamanan.',
    })
    showNotification(`Surat perizinan ${item.nomor_surat} telah disetujui.`)
    await loadPerizinan()
  } catch (err) {
    console.error('Gagal menyetujui izin:', err)
  }
}

// Delete item
const handleDelete = async (item) => {
  if (confirm(`Yakin ingin menghapus surat izin untuk ${item.nama_santri}?`)) {
    try {
      await absensiService.deletePerizinan(item.id)
      showNotification(`Surat perizinan berhasil dihapus.`)
      await loadPerizinan()
    } catch (err) {
      console.error('Gagal menghapus perizinan:', err)
    }
  }
}

// Open Print Preview Modal
const handlePrintPreview = (item) => {
  printItem.value = item
  showPrintModal.value = true
}

const handlePrint = () => {
  window.print()
}

const showNotification = (msg) => {
  notification.value = msg
  setTimeout(() => {
    notification.value = null
  }, 4000)
}

onMounted(() => {
  loadPerizinan()
})
</script>

<template>
  <div class="space-y-4 sm:space-y-5">
    <!-- Header Title & Action -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>Perizinan & Keluar Masuk Santri</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
          Penerbitan surat izin kepulangan resmi, dispensasi rawat inap, dan konfirmasi kembali.
        </p>
      </div>

      <div class="flex items-center gap-2.5">
        <BaseButton
          variant="primary"
          size="sm"
          class="gap-1.5"
          @click="handleOpenAddModal"
        >
          <Plus class="w-4 h-4" />
          <span>Buat Surat Izin Baru</span>
        </BaseButton>
      </div>
    </div>

    <!-- Alert / Toast Notification -->
    <div
      v-if="notification"
      class="alert alert-success text-white rounded-xl text-xs font-medium shadow-md transition-all"
    >
      <CheckCircle2 class="w-4 h-4" />
      <span>{{ notification }}</span>
    </div>

    <!-- Status Cards -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      <div class="p-3.5 rounded-xl border border-base-200 bg-base-100 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-base-content/70">Total Surat Izin</div>
          <div class="text-2xl font-black text-base-content">{{ counts.total }}</div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-base-200 flex items-center justify-center text-base-content/70">
          <FileCheck2 class="w-4 h-4" />
        </div>
      </div>

      <div class="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">Izin Aktif / Di Luar</div>
          <div class="text-2xl font-black text-emerald-700 dark:text-emerald-400">{{ counts.disetujui }}</div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600">
          <UserCheck class="w-4 h-4" />
        </div>
      </div>

      <div class="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-amber-800 dark:text-amber-300">Menunggu Validasi</div>
          <div class="text-2xl font-black text-amber-700 dark:text-amber-400">{{ counts.menunggu }}</div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-600">
          <Clock class="w-4 h-4" />
        </div>
      </div>

      <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 dark:bg-slate-900/20 flex items-center justify-between">
        <div>
          <div class="text-[11px] font-medium text-slate-800 dark:text-slate-300">Sudah Kembali</div>
          <div class="text-2xl font-black text-slate-700 dark:text-slate-400">{{ counts.kembali }}</div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-600">
          <CheckCircle2 class="w-4 h-4" />
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <BaseCard class="p-4 border border-base-200">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <!-- Search -->
        <div class="relative w-full sm:w-72">
          <label for="izin-search" class="sr-only">Cari surat izin atau nama santri</label>
          <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" aria-hidden="true" />
          <input
            id="izin-search"
            v-model="searchQuery"
            type="text"
            placeholder="Cari surat / nama / penjemput..."
            class="input input-bordered input-sm w-full pl-9 bg-base-100 rounded-lg text-xs"
          />
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Status Tab Filters -->
          <div class="join border border-base-200 rounded-xl bg-base-100 p-0.5">
            <button
              class="join-item btn btn-xs border-0"
              :class="selectedStatus === 'SEMUA' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
              @click="selectedStatus = 'SEMUA'"
            >
              Semua
            </button>
            <button
              class="join-item btn btn-xs border-0"
              :class="selectedStatus === 'MENUNGGU' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
              @click="selectedStatus = 'MENUNGGU'"
            >
              Menunggu
            </button>
            <button
              class="join-item btn btn-xs border-0"
              :class="selectedStatus === 'DISETUJUI' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
              @click="selectedStatus = 'DISETUJUI'"
            >
              Disetujui
            </button>
            <button
              class="join-item btn btn-xs border-0"
              :class="selectedStatus === 'KEMBALI' ? 'btn-primary text-white' : 'btn-ghost text-base-content/70'"
              @click="selectedStatus = 'KEMBALI'"
            >
              Kembali
            </button>
          </div>

          <!-- Jenis Izin Filter -->
          <label for="izin-jenis-filter" class="sr-only">Filter Jenis Izin</label>
          <select
            id="izin-jenis-filter"
            v-model="selectedJenis"
            class="select select-bordered select-sm bg-base-100 rounded-lg text-xs"
          >
            <option value="SEMUA">Semua Jenis Izin</option>
            <option v-for="j in jenisIzinOptions" :key="j" :value="j">{{ j }}</option>
          </select>
        </div>
      </div>
    </BaseCard>

    <!-- Error State -->
    <div v-if="loadError" class="alert alert-error text-xs sm:text-sm" role="alert">
      <span>{{ loadError }}</span>
      <BaseButton variant="outline" size="sm" @click="loadPerizinan">Muat Ulang</BaseButton>
    </div>

    <!-- Table Perizinan Santri -->
    <BaseCard class="border border-base-200 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="table table-sm w-full">
          <thead>
            <tr class="bg-base-200/50 text-base-content/75 text-xs">
              <th class="w-32">No. Surat</th>
              <th>Data Santri</th>
              <th>Jenis Izin & Alasan</th>
              <th>Jadwal Izin</th>
              <th>Penjemput / Wali</th>
              <th class="text-center w-28">Status</th>
              <th class="text-right w-24">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="text-center py-10 text-base-content/60">
                <span class="loading loading-spinner loading-md text-primary"></span>
                <p class="mt-2 text-xs">Memuat arsip perizinan santri...</p>
              </td>
            </tr>

            <tr v-else-if="filteredList.length === 0">
              <td colspan="7" class="text-center py-10 text-base-content/60">
                <FileCheck2 class="w-10 h-10 mx-auto text-base-content/30 mb-2" />
                <p class="text-sm font-semibold">Tidak ada data surat izin</p>
                <p class="text-xs text-base-content/50 mt-1">Coba sesuaikan kata kunci pencarian atau tab status.</p>
              </td>
            </tr>

            <tr
              v-for="item in filteredList"
              :key="item.id"
              class="hover:bg-base-200/40 transition-colors border-b border-base-200 text-xs"
            >
              <!-- No Surat -->
              <td>
                <span class="font-mono font-bold text-xs text-primary">
                  {{ item.nomor_surat }}
                </span>
              </td>

              <!-- Santri Info -->
              <td>
                <div class="font-bold text-sm text-base-content">{{ item.nama_santri }}</div>
                <div class="text-[11px] text-base-content/60 flex items-center gap-1.5 mt-0.5">
                  <span class="font-mono">NIS: {{ item.nomor_induk }}</span>
                  <span>•</span>
                  <span>{{ item.kelas_madin }}</span>
                </div>
              </td>

              <!-- Jenis & Alasan -->
              <td>
                <div class="font-semibold text-base-content">{{ item.jenis_izin }}</div>
                <div class="text-[11px] text-base-content/70 mt-0.5 italic truncate max-w-xs">
                  "{{ item.alasan }}"
                </div>
              </td>

              <!-- Jadwal Izin -->
              <td>
                <div class="flex items-center gap-1 font-mono text-xs text-base-content/85">
                  <Calendar class="w-3.5 h-3.5 text-primary" />
                  <span>{{ item.tanggal_mulai }}</span>
                </div>
                <div class="text-[10px] text-base-content/60 mt-0.5">
                  s/d <strong class="text-base-content/80">{{ item.tanggal_kembali }}</strong>
                </div>
              </td>

              <!-- Penjemput & Kontak -->
              <td>
                <div class="font-medium text-base-content flex items-center gap-1">
                  <User class="w-3 h-3 text-base-content/50" />
                  <span>{{ item.penjemput }}</span>
                </div>
                <div v-if="item.no_hp_wali" class="text-[11px] font-mono text-base-content/60 flex items-center gap-1 mt-0.5">
                  <Phone class="w-3 h-3 text-base-content/50" />
                  <span>{{ item.no_hp_wali }}</span>
                </div>
              </td>

              <!-- Status Badge -->
              <td class="text-center">
                <BaseBadge :variant="getStatusBadgeVariant(item.status)" size="sm">
                  {{ item.status }}
                </BaseBadge>
              </td>

              <!-- Aksi Dropdown -->
              <td class="text-right">
                <div class="dropdown dropdown-end">
                  <label
                    tabindex="0"
                    class="btn btn-xs btn-outline rounded-lg font-medium inline-flex items-center gap-1 text-[11px]"
                  >
                    <span>Aksi</span>
                    <ChevronDown class="w-3 h-3" />
                  </label>
                  <ul
                    tabindex="0"
                    class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-52 border border-base-200 text-xs"
                  >
                    <!-- Konfirmasi Kembali (if DISETUJUI) -->
                    <li v-if="item.status === 'DISETUJUI'">
                      <button
                        type="button"
                        class="text-emerald-600 font-semibold flex items-center gap-2 hover:bg-emerald-50 rounded-xl py-2"
                        @click="handleKonfirmasiKembali(item)"
                      >
                        <UserCheck class="w-4 h-4" />
                        <span>Konfirmasi Kembali</span>
                      </button>
                    </li>

                    <!-- Setujui (if MENUNGGU) -->
                    <li v-if="item.status === 'MENUNGGU'">
                      <button
                        type="button"
                        class="text-primary font-semibold flex items-center gap-2 hover:bg-base-200 rounded-xl py-2"
                        @click="handleApprove(item)"
                      >
                        <CheckCircle2 class="w-4 h-4" />
                        <span>Setujui Permohonan</span>
                      </button>
                    </li>

                    <!-- Cetak Surat Izin -->
                    <li>
                      <button
                        type="button"
                        class="flex items-center gap-2 hover:bg-base-200 rounded-xl py-2"
                        @click="handlePrintPreview(item)"
                      >
                        <Printer class="w-4 h-4 text-base-content/70" />
                        <span>Cetak Surat Izin</span>
                      </button>
                    </li>

                    <!-- Edit -->
                    <li>
                      <button
                        type="button"
                        class="flex items-center gap-2 hover:bg-base-200 rounded-xl py-2"
                        @click="handleOpenEditModal(item)"
                      >
                        <Edit class="w-4 h-4 text-amber-600" />
                        <span>Edit Surat</span>
                      </button>
                    </li>

                    <div class="divider my-0.5"></div>

                    <!-- Hapus -->
                    <li>
                      <button
                        type="button"
                        class="text-rose-600 flex items-center gap-2 hover:bg-rose-50 rounded-xl py-2"
                        @click="handleDelete(item)"
                      >
                        <Trash2 class="w-4 h-4" />
                        <span>Hapus Surat</span>
                      </button>
                    </li>
                  </ul>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Modal Form: Buat / Ubah Surat Izin -->
    <BaseModal
      v-model="showFormModal"
      :title="isEditing ? 'Ubah Surat Perizinan Santri' : 'Terbitkan Surat Izin Santri Baru'"
      max-width="max-w-2xl"
    >
      <div class="space-y-4 text-xs">
        <!-- Error Alert -->
        <div v-if="formError" class="alert alert-error text-white rounded-xl text-xs py-2">
          <span>{{ formError }}</span>
        </div>

        <!-- Pilih Santri -->
        <div>
          <label class="block font-semibold text-base-content mb-1">
            Pilih Santri <span class="text-rose-500">*</span>
          </label>
          <select
            class="select select-bordered select-sm w-full bg-base-100 rounded-lg text-xs"
            :value="formData.santri_id"
            :disabled="isEditing"
            @change="handleSelectStudent"
          >
            <option value="" disabled>-- Pilih santri dari buku induk --</option>
            <option
              v-for="s in studentOptions"
              :key="s.id"
              :value="s.id"
            >
              {{ s.nama_lengkap }} (NIS: {{ s.nomor_induk }}) - {{ s.kelas_madin }}
            </option>
          </select>
        </div>

        <!-- Info Singkat Santri Terpilih -->
        <div v-if="formData.nama_santri" class="p-3 rounded-xl bg-base-200/50 border border-base-200 grid grid-cols-2 gap-2 text-xs">
          <div>
            <span class="text-base-content/60">Santri:</span>
            <span class="font-bold ml-1 text-base-content">{{ formData.nama_santri }}</span>
          </div>
          <div>
            <span class="text-base-content/60">Kelas:</span>
            <span class="font-medium ml-1 text-base-content">{{ formData.kelas_madin }}</span>
          </div>
          <div>
            <span class="text-base-content/60">Kamar:</span>
            <span class="font-medium ml-1 text-base-content">{{ formData.kamar_pondok }}</span>
          </div>
          <div>
            <span class="text-base-content/60">Gender:</span>
            <span class="font-medium ml-1 text-base-content">{{ formData.jenis_kelamin === 'L' ? 'Putra (PA)' : 'Putri (PI)' }}</span>
          </div>
        </div>

        <!-- Jenis Izin & Rentang Tanggal -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-base-content mb-1">
              Jenis Izin <span class="text-rose-500">*</span>
            </label>
            <select
              v-model="formData.jenis_izin"
              class="select select-bordered select-sm w-full bg-base-100 rounded-lg text-xs"
            >
              <option v-for="j in jenisIzinOptions" :key="j" :value="j">{{ j }}</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold text-base-content mb-1">
              Mulai Tanggal <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="formData.tanggal_mulai"
              type="date"
              class="input input-bordered input-sm w-full bg-base-100 rounded-lg text-xs"
            />
          </div>

          <div>
            <label class="block font-semibold text-base-content mb-1">
              Wajib Kembali <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="formData.tanggal_kembali"
              type="date"
              class="input input-bordered input-sm w-full bg-base-100 rounded-lg text-xs"
            />
          </div>
        </div>

        <!-- Penjemput & Kontak HP -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-base-content mb-1">
              Nama Penjemput / Hubungan Keluarga <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="formData.penjemput"
              type="text"
              placeholder="Contoh: Bapak Joko Susilo (Ayah Kandung)"
              class="input input-bordered input-sm w-full bg-base-100 rounded-lg text-xs"
            />
          </div>

          <div>
            <label class="block font-semibold text-base-content mb-1">
              No. WhatsApp / HP Penjemput <span class="text-rose-500">*</span>
            </label>
            <input
              v-model="formData.no_hp_wali"
              type="text"
              placeholder="Contoh: 081234567890"
              class="input input-bordered input-sm w-full bg-base-100 rounded-lg text-xs"
            />
          </div>
        </div>

        <!-- Alasan Izin -->
        <div>
          <label class="block font-semibold text-base-content mb-1">
            Alasan Kepulangan / Keterangan Izin <span class="text-rose-500">*</span>
          </label>
          <textarea
            v-model="formData.alasan"
            rows="2"
            placeholder="Jelaskan keperluan izin santri secara lengkap..."
            class="textarea textarea-bordered textarea-sm w-full bg-base-100 rounded-lg text-xs"
          ></textarea>
        </div>
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-2">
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
            :loading="formSubmitting"
            @click="handleSubmitForm"
          >
            Simpan Surat Izin
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Modal Cetak Surat Izin Santri -->
    <BaseModal
      v-model="showPrintModal"
      title="Pratinjau Surat Izin Keluar Pesantren"
      max-width="max-w-2xl"
    >
      <div v-if="printItem" class="p-4 bg-white text-slate-800 rounded-xl border border-slate-200 space-y-4 text-xs font-sans">
        <!-- Kop Surat Resmi -->
        <div class="text-center pb-3 border-b-2 border-slate-800">
          <h2 class="text-base font-bold tracking-wide uppercase">Pondok Pesantren Qomaruddin</h2>
          <p class="text-[11px] text-slate-600">Sampurnan, Bungah, Kabupaten Gresik, Jawa Timur</p>
          <p class="text-[10px] text-slate-500">Departemen Keamanan & Ketertiban Santri Terpadu</p>
        </div>

        <!-- Judul Surat -->
        <div class="text-center space-y-0.5">
          <h3 class="font-bold text-sm underline uppercase tracking-wider">Surat Izin Keluar Pondok (SIP)</h3>
          <p class="font-mono text-xs font-semibold text-slate-700">Nomor: {{ printItem.nomor_surat }}</p>
        </div>

        <!-- Isi Surat -->
        <p class="leading-relaxed text-[11px]">
          Menerangkan dengan sesungguhnya bahwa santri berikut ini diberikan izin resmi keluar lingkungan pondok pesantren dengan rincian:
        </p>

        <div class="space-y-1.5 pl-4 border-l-2 border-emerald-500">
          <div class="grid grid-cols-3">
            <span class="text-slate-500">Nama Lengkap</span>
            <span class="col-span-2 font-bold">{{ printItem.nama_santri }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-500">Nomor Induk Santri</span>
            <span class="col-span-2 font-mono">{{ printItem.nomor_induk }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-500">Kelas / Kamar</span>
            <span class="col-span-2">{{ printItem.kelas_madin }} • {{ printItem.kamar_pondok }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-500">Keperluan / Alasan</span>
            <span class="col-span-2 font-semibold">{{ printItem.jenis_izin }} - {{ printItem.alasan }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-500">Masa Izin</span>
            <span class="col-span-2 font-mono font-bold">{{ printItem.tanggal_mulai }} s/d {{ printItem.tanggal_kembali }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-500">Penjemput / Wali</span>
            <span class="col-span-2">{{ printItem.penjemput }} (HP: {{ printItem.no_hp_wali || '-' }})</span>
          </div>
        </div>

        <p class="text-[10px] text-slate-500 italic mt-3">
          Catatan: Surat izin ini wajib dibawa saat keluar gerbang pesantren dan diserahkan kembali ke pos keamanan saat kembali tepat waktu.
        </p>

        <!-- Tanda Tangan -->
        <div class="pt-6 grid grid-cols-2 text-center text-[11px]">
          <div>
            <p>Wali Santri / Penjemput,</p>
            <div class="h-14"></div>
            <p class="font-bold underline">({{ printItem.penjemput }})</p>
          </div>
          <div>
            <p>Bungah, 17 November 2026<br/>Bagian Keamanan Pesantren,</p>
            <div class="h-14"></div>
            <p class="font-bold underline">(Ustadz Zainal Abidin, S.Ag.)</p>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex items-center justify-end gap-2">
          <BaseButton
            variant="ghost"
            size="sm"
            @click="showPrintModal = false"
          >
            Tutup
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            class="gap-1.5"
            @click="handlePrint"
          >
            <Printer class="w-4 h-4" />
            <span>Cetak Dokumen</span>
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
