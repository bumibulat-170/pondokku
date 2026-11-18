<script setup>
import { ref, computed, onMounted } from 'vue'
import { absensiService } from '@/services/absensiService'
import { bukuIndukService } from '@/services/bukuIndukService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseActionMenu,
  BaseSelect,
} from '@/components/base'
import {
  FileCheck2,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  Edit,
  Trash2,
  UserCheck,
  Calendar,
  Phone,
  User,
  ArrowLeft,
  Building,
  Save,
  AlertCircle,
  ShieldCheck,
} from 'lucide-vue-next'

const loading = ref(false)
const loadError = ref('')
const perizinanList = ref([])
const allSantri = ref([])

// View Mode: 'list' | 'create' | 'edit' | 'print' (Tidak menggunakan popup modal)
const viewMode = ref('list')

// Filters
const searchQuery = ref('')
const selectedStatus = ref('SEMUA')
const selectedJenis = ref('SEMUA')

// Notification
const notification = ref(null)

// Form State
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

// Print State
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

// Opsi dropdown santri dengan format teks pencarian lengkap
const studentSelectOptions = computed(() => {
  return allSantri.value.map((s) => ({
    label: `${s.nama_lengkap} (NIS: ${s.nomor_induk}) : ${s.kelas_madin || 'Sifir Awal'} [${s.jenis_kelamin === 'P' ? 'Putri' : 'Putra'}]`,
    value: s.id,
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

// Computed duration in days
const computedDurasiHari = computed(() => {
  if (!formData.value.tanggal_mulai || !formData.value.tanggal_kembali) return 0
  const d1 = new Date(formData.value.tanggal_mulai)
  const d2 = new Date(formData.value.tanggal_kembali)
  const diffTime = d2.getTime() - d1.getTime()
  if (isNaN(diffTime) || diffTime < 0) return 0
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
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

// Buka Formulir: Tambah Baru
const handleOpenAdd = () => {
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
    tanggal_mulai: '2026-11-18',
    tanggal_kembali: '2026-11-20',
    alasan: '',
    penjemput: '',
    no_hp_wali: '',
    keterangan: '',
  }
  viewMode.value = 'create'
}

// Buka Formulir: Edit
const handleOpenEdit = (item) => {
  isEditing.value = true
  formError.value = ''
  formData.value = { ...item }
  viewMode.value = 'edit'
}

// Batal Formulir / Kembali ke Daftar
const handleCancelForm = () => {
  viewMode.value = 'list'
  formError.value = ''
}

// Santri dipilih pada Formulir
const handleSelectStudentById = (santriId) => {
  const found = studentOptions.value.find((s) => s.id === santriId)
  if (found) {
    formData.value.santri_id = found.id
    formData.value.nama_santri = found.nama_lengkap
    formData.value.nomor_induk = found.nomor_induk
    formData.value.jenis_kelamin = found.jenis_kelamin
    formData.value.kelas_madin = found.kelas_madin
    formData.value.kamar_pondok = found.kamar_pondok
  } else {
    formData.value.santri_id = ''
    formData.value.nama_santri = ''
  }
}

const handleSelectStudent = (event) => {
  handleSelectStudentById(event?.target?.value)
}

// Submit Formulir
const handleSubmitForm = async () => {
  if (!formData.value.nama_santri) {
    formError.value = 'Silakan pilih santri terlebih dahulu dari Buku Induk.'
    return
  }
  if (!formData.value.tanggal_mulai || !formData.value.tanggal_kembali) {
    formError.value = 'Tanggal izin mulai dan kembali wajib ditentukan.'
    return
  }
  if (!formData.value.penjemput) {
    formError.value = 'Nama penjemput atau hubungan keluarga wajib diisi.'
    return
  }
  if (!formData.value.alasan) {
    formError.value = 'Alasan izin santri wajib diisi secara lengkap.'
    return
  }

  formSubmitting.value = true
  try {
    if (isEditing.value) {
      await absensiService.updatePerizinan(formData.value.id, formData.value)
      showNotification('Surat perizinan santri berhasil diperbarui.')
    } else {
      await absensiService.createPerizinan(formData.value)
      showNotification('Surat perizinan santri baru berhasil diterbitkan.')
    }
    viewMode.value = 'list'
    await loadPerizinan()
  } catch (err) {
    console.error('Gagal menyimpan perizinan:', err)
    formError.value = 'Terjadi kesalahan sistem saat menyimpan data surat izin.'
  } finally {
    formSubmitting.value = false
  }
}

// Konfirmasi Santri Kembali ke Pesantren
const handleKonfirmasiKembali = async (item) => {
  try {
    await absensiService.updatePerizinan(item.id, {
      status: 'KEMBALI',
      keterangan: 'Kembali ke pesantren pada tanggal 18 Nov 2026 dan divalidasi pos keamanan.',
    })
    showNotification(`Santri ${item.nama_santri} telah dikonfirmasi KEMBALI ke pondok.`)
    await loadPerizinan()
  } catch (err) {
    console.error('Gagal konfirmasi kembali:', err)
  }
}

// Setujui Permohonan Izin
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

// Hapus Surat Izin
const handleDelete = async (item) => {
  if (confirm(`Yakin ingin menghapus surat izin nomor ${item.nomor_surat} untuk santri ${item.nama_santri}?`)) {
    try {
      await absensiService.deletePerizinan(item.id)
      showNotification('Surat perizinan santri berhasil dihapus.')
      await loadPerizinan()
    } catch (err) {
      console.error('Gagal menghapus perizinan:', err)
    }
  }
}

// Buka Halaman Cetak Pratinjau Dokumen
const handleOpenPrint = (item) => {
  printItem.value = item
  viewMode.value = 'print'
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
    <!-- ========================================== -->
    <!-- MODE 1: FORMULIR INPUT / EDIT (NON-POPUP) -->
    <!-- ========================================== -->
    <template v-if="viewMode === 'create' || viewMode === 'edit'">
      <!-- Breadcrumb Navigasi -->
      <div class="flex items-center justify-between gap-3">
        <BaseButton
          variant="ghost"
          size="sm"
          class="gap-1.5 -ml-2 text-xs text-base-content/70 hover:text-base-content"
          @click="handleCancelForm"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Kembali ke Daftar Perizinan</span>
        </BaseButton>

        <div class="flex items-center gap-2">
          <BaseButton
            variant="ghost"
            size="sm"
            @click="handleCancelForm"
          >
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            class="gap-1.5"
            :loading="formSubmitting"
            @click="handleSubmitForm"
          >
            <Save class="w-4 h-4" />
            <span>{{ isEditing ? 'Simpan Perubahan' : 'Terbitkan Surat Izin' }}</span>
          </BaseButton>
        </div>
      </div>

      <!-- Main Form Card -->
      <BaseCard class="p-4 sm:p-6 border border-base-200 shadow-sm">
        <div class="border-b border-base-200 pb-4 mb-5">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <FileCheck2 class="w-5 h-5" />
            </div>
            <div>
              <h2 class="text-base sm:text-lg font-bold text-base-content">
                {{ isEditing ? 'Ubah Rincian Surat Perizinan Santri' : 'Terbitkan Surat Izin Santri Baru' }}
              </h2>
              <p class="text-xs text-base-content/60 mt-0.5">
                Surat izin keluar resmi pondok pesantren terhubung langsung dengan data santri Buku Induk.
              </p>
            </div>
          </div>
        </div>

        <!-- Alert Error Form -->
        <div
          v-if="formError"
          class="alert alert-error text-white text-xs py-2.5 px-4 rounded-xl mb-5 shadow-sm flex items-center gap-2"
          role="alert"
        >
          <AlertCircle class="w-4 h-4 shrink-0" />
          <span>{{ formError }}</span>
        </div>

        <form class="space-y-6" @submit.prevent="handleSubmitForm">
          <!-- SEKSI 1: PILIH SANTRI DARI BUKU INDUK -->
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="w-5 h-5 rounded-full bg-primary/20 text-primary text-[11px] font-bold flex items-center justify-center">1</span>
              <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/80">Pilih Santri (Buku Induk)</h3>
            </div>

            <div>
              <BaseSelect
                :model-value="formData.santri_id"
                label="Nama Santri & Nomor Induk (Buku Induk)"
                :options="studentSelectOptions"
                :disabled="isEditing"
                required
                searchable
                search-placeholder="Ketik nama santri atau NIS..."
                placeholder="-- Pilih nama santri dari daftar Buku Induk --"
                @update:model-value="handleSelectStudentById"
              />
            </div>

            <!-- Kartu Preview Santri Terpilih -->
            <div
              v-if="formData.nama_santri"
              class="p-4 rounded-2xl bg-base-200/50 border border-base-300/80 transition-all text-xs"
            >
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">
                    {{ formData.nama_santri.charAt(0) }}
                  </div>
                  <div>
                    <div class="font-bold text-sm text-base-content">{{ formData.nama_santri }}</div>
                    <div class="text-[11px] text-base-content/60 font-mono mt-0.5">NIS: {{ formData.nomor_induk }}</div>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-2 text-[11px]">
                  <span class="px-2.5 py-1 rounded-lg bg-base-100 border border-base-200 font-medium">
                    Kelas: <strong>{{ formData.kelas_madin || 'Sifir Awal' }}</strong>
                  </span>
                  <span class="px-2.5 py-1 rounded-lg bg-base-100 border border-base-200 font-medium">
                    Kamar: <strong>{{ formData.kamar_pondok || 'Asrama Santri' }}</strong>
                  </span>
                  <span
                    class="px-2.5 py-1 rounded-lg font-bold"
                    :class="formData.jenis_kelamin === 'P' ? 'bg-pink-100 text-pink-700 dark:bg-pink-950/40' : 'bg-blue-100 text-blue-700 dark:bg-blue-950/40'"
                  >
                    {{ formData.jenis_kelamin === 'P' ? 'Santri Putri (PI)' : 'Santri Putra (PA)' }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- SEKSI 2: INFORMASI PERIZINAN & JADWAL -->
          <div class="space-y-3 pt-2">
            <div class="flex items-center gap-2">
              <span class="w-5 h-5 rounded-full bg-primary/20 text-primary text-[11px] font-bold flex items-center justify-center">2</span>
              <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/80">Informasi Izin & Jadwal</h3>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label for="input-jenis-izin" class="block text-xs font-semibold text-base-content mb-1.5">
                  Jenis Izin <span class="text-rose-500">*</span>
                </label>
                <select
                  id="input-jenis-izin"
                  v-model="formData.jenis_izin"
                  class="select select-bordered select-sm w-full bg-base-100 rounded-xl text-xs"
                >
                  <option v-for="opt in jenisIzinOptions" :key="opt" :value="opt">{{ opt }}</option>
                </select>
              </div>

              <div>
                <label for="input-tanggal-mulai" class="block text-xs font-semibold text-base-content mb-1.5">
                  Mulai Tanggal Keluar <span class="text-rose-500">*</span>
                </label>
                <input
                  id="input-tanggal-mulai"
                  v-model="formData.tanggal_mulai"
                  type="date"
                  class="input input-bordered input-sm w-full bg-base-100 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label for="input-tanggal-kembali" class="block text-xs font-semibold text-base-content mb-1.5">
                  Wajib Kembali Pesantren <span class="text-rose-500">*</span>
                </label>
                <input
                  id="input-tanggal-kembali"
                  v-model="formData.tanggal_kembali"
                  type="date"
                  class="input input-bordered input-sm w-full bg-base-100 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

            <div v-if="computedDurasiHari > 0" class="text-xs text-base-content/70 flex items-center gap-2 pt-0.5">
              <Clock class="w-3.5 h-3.5 text-primary" />
              <span>Estimasi masa izin berlaku: <strong class="text-primary font-bold">{{ computedDurasiHari }} Hari</strong></span>
            </div>
          </div>

          <!-- SEKSI 3: DATA PENJEMPUT / WALI -->
          <div class="space-y-3 pt-2">
            <div class="flex items-center gap-2">
              <span class="w-5 h-5 rounded-full bg-primary/20 text-primary text-[11px] font-bold flex items-center justify-center">3</span>
              <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/80">Data Penjemput / Wali Santri</h3>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label for="input-penjemput" class="block text-xs font-semibold text-base-content mb-1.5">
                  Nama Penjemput & Hubungan Keluarga <span class="text-rose-500">*</span>
                </label>
                <input
                  id="input-penjemput"
                  v-model="formData.penjemput"
                  type="text"
                  placeholder="Contoh: Bapak Joko Susilo (Ayah Kandung)"
                  class="input input-bordered input-sm w-full bg-base-100 rounded-xl text-xs"
                />
              </div>

              <div>
                <label for="input-hp-penjemput" class="block text-xs font-semibold text-base-content mb-1.5">
                  Nomor WhatsApp / HP Penjemput <span class="text-rose-500">*</span>
                </label>
                <input
                  id="input-hp-penjemput"
                  v-model="formData.no_hp_wali"
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  class="input input-bordered input-sm w-full bg-base-100 rounded-xl text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <!-- SEKSI 4: ALASAN & KETERANGAN IZIN -->
          <div class="space-y-3 pt-2">
            <div class="flex items-center gap-2">
              <span class="w-5 h-5 rounded-full bg-primary/20 text-primary text-[11px] font-bold flex items-center justify-center">4</span>
              <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/80">Alasan & Keperluan Izin</h3>
            </div>

            <div>
              <label for="input-alasan-izin" class="block text-xs font-semibold text-base-content mb-1.5">
                Keterangan Keperluan Lengkap <span class="text-rose-500">*</span>
              </label>
              <textarea
                id="input-alasan-izin"
                v-model="formData.alasan"
                rows="3"
                placeholder="Tuliskan keterangan detail keperluan izin santri (misal: acara pernikahan keluarga, kontrol kesehatan ke dokter spesialis, dll)..."
                class="textarea textarea-bordered textarea-sm w-full bg-base-100 rounded-xl text-xs"
              ></textarea>
            </div>
          </div>

          <!-- Form Buttons Bar -->
          <div class="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-4 border-t border-base-200">
            <BaseButton
              type="button"
              variant="ghost"
              size="sm"
              class="w-full sm:w-auto"
              @click="handleCancelForm"
            >
              Batalkan
            </BaseButton>
            <BaseButton
              type="submit"
              variant="primary"
              size="sm"
              class="w-full sm:w-auto gap-1.5"
              :loading="formSubmitting"
            >
              <Save class="w-4 h-4" />
              <span>{{ isEditing ? 'Simpan Pembaruan Izin' : 'Terbitkan Surat Izin Sekarang' }}</span>
            </BaseButton>
          </div>
        </form>
      </BaseCard>
    </template>

    <!-- ========================================== -->
    <!-- MODE 2: PRATINJAU CETAK DOKUMEN (NON-POPUP) -->
    <!-- ========================================== -->
    <template v-else-if="viewMode === 'print' && printItem">
      <div class="flex items-center justify-between gap-3 print:hidden">
        <BaseButton
          variant="ghost"
          size="sm"
          class="gap-1.5 -ml-2 text-xs text-base-content/70 hover:text-base-content"
          @click="viewMode = 'list'"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Kembali ke Daftar Surat</span>
        </BaseButton>

        <div class="flex items-center gap-2">
          <BaseButton
            variant="outline"
            size="sm"
            @click="viewMode = 'list'"
          >
            Tutup Pratinjau
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            class="gap-1.5 shadow-sm"
            @click="handlePrint"
          >
            <Printer class="w-4 h-4" />
            <span>Cetak Dokumen Resmi</span>
          </BaseButton>
        </div>
      </div>

      <!-- Printable Surat Izin Document -->
      <div class="max-w-3xl mx-auto p-6 sm:p-10 bg-white text-slate-900 rounded-2xl border border-slate-300 shadow-lg text-xs font-sans print:border-none print:shadow-none print:p-0">
        <!-- Kop Surat Resmi -->
        <div class="text-center pb-4 border-b-2 border-slate-900 space-y-1">
          <h2 class="text-lg font-black tracking-wider uppercase text-slate-900">
            Pondok Pesantren Qomaruddin
          </h2>
          <p class="text-xs text-slate-700">
            Sampurnan, Bungah, Kabupaten Gresik, Jawa Timur 61152
          </p>
          <p class="text-[11px] font-semibold text-slate-600">
            Departemen Keamanan, Ketertiban & Pengasuhan Santri Terpadu
          </p>
        </div>

        <!-- Judul & Nomor Surat -->
        <div class="text-center py-5 space-y-1">
          <h3 class="font-black text-sm uppercase tracking-widest underline decoration-2">
            Surat Izin Keluar Pondok (SIP)
          </h3>
          <p class="font-mono text-xs font-bold text-slate-800">
            Nomor: {{ printItem.nomor_surat }}
          </p>
        </div>

        <!-- Pembuka -->
        <p class="leading-relaxed text-xs text-slate-800 mb-4">
          Dengan ini Pengurus Keamanan Pondok Pesantren Qomaruddin menerangkan bahwa santri yang tercantum di bawah ini telah diberikan izin resmi meninggalkan lingkungan pesantren:
        </p>

        <!-- Tabel Rincian Data Santri & Izin -->
        <div class="rounded-xl border border-slate-300 p-4 space-y-2.5 mb-5 bg-slate-50/60">
          <div class="grid grid-cols-3">
            <span class="text-slate-600 font-medium">Nama Lengkap Santri</span>
            <span class="col-span-2 font-bold text-slate-900">: {{ printItem.nama_santri }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-600 font-medium">Nomor Induk Santri (NIS)</span>
            <span class="col-span-2 font-mono font-bold text-slate-900">: {{ printItem.nomor_induk }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-600 font-medium">Kelas Madin / Kamar</span>
            <span class="col-span-2">: {{ printItem.kelas_madin }} • {{ printItem.kamar_pondok }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-600 font-medium">Keperluan / Jenis Izin</span>
            <span class="col-span-2 font-semibold text-slate-900">: {{ printItem.jenis_izin }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-600 font-medium">Alasan Izin Lengkap</span>
            <span class="col-span-2 italic text-slate-800">: "{{ printItem.alasan }}"</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-600 font-medium">Masa Berlaku Izin</span>
            <span class="col-span-2 font-mono font-bold text-emerald-800">: {{ printItem.tanggal_mulai }} s/d {{ printItem.tanggal_kembali }}</span>
          </div>
          <div class="grid grid-cols-3">
            <span class="text-slate-600 font-medium">Penjemput / Wali</span>
            <span class="col-span-2 font-semibold">: {{ printItem.penjemput }} (No. HP: {{ printItem.no_hp_wali || '-' }})</span>
          </div>
        </div>

        <!-- Ketentuan Keamanan -->
        <div class="p-3 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 space-y-1 mb-6">
          <div class="font-bold flex items-center gap-1.5">
            <ShieldCheck class="w-3.5 h-3.5 text-amber-700" />
            <span>Tata Tertib & Ketentuan Perizinan Pesantren:</span>
          </div>
          <ol class="list-decimal list-inside space-y-0.5 text-slate-700 pl-1">
            <li>Surat izin ini wajib ditunjukkan dan dicap di pos keamanan gerbang utama saat keluar.</li>
            <li>Santri wajib kembali ke pesantren sebelum batas waktu yang ditentukan.</li>
            <li>Keterlambatan kembali tanpa konfirmasi darurat wali santri akan dikenakan sanksi kedisiplinan.</li>
          </ol>
        </div>

        <!-- Kolom Tanda Tangan -->
        <div class="pt-6 grid grid-cols-2 text-center text-xs text-slate-800">
          <div>
            <p>Wali Santri / Penjemput,</p>
            <div class="h-16"></div>
            <p class="font-bold underline">({{ printItem.penjemput }})</p>
          </div>
          <div>
            <p>Bungah, 18 November 2026<br />Bagian Keamanan Pesantren,</p>
            <div class="h-16"></div>
            <p class="font-bold underline">(Ustadz Zainal Abidin, S.Ag.)</p>
          </div>
        </div>
      </div>
    </template>

    <!-- ========================================== -->
    <!-- MODE 3: DAFTAR PERIZINAN UTAMA (TABEL & KARTU) -->
    <!-- ========================================== -->
    <template v-else>
      <!-- Header Title & Action -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <span>Perizinan & Keluar Masuk Santri</span>
          </h1>
          <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
            Penerbitan surat izin kepulangan resmi, dispensasi rawat inap, dan konfirmasi kembali.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton
            variant="primary"
            size="sm"
            class="gap-1.5 shadow-sm"
            @click="handleOpenAdd"
          >
            <Plus class="w-4 h-4" />
            <span>Buat Surat Izin Baru</span>
          </BaseButton>
        </div>
      </div>

      <!-- Alert / Toast Notification -->
      <div
        v-if="notification"
        class="alert alert-success text-white rounded-xl text-xs font-medium shadow-md transition-all flex items-center gap-2"
        role="status"
      >
        <CheckCircle2 class="w-4 h-4 shrink-0" />
        <span>{{ notification }}</span>
      </div>

      <!-- Status KPI Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-3.5 rounded-xl border border-base-200 bg-base-100 flex items-center justify-between shadow-2xs">
          <div>
            <div class="text-[11px] font-medium text-base-content/70">Total Surat Izin</div>
            <div class="text-2xl font-black text-base-content">{{ counts.total }}</div>
          </div>
          <div class="w-8 h-8 rounded-lg bg-base-200 flex items-center justify-center text-base-content/70">
            <FileCheck2 class="w-4 h-4" />
          </div>
        </div>

        <div class="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between shadow-2xs">
          <div>
            <div class="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">Izin Aktif / Di Luar</div>
            <div class="text-2xl font-black text-emerald-700 dark:text-emerald-400">{{ counts.disetujui }}</div>
          </div>
          <div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-600">
            <UserCheck class="w-4 h-4" />
          </div>
        </div>

        <div class="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 flex items-center justify-between shadow-2xs">
          <div>
            <div class="text-[11px] font-medium text-amber-800 dark:text-amber-300">Menunggu Validasi</div>
            <div class="text-2xl font-black text-amber-700 dark:text-amber-400">{{ counts.menunggu }}</div>
          </div>
          <div class="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-amber-600">
            <Clock class="w-4 h-4" />
          </div>
        </div>

        <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 dark:bg-slate-900/20 flex items-center justify-between shadow-2xs">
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
      <BaseCard class="p-3 sm:p-4 border border-base-200 shadow-2xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <!-- Search Input -->
          <div class="relative w-full sm:w-72">
            <label for="search-input-izin" class="sr-only">Cari surat izin atau santri</label>
            <Search class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" aria-hidden="true" />
            <input
              id="search-input-izin"
              v-model="searchQuery"
              type="text"
              placeholder="Cari surat / nama / penjemput..."
              class="input input-bordered input-sm w-full pl-9 bg-base-100 rounded-lg text-xs"
            />
          </div>

          <!-- Status & Filter Dropdowns -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- Status Tab Buttons -->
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

            <!-- Jenis Izin Filter Dropdown -->
            <label for="filter-jenis-perizinan" class="sr-only">Filter Berdasarkan Jenis Izin</label>
            <select
              id="filter-jenis-perizinan"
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
      <div v-if="loadError" class="alert alert-error text-xs sm:text-sm rounded-xl" role="alert">
        <span>{{ loadError }}</span>
        <BaseButton variant="outline" size="sm" @click="loadPerizinan">Muat Ulang</BaseButton>
      </div>

      <!-- DESKTOP TABLE VIEW (hidden on mobile, zero space kosong with BaseActionMenu) -->
      <div class="hidden md:block">
        <BaseCard class="border border-base-200 overflow-hidden shadow-2xs">
          <div class="overflow-x-auto">
            <table class="table table-sm w-full">
              <thead>
                <tr class="bg-base-200/50 text-base-content/75 text-xs border-b border-base-200">
                  <th class="w-32 py-3">No. Surat</th>
                  <th class="py-3">Data Santri</th>
                  <th class="py-3">Jenis Izin & Alasan</th>
                  <th class="py-3">Jadwal Izin</th>
                  <th class="py-3">Penjemput / Wali</th>
                  <th class="text-center w-28 py-3">Status</th>
                  <th class="text-center w-24 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                <!-- Loading State -->
                <tr v-if="loading">
                  <td colspan="7" class="text-center py-10 text-base-content/60">
                    <span class="loading loading-spinner loading-md text-primary"></span>
                    <p class="mt-2 text-xs">Memuat arsip perizinan santri...</p>
                  </td>
                </tr>

                <!-- Empty State -->
                <tr v-else-if="filteredList.length === 0">
                  <td colspan="7" class="text-center py-10 text-base-content/60">
                    <FileCheck2 class="w-10 h-10 mx-auto text-base-content/30 mb-2" />
                    <p class="text-sm font-semibold">Tidak ada data surat izin</p>
                    <p class="text-xs text-base-content/50 mt-1">Coba sesuaikan kata kunci pencarian atau tab status.</p>
                  </td>
                </tr>

                <!-- Data Rows -->
                <tr
                  v-for="item in filteredList"
                  :key="item.id"
                  class="hover:bg-base-200/40 transition-colors border-b border-base-200 text-xs"
                >
                  <!-- No Surat -->
                  <td class="align-middle">
                    <span class="font-mono font-bold text-xs text-primary">
                      {{ item.nomor_surat }}
                    </span>
                  </td>

                  <!-- Santri Info -->
                  <td class="align-middle">
                    <div class="font-bold text-sm text-base-content">{{ item.nama_santri }}</div>
                    <div class="text-[11px] text-base-content/60 flex items-center gap-1.5 mt-0.5">
                      <span class="font-mono">NIS: {{ item.nomor_induk }}</span>
                      <span>•</span>
                      <span>{{ item.kelas_madin }}</span>
                    </div>
                  </td>

                  <!-- Jenis & Alasan -->
                  <td class="align-middle">
                    <div class="font-semibold text-base-content">{{ item.jenis_izin }}</div>
                    <div class="text-[11px] text-base-content/70 mt-0.5 italic truncate max-w-xs">
                      "{{ item.alasan }}"
                    </div>
                  </td>

                  <!-- Jadwal Izin -->
                  <td class="align-middle">
                    <div class="flex items-center gap-1 font-mono text-xs text-base-content/85">
                      <Calendar class="w-3.5 h-3.5 text-primary" />
                      <span>{{ item.tanggal_mulai }}</span>
                    </div>
                    <div class="text-[10px] text-base-content/60 mt-0.5">
                      s/d <strong class="text-base-content/80">{{ item.tanggal_kembali }}</strong>
                    </div>
                  </td>

                  <!-- Penjemput & Kontak -->
                  <td class="align-middle">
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
                  <td class="text-center align-middle">
                    <BaseBadge :variant="getStatusBadgeVariant(item.status)" size="sm">
                      {{ item.status }}
                    </BaseBadge>
                  </td>

                  <!-- Aksi: Teleport BaseActionMenu (Bebas dari space kosong & layout shift) -->
                  <td class="text-center align-middle">
                    <BaseActionMenu label="Aksi">
                      <template #header>
                        <div class="font-bold text-sm text-base-content">{{ item.nama_santri }}</div>
                        <div class="text-[11px] text-base-content/60 font-mono">{{ item.nomor_surat }} • {{ item.jenis_izin }}</div>
                      </template>

                      <template #default="{ close }">
                        <!-- Konfirmasi Kembali (if DISETUJUI) -->
                        <button
                          v-if="item.status === 'DISETUJUI'"
                          type="button"
                          class="w-full text-emerald-600 font-semibold flex items-center gap-2 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-xl px-3 py-2 text-left"
                          @click="handleKonfirmasiKembali(item); close()"
                        >
                          <UserCheck class="w-4 h-4 shrink-0" />
                          <span>Konfirmasi Kembali</span>
                        </button>

                        <!-- Setujui (if MENUNGGU) -->
                        <button
                          v-if="item.status === 'MENUNGGU'"
                          type="button"
                          class="w-full text-primary font-semibold flex items-center gap-2 hover:bg-primary/10 rounded-xl px-3 py-2 text-left"
                          @click="handleApprove(item); close()"
                        >
                          <CheckCircle2 class="w-4 h-4 shrink-0" />
                          <span>Setujui Permohonan</span>
                        </button>

                        <!-- Cetak Surat Izin -->
                        <button
                          type="button"
                          class="w-full text-base-content flex items-center gap-2 hover:bg-base-200 rounded-xl px-3 py-2 text-left"
                          @click="handleOpenPrint(item); close()"
                        >
                          <Printer class="w-4 h-4 text-base-content/70 shrink-0" />
                          <span>Cetak Surat Izin</span>
                        </button>

                        <!-- Edit -->
                        <button
                          type="button"
                          class="w-full text-base-content flex items-center gap-2 hover:bg-base-200 rounded-xl px-3 py-2 text-left"
                          @click="handleOpenEdit(item); close()"
                        >
                          <Edit class="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Edit Surat</span>
                        </button>

                        <div class="divider my-0.5"></div>

                        <!-- Hapus -->
                        <button
                          type="button"
                          class="w-full text-rose-600 flex items-center gap-2 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl px-3 py-2 text-left"
                          @click="handleDelete(item); close()"
                        >
                          <Trash2 class="w-4 h-4 shrink-0" />
                          <span>Hapus Surat</span>
                        </button>
                      </template>
                    </BaseActionMenu>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </BaseCard>
      </div>

      <!-- MOBILE CARD VIEW (md:hidden: Desain responsif khusus mobile tanpa ruang kosong) -->
      <div class="md:hidden space-y-3">
        <!-- Loading State Mobile -->
        <div v-if="loading" class="text-center py-10 text-base-content/60">
          <span class="loading loading-spinner loading-md text-primary"></span>
          <p class="mt-2 text-xs">Memuat arsip perizinan...</p>
        </div>

        <!-- Empty State Mobile -->
        <BaseCard v-else-if="filteredList.length === 0" class="p-8 text-center border border-base-200">
          <FileCheck2 class="w-10 h-10 mx-auto text-base-content/30 mb-2" />
          <p class="text-sm font-semibold">Tidak ada data surat izin</p>
          <p class="text-xs text-base-content/50 mt-1">Coba sesuaikan kata kunci pencarian.</p>
        </BaseCard>

        <!-- List of Mobile Cards -->
        <BaseCard
          v-for="item in filteredList"
          :key="item.id"
          class="p-4 border border-base-200 shadow-2xs space-y-3 text-xs"
        >
          <!-- Top Row: No Surat & Status Badge -->
          <div class="flex items-center justify-between gap-2 border-b border-base-200 pb-2.5">
            <span class="font-mono font-bold text-xs text-primary">
              {{ item.nomor_surat }}
            </span>
            <BaseBadge :variant="getStatusBadgeVariant(item.status)" size="sm">
              {{ item.status }}
            </BaseBadge>
          </div>

          <!-- Santri Info -->
          <div>
            <div class="font-bold text-base text-base-content">{{ item.nama_santri }}</div>
            <div class="text-[11px] text-base-content/60 flex items-center gap-1.5 mt-0.5">
              <span class="font-mono">NIS: {{ item.nomor_induk }}</span>
              <span>•</span>
              <span>{{ item.kelas_madin }}</span>
            </div>
          </div>

          <!-- Jenis Izin & Alasan -->
          <div class="p-2.5 rounded-xl bg-base-200/50 border border-base-200">
            <div class="font-semibold text-base-content">{{ item.jenis_izin }}</div>
            <div class="text-[11px] text-base-content/70 mt-0.5 italic">
              "{{ item.alasan }}"
            </div>
          </div>

          <!-- Jadwal & Penjemput -->
          <div class="grid grid-cols-2 gap-2 text-[11px]">
            <div class="space-y-0.5">
              <span class="text-base-content/60">Masa Izin:</span>
              <div class="font-mono font-medium text-base-content/85">
                {{ item.tanggal_mulai }} s/d {{ item.tanggal_kembali }}
              </div>
            </div>

            <div class="space-y-0.5">
              <span class="text-base-content/60">Penjemput:</span>
              <div class="font-medium text-base-content truncate">
                {{ item.penjemput }}
              </div>
              <div v-if="item.no_hp_wali" class="text-primary font-mono text-[10px]">
                {{ item.no_hp_wali }}
              </div>
            </div>
          </div>

          <!-- Bottom Action Buttons for Mobile -->
          <div class="flex items-center justify-end gap-2 pt-2 border-t border-base-200">
            <BaseActionMenu label="Opsi Aksi">
              <template #header>
                <div class="font-bold text-sm text-base-content">{{ item.nama_santri }}</div>
                <div class="text-[11px] text-base-content/60 font-mono">{{ item.nomor_surat }} • {{ item.jenis_izin }}</div>
              </template>

              <template #default="{ close }">
                <button
                  v-if="item.status === 'DISETUJUI'"
                  type="button"
                  class="w-full text-emerald-600 font-semibold flex items-center gap-2.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl px-4 py-3 text-sm text-left"
                  @click="handleKonfirmasiKembali(item); close()"
                >
                  <UserCheck class="w-5 h-5" />
                  <span>Konfirmasi Santri Kembali</span>
                </button>

                <button
                  v-if="item.status === 'MENUNGGU'"
                  type="button"
                  class="w-full text-primary font-semibold flex items-center gap-2.5 bg-primary/10 rounded-xl px-4 py-3 text-sm text-left"
                  @click="handleApprove(item); close()"
                >
                  <CheckCircle2 class="w-5 h-5" />
                  <span>Setujui Permohonan Izin</span>
                </button>

                <button
                  type="button"
                  class="w-full text-base-content flex items-center gap-2.5 hover:bg-base-200 rounded-xl px-4 py-3 text-sm text-left"
                  @click="handleOpenPrint(item); close()"
                >
                  <Printer class="w-5 h-5 text-base-content/70" />
                  <span>Cetak Dokumen Surat Izin</span>
                </button>

                <button
                  type="button"
                  class="w-full text-base-content flex items-center gap-2.5 hover:bg-base-200 rounded-xl px-4 py-3 text-sm text-left"
                  @click="handleOpenEdit(item); close()"
                >
                  <Edit class="w-5 h-5 text-amber-600" />
                  <span>Edit Rincian Surat</span>
                </button>

                <button
                  type="button"
                  class="w-full text-rose-600 flex items-center gap-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl px-4 py-3 text-sm text-left"
                  @click="handleDelete(item); close()"
                >
                  <Trash2 class="w-5 h-5" />
                  <span>Hapus Surat Izin</span>
                </button>
              </template>
            </BaseActionMenu>
          </div>
        </BaseCard>
      </div>
    </template>
  </div>
</template>
