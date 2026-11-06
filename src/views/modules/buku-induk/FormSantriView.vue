<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { bukuIndukService } from '@/services/bukuIndukService'
import {
  BaseCard,
  BaseButton,
  BaseInput,
  BaseSelect,
  BaseBadge,
} from '@/components/base'
import {
  ArrowLeft,
  ArrowRight,
  Save,
  CheckCircle2,
  AlertCircle,
  User,
  MapPin,
  Users,
  GraduationCap,
  FileText,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => Boolean(route.params.id))
const activeTab = ref('identitas') // 'identitas' | 'alamat' | 'wali' | 'akademik'
const loading = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const successToast = ref('')

const form = reactive({
  id: '',
  nomor_induk: '',
  nisn: '',
  nik: '',
  nomor_kk: '',
  nama_lengkap: '',
  jenis_kelamin: 'L',
  tempat_lahir: 'Gresik',
  tanggal_lahir: '',
  anak_ke: 1,
  riwayat_sakit: 'Tidak ada',
  foto_santri: '',

  // Alamat Lengkap
  alamat: '',
  rt: '001',
  rw: '001',
  dusun: '',
  desa: '',
  kecamatan: '',
  kabupaten: 'Gresik',
  provinsi: 'Jawa Timur',
  kode_pos: '61152',

  // Data Orang Tua / Wali
  nama_ayah: '',
  nik_ayah: '',
  tempat_lahir_ayah: '',
  tanggal_lahir_ayah: '',
  pekerjaan_ayah: 'Wiraswasta',
  pendidikan_ayah: 'SLTA / Sederajat',

  nama_ibu: '',
  nik_ibu: '',
  tempat_lahir_ibu: '',
  tanggal_lahir_ibu: '',
  pekerjaan_ibu: 'Ibu Rumah Tangga',
  pendidikan_ibu: 'SLTA / Sederajat',

  nama_wali: '',
  telepon_wali: '',
  email_wali: '',

  // Akademik & Asal
  sekolah_asal: '',
  tahun_lulus: '2026',
  sekolah_tujuan: 'MTs Assa\'adah II',
  kelas_madin: 'Sifir Awal A PA',
  kelas_rombel: 'Sifir Awal A PA',
  kelompok_belajar: 'Kelompok Sifir Awal (Tahsin & Pegon)',
  status_mondok: 'Mondok (Santri Mukim)',
  kamar_pondok: 'Komplek Al-Fattah / Kamar A.01',
  tahun_masuk: '2026',
  status: 'AKTIF',
})

// Options
const genderOptions = [
  { label: 'Laki-laki', value: 'L' },
  { label: 'Perempuan', value: 'P' },
]

const statusOptions = [
  { label: 'Aktif', value: 'AKTIF' },
  { label: 'Mutasi', value: 'MUTASI' },
  { label: 'Lulus', value: 'LULUS' },
]

const kelasMadinOptions = [
  { label: 'Sifir Awal A PA (Putra)', value: 'Sifir Awal A PA' },
  { label: 'Sifir Awal B PI (Putri)', value: 'Sifir Awal B PI' },
  { label: 'Sifir Tsani PA (Putra)', value: 'Sifir Tsani PA' },
  { label: 'Sifir Tsani PI (Putri)', value: 'Sifir Tsani PI' },
  { label: '1 Ula A PA (Putra)', value: '1 Ula A PA' },
  { label: '1 Ula B PI (Putri)', value: '1 Ula B PI' },
  { label: '2 Ula PA (Putra)', value: '2 Ula PA' },
  { label: '2 Ula PI (Putri)', value: '2 Ula PI' },
  { label: '1 Wustho PA (Putra)', value: '1 Wustho PA' },
  { label: '1 Wustho PI (Putri)', value: '1 Wustho PI' },
  { label: '2 Wustho PA (Putra)', value: '2 Wustho PA' },
  { label: '1 Ulya (Aliyah - Campur)', value: '1 Ulya (Aliyah)' },
]

const statusMondokOptions = [
  { label: 'Mondok (Santri Mukim)', value: 'Mondok (Santri Mukim)' },
  { label: 'Non-Mondok (Santri Kalong)', value: 'Non-Mondok (Santri Kalong)' },
]

const kelompokOptions = [
  { label: 'Kelompok Sifir Awal (Tahsin & Pegon)', value: 'Kelompok Sifir Awal (Tahsin & Pegon)' },
  { label: 'Kelompok Sifir Tsani (I\'dadiyah)', value: 'Kelompok Sifir Tsani (I\'dadiyah)' },
  { label: 'Halaqah Kitab Safinatun Najah', value: 'Halaqah Kitab Safinatun Najah' },
  { label: 'Halaqah Kitab Fathul Qorib', value: 'Halaqah Kitab Fathul Qorib' },
  { label: 'Halaqah Kitab Jurumiyah', value: 'Halaqah Kitab Jurumiyah' },
  { label: 'Halaqah Kitab Al-Imrithi', value: 'Halaqah Kitab Al-Imrithi' },
  { label: 'Halaqah Kitab Ta\'limul Muta\'allim', value: 'Halaqah Kitab Ta\'limul Muta\'allim' },
  { label: 'Halaqah Tahfidz Al-Qur\'an Juz 1-5', value: 'Halaqah Tahfidz Al-Qur\'an Juz 1-5' },
]

const pekerjaanOptions = [
  { label: 'PNS / TNI / Polri', value: 'PNS' },
  { label: 'Karyawan Swasta', value: 'Karyawan Swasta' },
  { label: 'Wiraswasta / Pedagang', value: 'Wiraswasta' },
  { label: 'Petani / Peternak', value: 'Petani' },
  { label: 'Buruh', value: 'Buruh' },
  { label: 'Guru / Dosen', value: 'Guru' },
  { label: 'Ibu Rumah Tangga', value: 'Ibu Rumah Tangga' },
  { label: 'Lainnya / Tidak Bekerja', value: 'Lainnya' },
]

const pendidikanOptions = [
  { label: 'SD / MI', value: 'SD' },
  { label: 'SMP / MTs', value: 'SMP' },
  { label: 'SMA / SMK / MA', value: 'SLTA / Sederajat' },
  { label: 'Diploma (D1-D4)', value: 'Diploma' },
  { label: 'Sarjana (S1)', value: 'S1' },
  { label: 'Magister (S2)', value: 'S2' },
  { label: 'Doktor (S3)', value: 'S3' },
  { label: 'Pesantren Salaf', value: 'Pesantren' },
]

// Tab Configuration
const tabs = [
  { id: 'identitas', label: '1. Identitas Santri', icon: User },
  { id: 'alamat', label: '2. Alamat Domisili', icon: MapPin },
  { id: 'wali', label: '3. Orang Tua & Wali', icon: Users },
  { id: 'akademik', label: '4. Akademik & Asal', icon: GraduationCap },
]

// Tab navigation helpers
const currentTabIndex = computed(() => tabs.findIndex((t) => t.id === activeTab.value))
const hasPrevTab = computed(() => currentTabIndex.value > 0)
const hasNextTab = computed(() => currentTabIndex.value < tabs.length - 1)

const goToPrevTab = () => {
  if (hasPrevTab.value) {
    activeTab.value = tabs[currentTabIndex.value - 1].id
    window.scrollTo({ top: 120, behavior: 'smooth' })
  }
}

const goToNextTab = () => {
  if (hasNextTab.value) {
    activeTab.value = tabs[currentTabIndex.value + 1].id
    window.scrollTo({ top: 120, behavior: 'smooth' })
  }
}

// Load existing data if edit mode
const loadExistingData = async () => {
  if (!isEdit.value) return
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await bukuIndukService.getById(route.params.id)
    if (res.data) {
      Object.assign(form, res.data)
    }
  } catch (err) {
    errorMessage.value = err.message || 'Gagal memuat data santri untuk diedit.'
  } finally {
    loading.value = false
  }
}

// Submit handler
const handleSubmit = async () => {
  errorMessage.value = ''

  if (!form.nama_lengkap.trim()) {
    errorMessage.value = 'Nama lengkap santri wajib diisi.'
    activeTab.value = 'identitas'
    return
  }

  isSubmitting.value = true
  try {
    if (isEdit.value) {
      await bukuIndukService.update(route.params.id, form)
      successToast.value = 'Data santri berhasil diperbarui!'
      setTimeout(() => {
        router.push(`/modules/buku-induk/data-pokok/detail/${route.params.id}`)
      }, 700)
    } else {
      const res = await bukuIndukService.create(form)
      successToast.value = 'Santri baru berhasil ditambahkan ke Buku Induk!'
      setTimeout(() => {
        const newId = res.data?.id
        if (newId) {
          router.push(`/modules/buku-induk/data-pokok/detail/${newId}`)
        } else {
          router.push('/modules/buku-induk/data-pokok/list')
        }
      }, 700)
    }
  } catch (err) {
    errorMessage.value = err.message || 'Gagal menyimpan data santri.'
  } finally {
    isSubmitting.value = false
  }
}

const handleCancel = () => {
  if (isEdit.value && route.params.id) {
    router.push(`/modules/buku-induk/data-pokok/detail/${route.params.id}`)
  } else {
    router.push('/modules/buku-induk/data-pokok/list')
  }
}

onMounted(() => {
  loadExistingData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Page with Breadcrumb & Action Toolbar -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-2xl font-bold tracking-tight text-base-content">
            {{ isEdit ? 'Ubah Data' : 'Tambah' }}
          </h1>
          <span class="text-primary font-semibold text-xl">Santri</span>
        </div>
        <p class="text-xs text-base-content/70 mt-0.5">
          Formulir isian biodata lengkap santri sesuai standar kementerian dan buku induk
        </p>
      </div>

      <!-- Breadcrumbs & Quick Action -->
      <div class="flex flex-wrap items-center gap-3">
        <div class="text-xs breadcrumbs py-0 text-base-content/70 hidden sm:block">
          <ul>
            <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
            <li><span>Master</span></li>
            <li><router-link to="/modules/buku-induk/data-pokok/list">Santri</router-link></li>
            <li class="font-semibold text-primary">
              {{ isEdit ? 'Ubah Biodata' : 'Tambah Baru' }}
            </li>
          </ul>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton variant="ghost" size="sm" @click="handleCancel">
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Batal
          </BaseButton>

          <BaseButton
            variant="primary"
            size="sm"
            :loading="isSubmitting"
            @click="handleSubmit"
          >
            <template #icon-left>
              <Save class="w-4 h-4" />
            </template>
            Simpan Santri
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <div
      v-if="successToast"
      class="alert alert-success shadow-lg text-sm text-white flex items-center justify-between"
    >
      <div class="flex items-center gap-2">
        <CheckCircle2 class="w-5 h-5" />
        <span>{{ successToast }}</span>
      </div>
    </div>

    <!-- Error Alert -->
    <div v-if="errorMessage" class="alert alert-error shadow-sm text-sm">
      <AlertCircle class="w-5 h-5" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="card bg-base-100 border border-base-200 p-12 text-center shadow-sm">
      <div class="flex flex-col items-center justify-center gap-3">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="text-sm text-base-content/70">Memuat berkas santri...</p>
      </div>
    </div>

    <!-- Main Form Card (Full Page View, Spacious & Clean) -->
    <div v-else class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-xl overflow-hidden">
      <!-- Tabs Navigation Header -->
      <div class="bg-base-200/50 p-3 sm:p-4 border-b border-base-200">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
          <button
            v-for="t in tabs"
            :key="t.id"
            type="button"
            :class="[
              'btn btn-sm sm:btn-md justify-start font-medium text-xs sm:text-sm transition-all',
              activeTab === t.id
                ? 'btn-primary shadow-sm text-primary-content'
                : 'btn-ghost bg-base-100 border border-base-300/60 hover:bg-base-200 text-base-content/80'
            ]"
            @click="activeTab = t.id"
          >
            <component :is="t.icon" class="w-4 h-4 mr-1.5 opacity-80" />
            <span class="truncate">{{ t.label }}</span>
          </button>
        </div>
      </div>

      <!-- Tab Forms -->
      <div class="p-6 sm:p-8">
        <!-- TAB 1: IDENTITAS SANTRI -->
        <div v-show="activeTab === 'identitas'" class="space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="text-base font-bold text-base-content flex items-center gap-2">
              <User class="w-5 h-5 text-primary" />
              Bagian 1: Identitas Diri Santri
            </h3>
            <p class="text-xs text-base-content/60">
              Isikan data identitas resmi santri sesuai akta kelahiran dan kartu keluarga.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput
              v-model="form.nama_lengkap"
              label="Nama Lengkap Santri"
              placeholder="Contoh: AHMAD FAUZAN PRATAMA"
              required
            />

            <BaseInput
              v-model="form.nomor_induk"
              label="Nomor Induk Santri (NIS / Buku Induk)"
              placeholder="Contoh: 2026001 (Otomatis dibuat jika kosong)"
            />

            <BaseInput
              v-model="form.nik"
              label="NIK (Nomor Induk Kependudukan - 16 Digit)"
              placeholder="Contoh: 3525011504100001"
              maxlength="16"
            />

            <BaseInput
              v-model="form.nomor_kk"
              label="Nomor Kartu Keluarga (KK - 16 Digit)"
              placeholder="Contoh: 3525010101180001"
              maxlength="16"
            />

            <BaseInput
              v-model="form.nisn"
              label="NISN (Nomor Induk Siswa Nasional - 10 Digit)"
              placeholder="Contoh: 0081234561"
              maxlength="10"
            />

            <BaseSelect
              v-model="form.jenis_kelamin"
              label="Jenis Kelamin"
              :options="genderOptions"
              required
            />

            <BaseInput
              v-model="form.tempat_lahir"
              label="Tempat Lahir"
              placeholder="Contoh: Gresik"
            />

            <BaseInput
              v-model="form.tanggal_lahir"
              label="Tanggal Lahir"
              type="date"
            />

            <BaseInput
              v-model="form.anak_ke"
              label="Anak Ke- (Dalam Keluarga)"
              type="number"
              placeholder="1"
            />

            <BaseInput
              v-model="form.riwayat_sakit"
              label="Riwayat Sakit Berat / Alergi"
              placeholder="Contoh: Tidak ada / Asma ringan"
            />

            <div class="md:col-span-2">
              <BaseInput
                v-model="form.foto_santri"
                label="URL Foto Santri (Format 3x4)"
                placeholder="Contoh: https://images.unsplash.com/... atau path file"
                help-text="Tautan foto profil santri yang akan dicetak di kartu arsip"
              />
            </div>
          </div>
        </div>

        <!-- TAB 2: ALAMAT DOMISILI -->
        <div v-show="activeTab === 'alamat'" class="space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="text-base font-bold text-base-content flex items-center gap-2">
              <MapPin class="w-5 h-5 text-primary" />
              Bagian 2: Alamat Domisili & Tempat Tinggal
            </h3>
            <p class="text-xs text-base-content/60">
              Isi alamat tempat tinggal keluarga calon santri selengkap-lengkapnya.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="md:col-span-2">
              <BaseInput
                v-model="form.alamat"
                label="Alamat Rumah (Jalan / Gang / No. Rumah)"
                placeholder="Contoh: Jl. Raya Bungah No. 45"
                required
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <BaseInput
                v-model="form.rt"
                label="RT"
                placeholder="002"
                maxlength="4"
              />
              <BaseInput
                v-model="form.rw"
                label="RW"
                placeholder="001"
                maxlength="4"
              />
            </div>

            <BaseInput
              v-model="form.dusun"
              label="Dusun / Lingkungan"
              placeholder="Contoh: Bungah Krajan"
            />

            <BaseInput
              v-model="form.desa"
              label="Desa / Kelurahan"
              placeholder="Contoh: Bungah"
              required
            />

            <BaseInput
              v-model="form.kecamatan"
              label="Kecamatan"
              placeholder="Contoh: Bungah"
              required
            />

            <BaseInput
              v-model="form.kabupaten"
              label="Kabupaten / Kota"
              placeholder="Contoh: Kab. Gresik"
              required
            />

            <BaseInput
              v-model="form.provinsi"
              label="Provinsi"
              placeholder="Contoh: Jawa Timur"
              required
            />

            <BaseInput
              v-model="form.kode_pos"
              label="Kode Pos"
              placeholder="Contoh: 61152"
              maxlength="7"
            />
          </div>
        </div>

        <!-- TAB 3: ORANG TUA / WALI -->
        <div v-show="activeTab === 'wali'" class="space-y-8">
          <div class="border-b border-base-200 pb-3">
            <h3 class="text-base font-bold text-base-content flex items-center gap-2">
              <Users class="w-5 h-5 text-primary" />
              Bagian 3: Data Orang Tua Kandung & Wali
            </h3>
            <p class="text-xs text-base-content/60">
              Identitas ayah, ibu, dan kontak darurat untuk keperluan komunikasi kepesantrenan.
            </p>
          </div>

          <!-- A. Data Ayah Kandung -->
          <div class="p-4 rounded-xl bg-base-200/40 border border-base-200 space-y-4">
            <div class="font-bold text-sm text-primary uppercase tracking-wider flex items-center gap-2">
              <span class="badge badge-primary badge-sm">A</span>
              Data Ayah Kandung
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <BaseInput
                v-model="form.nama_ayah"
                label="Nama Lengkap Ayah"
                placeholder="Contoh: HENDRA PRATAMA"
              />

              <BaseInput
                v-model="form.nik_ayah"
                label="NIK Ayah (16 Digit)"
                placeholder="Contoh: 3525011005750002"
                maxlength="16"
              />

              <BaseInput
                v-model="form.tempat_lahir_ayah"
                label="Tempat Lahir Ayah"
                placeholder="Contoh: Gresik"
              />

              <BaseInput
                v-model="form.tanggal_lahir_ayah"
                label="Tanggal Lahir Ayah"
                type="date"
              />

              <BaseSelect
                v-model="form.pekerjaan_ayah"
                label="Pekerjaan Ayah"
                :options="pekerjaanOptions"
              />

              <BaseSelect
                v-model="form.pendidikan_ayah"
                label="Pendidikan Terakhir Ayah"
                :options="pendidikanOptions"
              />
            </div>
          </div>

          <!-- B. Data Ibu Kandung -->
          <div class="p-4 rounded-xl bg-base-200/40 border border-base-200 space-y-4">
            <div class="font-bold text-sm text-primary uppercase tracking-wider flex items-center gap-2">
              <span class="badge badge-primary badge-sm">B</span>
              Data Ibu Kandung
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <BaseInput
                v-model="form.nama_ibu"
                label="Nama Lengkap Ibu"
                placeholder="Contoh: SITI AMINAH"
              />

              <BaseInput
                v-model="form.nik_ibu"
                label="NIK Ibu (16 Digit)"
                placeholder="Contoh: 3525015012800003"
                maxlength="16"
              />

              <BaseInput
                v-model="form.tempat_lahir_ibu"
                label="Tempat Lahir Ibu"
                placeholder="Contoh: Lamongan"
              />

              <BaseInput
                v-model="form.tanggal_lahir_ibu"
                label="Tanggal Lahir Ibu"
                type="date"
              />

              <BaseSelect
                v-model="form.pekerjaan_ibu"
                label="Pekerjaan Ibu"
                :options="pekerjaanOptions"
              />

              <BaseSelect
                v-model="form.pendidikan_ibu"
                label="Pendidikan Terakhir Ibu"
                :options="pendidikanOptions"
              />
            </div>
          </div>

          <!-- C. Wali & Kontak Darurat -->
          <div class="p-4 rounded-xl bg-base-200/40 border border-base-200 space-y-4">
            <div class="font-bold text-sm text-primary uppercase tracking-wider flex items-center gap-2">
              <span class="badge badge-primary badge-sm">C</span>
              Wali Santri & Kontak WhatsApp Darurat
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <BaseInput
                v-model="form.nama_wali"
                label="Nama Wali (Jika Tidak Ikut Orang Tua)"
                placeholder="Kosongkan bila ikut ayah/ibu"
              />

              <BaseInput
                v-model="form.telepon_wali"
                label="No. WhatsApp / Telepon Aktif"
                placeholder="Contoh: 081234567890"
                required
              />

              <BaseInput
                v-model="form.email_wali"
                label="Email Orang Tua / Wali"
                type="email"
                placeholder="Contoh: wali.santri@gmail.com"
              />
            </div>
          </div>
        </div>

        <!-- TAB 4: AKADEMIK & ASAL SEKOLAH -->
        <div v-show="activeTab === 'akademik'" class="space-y-6">
          <div class="border-b border-base-200 pb-3">
            <h3 class="text-base font-bold text-base-content flex items-center gap-2">
              <GraduationCap class="w-5 h-5 text-primary" />
              Bagian 4: Riwayat Sekolah & Pendaftaran Pondok
            </h3>
            <p class="text-xs text-base-content/60">
              Riwayat pendidikan asal dan penempatan kelas di lingkungan pondok pesantren.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseSelect
              v-model="form.kelas_madin"
              label="Kelas Madin (Madrasah Diniyah) *"
              :options="kelasMadinOptions"
              required
              @change="form.kelas_rombel = form.kelas_madin"
            />

            <BaseSelect
              v-model="form.kelompok_belajar"
              label="Kelompok Belajar / Halaqah Kitab *"
              :options="kelompokOptions"
              required
            />

            <BaseSelect
              v-model="form.status_mondok"
              label="Status Keberadaan Santri (Mondok / Kalong) *"
              :options="statusMondokOptions"
              required
            />

            <BaseInput
              v-model="form.kamar_pondok"
              label="Komplek & Kamar Santri"
              placeholder="Contoh: Komplek Al-Fattah / Kamar A.02"
              help-text="Kosongkan jika santri kalong (non-mukim)"
            />

            <BaseInput
              v-model="form.sekolah_asal"
              label="Sekolah / Madrasah Asal"
              placeholder="Contoh: MI Assa'adah Bungah"
              required
            />

            <BaseInput
              v-model="form.tahun_lulus"
              label="Tahun Lulus Sekolah Asal"
              placeholder="2026"
            />

            <BaseInput
              v-model="form.sekolah_tujuan"
              label="Lembaga Sekolah Formal di Pondok"
              placeholder="Contoh: MTs Assa'adah II / MA Qomaruddin"
            />

            <BaseInput
              v-model="form.tahun_masuk"
              label="Tahun Masuk Pondok"
              placeholder="2026"
            />

            <div class="md:col-span-2">
              <BaseSelect
                v-model="form.status"
                label="Status Santri di Buku Induk"
                :options="statusOptions"
                required
              />
            </div>
          </div>
        </div>

        <!-- Bottom Form Navigation & Submit Toolbar -->
        <div class="mt-8 pt-6 border-t border-base-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <BaseButton
              v-if="hasPrevTab"
              variant="outline"
              size="md"
              @click="goToPrevTab"
            >
              <template #icon-left>
                <ArrowLeft class="w-4 h-4" />
              </template>
              Tab Sebelumnya
            </BaseButton>

            <BaseButton
              v-else
              variant="ghost"
              size="md"
              @click="handleCancel"
            >
              <template #icon-left>
                <ArrowLeft class="w-4 h-4" />
              </template>
              Kembali ke Daftar
            </BaseButton>
          </div>

          <div class="flex items-center gap-2">
            <BaseButton
              v-if="hasNextTab"
              variant="outline"
              size="md"
              @click="goToNextTab"
            >
              Tab Selanjutnya
              <template #icon-right>
                <ArrowRight class="w-4 h-4" />
              </template>
            </BaseButton>

            <BaseButton
              variant="primary"
              size="md"
              :loading="isSubmitting"
              @click="handleSubmit"
            >
              <template #icon-left>
                <Save class="w-4 h-4" />
              </template>
              Simpan Data Santri
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

