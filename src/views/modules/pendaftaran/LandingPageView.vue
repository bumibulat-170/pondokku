<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'
import { pendaftaranService } from '@/services/pendaftaranService'
import {
  BaseButton,
  BaseInput,
  BaseSelect,
  BaseCard,
  BaseModal,
  BaseBadge,
} from '@/components/base'
import {
  BookOpen,
  UserPlus,
  LogIn,
  Sun,
  Moon,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck,
  FileText,
  Users,
  Award,
  Sparkles,
  ArrowRight,
  AlertCircle,
  HelpCircle,
  Phone,
  Mail,
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

// Quick Status Check state
const searchStatusQuery = ref('')
const searchStatusLoading = ref(false)
const searchStatusResult = ref(null)
const searchStatusError = ref('')

// Registration Modal state
const isRegisterModalOpen = ref(false)
const registerSubmitting = ref(false)
const registrationSuccess = ref(null)

const registerForm = ref({
  nama_lengkap: '',
  nik: '',
  jenis_kelamin: 'L',
  tempat_lahir: '',
  tanggal_lahir: '',
  sekolah_asal: '',
  nama_wali: '',
  telepon_wali: '',
})

const genderOptions = [
  { label: 'Laki-laki', value: 'L' },
  { label: 'Perempuan', value: 'P' },
]

// Stats
const stats = ref({
  total_siswa: 1248,
  pendaftar_baru: 142,
  terverifikasi: 128,
  periode: '2026/2027',
})

// Methods
const handleCheckStatus = async () => {
  if (!searchStatusQuery.value.trim()) {
    searchStatusError.value = 'Silakan masukkan Nomor Registrasi atau NIK Anda.'
    searchStatusResult.value = null
    return
  }

  searchStatusLoading.value = true
  searchStatusError.value = ''
  searchStatusResult.value = null

  try {
    const res = await pendaftaranService.checkStatus(searchStatusQuery.value)
    searchStatusResult.value = res.data
  } catch (err) {
    searchStatusError.value = err.message || 'Data pendaftaran tidak ditemukan.'
  } finally {
    searchStatusLoading.value = false
  }
}

const handleOpenRegisterModal = () => {
  registrationSuccess.value = null
  isRegisterModalOpen.value = true
}

const handleSubmitRegistration = async () => {
  if (
    !registerForm.value.nama_lengkap ||
    !registerForm.value.nik ||
    !registerForm.value.nama_wali ||
    !registerForm.value.telepon_wali
  ) {
    alert('Mohon lengkapi data wajib bertanda bintang (*).')
    return
  }

  registerSubmitting.value = true
  try {
    const res = await pendaftaranService.submitRegistration(registerForm.value)
    registrationSuccess.value = res.data
    // Reset form
    registerForm.value = {
      nama_lengkap: '',
      nik: '',
      jenis_kelamin: 'L',
      tempat_lahir: '',
      tanggal_lahir: '',
      sekolah_asal: '',
      nama_wali: '',
      telepon_wali: '',
    }
  } catch (err) {
    alert(err.message || 'Gagal mengirim pendaftaran')
  } finally {
    registerSubmitting.value = false
  }
}

const scrollToSection = (id) => {
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

onMounted(() => {
  appStore.initTheme()
})
</script>

<template>
  <div class="min-h-screen bg-base-200 text-base-content flex flex-col">
    <!-- 1. Public Sticky Navbar -->
    <header class="sticky top-0 z-30 bg-base-100/90 backdrop-blur-md border-b border-base-300 transition-colors">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <!-- Logo & Branding -->
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary text-primary-content flex items-center justify-center shadow-sm font-bold flex-shrink-0">
            <BookOpen class="w-5 h-5" />
          </div>
          <div class="flex flex-col">
            <span class="font-extrabold text-sm sm:text-base tracking-tight leading-none text-base-content">
              Sistem Buku Induk & Pendaftaran
            </span>
            <span class="text-[11px] font-medium text-primary mt-0.5">
              Pondok Pesantren Terpadu
            </span>
          </div>
        </div>

        <!-- Quick Nav Links (Desktop) -->
        <nav class="hidden md:flex items-center gap-6 text-xs sm:text-sm font-medium text-base-content/75">
          <button type="button" class="hover:text-primary transition-colors" @click="scrollToSection('hero')">
            Beranda
          </button>
          <button type="button" class="hover:text-primary transition-colors" @click="scrollToSection('alur')">
            Alur Pendataan
          </button>
          <button type="button" class="hover:text-primary transition-colors" @click="scrollToSection('cek-status')">
            Cek Status
          </button>
          <button type="button" class="hover:text-primary transition-colors" @click="scrollToSection('tentang')">
            Tentang Sistem
          </button>
        </nav>

        <!-- Right Action Buttons -->
        <div class="flex items-center gap-2">
          <!-- Theme Switcher -->
          <BaseButton
            variant="ghost"
            size="sm"
            aria-label="Toggle Mode Tampilan"
            @click="appStore.toggleTheme"
          >
            <template #icon-left>
              <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning" />
              <Moon v-else class="w-4 h-4 text-secondary" />
            </template>
          </BaseButton>

          <!-- Login or Portal Button -->
          <BaseButton
            v-if="authStore.isAuthenticated"
            variant="primary"
            size="sm"
            @click="router.push('/portal')"
          >
            <template #icon-left>
              <Sparkles class="w-4 h-4" />
            </template>
            Buka Portal
          </BaseButton>

          <BaseButton
            v-else
            variant="primary"
            size="sm"
            @click="router.push('/login')"
          >
            <template #icon-left>
              <LogIn class="w-4 h-4" />
            </template>
            Masuk Petugas
          </BaseButton>
        </div>
      </div>
    </header>

    <!-- Main Landing Page Content -->
    <main class="flex-1 space-y-16 sm:space-y-24 pb-20">
      <!-- 2. Hero Section -->
      <section id="hero" class="relative overflow-hidden pt-12 sm:pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <!-- Glow / Backdrop effect -->
        <div class="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10"></div>

        <div class="text-center max-w-3xl mx-auto space-y-6">
          <BaseBadge variant="primary" size="md" class="px-3 py-1 font-semibold">
            <template #icon-left>
              <Sparkles class="w-3.5 h-3.5" />
            </template>
            Penerimaan & Pendataan Digital Tahun Ajaran 2026/2027
          </BaseBadge>

          <h1 class="text-3xl sm:text-5xl font-extrabold tracking-tight text-base-content leading-tight">
            Digitalisasi Arsip <span class="text-primary">Buku Induk</span> & Pendaftaran Santri Baru
          </h1>

          <p class="text-sm sm:text-base text-base-content/75 leading-relaxed">
            Platform modern terintegrasi untuk pendataan peserta didik dari proses seleksi awal hingga penerbitan Nomor Induk resmi dan pelacakan riwayat akademik santri.
          </p>

          <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
            <BaseButton
              variant="primary"
              size="lg"
              @click="handleOpenRegisterModal"
            >
              <template #icon-left>
                <UserPlus class="w-5 h-5" />
              </template>
              Daftar / Ajukan Pendataan
            </BaseButton>

            <BaseButton
              variant="outline"
              size="lg"
              @click="scrollToSection('cek-status')"
            >
              <template #icon-left>
                <Search class="w-5 h-5" />
              </template>
              Cek Status Seleksi
            </BaseButton>
          </div>
        </div>

        <!-- 3. Highlight Statistik Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-14 sm:mt-18">
          <BaseCard>
            <div class="flex items-center gap-3.5">
              <div class="w-11 h-11 rounded-xl bg-primary/15 text-primary flex items-center justify-center flex-shrink-0">
                <Users class="w-6 h-6" />
              </div>
              <div>
                <p class="text-2xl sm:text-3xl font-extrabold text-base-content">{{ stats.total_siswa.toLocaleString('id-ID') }}</p>
                <p class="text-xs text-base-content/60 font-medium">Santri di Buku Induk</p>
              </div>
            </div>
          </BaseCard>

          <BaseCard>
            <div class="flex items-center gap-3.5">
              <div class="w-11 h-11 rounded-xl bg-secondary/15 text-secondary flex items-center justify-center flex-shrink-0">
                <UserPlus class="w-6 h-6" />
              </div>
              <div>
                <p class="text-2xl sm:text-3xl font-extrabold text-base-content">{{ stats.pendaftar_baru }}</p>
                <p class="text-xs text-base-content/60 font-medium">Pendaftar Periode Ini</p>
              </div>
            </div>
          </BaseCard>

          <BaseCard>
            <div class="flex items-center gap-3.5">
              <div class="w-11 h-11 rounded-xl bg-success/15 text-success flex items-center justify-center flex-shrink-0">
                <CheckCircle2 class="w-6 h-6" />
              </div>
              <div>
                <p class="text-2xl sm:text-3xl font-extrabold text-base-content">{{ stats.terverifikasi }}</p>
                <p class="text-xs text-base-content/60 font-medium">Berkas Terverifikasi</p>
              </div>
            </div>
          </BaseCard>

          <BaseCard>
            <div class="flex items-center gap-3.5">
              <div class="w-11 h-11 rounded-xl bg-accent/15 text-accent flex items-center justify-center flex-shrink-0">
                <Award class="w-6 h-6" />
              </div>
              <div>
                <p class="text-xl sm:text-2xl font-extrabold text-base-content">{{ stats.periode }}</p>
                <p class="text-xs text-base-content/60 font-medium">Gelombang Pendaftaran Aktif</p>
              </div>
            </div>
          </BaseCard>
        </div>
      </section>

      <!-- 4. Alur Pendaftaran ke Buku Induk -->
      <section id="alur" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-10">
          <BaseBadge variant="secondary" size="sm">Alur Pendataan Terpadu</BaseBadge>
          <h2 class="text-2xl sm:text-3xl font-bold mt-2 text-base-content">
            3 Tahap Menjadi Santri Resmi
          </h2>
          <p class="text-xs sm:text-sm text-base-content/70 mt-1">
            Dari pengisian formulir biodata hingga penerbitan Nomor Induk Peserta Didik
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <BaseCard>
            <div class="space-y-3">
              <div class="w-10 h-10 rounded-xl bg-primary text-primary-content flex items-center justify-center font-bold text-base shadow-xs">
                1
              </div>
              <h3 class="text-base font-bold text-base-content">Pengisian Formulir Awal</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Calon santri atau wali mengisi formulir identitas diri, NISN, NIK, dan data orang tua/wali secara online.
              </p>
            </div>
          </BaseCard>

          <BaseCard>
            <div class="space-y-3">
              <div class="w-10 h-10 rounded-xl bg-secondary text-secondary-content flex items-center justify-center font-bold text-base shadow-xs">
                2
              </div>
              <h3 class="text-base font-bold text-base-content">Verifikasi & Seleksi Berkas</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Panitia pendaftaran memeriksa keabsahan dokumen, riwayat kesehatan, dan hasil tes kemampuan baca Al-Qur'an.
              </p>
            </div>
          </BaseCard>

          <BaseCard>
            <div class="space-y-3">
              <div class="w-10 h-10 rounded-xl bg-accent text-accent-content flex items-center justify-center font-bold text-base shadow-xs">
                3
              </div>
              <h3 class="text-base font-bold text-base-content">Penerbitan Nomor Induk</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Data yang disetujui otomatis masuk ke Buku Induk resmi pesantren dan diterbitkan Nomor Induk Santri (NIS).
              </p>
            </div>
          </BaseCard>
        </div>
      </section>

      <!-- 5. Fitur Cek Status Pendaftaran Cepat -->
      <section id="cek-status" class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <BaseCard>
          <div class="space-y-6">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                <Search class="w-5 h-5" />
              </div>
              <div>
                <h2 class="text-lg sm:text-xl font-bold text-base-content">Cek Status Pendaftaran Cepat</h2>
                <p class="text-xs sm:text-sm text-base-content/65">
                  Masukkan Nomor Registrasi (contoh: <code class="font-mono font-bold text-primary">REG2026001</code>) atau NIK santri
                </p>
              </div>
            </div>

            <!-- Search Form -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <div class="flex-1">
                <BaseInput
                  v-model="searchStatusQuery"
                  label="Nomor Registrasi atau NIK"
                  placeholder="Ketik REG2026001 atau NIK 16 digit..."
                  :error="searchStatusError"
                  @keyup.enter="handleCheckStatus"
                />
              </div>
              <BaseButton
                variant="primary"
                :loading="searchStatusLoading"
                class="sm:mb-0 mb-1"
                @click="handleCheckStatus"
              >
                <template #icon-left>
                  <Search class="w-4 h-4" />
                </template>
                Periksa Status
              </BaseButton>
            </div>

            <!-- Search Result Alert Box -->
            <transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0 -translate-y-2"
              enter-to-class="opacity-100 translate-y-0"
            >
              <div
                v-if="searchStatusResult"
                class="p-4 sm:p-5 rounded-2xl bg-base-200 border border-base-300 space-y-3"
              >
                <div class="flex items-center justify-between flex-wrap gap-2">
                  <div class="flex items-center gap-2">
                    <CheckCircle2 class="w-5 h-5 text-success" />
                    <span class="font-bold text-sm text-base-content">Data Pendaftaran Ditemukan</span>
                  </div>
                  <BaseBadge
                    :variant="searchStatusResult.status_verifikasi === 'TERVERIFIKASI' ? 'success' : searchStatusResult.status_verifikasi === 'DITOLAK' ? 'error' : 'warning'"
                    size="md"
                  >
                    {{ searchStatusResult.status_verifikasi }}
                  </BaseBadge>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-base-300/60">
                  <div>
                    <span class="text-base-content/60">Nomor Registrasi:</span>
                    <p class="font-mono font-bold text-base-content">{{ searchStatusResult.no_registrasi }}</p>
                  </div>
                  <div>
                    <span class="text-base-content/60">Nama Calon Santri:</span>
                    <p class="font-bold text-base-content">{{ searchStatusResult.nama_lengkap }}</p>
                  </div>
                  <div>
                    <span class="text-base-content/60">Asal Sekolah:</span>
                    <p class="font-medium text-base-content">{{ searchStatusResult.sekolah_asal || '-' }}</p>
                  </div>
                  <div>
                    <span class="text-base-content/60">Tanggal Pendaftaran:</span>
                    <p class="font-medium text-base-content">{{ searchStatusResult.tanggal_daftar }}</p>
                  </div>
                </div>

                <div
                  v-if="searchStatusResult.status_verifikasi === 'TERVERIFIKASI'"
                  class="p-3 bg-success/10 text-success rounded-xl text-xs flex items-center gap-2 font-medium"
                >
                  <CheckCircle2 class="w-4 h-4 flex-shrink-0" />
                  <span>Selamat! Berkas Anda telah diverifikasi. Silakan menunggu informasi penerbitan Nomor Induk.</span>
                </div>
              </div>
            </transition>
          </div>
        </BaseCard>
      </section>

      <!-- 6. Tentang Sistem Section -->
      <section id="tentang" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <BaseCard>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8 py-4">
            <div class="flex flex-col items-center text-center space-y-2">
              <div class="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <ShieldCheck class="w-6 h-6" />
              </div>
              <h3 class="font-bold text-base text-base-content">Keamanan Arsip Terjamin</h3>
              <p class="text-xs text-base-content/70">
                Pencatatan data induk santri tersimpan aman, mencegah kehilangan buku fisik dan kerusakan arsip.
              </p>
            </div>

            <div class="flex flex-col items-center text-center space-y-2">
              <div class="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
                <Clock class="w-6 h-6" />
              </div>
              <h3 class="font-bold text-base text-base-content">Pencarian & Cetak Instan</h3>
              <p class="text-xs text-base-content/70">
                Cari data siswa dan cetak lembar buku induk resmi dalam hitungan detik untuk keperluan administrasi.
              </p>
            </div>

            <div class="flex flex-col items-center text-center space-y-2">
              <div class="w-12 h-12 rounded-2xl bg-accent/10 text-accent flex items-center justify-center">
                <Users class="w-6 h-6" />
              </div>
              <h3 class="font-bold text-base text-base-content">Integrasi Mutasi & Alumni</h3>
              <p class="text-xs text-base-content/70">
                Riwayat perpindahan masuk, keluar, dan kelulusan santri terdokumentasi rapi tanpa duplikasi data.
              </p>
            </div>
          </div>
        </BaseCard>
      </section>
    </main>

    <!-- Modal Form Pendaftaran Cepat -->
    <BaseModal
      v-model="isRegisterModalOpen"
      title="Formulir Pendaftaran Calon Santri Baru"
      max-width="2xl"
    >
      <!-- Success State -->
      <div v-if="registrationSuccess" class="py-6 text-center space-y-4">
        <div class="w-16 h-16 rounded-full bg-success/15 text-success flex items-center justify-center mx-auto">
          <CheckCircle2 class="w-10 h-10" />
        </div>
        <div class="space-y-1">
          <h3 class="text-xl font-bold text-base-content">Pendaftaran Berhasil Dikirim!</h3>
          <p class="text-xs sm:text-sm text-base-content/70">
            Simpan nomor registrasi Anda untuk melakukan pengecekan status berkas secara berkala:
          </p>
        </div>
        <div class="p-4 bg-primary/10 rounded-2xl border border-primary/20 max-w-sm mx-auto">
          <p class="text-xs text-base-content/60 uppercase tracking-wider font-semibold">Nomor Registrasi Anda</p>
          <p class="text-2xl font-mono font-extrabold text-primary mt-1">{{ registrationSuccess.no_registrasi }}</p>
        </div>
        <p class="text-xs text-base-content/60">
          Atas nama: <strong>{{ registrationSuccess.nama_lengkap }}</strong>
        </p>
      </div>

      <!-- Input Form -->
      <div v-else class="space-y-4 py-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="registerForm.nama_lengkap"
            label="Nama Lengkap Santri"
            placeholder="Sesuai akta kelahiran"
            required
          />
          <BaseInput
            v-model="registerForm.nik"
            label="NIK (Nomor Induk Kependudukan)"
            placeholder="16 digit angka"
            required
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseSelect
            v-model="registerForm.jenis_kelamin"
            label="Jenis Kelamin"
            :options="genderOptions"
            required
          />
          <BaseInput
            v-model="registerForm.sekolah_asal"
            label="Sekolah Asal"
            placeholder="SMP/MTs asal"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="registerForm.tempat_lahir"
            label="Tempat Lahir"
            placeholder="Kota kelahiran"
          />
          <BaseInput
            v-model="registerForm.tanggal_lahir"
            type="date"
            label="Tanggal Lahir"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-base-200">
          <BaseInput
            v-model="registerForm.nama_wali"
            label="Nama Orang Tua / Wali"
            placeholder="Nama ayah/ibu/wali"
            required
          />
          <BaseInput
            v-model="registerForm.telepon_wali"
            type="tel"
            label="Nomor WhatsApp / HP Wali"
            placeholder="Contoh: 081234567890"
            required
          />
        </div>
      </div>

      <template #footer>
        <div v-if="registrationSuccess" class="flex justify-end">
          <BaseButton variant="primary" size="sm" @click="isRegisterModalOpen = false">
            Selesai
          </BaseButton>
        </div>
        <div v-else class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isRegisterModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :loading="registerSubmitting"
            @click="handleSubmitRegistration"
          >
            Kirim Pendaftaran
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- Public Footer -->
    <footer class="bg-base-100 border-t border-base-300 py-8 px-4 sm:px-6 lg:px-8 text-xs text-base-content/60">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2">
          <BookOpen class="w-4 h-4 text-primary" />
          <span class="font-semibold text-base-content">Sistem Informasi Buku Induk & Pendaftaran Pondok</span>
        </div>
        <p>&copy; {{ new Date().getFullYear() }} Pondok Pesantren Terpadu. All rights reserved.</p>
      </div>
    </footer>
  </div>
</template>
