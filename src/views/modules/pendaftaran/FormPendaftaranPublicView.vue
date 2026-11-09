<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { pendaftaranService } from '@/services/pendaftaranService'
import { sanitizeObject } from '@/utils/security'
import {
  BaseButton,
  BaseInput,
  BaseSelect,
  BaseBadge,
} from '@/components/base'
import {
  School,
  User,
  Users,
  MapPin,
  GraduationCap,
  Calendar,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Check,
  Upload,
  Trash2,
  Printer,
  Copy,
  MessageCircle,
  Sun,
  Moon,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  FileCheck,
  LogIn,
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()

// Step System: 1 (Identitas), 2 (Alamat), 3 (Wali), 4 (Akademik), 5 (Sukses)
const currentStep = ref(1)
const isSubmitting = ref(false)
const stepError = ref('')
const copySuccess = ref(false)
const registrationResult = ref(null)

const steps = [
  { id: 1, title: 'Identitas Santri', short: 'Data Santri', icon: User },
  { id: 2, title: 'Alamat Domisili', short: 'Alamat', icon: MapPin },
  { id: 3, title: 'Orang Tua / Wali', short: 'Orang Tua', icon: Users },
  { id: 4, title: 'Pilihan Lembaga', short: 'Lembaga', icon: GraduationCap },
]

// Form Data - 100% Sesuai Skema Google Form Real PSB PP. Qomaruddin
const form = reactive({
  // Tab 1: Identitas Santri
  nama_lengkap: '',
  nik: '',
  nisn: '',
  nomor_kk: '',
  jenis_kelamin: 'L',
  tempat_lahir: '',
  tanggal_lahir: '',
  anak_ke: 1,
  jumlah_saudara: 1,
  riwayat_sakit: 'Tidak ada',
  foto_santri: '',

  // Tab 2: Alamat Domisili
  alamat: '',
  rt: '001',
  rw: '001',
  dusun: '',
  desa: '',
  kecamatan: '',
  kabupaten: 'Gresik',
  provinsi: 'Jawa Timur',
  kode_pos: '',

  // Tab 3: Data Orang Tua / Wali
  nama_ayah: '',
  nik_ayah: '',
  pekerjaan_ayah: 'Wiraswasta / Pedagang',
  pendidikan_ayah: 'SMA / MA / SMK Sederajat',
  nama_ibu: '',
  nik_ibu: '',
  pekerjaan_ibu: 'Ibu Rumah Tangga',
  pendidikan_ibu: 'SMA / MA / SMK Sederajat',
  nama_wali: '',
  telepon_wali: '',
  email_wali: '',

  // Tab 4: Akademik & Pilihan Pesantren
  sekolah_asal: '',
  tahun_lulus: '2027',
  sekolah_tujuan: 'MTs. Assa\'adah II (Madrasah Tsanawiyah)',
  status_mondok: 'Mondok (Santri Mukim Asrama Pondok)',
  program_pesantren: 'Madrasah Diniyah (Madin) Reguler + Sekolah Formal',
  pernyataan_setuju: false,
})

// Options
const genderOptions = [
  { label: 'Laki-laki (Santri Putra)', value: 'L' },
  { label: 'Perempuan (Santri Putri)', value: 'P' },
]

const pendidikanOptions = [
  { label: 'SD / MI Sederajat', value: 'SD / MI Sederajat' },
  { label: 'SMP / MTs Sederajat', value: 'SMP / MTs Sederajat' },
  { label: 'SMA / MA / SMK Sederajat', value: 'SMA / MA / SMK Sederajat' },
  { label: 'Diploma (D1 - D4)', value: 'Diploma (D1 - D4)' },
  { label: 'Sarjana (S1)', value: 'Sarjana (S1)' },
  { label: 'Magister / Doktoral (S2 / S3)', value: 'Magister / Doktoral (S2 / S3)' },
  { label: 'Pondok Pesantren / Salaf', value: 'Pondok Pesantren / Salaf' },
]

const pekerjaanOptions = [
  { label: 'Wiraswasta / Pedagang', value: 'Wiraswasta / Pedagang' },
  { label: 'Pegawai Negeri Sipil (PNS) / ASN', value: 'Pegawai Negeri Sipil (PNS) / ASN' },
  { label: 'Karyawan Swasta', value: 'Karyawan Swasta' },
  { label: 'Petani / Peternak', value: 'Petani / Peternak' },
  { label: 'Nelayan', value: 'Nelayan' },
  { label: 'Buruh / Pekerja Lepas', value: 'Buruh / Pekerja Lepas' },
  { label: 'TNI / POLRI', value: 'TNI / POLRI' },
  { label: 'Guru / Dosen / Tenaga Pendidik', value: 'Guru / Dosen / Tenaga Pendidik' },
  { label: 'Ibu Rumah Tangga', value: 'Ibu Rumah Tangga' },
  { label: 'Pensiunan', value: 'Pensiunan' },
  { label: 'Lainnya', value: 'Lainnya' },
]

const unitSekolahOptions = [
  { label: 'MTs. Assa\'adah II (Madrasah Tsanawiyah Unggulan)', value: 'MTs. Assa\'adah II (Madrasah Tsanawiyah)' },
  { label: 'MTs. Assa\'adah I (Madrasah Tsanawiyah)', value: 'MTs. Assa\'adah I (Madrasah Tsanawiyah)' },
  { label: 'SMP Assa\'adah (Sekolah Menengah Pertama)', value: 'SMP Assa\'adah (Sekolah Menengah Pertama)' },
  { label: 'MA Assa\'adah (Madrasah Aliyah Keagamaan / IPA / IPS)', value: 'MA Assa\'adah (Madrasah Aliyah Keagamaan / IPA / IPS)' },
  { label: 'SMA Assa\'adah (Sekolah Menengah Atas)', value: 'SMA Assa\'adah (Sekolah Menengah Atas)' },
  { label: 'SMK Assa\'adah (Kejuruan Teknologi & Manajemen)', value: 'SMK Assa\'adah (Kejuruan Teknologi & Manajemen)' },
  { label: 'Takhasus Kitab Kuning & Tahfidz (Khusus Mukim Pondok)', value: 'Takhasus Kitab Kuning & Tahfidz (Khusus Mukim Pondok)' },
]

const statusMondokOptions = [
  { label: 'Mondok (Santri Mukim Asrama Pondok Pesantren Qomaruddin)', value: 'Mondok (Santri Mukim Asrama Pondok)' },
  { label: 'Non-Mukim / Laju (Santri Kalong)', value: 'Non-Mukim / Laju (Santri Kalong)' },
]

const programPesantrenOptions = [
  { label: 'Madrasah Diniyah (Madin) Reguler + Sekolah Formal YPPQ', value: 'Madrasah Diniyah (Madin) Reguler + Sekolah Formal' },
  { label: 'Halaqah Tahfidzul Qur\'an 30 Juz Bersanad', value: 'Halaqah Tahfidzul Qur\'an 30 Juz Bersanad' },
  { label: 'Takhasus Kutubut Turats & Bahtsul Masail (Kitab Salaf)', value: 'Takhasus Kutubut Turats & Bahtsul Masail (Kitab Salaf)' },
]

// Photo upload handling
const fileInputRef = ref(null)
const uploadError = ref('')

const triggerFileInput = () => {
  if (fileInputRef.value) fileInputRef.value.click()
}

const handlePhotoUpload = (e) => {
  const file = e.target.files?.[0]
  if (!file) return

  if (!file.type.startsWith('image/')) {
    uploadError.value = 'File harus berupa foto gambar (JPG, PNG, atau WEBP).'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    uploadError.value = 'Ukuran file foto maksimal 5 MB.'
    return
  }

  uploadError.value = ''
  const reader = new FileReader()
  reader.onload = (event) => {
    form.foto_santri = event.target.result
  }
  reader.readAsDataURL(file)
}

const removePhoto = () => {
  form.foto_santri = ''
  if (fileInputRef.value) fileInputRef.value.value = ''
}

// Step Validation
const validateCurrentStep = () => {
  stepError.value = ''

  if (currentStep.value === 1) {
    if (!form.nama_lengkap.trim()) {
      stepError.value = 'Nama lengkap calon santri wajib diisi sesuai ijazah/akta.'
      return false
    }
    if (!form.nik || form.nik.length < 16) {
      stepError.value = 'NIK calon santri wajib diisi lengkap 16 digit.'
      return false
    }
    if (!form.nomor_kk || form.nomor_kk.length < 16) {
      stepError.value = 'Nomor Kartu Keluarga (KK) wajib diisi lengkap 16 digit.'
      return false
    }
    if (!form.tempat_lahir.trim()) {
      stepError.value = 'Kota/kabupaten tempat lahir wajib diisi.'
      return false
    }
    if (!form.tanggal_lahir) {
      stepError.value = 'Tanggal lahir calon santri wajib diisi.'
      return false
    }
  }

  if (currentStep.value === 2) {
    if (!form.alamat.trim()) {
      stepError.value = 'Alamat jalan/gang/no rumah wajib diisi.'
      return false
    }
    if (!form.desa.trim()) {
      stepError.value = 'Nama desa / kelurahan wajib diisi.'
      return false
    }
    if (!form.kecamatan.trim()) {
      stepError.value = 'Nama kecamatan domisili wajib diisi.'
      return false
    }
    if (!form.kabupaten.trim()) {
      stepError.value = 'Nama kabupaten / kota wajib diisi.'
      return false
    }
  }

  if (currentStep.value === 3) {
    if (!form.nama_ayah.trim()) {
      stepError.value = 'Nama ayah kandung wajib diisi.'
      return false
    }
    if (!form.nama_ibu.trim()) {
      stepError.value = 'Nama ibu kandung wajib diisi.'
      return false
    }
    if (!form.telepon_wali.trim() || form.telepon_wali.length < 9) {
      stepError.value = 'Nomor WhatsApp / HP orang tua/wali aktif wajib diisi untuk konfirmasi PSB.'
      return false
    }
  }

  if (currentStep.value === 4) {
    if (!form.sekolah_asal.trim()) {
      stepError.value = 'Nama sekolah / madrasah asal wajib diisi.'
      return false
    }
    if (!form.pernyataan_setuju) {
      stepError.value = 'Anda wajib mencentang persetujuan tata tertib pendaftaran santri baru.'
      return false
    }
  }

  return true
}

const goToNextStep = () => {
  if (validateCurrentStep()) {
    stepError.value = ''
    currentStep.value++
    window.scrollTo({ top: 120, behavior: 'smooth' })
  }
}

const goToPrevStep = () => {
  stepError.value = ''
  if (currentStep.value > 1) {
    currentStep.value--
    window.scrollTo({ top: 120, behavior: 'smooth' })
  }
}

const handleSubmit = async () => {
  if (!validateCurrentStep()) return

  isSubmitting.value = true
  stepError.value = ''

  try {
    const rawPayload = {
      ...form,
      nama_wali: form.nama_wali || form.nama_ayah,
    }
    const payload = sanitizeObject(rawPayload)

    const res = await pendaftaranService.submitRegistration(payload)
    registrationResult.value = res?.data || null
    currentStep.value = 5 // Success Step
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (err) {
    stepError.value = err.message || 'Terjadi kendala saat mengirim pendaftaran. Silakan periksa kembali formulir Anda.'
  } finally {
    isSubmitting.value = false
  }
}

const copyRegNumber = async () => {
  if (!registrationResult.value?.no_registrasi) return
  try {
    await navigator.clipboard.writeText(registrationResult.value.no_registrasi)
    copySuccess.value = true
    setTimeout(() => {
      copySuccess.value = false
    }, 2500)
  } catch (err) {
    // Fallback
    copySuccess.value = true
  }
}

const printReceipt = () => {
  window.print()
}

const resetAndRegisterAgain = () => {
  registrationResult.value = null
  currentStep.value = 1
  form.nama_lengkap = ''
  form.nik = ''
  form.nisn = ''
  form.nomor_kk = ''
  form.tempat_lahir = ''
  form.tanggal_lahir = ''
  form.foto_santri = ''
  form.pernyataan_setuju = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  appStore.initTheme()
})
</script>

<template>
  <div class="min-h-screen bg-base-200/60 text-base-content font-sans antialiased selection:bg-emerald-600 selection:text-white transition-colors duration-200 pb-20">
    <!-- 1. TOP HEADER BAR -->
    <header class="sticky top-0 z-40 bg-base-100/95 backdrop-blur-md border-b border-base-300 transition-colors print:hidden">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
        <!-- Back to Home Button -->
        <button
          type="button"
          class="btn btn-ghost btn-sm gap-2 text-xs sm:text-sm font-semibold text-base-content/80 hover:text-emerald-600"
          @click="router.push('/pendaftaran')"
        >
          <ArrowLeft class="w-4 h-4" />
          <span class="hidden sm:inline">Kembali ke Beranda</span>
          <span class="sm:hidden">Beranda</span>
        </button>

        <!-- Brand Title -->
        <div class="flex items-center gap-2.5 sm:gap-3 flex-shrink-0 cursor-pointer" @click="router.push('/pendaftaran')">
          <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md font-bold flex-shrink-0">
            <School class="w-5 h-5" />
          </div>
          <div class="flex flex-col text-left">
            <span class="font-bold text-xs sm:text-base tracking-tight leading-tight text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
              Pondok Pesantren Qomaruddin
            </span>
            <span class="text-[10px] sm:text-xs text-base-content/65 whitespace-nowrap hidden sm:block">
              Penerimaan Santri Baru (PSB) Tahun Ajaran 2027/2028
            </span>
          </div>
        </div>

        <!-- Right Controls -->
        <div class="flex items-center gap-2">
          <!-- Theme Toggle -->
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-sm text-base-content/75 hover:bg-base-200"
            aria-label="Toggle Theme"
            @click="appStore.toggleTheme"
          >
            <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning" />
            <Moon v-else class="w-4 h-4 text-base-content/80" />
          </button>

          <!-- Login Button -->
          <button
            type="button"
            class="btn btn-sm btn-outline rounded-full px-3 text-xs font-semibold border-base-300 text-base-content hover:bg-base-200 hidden sm:inline-flex"
            @click="router.push('/login')"
          >
            <LogIn class="w-3.5 h-3.5 mr-1" />
            <span>Portal Login</span>
          </button>
        </div>
      </div>
    </header>

    <!-- 2. MAIN CONTAINER -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
      <!-- HERO HEADER TITLE (Hidden on Step 5 / Receipt) -->
      <div v-if="currentStep < 5" class="text-center space-y-2 mb-8 sm:mb-10">
        <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[11px] font-bold uppercase tracking-wider">
          <Sparkles class="w-3.5 h-3.5" />
          <span>Formulir Pendaftaran Online Mandiri</span>
        </div>
        <h1 class="text-xl sm:text-3xl font-extrabold text-base-content tracking-tight">
          Pendaftaran Santri Baru <span class="text-emerald-600 dark:text-emerald-400">Pondok Pesantren Qomaruddin</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/75 max-w-2xl mx-auto leading-relaxed">
          Silakan lengkapi formulir pendaftaran di bawah ini sesuai dokumen resmi (Kartu Keluarga, Akta Kelahiran, dan Ijazah/SKL). Data terintegrasi langsung dengan panitia seleksi PSB.
        </p>
      </div>

      <!-- 3. STEP PROGRESS INDICATOR (Steps 1-4) -->
      <div v-if="currentStep < 5" class="mb-8">
        <div class="bg-base-100 border border-base-300 rounded-2xl p-3 sm:p-4 shadow-xs">
          <div class="grid grid-cols-4 gap-2 sm:gap-4">
            <button
              v-for="step in steps"
              :key="step.id"
              type="button"
              class="flex flex-col sm:flex-row items-center sm:items-center justify-center gap-1.5 sm:gap-3 p-2 rounded-xl transition-all text-center sm:text-left"
              :class="[
                currentStep === step.id
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold border border-emerald-500/30'
                  : currentStep > step.id
                  ? 'text-emerald-600 hover:bg-base-200/60'
                  : 'text-base-content/45 hover:bg-base-200/30'
              ]"
              @click="currentStep > step.id ? (currentStep = step.id) : null"
            >
              <div
                class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-colors flex-shrink-0"
                :class="[
                  currentStep === step.id
                    ? 'bg-emerald-600 text-white'
                    : currentStep > step.id
                    ? 'bg-emerald-500/20 text-emerald-600'
                    : 'bg-base-200 text-base-content/60'
                ]"
              >
                <Check v-if="currentStep > step.id" class="w-4 h-4 stroke-[3]" />
                <span v-else>{{ step.id }}</span>
              </div>
              <div class="min-w-0">
                <p class="text-[10px] uppercase font-bold tracking-wider opacity-70 hidden sm:block">Langkah {{ step.id }}</p>
                <p class="text-[11px] sm:text-xs font-semibold truncate">{{ step.short }}</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- ERROR ALERT BANNER -->
      <div
        v-if="stepError"
        class="mb-6 p-4 rounded-2xl bg-error/15 border border-error/30 text-error flex items-start gap-3 text-xs sm:text-sm font-medium"
      >
        <AlertCircle class="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div class="flex-1">
          <p class="font-bold">Mohon Periksa Kembali Isian Anda:</p>
          <p class="mt-0.5 leading-relaxed">{{ stepError }}</p>
        </div>
      </div>

      <!-- 4. STEP FORMS CARD -->
      <div v-if="currentStep < 5" class="bg-base-100 border border-base-300 rounded-2xl sm:rounded-3xl shadow-sm p-5 sm:p-8 space-y-6">
        <!-- ============================================== -->
        <!-- STEP 1: IDENTITAS SANTRI                       -->
        <!-- ============================================== -->
        <div v-if="currentStep === 1" class="space-y-6">
          <div class="border-b border-base-300 pb-4">
            <h2 class="text-base sm:text-lg font-bold text-base-content flex items-center gap-2">
              <User class="w-5 h-5 text-emerald-600" />
              <span>Bagian 1: Identitas Calon Santri</span>
            </h2>
            <p class="text-xs text-base-content/70 mt-1">
              Isikan data pokok calon santri secara teliti sesuai akta kelahiran dan Kartu Keluarga (KK).
            </p>
          </div>

          <!-- Photo Upload Preview Box -->
          <div class="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl bg-base-200/70 border border-base-300">
            <div class="w-24 h-32 rounded-xl bg-base-100 border-2 border-dashed border-base-300 flex items-center justify-center overflow-hidden flex-shrink-0 relative">
              <img v-if="form.foto_santri" :src="form.foto_santri" alt="Preview Foto" class="w-full h-full object-cover" />
              <div v-else class="text-center p-2 text-base-content/40">
                <Upload class="w-6 h-6 mx-auto mb-1 opacity-60" />
                <span class="text-[10px] font-semibold block">Foto 3x4</span>
              </div>
            </div>

            <div class="space-y-2 text-center sm:text-left flex-1">
              <h3 class="text-xs sm:text-sm font-bold text-base-content">Unggah Pas Foto Santri (Opsional)</h3>
              <p class="text-[11px] text-base-content/65 leading-relaxed">
                Pas foto resmi calon santri berpakaian sopan/berseragam ukuran 3x4 (Maks. 5 MB). Bisa langsung foto dari kamera HP atau galeri.
              </p>
              <div class="flex items-center justify-center sm:justify-start gap-2 pt-1">
                <input
                  ref="fileInputRef"
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="handlePhotoUpload"
                />
                <button
                  type="button"
                  class="btn btn-xs sm:btn-sm btn-outline border-base-300 text-xs font-semibold gap-1.5"
                  @click="triggerFileInput"
                >
                  <Upload class="w-3.5 h-3.5" />
                  <span>Pilih Foto</span>
                </button>
                <button
                  v-if="form.foto_santri"
                  type="button"
                  class="btn btn-xs sm:btn-sm btn-ghost text-error text-xs font-semibold gap-1"
                  @click="removePhoto"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
              <p v-if="uploadError" class="text-[11px] text-error font-medium">{{ uploadError }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <BaseInput
                v-model="form.nama_lengkap"
                label="Nama Lengkap Calon Santri *"
                placeholder="Contoh: Muhammad Wildan Romadhoni"
                required
              />
            </div>

            <BaseInput
              v-model="form.nik"
              label="NIK Calon Santri (16 Digit) *"
              placeholder="Sesuai Akta / KTP / Kartu Identitas Anak"
              maxlength="16"
              required
            />

            <BaseInput
              v-model="form.nomor_kk"
              label="Nomor Kartu Keluarga (KK) *"
              placeholder="16 digit nomor kartu keluarga"
              maxlength="16"
              required
            />

            <BaseInput
              v-model="form.nisn"
              label="NISN (Nomor Induk Siswa Nasional)"
              placeholder="10 digit nomor NISN dari sekolah asal"
              maxlength="10"
            />

            <BaseSelect
              v-model="form.jenis_kelamin"
              label="Jenis Kelamin *"
              :options="genderOptions"
              required
            />

            <BaseInput
              v-model="form.tempat_lahir"
              label="Tempat Lahir *"
              placeholder="Kota / Kabupaten tempat lahir"
              required
            />

            <BaseInput
              v-model="form.tanggal_lahir"
              type="date"
              label="Tanggal Lahir *"
              required
            />

            <BaseInput
              v-model="form.anak_ke"
              type="number"
              label="Anak Ke-"
              placeholder="1"
              min="1"
            />

            <BaseInput
              v-model="form.riwayat_sakit"
              label="Riwayat Sakit Berat / Alergi"
              placeholder="Tulis 'Tidak ada' jika tidak memiliki riwayat"
            />
          </div>
        </div>

        <!-- ============================================== -->
        <!-- STEP 2: ALAMAT DOMISILI                        -->
        <!-- ============================================== -->
        <div v-if="currentStep === 2" class="space-y-6">
          <div class="border-b border-base-300 pb-4">
            <h2 class="text-base sm:text-lg font-bold text-base-content flex items-center gap-2">
              <MapPin class="w-5 h-5 text-emerald-600" />
              <span>Bagian 2: Alamat Domisili Tempat Tinggal</span>
            </h2>
            <p class="text-xs text-base-content/70 mt-1">
              Data alamat domisili lengkap orang tua/wali calon santri untuk pencatatan buku induk.
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <BaseInput
                v-model="form.alamat"
                label="Alamat Rumah (Jalan / Gang / No. Rumah) *"
                placeholder="Contoh: Jl. KH. Qomaruddin No. 12 RT 02 RW 01"
                required
              />
            </div>

            <BaseInput
              v-model="form.rt"
              label="RT (Rukun Tetangga)"
              placeholder="001"
              maxlength="5"
            />

            <BaseInput
              v-model="form.rw"
              label="RW (Rukun Warga)"
              placeholder="001"
              maxlength="5"
            />

            <BaseInput
              v-model="form.dusun"
              label="Dusun / Lingkungan"
              placeholder="Nama dusun / dukuh"
            />

            <BaseInput
              v-model="form.desa"
              label="Desa / Kelurahan *"
              placeholder="Nama desa atau kelurahan"
              required
            />

            <BaseInput
              v-model="form.kecamatan"
              label="Kecamatan *"
              placeholder="Nama kecamatan"
              required
            />

            <BaseInput
              v-model="form.kabupaten"
              label="Kabupaten / Kota *"
              placeholder="Nama kabupaten/kota (misal: Gresik)"
              required
            />

            <BaseInput
              v-model="form.provinsi"
              label="Provinsi *"
              placeholder="Jawa Timur"
              required
            />

            <BaseInput
              v-model="form.kode_pos"
              label="Kode Pos"
              placeholder="61152"
              maxlength="8"
            />
          </div>
        </div>

        <!-- ============================================== -->
        <!-- STEP 3: ORANG TUA / WALI                       -->
        <!-- ============================================== -->
        <div v-if="currentStep === 3" class="space-y-6">
          <div class="border-b border-base-300 pb-4">
            <h2 class="text-base sm:text-lg font-bold text-base-content flex items-center gap-2">
              <Users class="w-5 h-5 text-emerald-600" />
              <span>Bagian 3: Data Orang Tua & Wali Santri</span>
            </h2>
            <p class="text-xs text-base-content/70 mt-1">
              Nomor WhatsApp orang tua akan digunakan sistem untuk mengirimkan notifikasi nomor pendaftaran dan hasil tes observasi.
            </p>
          </div>

          <!-- Data Ayah -->
          <div class="p-4 rounded-2xl bg-base-200/50 border border-base-300/80 space-y-4">
            <h3 class="font-bold text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <span>Data Ayah Kandung</span>
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <BaseInput
                v-model="form.nama_ayah"
                label="Nama Lengkap Ayah Kandung *"
                placeholder="Nama ayah sesuai KTP / KK"
                required
              />
              <BaseInput
                v-model="form.nik_ayah"
                label="NIK Ayah Kandung"
                placeholder="16 digit NIK ayah"
                maxlength="16"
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

          <!-- Data Ibu -->
          <div class="p-4 rounded-2xl bg-base-200/50 border border-base-300/80 space-y-4">
            <h3 class="font-bold text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <span>Data Ibu Kandung</span>
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <BaseInput
                v-model="form.nama_ibu"
                label="Nama Lengkap Ibu Kandung *"
                placeholder="Nama ibu sesuai KTP / KK"
                required
              />
              <BaseInput
                v-model="form.nik_ibu"
                label="NIK Ibu Kandung"
                placeholder="16 digit NIK ibu"
                maxlength="16"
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

          <!-- Kontak Wali & WhatsApp Notifikasi -->
          <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-4">
            <h3 class="font-bold text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <MessageCircle class="w-4 h-4" />
              <span>Kontak Notifikasi Resmi (WhatsApp Panitia)</span>
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <BaseInput
                v-model="form.telepon_wali"
                type="tel"
                label="Nomor WhatsApp / HP Orang Tua / Wali *"
                placeholder="Contoh: 081234567890 (Aktif WA)"
                required
              />
              <BaseInput
                v-model="form.email_wali"
                type="email"
                label="Email Orang Tua / Wali (Opsional)"
                placeholder="email.keluarga@gmail.com"
              />
              <div class="sm:col-span-2">
                <BaseInput
                  v-model="form.nama_wali"
                  label="Nama Wali (Hanya diisi jika calon santri tidak tinggal bersama orang tua)"
                  placeholder="Nama wali santri bila ada"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- ============================================== -->
        <!-- STEP 4: AKADEMIK & PILIHAN PESANTREN           -->
        <!-- ============================================== -->
        <div v-if="currentStep === 4" class="space-y-6">
          <div class="border-b border-base-300 pb-4">
            <h2 class="text-base sm:text-lg font-bold text-base-content flex items-center gap-2">
              <GraduationCap class="w-5 h-5 text-emerald-600" />
              <span>Bagian 4: Akademik & Pilihan Unit Kepesantrenan</span>
            </h2>
            <p class="text-xs text-base-content/70 mt-1">
              Pilih unit sekolah formal naungan Yayasan Pondok Pesantren Qomaruddin (YPPQ) dan program pengajian kepesantrenan.
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <BaseInput
              v-model="form.sekolah_asal"
              label="Nama Sekolah / Madrasah Asal *"
              placeholder="Contoh: MI Assa'adah / SD Negeri 1 Gresik"
              required
            />

            <BaseInput
              v-model="form.tahun_lulus"
              label="Tahun Lulus Sekolah Asal *"
              placeholder="Contoh: 2027"
              required
            />

            <div class="sm:col-span-2">
              <BaseSelect
                v-model="form.sekolah_tujuan"
                label="Pilihan Sekolah Formal Naungan Yayasan Qomaruddin (YPPQ) *"
                :options="unitSekolahOptions"
                required
              />
            </div>

            <div class="sm:col-span-2">
              <BaseSelect
                v-model="form.status_mondok"
                label="Status Keasramaan Santri *"
                :options="statusMondokOptions"
                required
              />
            </div>

            <div class="sm:col-span-2">
              <BaseSelect
                v-model="form.program_pesantren"
                label="Pilihan Program Unggulan Kepesantrenan *"
                :options="programPesantrenOptions"
                required
              />
            </div>
          </div>

          <!-- Persetujuan Tata Tertib -->
          <div class="p-4 rounded-2xl bg-base-200/70 border border-base-300 space-y-3">
            <div class="flex items-start gap-3">
              <input
                id="persetujuan"
                v-model="form.pernyataan_setuju"
                type="checkbox"
                class="checkbox checkbox-success checkbox-sm mt-0.5"
              />
              <label for="persetujuan" class="text-xs sm:text-sm text-base-content leading-relaxed cursor-pointer select-none">
                <strong>Pernyataan Kebenaran Data & Tata Tertib Pesantren:</strong><br />
                Saya menyatakan bahwa seluruh data yang diisikan dalam formulir pendaftaran ini adalah benar, sah, dan dapat dipertanggungjawabkan. Saya bersedia menaati seluruh tata tertib dan kurikulum yang berlaku di <strong>Pondok Pesantren Qomaruddin</strong> Sampurnan Bungah Gresik.
              </label>
            </div>
          </div>
        </div>

        <!-- FORM NAVIGATION CONTROLS -->
        <div class="flex items-center justify-between pt-6 border-t border-base-300/80">
          <button
            v-if="currentStep > 1"
            type="button"
            class="btn btn-outline border-base-300 text-xs sm:text-sm font-semibold rounded-xl gap-2"
            @click="goToPrevStep"
          >
            <ArrowLeft class="w-4 h-4" />
            <span>Sebelumnya</span>
          </button>
          <div v-else></div>

          <button
            v-if="currentStep < 4"
            type="button"
            class="btn bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-semibold gap-2 border-none shadow-md"
            @click="goToNextStep"
          >
            <span>Lanjutkan</span>
            <ArrowRight class="w-4 h-4" />
          </button>

          <button
            v-else
            type="button"
            class="btn bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-semibold gap-2 border-none shadow-md"
            :disabled="isSubmitting"
            @click="handleSubmit"
          >
            <span v-if="isSubmitting" class="loading loading-spinner loading-xs"></span>
            <FileCheck v-else class="w-4 h-4" />
            <span>Kirim Pendaftaran Santri Baru</span>
          </button>
        </div>
      </div>

      <!-- ============================================== -->
      <!-- STEP 5: RESI BUKTI PENDAFTARAN RESMI (SUCCESS)  -->
      <!-- ============================================== -->
      <div v-else class="space-y-6">
        <!-- Success Banner -->
        <div class="text-center space-y-3 print:hidden">
          <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 class="w-10 h-10 sm:w-12 sm:h-12" />
          </div>
          <h1 class="text-xl sm:text-3xl font-extrabold text-base-content tracking-tight">
            Alhamdulillah! Pendaftaran Berhasil Dikirim
          </h1>
          <p class="text-xs sm:text-sm text-base-content/75 max-w-xl mx-auto leading-relaxed">
            Data calon santri telah tersimpan secara resmi di sistem PSB Pondok Pesantren Qomaruddin. Silakan simpan dan cetak bukti tanda terima di bawah ini:
          </p>
        </div>

        <!-- Official Receipt Card (A4 Printable Layout) -->
        <div class="bg-base-100 border border-base-300 rounded-3xl p-6 sm:p-10 shadow-md space-y-6 print:border-none print:shadow-none print:p-0">
          <!-- Kop Surat Resmi PP. Qomaruddin -->
          <div class="border-b-2 border-emerald-600/40 pb-5 flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold flex-shrink-0">
              <School class="w-8 h-8" />
            </div>
            <div class="flex-1">
              <h2 class="text-sm sm:text-lg font-black uppercase tracking-tight text-emerald-700 dark:text-emerald-400">
                Pondok Pesantren Qomaruddin
              </h2>
              <p class="text-xs font-semibold text-base-content">
                Panitia Penerimaan Santri Baru (PSB) Tahun Ajaran 2027/2028
              </p>
              <p class="text-[11px] text-base-content/65">
                Dusun Sampurnan, Desa Bungah, Kec. Bungah, Kab. Gresik, Jawa Timur 61152 — Berdiri Sejak 1775 M
              </p>
            </div>
          </div>

          <!-- Registration Number Highlight -->
          <div class="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <p class="text-xs text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider">
                Nomor Registrasi Santri (Simpan Nomor Ini)
              </p>
              <p class="text-2xl sm:text-3xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                {{ registrationResult?.no_registrasi }}
              </p>
            </div>
            <div class="flex items-center gap-2 print:hidden">
              <button
                type="button"
                class="btn btn-sm btn-outline border-base-300 text-xs font-semibold rounded-xl gap-1.5"
                @click="copyRegNumber"
              >
                <Check v-if="copySuccess" class="w-4 h-4 text-emerald-600" />
                <Copy v-else class="w-4 h-4" />
                <span>{{ copySuccess ? 'Tersalin!' : 'Salin Nomor' }}</span>
              </button>
              <BaseBadge variant="warning" size="md">
                {{ registrationResult?.status_verifikasi || 'MENUNGGU VERIFIKASI' }}
              </BaseBadge>
            </div>
          </div>

          <!-- Candidate Summary Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div class="p-3.5 rounded-xl bg-base-200/50 space-y-1">
              <span class="text-base-content/60 text-xs block">Nama Lengkap Santri:</span>
              <strong class="text-base-content font-bold">{{ registrationResult?.nama_lengkap }}</strong>
            </div>

            <div class="p-3.5 rounded-xl bg-base-200/50 space-y-1">
              <span class="text-base-content/60 text-xs block">NIK / No. KK:</span>
              <strong class="text-base-content font-mono">{{ registrationResult?.nik }} / {{ registrationResult?.nomor_kk }}</strong>
            </div>

            <div class="p-3.5 rounded-xl bg-base-200/50 space-y-1">
              <span class="text-base-content/60 text-xs block">Tempat, Tanggal Lahir:</span>
              <strong class="text-base-content">{{ registrationResult?.tempat_lahir }}, {{ registrationResult?.tanggal_lahir }}</strong>
            </div>

            <div class="p-3.5 rounded-xl bg-base-200/50 space-y-1">
              <span class="text-base-content/60 text-xs block">Jenis Kelamin:</span>
              <strong class="text-base-content">{{ registrationResult?.jenis_kelamin === 'L' ? 'Laki-laki (Santri Putra)' : 'Perempuan (Santri Putri)' }}</strong>
            </div>

            <div class="p-3.5 rounded-xl bg-base-200/50 space-y-1">
              <span class="text-base-content/60 text-xs block">Sekolah Asal:</span>
              <strong class="text-base-content">{{ registrationResult?.sekolah_asal }} (Lulus: {{ registrationResult?.tahun_lulus }})</strong>
            </div>

            <div class="p-3.5 rounded-xl bg-base-200/50 space-y-1">
              <span class="text-base-content/60 text-xs block">Pilihan Lembaga YPPQ:</span>
              <strong class="text-emerald-600 dark:text-emerald-400 font-bold">{{ registrationResult?.sekolah_tujuan }}</strong>
            </div>

            <div class="p-3.5 rounded-xl bg-base-200/50 space-y-1">
              <span class="text-base-content/60 text-xs block">Program Pesantren / Status:</span>
              <strong class="text-base-content">{{ registrationResult?.program_pesantren }} ({{ registrationResult?.status_mondok }})</strong>
            </div>

            <div class="p-3.5 rounded-xl bg-base-200/50 space-y-1">
              <span class="text-base-content/60 text-xs block">Orang Tua & WhatsApp:</span>
              <strong class="text-base-content">{{ registrationResult?.nama_ayah }} / {{ registrationResult?.telepon_wali }}</strong>
            </div>
          </div>

          <!-- Petunjuk Langkah Selanjutnya -->
          <div class="p-4 rounded-2xl bg-base-200/60 border border-base-300 text-xs space-y-2">
            <p class="font-bold text-base-content flex items-center gap-2">
              <ShieldCheck class="w-4 h-4 text-emerald-600" />
              <span>Petunjuk Langkah Selanjutnya:</span>
            </p>
            <ol class="list-decimal list-inside space-y-1 text-base-content/75 leading-relaxed">
              <li>Simpan nomor registrasi di atas untuk melakukan pengecekan status kelulusan di portal PSB.</li>
              <li>Panitia PSB akan melakukan verifikasi dokumen dan menghubungi nomor WhatsApp orang tua untuk jadwal tes observasi baca Al-Qur'an.</li>
              <li>Bila ada pertanyaan teknis, silakan konfirmasi langsung melalui sekretariat PSB Pondok Pesantren Qomaruddin.</li>
            </ol>
          </div>

          <!-- Receipt Action Buttons -->
          <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-base-300 print:hidden">
            <div class="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                class="btn bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold gap-2 border-none flex-1 sm:flex-none shadow-sm"
                @click="printReceipt"
              >
                <Printer class="w-4 h-4" />
                <span>Cetak Lembar Bukti (PDF)</span>
              </button>
              <a
                :href="`https://wa.me/6281234567890?text=Halo%20Panitia%20PSB%20Pondok%20Pesantren%20Qomaruddin,%20saya%20telah%20mendaftar%20dengan%20Nomor%20Registrasi%20${registrationResult?.no_registrasi}%20atas%20nama%20${encodeURIComponent(registrationResult?.nama_lengkap)}`"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 rounded-xl text-xs font-semibold gap-2 flex-1 sm:flex-none"
              >
                <MessageCircle class="w-4 h-4 text-emerald-600" />
                <span>Konfirmasi WhatsApp</span>
              </a>
            </div>

            <div class="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                class="btn btn-ghost text-xs font-semibold text-base-content/75"
                @click="resetAndRegisterAgain"
              >
                Daftar Santri Lainnya
              </button>
              <button
                type="button"
                class="btn btn-neutral rounded-xl text-xs font-semibold"
                @click="router.push('/pendaftaran')"
              >
                Selesai & Ke Beranda
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@media print {
  body {
    background: white !important;
    color: black !important;
  }
}
</style>
