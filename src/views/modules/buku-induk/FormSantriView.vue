<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { bukuIndukService } from '@/services/bukuIndukService'
import { absensiService } from '@/services/absensiService'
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
  Upload,
  Camera,
  Trash2,
  Trophy,
  Plus,
  Info,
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
  no_registrasi: '',
  nisn: '',
  nik: '',
  nomor_kk: '',
  nama_lengkap: '',
  jenis_kelamin: 'L',
  tempat_lahir: 'Gresik',
  tanggal_lahir: '',
  anak_ke: 1,
  jumlah_saudara: 1,
  kewarganegaraan: 'Indonesia (WNI)',
  negara: 'Indonesia',
  tempat_tinggal: 'Bersama Orang Tua',
  transportasi: 'Mobil Pribadi',
  no_whatsapp: '',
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
  status_ayah: 'Masih Hidup',
  penghasilan_ayah: 'Rp. 2.000.000 - Rp. 4.999.999',
  telepon_ayah: '',

  nama_ibu: '',
  nik_ibu: '',
  tempat_lahir_ibu: '',
  tanggal_lahir_ibu: '',
  pekerjaan_ibu: 'Ibu Rumah Tangga',
  pendidikan_ibu: 'SLTA / Sederajat',
  status_ibu: 'Masih Hidup',
  penghasilan_ibu: 'Tidak Berpenghasilan',
  telepon_ibu: '',

  status_wali: 'Sama dengan orang tua',
  nama_wali: '',
  nik_wali: '',
  telepon_wali: '',
  email_wali: '',
  pekerjaan_wali: '',

  // Akademik & Asal
  kategori_santri: 'REGULER',
  sekolah_asal_kategori: 'Lainnya',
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

  // Pendaftaran PSB (Penerimaan Santri Baru)
  jenis_pendaftaran: 'Siswa Baru',
  gelombang: 'Gelombang Inden 2027/2028',
  hafalan_quran: 'Tidak',
  jumlah_juz: 0,

  // Prestasi
  prestasi: [],
})

const addPrestasi = () => {
  if (!Array.isArray(form.prestasi)) form.prestasi = []
  form.prestasi.push({
    id: Date.now(),
    jenis: 'Sains',
    tingkat: 'Kabupaten',
    nama: '',
    tahun: new Date().getFullYear().toString(),
    penyelenggara: '',
  })
}

const removePrestasi = (idx) => {
  if (Array.isArray(form.prestasi)) {
    form.prestasi.splice(idx, 1)
  }
}

// File Upload Handling (Native Camera / Gallery on HP or File Browser on PC)
const fileInputRef = ref(null)
const uploadError = ref('')

const triggerFileInput = () => {
  if (fileInputRef.value) {
    fileInputRef.value.click()
  }
}

const handleFileChange = (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  // Validation: Max 5MB, image only
  if (!file.type.startsWith('image/')) {
    uploadError.value = 'File harus berupa gambar (JPG, PNG, atau WEBP).'
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    uploadError.value = 'Ukuran file foto maksimal 5 MB.'
    return
  }

  uploadError.value = ''
  const reader = new FileReader()
  reader.onload = (e) => {
    form.foto_santri = e.target.result // Base64 Data URL
  }
  reader.readAsDataURL(file)
}

const handleRemovePhoto = () => {
  form.foto_santri = ''
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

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

const kelasMadinOptions = ref([
  { label: 'Sifir Awal A PA', value: 'Sifir Awal A PA' },
  { label: 'Sifir Awal B PI', value: 'Sifir Awal B PI' },
  { label: 'Sifir Tsani A PA', value: 'Sifir Tsani A PA' },
  { label: 'Sifir Tsani B PI', value: 'Sifir Tsani B PI' },
  { label: 'Sifir Tsalis A PA', value: 'Sifir Tsalis A PA' },
  { label: 'Sifir Robi\' A PA', value: 'Sifir Robi\' A PA' },
  { label: 'Sifir Khomis A PA', value: 'Sifir Khomis A PA' },
  { label: 'Sifir Sadis A PA', value: 'Sifir Sadis A PA' },
])

const statusMondokOptions = [
  { label: 'Mondok (Santri Mukim)', value: 'Mondok (Santri Mukim)' },
  { label: 'Non-Mondok (Santri Kalong)', value: 'Non-Mondok (Santri Kalong)' },
]

const kategoriSantriOptions = [
  { label: 'VIP (Kamar Khusus / Fasilitas Lengkap)', value: 'VIP' },
  { label: 'REGULER (Kamar Standar Mukim)', value: 'REGULER' },
  { label: 'BIASA (Santri Reguler Standar / Kalong)', value: 'BIASA' },
]

const kelompokOptions = ref([
  { label: 'Ngaji Subuh - Tahfidz Juz 1-5 Putra', value: 'Ngaji Subuh - Tahfidz Juz 1-5 Putra' },
  { label: 'Ngaji Subuh - Tahsin & Bin-Nadhor Putri', value: 'Ngaji Subuh - Tahsin & Bin-Nadhor Putri' },
  { label: 'Ngaji Sore - Sorogan Fathul Qorib Putra', value: 'Ngaji Sore - Sorogan Fathul Qorib Putra' },
  { label: 'Ngaji Sore - Sorogan Safinatun Najah Putri', value: 'Ngaji Sore - Sorogan Safinatun Najah Putri' },
  { label: 'Belum Mengikuti Kelompok Ngaji Khusus', value: 'Belum Mengikuti Kelompok Ngaji Khusus' },
])

const loadMasterReferences = async () => {
  try {
    const [resKelas, resKelompok] = await Promise.all([
      absensiService.getMasterKelasMadin(),
      absensiService.getMasterKelompokBelajar(),
    ])
    if (resKelas?.data?.length) {
      kelasMadinOptions.value = resKelas.data.map((k) => ({
        label: `${k.nama} (${k.gender === 'PI' ? 'Putri' : 'Putra'})`,
        value: k.nama,
      }))
    }
    if (resKelompok?.data?.length) {
      kelompokOptions.value = [
        ...resKelompok.data.map((g) => ({
          label: `${g.nama} (${g.waktu_ngaji === 'SUBUH' ? 'Ngaji Subuh' : 'Ngaji Sore'})`,
          value: g.nama,
        })),
        { label: 'Belum Mengikuti Kelompok Ngaji Khusus', value: 'Belum Mengikuti Kelompok Ngaji Khusus' },
      ]
    }
  } catch (err) {
    console.error('Gagal memuat referensi kelas/kelompok:', err)
  }
}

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
  { id: 'prestasi', label: '5. Riwayat Prestasi', icon: Trophy },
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
  loadMasterReferences()
  loadExistingData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Page with Breadcrumb & Action Toolbar -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-base-200">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-base-content">
            {{ isEdit ? 'Ubah Data' : 'Tambah' }}
          </h1>
          <span class="text-primary font-semibold text-xl sm:text-2xl">Santri</span>
        </div>
        <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
          Lengkapi formulir biodata dan data keluarga santri.
        </p>
      </div>

      <!-- Breadcrumbs & Batal Action -->
      <div class="flex items-center justify-between sm:justify-end gap-3 flex-wrap">
        <div class="text-xs breadcrumbs py-0 text-base-content/70 hidden md:block">
          <ul>
            <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
            <li><span>Master</span></li>
            <li><router-link to="/modules/buku-induk/data-pokok/list">Santri</router-link></li>
            <li class="font-semibold text-primary">
              {{ isEdit ? 'Ubah Biodata' : 'Tambah Baru' }}
            </li>
          </ul>
        </div>

        <BaseButton variant="ghost" size="sm" @click="handleCancel">
          <template #icon-left>
            <ArrowLeft class="w-4 h-4" />
          </template>
          Batal
        </BaseButton>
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
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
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

            <div class="grid grid-cols-2 gap-3">
              <BaseInput
                v-model="form.anak_ke"
                label="Anak Ke-"
                type="number"
                placeholder="1"
              />
              <BaseInput
                v-model="form.jumlah_saudara"
                label="Jumlah Saudara"
                type="number"
                placeholder="2"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <BaseSelect
                v-model="form.kewarganegaraan"
                label="Kewarganegaraan"
                :options="[
                  { label: 'Indonesia (WNI)', value: 'Indonesia (WNI)' },
                  { label: 'WNA (Asing)', value: 'WNA' }
                ]"
              />
              <BaseInput
                v-model="form.negara"
                label="Negara"
                placeholder="Indonesia"
              />
            </div>

            <BaseSelect
              v-model="form.tempat_tinggal"
              label="Tempat Tinggal"
              :options="[
                { label: 'Bersama Orang Tua', value: 'Bersama Orang Tua' },
                { label: 'Pesantren / Asrama', value: 'Pesantren / Asrama' },
                { label: 'Wali / Saudara', value: 'Wali / Saudara' },
                { label: 'Kost / Mandiri', value: 'Kost / Mandiri' }
              ]"
            />

            <BaseSelect
              v-model="form.transportasi"
              label="Moda Transportasi"
              :options="[
                { label: 'Mobil Pribadi', value: 'Mobil Pribadi' },
                { label: 'Sepeda Motor', value: 'Sepeda Motor' },
                { label: 'Jalan Kaki', value: 'Jalan Kaki' },
                { label: 'Angkutan Umum / Bus', value: 'Angkutan Umum' },
                { label: 'Sepeda Onthel', value: 'Sepeda Onthel' }
              ]"
            />

            <BaseInput
              v-model="form.no_whatsapp"
              label="Nomor WhatsApp Santri / Ortu"
              placeholder="Contoh: 081217629545"
            />

            <BaseInput
              v-model="form.riwayat_sakit"
              label="Riwayat Sakit Berat / Alergi"
              placeholder="Contoh: Tidak ada / Asma ringan"
            />

            <!-- Upload Pasfoto Santri (Direct from Mobile Gallery or PC File) -->
            <div class="md:col-span-2">
              <label class="label pb-1.5">
                <span class="label-text font-semibold text-xs text-base-content/85 flex items-center gap-1.5">
                  <Camera class="w-4 h-4 text-primary" />
                  Foto Resmi Santri (Format Pasfoto 3x4)
                </span>
                <span class="label-text-alt text-[11px] text-base-content/60">
                  Langsung dari Galeri HP / File Komputer
                </span>
              </label>

              <!-- Hidden native file input (accepts camera/gallery on mobile) -->
              <input
                ref="fileInputRef"
                type="file"
                accept="image/*"
                class="hidden"
                @change="handleFileChange"
              />

              <!-- Upload Container -->
              <div class="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 rounded-2xl bg-base-200/50 border-2 border-dashed border-base-300">
                <!-- 3x4 Preview Box -->
                <div class="relative w-28 h-36 sm:w-32 sm:h-44 rounded-xl border-2 border-base-300 bg-base-100 p-1 flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
                  <img
                    v-if="form.foto_santri && !form.foto_santri.includes('drive.google.com')"
                    :src="form.foto_santri"
                    alt="Foto Profil Santri"
                    width="128"
                    height="176"
                    class="w-full h-full object-cover rounded-lg"
                  />
                  <div v-else class="flex flex-col items-center justify-center text-center p-2 text-base-content/40">
                    <User class="w-12 h-12 text-base-content/30 mb-1" />
                    <span class="text-[10px] font-bold uppercase tracking-wider text-base-content/50">Foto 3x4</span>
                    <span class="text-[9px] text-base-content/40">Belum ada foto</span>
                  </div>

                  <!-- Format Badge -->
                  <BaseBadge variant="neutral" size="xs" class="absolute top-1.5 right-1.5 font-mono text-[9px]">
                    3x4
                  </BaseBadge>
                </div>

                <!-- Action & Upload Controls -->
                <div class="flex-1 space-y-2 text-center sm:text-left">
                  <div>
                    <h4 class="font-bold text-sm text-base-content">Unggah Pasfoto Santri</h4>
                    <p class="text-xs text-base-content/65 mt-0.5 leading-relaxed">
                      Pilih foto dari galeri HP atau komputer. Foto ini digunakan untuk kartu santri, cetak buku induk, dan berkas pendaftaran.
                    </p>
                  </div>

                  <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                    <BaseButton
                      type="button"
                      variant="primary"
                      size="sm"
                      @click="triggerFileInput"
                    >
                      <template #icon-left>
                        <Upload class="w-4 h-4" />
                      </template>
                      {{ form.foto_santri && !form.foto_santri.includes('drive.google.com') ? 'Ganti Foto dari Galeri' : 'Pilih Foto dari Galeri / File' }}
                    </BaseButton>

                    <BaseButton
                      v-if="form.foto_santri"
                      type="button"
                      variant="ghost"
                      size="sm"
                      class="text-error hover:bg-error/15"
                      @click="handleRemovePhoto"
                    >
                      <template #icon-left>
                        <Trash2 class="w-4 h-4" />
                      </template>
                      Hapus Foto
                    </BaseButton>
                  </div>

                  <div v-if="uploadError" class="text-xs text-error font-medium flex items-center gap-1 justify-center sm:justify-start">
                    <AlertCircle class="w-3.5 h-3.5" />
                    <span>{{ uploadError }}</span>
                  </div>

                  <div class="text-[11px] text-base-content/50">
                    Format file didukung: <strong>JPG, PNG, JPEG, WEBP</strong> (Maks. 5 MB)
                  </div>
                </div>
              </div>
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
              <BaseBadge variant="primary" size="sm">A</BaseBadge>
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

              <BaseInput
                v-model="form.telepon_ayah"
                label="Nomor HP / WhatsApp Ayah"
                placeholder="Contoh: 081217629545"
              />

              <BaseSelect
                v-model="form.status_ayah"
                label="Status Ayah Kandung"
                :options="[
                  { label: 'Masih Hidup', value: 'Masih Hidup' },
                  { label: 'Meninggal Dunia', value: 'Meninggal' }
                ]"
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

              <div class="md:col-span-2">
                <BaseSelect
                  v-model="form.penghasilan_ayah"
                  label="Penghasilan Bulanan Ayah"
                  :options="[
                    { label: '< Rp. 1.000.000', value: '< Rp. 1.000.000' },
                    { label: 'Rp. 1.000.000 - Rp. 1.999.999', value: 'Rp. 1.000.000 - Rp. 1.999.999' },
                    { label: 'Rp. 2.000.000 - Rp. 4.999.999', value: 'Rp. 2.000.000 - Rp. 4.999.999' },
                    { label: 'Rp. 5.000.000 - Rp. 9.999.999', value: 'Rp. 5.000.000 - Rp. 9.999.999' },
                    { label: '>= Rp. 10.000.000', value: '>= Rp. 10.000.000' },
                    { label: 'Tidak Berpenghasilan', value: 'Tidak Berpenghasilan' }
                  ]"
                />
              </div>
            </div>
          </div>

          <!-- B. Data Ibu Kandung -->
          <div class="p-4 rounded-xl bg-base-200/40 border border-base-200 space-y-4">
            <div class="font-bold text-sm text-primary uppercase tracking-wider flex items-center gap-2">
              <BaseBadge variant="primary" size="sm">B</BaseBadge>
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

              <BaseInput
                v-model="form.telepon_ibu"
                label="Nomor HP / WhatsApp Ibu"
                placeholder="Contoh: 089676058662"
              />

              <BaseSelect
                v-model="form.status_ibu"
                label="Status Ibu Kandung"
                :options="[
                  { label: 'Masih Hidup', value: 'Masih Hidup' },
                  { label: 'Meninggal Dunia', value: 'Meninggal' }
                ]"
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

              <div class="md:col-span-2">
                <BaseSelect
                  v-model="form.penghasilan_ibu"
                  label="Penghasilan Bulanan Ibu"
                  :options="[
                    { label: 'Tidak Berpenghasilan', value: 'Tidak Berpenghasilan' },
                    { label: '< Rp. 1.000.000', value: '< Rp. 1.000.000' },
                    { label: 'Rp. 1.000.000 - Rp. 1.999.999', value: 'Rp. 1.000.000 - Rp. 1.999.999' },
                    { label: 'Rp. 2.000.000 - Rp. 4.999.999', value: 'Rp. 2.000.000 - Rp. 4.999.999' },
                    { label: '>= Rp. 5.000.000', value: '>= Rp. 5.000.000' }
                  ]"
                />
              </div>
            </div>
          </div>

          <!-- C. Wali & Kontak Darurat -->
          <div class="p-4 rounded-xl bg-base-200/40 border border-base-200 space-y-4">
            <div class="font-bold text-sm text-primary uppercase tracking-wider flex items-center gap-2">
              <BaseBadge variant="primary" size="sm">C</BaseBadge>
              Wali Santri & Kontak WhatsApp Darurat
            </div>

            <div class="space-y-4">
              <BaseSelect
                v-model="form.status_wali"
                label="Punya Wali?"
                :options="[
                  { label: 'Sama dengan orang tua', value: 'Sama dengan orang tua' },
                  { label: 'Ada Wali Khusus', value: 'Ada Wali Khusus' },
                  { label: 'Tidak Ada Wali', value: 'Tidak Ada Wali' }
                ]"
              />

              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <BaseInput
                  v-model="form.nama_wali"
                  label="Nama Wali"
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

          <!-- Quick Tip for Admin: Bulk management in Master -->
          <div class="p-3 bg-primary/5 border border-primary/20 rounded-xl flex items-start gap-2.5 text-xs">
            <Info class="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div class="text-base-content/80 leading-relaxed">
              <strong class="text-primary font-bold">Penempatan Massal Lebih Cepat:</strong>
              Agar tidak perlu memilih satu per satu untuk setiap santri, Anda juga dapat mengalokasikan santri secara massal melalui
              <span class="font-semibold text-base-content">Modul Absensi &gt; Master Kelas Madin</span> dan
              <span class="font-semibold text-base-content">Modul Absensi &gt; Master Kelompok Belajar</span>. Data pada formulir ini otomatis tersinkronisasi.
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseSelect
              v-model="form.kelas_madin"
              label="Kelas Madin (Madrasah Diniyah) *"
              :options="kelasMadinOptions"
              required
              help-text="Tersinkron otomatis dengan Master Kelas Madin (dapat diatur massal di menu Master)"
              @change="form.kelas_rombel = form.kelas_madin"
            />

            <BaseSelect
              v-model="form.kelompok_belajar"
              label="Kelompok Belajar / Halaqah Kitab *"
              :options="kelompokOptions"
              required
              help-text="Tersinkron otomatis dengan Master Kelompok Belajar (dapat diatur massal di menu Master)"
            />

            <BaseSelect
              v-model="form.status_mondok"
              label="Status Keberadaan Santri (Mondok / Kalong) *"
              :options="statusMondokOptions"
              required
            />

            <BaseSelect
              v-model="form.kategori_santri"
              label="Kategori Santri (Skema Tarif Pembayaran) *"
              :options="kategoriSantriOptions"
              required
              help-text="Menentukan skema tarif tagihan & pembayaran SPP/pondok (VIP, REGULER, BIASA)"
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

            <!-- PSB & Registrasi Fields -->
            <BaseSelect
              v-model="form.jenis_pendaftaran"
              label="Jenis Pendaftaran"
              :options="[
                { label: 'Siswa Baru', value: 'Siswa Baru' },
                { label: 'Pindahan', value: 'Pindahan' }
              ]"
            />

            <BaseSelect
              v-model="form.gelombang"
              label="Jalur / Gelombang Pendaftaran"
              :options="[
                { label: 'Gelombang Inden 2027/2028', value: 'Gelombang Inden 2027/2028' },
                { label: 'Gelombang 1 Reguler', value: 'Gelombang 1 Reguler' },
                { label: 'Gelombang 2 Reguler', value: 'Gelombang 2 Reguler' }
              ]"
            />

            <BaseSelect
              v-model="form.hafalan_quran"
              label="Hafalan Al-Qur'an"
              :options="[
                { label: 'Ya', value: 'Ya' },
                { label: 'Tidak', value: 'Tidak' }
              ]"
            />

            <BaseInput
              v-if="form.hafalan_quran === 'Ya'"
              v-model="form.jumlah_juz"
              type="number"
              label="Jumlah Juz yang Dihafal"
              placeholder="Contoh: 2"
              min="1"
              max="30"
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

        <!-- TAB 5: RIWAYAT PRESTASI -->
        <div v-show="activeTab === 'prestasi'" class="space-y-6">
          <div class="border-b border-base-200 pb-3 flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 class="text-base font-bold text-base-content flex items-center gap-2">
                <Trophy class="w-5 h-5 text-primary" />
                Bagian 5: Riwayat Prestasi & Kejuaraan
              </h3>
              <p class="text-xs text-base-content/60">
                Catatan prestasi santri di bidang akademik, keagamaan, olahraga, maupun seni.
              </p>
            </div>
            <BaseButton variant="outline" size="xs" class="gap-1 font-semibold" @click="addPrestasi">
              <template #icon-left>
                <Plus class="w-3.5 h-3.5" />
              </template>
              Tambah Baris Prestasi
            </BaseButton>
          </div>

          <div class="overflow-x-auto rounded-xl border border-base-300">
            <table class="table w-full text-xs">
              <thead class="bg-base-200/90 text-base-content text-[11px] uppercase font-bold border-b border-base-300">
                <tr>
                  <th class="w-10 text-center">#</th>
                  <th class="min-w-[130px]">Jenis</th>
                  <th class="min-w-[130px]">Tingkat</th>
                  <th class="min-w-[260px]">Nama Prestasi / Lomba</th>
                  <th class="min-w-[90px]">Tahun</th>
                  <th class="min-w-[190px]">Penyelenggara</th>
                  <th class="w-12 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-base-200">
                <tr v-for="(item, idx) in form.prestasi" :key="item.id || idx" class="hover:bg-base-200/30">
                  <td class="text-center font-bold text-base-content/60">{{ idx + 1 }}</td>
                  <td>
                    <select v-model="item.jenis" class="select select-bordered select-xs w-full rounded-lg">
                      <option value="Sains">Sains</option>
                      <option value="Keagamaan">Keagamaan</option>
                      <option value="Olahraga">Olahraga</option>
                      <option value="Seni & Budaya">Seni & Budaya</option>
                      <option value="Bahasa">Bahasa</option>
                      <option value="Lain-lain">Lain-lain</option>
                    </select>
                  </td>
                  <td>
                    <select v-model="item.tingkat" class="select select-bordered select-xs w-full rounded-lg">
                      <option value="Kecamatan">Kecamatan</option>
                      <option value="Kabupaten">Kabupaten</option>
                      <option value="Provinsi">Provinsi</option>
                      <option value="Nasional">Nasional</option>
                      <option value="Internasional">Internasional</option>
                    </select>
                  </td>
                  <td>
                    <input
                      v-model="item.nama"
                      type="text"
                      class="input input-bordered input-xs w-full rounded-lg"
                      placeholder="Nama kejuaraan/lomba"
                    />
                  </td>
                  <td>
                    <input
                      v-model="item.tahun"
                      type="text"
                      class="input input-bordered input-xs w-full rounded-lg text-center"
                      placeholder="2024"
                    />
                  </td>
                  <td>
                    <input
                      v-model="item.penyelenggara"
                      type="text"
                      class="input input-bordered input-xs w-full rounded-lg"
                      placeholder="Penyelenggara kegiatan"
                    />
                  </td>
                  <td class="text-center">
                    <button
                      type="button"
                      class="btn btn-ghost btn-xs btn-square text-error hover:bg-error/10"
                      @click="removePrestasi(idx)"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
                <tr v-if="!form.prestasi || form.prestasi.length === 0">
                  <td colspan="7" class="text-center py-6 text-base-content/50">
                    Belum ada riwayat prestasi. Klik tombol "+ Tambah Baris Prestasi" untuk menambahkan.
                  </td>
                </tr>
              </tbody>
            </table>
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

