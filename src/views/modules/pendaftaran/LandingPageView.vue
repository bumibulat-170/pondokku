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
  HelpCircle,
  Phone,
  Mail,
  School,
  Building,
  GraduationCap,
  Calendar,
  Check,
  Plus,
  Minus,
  MessageCircle,
  ExternalLink,
  Laptop,
  Trophy,
  Flame,
  Menu,
  X,
  Compass,
  Star,
  Layers,
  HeartHandshake,
  Heart,
  FileCheck,
  Activity,
  Scroll,
  MapPin,
  CheckCheck,
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

// Mobile Drawer / Navigation State
const mobileMenuOpen = ref(false)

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
  nisn: '',
  jenis_kelamin: 'L',
  tempat_lahir: '',
  tanggal_lahir: '',
  sekolah_asal: '',
  sekolah_tujuan: 'MTs Assa\'adah II',
  nama_wali: '',
  telepon_wali: '',
})

const genderOptions = [
  { label: 'Laki-laki (Santri Putra)', value: 'L' },
  { label: 'Perempuan (Santri Putri)', value: 'P' },
]

const unitSekolahOptions = [
  { label: 'MTs. Assa\'adah II (Madrasah Tsanawiyah)', value: 'MTs Assa\'adah II' },
  { label: 'MTs. Assa\'adah I (Madrasah Tsanawiyah)', value: 'MTs Assa\'adah I' },
  { label: 'SMP Assa\'adah (Sekolah Menengah Pertama)', value: 'SMP Assa\'adah' },
  { label: 'MA Assa\'adah (Madrasah Aliyah Keagamaan / IPA / IPS)', value: 'MA Assa\'adah' },
  { label: 'SMA Assa\'adah (Sekolah Menengah Atas)', value: 'SMA Assa\'adah' },
  { label: 'SMK Assa\'adah (Kejuruan Teknologi & Manajemen)', value: 'SMK Assa\'adah' },
  { label: 'Takhasus Kitab Kuning & Tahfidz (Khusus Mukim Pondok)', value: 'Takhasus Kepesantrenan' },
]

// Accordion FAQ active index
const openFaqIndex = ref(0) // Default first item open

const toggleFaq = (index) => {
  openFaqIndex.value = openFaqIndex.value === index ? null : index
}

// Key Stats Data - Pondok Pesantren Qomaruddin
const stats = ref({
  tahun_pengabdian: '270+',
  alumni_tersebar: '15.000+',
  dewan_asatidz: '120+',
  unit_pendidikan: '8 Lembaga',
  tahun_ajaran: '2027/2028',
})

// Visi & Misi Resmi Pondok Pesantren Qomaruddin
const visiPesantren = "Pusat Pembentukan Generasi Ulul Albab yang Berwawasan Pesantren, Berakhlaqul Karimah dan Peduli Terhadap Pemberdayaan Masyarakat."

const misiPesantren = [
  {
    nomor: '01',
    judul: 'Kemantapan Aqidah & Keluhuran Akhlaq',
    desc: 'Mengantarkan para santri memiliki kemantapan aqidah, kedalaman spiritual, dan keluhuran akhlaq karimah berlandaskan nilai-nilai salafush sholih.',
  },
  {
    nomor: '02',
    judul: 'Adab ad-Diin wa ad-Dunya',
    desc: 'Mendorong para santri agar memiliki keahlian dan kepekaan dalam bidang pemikiran keagamaan serta kemasyarakatan yang membawa maslahat.',
  },
  {
    nomor: '03',
    judul: 'Pengembangan Iptek & Kesenian Islami',
    desc: 'Mengembangkan ilmu pengetahuan, teknologi, keterampilan, dan kesenian yang Islami melalui pengkajian dan penelitian ilmiah terpadu.',
  },
  {
    nomor: '04',
    judul: 'Keteladanan Ahlussunnah wal Jama\'ah',
    desc: 'Memberikan keteladanan dalam kehidupan atas dasar nilai-nilai Islam Ahlussunnah wal Jama\'ah an-Nahdliyyah dan budaya luhur bangsa Indonesia.',
  },
  {
    nomor: '05',
    judul: 'Kemandirian & Wawasan Global',
    desc: 'Mendidik santri agar berpikir dan bersikap mandiri, kritis, terampil, peduli terhadap kelestarian lingkungan sosial maupun alam, serta berwawasan global.',
  },
  {
    nomor: '06',
    judul: 'Pelayanan & Bimbingan Umat',
    desc: 'Memberikan pelayanan dakwah dan bimbingan aktif berkelanjutan dalam rangka pemberdayaan masyarakat dan kemaslahatan bangsa.',
  },
]

// Keunggulan / Kenapa Memilih Pondok Pesantren Qomaruddin
const keunggulanList = [
  {
    judul: 'Sanad Keilmuan Tersambung (Muttashil)',
    desc: 'Didirikan oleh Kiai Qomaruddin sejak era 1775 M sebagai penerus estafet dakwah Giri Kedhaton (Sunan Giri), menjaga otentisitas sanad ajaran Islam Ahlussunnah wal Jama\'ah.',
    icon: Building,
    points: [
      'Mata rantai sanad keilmuan jelas & muttashil',
      'Tradisi barakah masyayikh Sampurnan Bungah',
      'Pesantren tertua di pesisir utara Jawa Timur',
    ],
  },
  {
    judul: 'Sintesis Kurikulum Salaf & Formal Unggul',
    desc: 'Perpaduan seimbang antara pendalaman kutubut turats (kitab kuning klasik) di Madrasah Diniyah dengan kurikulum sekolah formal terakreditasi A unggul naungan YPPQ.',
    icon: BookOpen,
    points: [
      'Madrasah Diniyah bertingkat (Sifir, Ula, Wustho, Ulya)',
      'Sinergi MI, MTs, SMP, MA, SMA, SMK Assa\'adah & Univ. Qomaruddin',
      'Kajian sorogan, bandongan & wetonan harian',
    ],
  },
  {
    judul: 'Halaqah Tahfidzul Qur\'an 30 Juz',
    desc: 'Program intensif bimbingan tahsin dan tahfidzul qur\'an bersanad, dibimbing langsung oleh muhaffizh/muhaffizhah tersanad dengan target mutqin.',
    icon: Sparkles,
    points: [
      'Talaqqi dan setoran hafalan berkala',
      'Halaqah terpisah santri putra & putri',
      'Pembiasaan sima\'an akbar & tasmi\' Al-Qur\'an',
    ],
  },
  {
    judul: 'Pendidikan Karakter & Adab Santri 24 Jam',
    desc: 'Penempaan akhlaq karimah, penanaman adab sebelum ilmu, dan kemandirian hidup santri di lingkungan asrama yang asri, guyub, dan berdisiplin tinggi.',
    icon: Users,
    points: [
      'Shalat berjamaah 5 waktu, wirid & qiyamul lail',
      'Kultur tawadhu\', ta\'dzim kyai & sopan santun',
      'Pengawasan ustadz dan musyrif asrama 24 jam',
    ],
  },
  {
    judul: 'Tradisi Bahtsul Masail & Riset Ilmiah',
    desc: 'Mengasah nalar kritis, wawasan fiqih kontemporer, dan kecakapan argumentasi santri melalui forum musyawarah bahtsul masail ilmiah berkala.',
    icon: Laptop,
    points: [
      'Forum musyawarah literatur kutubul fiqhiyyah',
      'Perpustakaan kitab kuning ribuan naskah & e-library',
      'Laboratorium komputer, CBT & multimedia modern',
    ],
  },
  {
    judul: 'Lingkungan Asri, Aman & Berfasilitas Sehat',
    desc: 'Kompleks pesantren luas dengan sistem pengawasan terpadu, Poskestren (Pos Kesehatan Pesantren), Kopontren resmi, dan budaya ramah tanpa perundungan.',
    icon: ShieldCheck,
    points: [
      'Layanan Poskestren & tenaga medis siap siaga',
      'Dapur santri higienis & kantin halal tersertifikasi',
      'Kultur asri, bersih, aman & bebas perundungan',
    ],
  },
]

// 4 Program Unggulan Kepesantrenan
const programList = [
  {
    nama: 'Madrasah Diniyah (Madin) Salafiyah',
    desc: 'Kurikulum klasikal berjenjang (Sifir, Ula, Wustho, Ulya) mengkaji Fiqih Syafi\'i, Tauhid Aswaja, Nahwu-Sharaf, Hadits Arbain & Jalalain, serta Ushul Fiqh.',
    icon: BookOpen,
  },
  {
    nama: 'Halaqah Tahfidzul Qur\'an 30 Juz',
    desc: 'Program bimbingan tahsinul qira\'ah, fashahah, dan tahfidz Al-Qur\'an 30 juz mutqin dengan metode talaqqi bersanad untuk santri putra maupun putri.',
    icon: Sparkles,
  },
  {
    nama: 'Kajian Kitab Kuning & Bahtsul Masail',
    desc: 'Pengajian wetonan dan sorogan kitab induk bersama dewan kiai, serta wadah forum bahtsul masail untuk membedah hukum fiqih kontekstual.',
    icon: MessageCircle,
  },
  {
    nama: 'Pendidikan Formal Terpadu (YPPQ)',
    desc: 'Fleksibilitas santri mukim untuk menempuh sekolah formal naungan yayasan: MI, MTs I & II, SMP, MA, SMA, SMK Assa\'adah hingga Universitas Qomaruddin.',
    icon: GraduationCap,
  },
]

// 6 Fasilitas Pesantren
const fasilitasList = [
  { nama: 'Masjid Jami\' Qomaruddin', icon: Building, desc: 'Pusat ibadah shalat berjamaah 5 waktu, pengajian kitab akbar, wirid & manaqib' },
  { nama: 'Kompleks Asrama Putra & Putri', icon: School, desc: 'Gedung asrama representatif bertingkat dengan ventilasi sejuk & sanitasi bersih' },
  { nama: 'Perpustakaan Kitab & Digital', icon: BookOpen, desc: 'Ribuan naskah kitab kuning klasik, literatur Islam, & referensi sains modern' },
  { nama: 'Laboratorium Komputer & TI', icon: Laptop, desc: 'Sarana CBT, multimedia interaktif, dan peningkatan literasi teknologi santri' },
  { nama: 'Poskestren (Kesehatan Santri)', icon: Heart, desc: 'Pos Kesehatan Pesantren dengan tenaga medis dan obat-obatan standar siap siaga' },
  { nama: 'Kopontren & Dapur Higienis', icon: Trophy, desc: 'Koperasi santri YPPQ, kantin halal-sehat, dan penyedia konsumsi bergizi santri' },
]

// 6 Aktivitas Santri
const aktivitasList = [
  { nama: 'Kajian Kitab Salaf Rutin', icon: BookOpen, desc: 'Pengajian bandongan & sorogan bersama para kiai ba\'da Shubuh & ba\'da Maghrib' },
  { nama: 'Ziarah Maqbarah & Shalawat', icon: Sparkles, desc: 'Tradisi ziarah maqbarah Kiai Qomaruddin, pembacaan Ratib Al-Haddad & Diba\'' },
  { nama: 'Seni Hadrah Al-Banjari & Khat', icon: Flame, desc: 'Grup rebana banjari santri, qasidah burdah, dan seni kaligrafi mushaf Islam' },
  { nama: 'Musyawarah & Bahtsul Masail', icon: MessageCircle, desc: 'Forum diskusi ilmiah santri dalam memecahkan literatur kutubut turats' },
  { nama: 'Bela Diri Pagar Nusa & Olahraga', icon: Activity, desc: 'Pencak silat Pagar Nusa santri, futsal, bulu tangkis, dan senam kebugaran' },
  { nama: 'Khidmah Dakwah & Sosial', icon: HeartHandshake, desc: 'Bakti sosial kemasyarakatan di wilayah Bungah Gresik & safari Ramadhan' },
]

// Prestasi Santri & Lembaga
const prestasiList = [
  {
    judul: 'Juara I Musabaqah Qira\'atil Kutub (MQK) Tingkat Provinsi',
    desc: 'Santri Pondok Pesantren Qomaruddin meraih prestasi Juara 1 MQK cabang Kitab Fathul Qorib dan Fathul Mu\'in Tingkat Jawa Timur.',
    icon: Trophy,
  },
  {
    judul: 'Juara I Musabaqah Hifdzil & Tartil Qur\'an (MHQ)',
    desc: 'Meraih Juara Umum MHQ kategori 10 Juz & 20 Juz serta Tartil Al-Qur\'an pada ajang festival keagamaan se-Jawa Timur.',
    icon: Award,
  },
  {
    judul: 'Medali Emas Olimpiade Sains Madrasah (KSM)',
    desc: 'Santri binaan unit pendidikan YPPQ sukses menyabet medali emas KSM Bidang Matematika dan IPA Terintegrasi Tingkat Wilayah.',
    icon: Trophy,
  },
]

// Testimoni Nyata Alumni & Wali Santri
const testimoniList = [
  {
    nama: 'K.H. Zainal Arifin, M.Pd.I.',
    role: 'Alumni & Pengasuh Pesantren Cabang',
    text: 'Barakah ilmu dan didikan akhlaq di Pondok Pesantren Qomaruddin Sampurnan Bungah adalah fondasi utama perjuangan dakwah saya di tengah masyarakat. Sanad keilmuan yang tersambung dari Mbah Qomaruddin terasa sangat hidup dan mengakar.',
    bintang: 5,
  },
  {
    nama: 'Bpk. H. Ahmad Masduqi, S.T.',
    role: 'Wali Santri (Surabaya)',
    text: 'Alhamdulillah, putra kami tidak hanya khatam kitab fiqih dasar dan hafal Al-Qur\'an, tetapi juga unggul dalam prestasi akademik di sekolah formal naungan Yayasan Qomaruddin. Pembinaan asramanya sangat disiplin dan penuh kasih sayang.',
    bintang: 5,
  },
  {
    nama: 'dr. Muhammad Nurul Falah',
    role: 'Alumni Santri Mukim (Dokter Spesialis)',
    text: 'Karakter Ulul Albab dan kemandirian yang ditempa selama mondok di Qomaruddin menjadi kompas hidup saya. Belajar mendahulukan adab di atas ilmu membuat kita senantiasa rendah hati dan berkomitmen berkhidmah bagi umat.',
    bintang: 5,
  },
]

// FAQ Items
const faqList = [
  {
    q: 'Bagaimana cara mendaftar santri baru di Pondok Pesantren Qomaruddin?',
    a: 'Pendaftaran dapat dilakukan secara mandiri melalui website ini dengan menekan tombol "Daftar Santri Baru", atau hadir langsung ke Sekretariat Panitia PSB di Kompleks Pondok Pesantren Qomaruddin (Dusun Sampurnan, Desa Bungah, Gresik) pada jam layanan kantor (07.30 - 15.00 WIB).',
  },
  {
    q: 'Apakah seluruh santri wajib tinggal (mukim) di asrama pondok?',
    a: 'Ya, seluruh santri program reguler diwajibkan mukim di asrama (asrama putra atau putri) guna mengikuti kurikulum kepesantrenan terpadu, shalat berjamaah 5 waktu, pengajian kitab kuning di madrasah diniyah, dan pembinaan karakter 24 jam.',
  },
  {
    q: 'Bagaimana sinergi pendidikan formal santri di Yayasan Qomaruddin (YPPQ)?',
    a: 'Santri mukim dapat memilih unit sekolah formal naungan Yayasan Pondok Pesantren Qomaruddin sesuai jenjang yang dikehendaki: MTs Assa\'adah I & II, SMP Assa\'adah, MA Assa\'adah, SMA Assa\'adah, SMK Assa\'adah, atau Universitas Qomaruddin (UNQ), serta program Takhasus Kitab/Tahfidz.',
  },
  {
    q: 'Apa saja dokumen persyaratan yang harus disiapkan?',
    a: 'Dokumen utama meliputi: Fotokopi Kartu Keluarga (KK), Akta Kelahiran, NISN resmi dari sekolah asal, Surat Keterangan Lulus / Raport semester terakhir, pas foto santri berseragam/berpakaian sopan terbaru ukuran 3x4, serta surat pernyataan kesediaan menaati tata tertib pesantren.',
  },
  {
    q: 'Bagaimana alur dan materi tes seleksi masuk santri baru?',
    a: 'Tes observasi meliputi uji kemampuan membaca Al-Qur\'an (tajwid & fashahah), dasar-dasar ibadah praktis, serta wawancara komitmen calon santri dan orang tua/wali bersama dewan asatidz penguji.',
  },
  {
    q: 'Kapan pengumuman hasil seleksi dan bagaimana cara mengeceknya?',
    a: 'Pengumuman hasil kelulusan seleksi dapat diakses secara transparan langsung pada menu "Cek Status" di portal ini menggunakan Nomor Registrasi atau NIK, serta akan dikonfirmasi secara resmi via WhatsApp panitia PSB.',
  },
]

// Jadwal Kalender Pendaftaran Santri Baru (PSB)
const jadwalList = [
  {
    kegiatan: 'GELOMBANG INDEN PENERIMAAN SANTRI BARU 2027/2028',
    tanggal: '01 Des – 31 Des 2026',
    status: 'Sedang Berlangsung',
    badgeVariant: 'success',
  },
  {
    kegiatan: 'GELOMBANG REGULER & TES OBSERVASI BACA AL-QUR\'AN',
    tanggal: '05 Jan – 28 Feb 2027',
    status: 'Akan Datang',
    badgeVariant: 'warning',
  },
  {
    kegiatan: 'PENGUMUMAN HASIL KELULUSAN SELEKSI BERKAS & WAWANCARA',
    tanggal: '10 Maret 2027',
    status: 'Akan Datang',
    badgeVariant: 'neutral',
  },
  {
    kegiatan: 'DAFTAR ULANG, SOWAN MASYAYIKH & PENEMPATAN ASRAMA SANTRI',
    tanggal: '15 Mar – 25 Mar 2027',
    status: 'Akan Datang',
    badgeVariant: 'neutral',
  },
]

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
    searchStatusError.value = err.message || 'Data pendaftaran santri tidak ditemukan.'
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
      nisn: '',
      jenis_kelamin: 'L',
      tempat_lahir: '',
      tanggal_lahir: '',
      sekolah_asal: '',
      sekolah_tujuan: 'MTs Assa\'adah II',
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
  mobileMenuOpen.value = false
  const el = document.getElementById(id)
  if (el) {
    const offset = 75
    const bodyRect = document.body.getBoundingClientRect().top
    const elementRect = el.getBoundingClientRect().top
    const elementPosition = elementRect - bodyRect
    const offsetPosition = elementPosition - offset

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    })
  }
}

onMounted(() => {
  appStore.initTheme()
})
</script>

<template>
  <div class="min-h-screen bg-base-200/50 text-base-content font-sans antialiased selection:bg-emerald-600 selection:text-white transition-colors duration-200">
    <!-- 1. STICKY NAVBAR -->
    <header class="sticky top-0 z-40 bg-base-100/90 backdrop-blur-md border-b border-base-300 transition-colors">
      <div class="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <!-- Logo & Branding Pondok Pesantren Qomaruddin -->
        <div class="flex items-center gap-2.5 sm:gap-3.5 cursor-pointer min-w-0" @click="scrollToSection('hero')">
          <div class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md font-bold flex-shrink-0">
            <School class="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div class="flex flex-col min-w-0">
            <span class="font-serif font-bold text-sm sm:text-xl tracking-tight leading-tight text-emerald-700 dark:text-emerald-400 truncate">
              Pondok Pesantren Qomaruddin
            </span>
            <span class="text-[10px] sm:text-xs font-medium tracking-wide text-base-content/65 truncate">
              Sampurnan, Bungah, Gresik — Berdiri Sejak 1775 M
            </span>
          </div>
        </div>

        <!-- Desktop Navigation Links -->
        <nav class="hidden xl:flex items-center gap-5 2xl:gap-6 text-xs font-semibold text-base-content/80">
          <button type="button" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('tentang')">
            Tentang
          </button>
          <button type="button" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('visi-misi')">
            Visi & Misi
          </button>
          <button type="button" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('program')">
            Program
          </button>
          <button type="button" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('fasilitas')">
            Fasilitas
          </button>
          <button type="button" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('prestasi')">
            Prestasi
          </button>
          <button type="button" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('testimoni')">
            Testimoni
          </button>
          <button type="button" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('cara-daftar')">
            Alur PSB
          </button>
          <button type="button" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('jadwal')">
            Jadwal
          </button>
          <button type="button" class="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors" @click="scrollToSection('faq')">
            FAQ
          </button>
          <button
            type="button"
            class="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5 hover:underline"
            @click="handleOpenRegisterModal"
          >
            <Sparkles class="w-3.5 h-3.5" />
            <span>Daftar Santri</span>
          </button>
        </nav>

        <!-- Right Action Buttons -->
        <div class="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          <!-- Theme Switcher -->
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-xs sm:btn-sm text-base-content/75 hover:bg-base-200"
            aria-label="Toggle Theme"
            @click="appStore.toggleTheme"
          >
            <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning" />
            <Moon v-else class="w-4 h-4 text-base-content/80" />
          </button>

          <!-- Login / Portal Button -->
          <button
            type="button"
            class="btn btn-xs sm:btn-sm btn-outline rounded-full px-2.5 sm:px-4 text-[11px] sm:text-xs font-semibold border-base-300 text-base-content hover:bg-base-200"
            @click="router.push(authStore.isAuthenticated ? '/portal' : '/login')"
          >
            <LogIn class="w-3.5 h-3.5 mr-1" />
            <span>{{ authStore.isAuthenticated ? 'Portal' : 'Login' }}</span>
          </button>

          <!-- Daftar Button (Solid Emerald) -->
          <button
            type="button"
            class="btn btn-xs sm:btn-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-3.5 sm:px-5 text-[11px] sm:text-xs font-semibold shadow-sm border-none hidden sm:inline-flex"
            @click="handleOpenRegisterModal"
          >
            <UserPlus class="w-3.5 h-3.5 mr-1" />
            <span>Daftar Santri</span>
          </button>

          <!-- Mobile Hamburger Toggle -->
          <button
            type="button"
            class="btn btn-ghost btn-circle btn-xs sm:btn-sm xl:hidden text-base-content"
            aria-label="Menu"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <X v-if="mobileMenuOpen" class="w-5 h-5" />
            <Menu v-else class="w-5 h-5" />
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown Navigation -->
      <div
        v-if="mobileMenuOpen"
        class="xl:hidden border-t border-base-300 bg-base-100 px-4 py-4 space-y-2.5 shadow-lg transition-all"
      >
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('tentang')">Tentang Pesantren</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('visi-misi')">Visi & Misi Resmi</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('program')">Program Kepesantrenan</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('fasilitas')">Fasilitas Pondok</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('kegiatan')">Keseharian Santri</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('prestasi')">Prestasi Santri</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('testimoni')">Testimoni Alumni</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('cara-daftar')">Alur Pendaftaran (PSB)</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('jadwal')">Jadwal Kalender</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-base-content hover:text-emerald-600" @click="scrollToSection('faq')">Pertanyaan Umum (FAQ)</button>
        <button type="button" class="block w-full text-left py-1.5 font-semibold text-xs sm:text-sm text-emerald-600 dark:text-emerald-400" @click="scrollToSection('cek-status')">Cek Status Pendaftaran</button>
        <div class="pt-2 border-t border-base-300">
          <button
            type="button"
            class="btn btn-sm w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold border-none"
            @click="handleOpenRegisterModal"
          >
            Daftar Santri Baru Sekarang
          </button>
        </div>
      </div>
    </header>

    <!-- MAIN PAGE CONTENT -->
    <main class="space-y-16 sm:space-y-28 pb-20">
      <!-- 2. HERO SECTION -->
      <section id="hero" class="pt-6 sm:pt-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <!-- Left Column (Texts & CTA) -->
          <div class="lg:col-span-7 space-y-4 sm:space-y-6">
            <!-- Green Section Tag -->
            <div class="inline-flex items-center gap-2">
              <span class="w-6 h-0.5 bg-emerald-600 rounded-full"></span>
              <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                TAHUN AJARAN {{ stats.tahun_ajaran }} &bull; PENERIMAAN SANTRI BARU (PSB)
              </span>
            </div>

            <!-- Arabic Greeting -->
            <div class="font-serif italic text-emerald-700 dark:text-emerald-400 text-xs sm:text-base font-semibold leading-relaxed">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ — Assalamu'alaikum Warahmatullahi Wabarakatuh
            </div>

            <!-- Big Main Headline -->
            <h1 class="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold text-base-content leading-tight tracking-tight">
              Penerimaan Santri Baru
              <span class="block text-emerald-600 dark:text-emerald-400 font-extrabold">Pondok Pesantren Qomaruddin</span>
            </h1>

            <!-- Subtitle -->
            <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed max-w-2xl">
              Membentuk <strong>Generasi Ulul Albab</strong> yang berwawasan pesantren, berakhlaqul karimah, dan peduli terhadap pemberdayaan masyarakat. Melanjutkan mata rantai dakwah Kiai Qomaruddin di pesisir utara Jawa Timur sejak tahun 1775 M.
            </p>

            <!-- CTA Buttons (Full width on mobile Android) -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                class="btn bg-emerald-600 hover:bg-emerald-700 text-white border-none rounded-xl px-6 py-3 font-semibold shadow-md flex items-center justify-center gap-2 text-xs sm:text-sm"
                @click="handleOpenRegisterModal"
              >
                <FileCheck class="w-4 h-4" />
                <span>Daftar Santri Baru</span>
              </button>

              <button
                type="button"
                class="btn btn-outline border-base-300 text-base-content rounded-xl px-6 py-3 font-semibold hover:bg-base-200 flex items-center justify-center gap-2 text-xs sm:text-sm"
                @click="scrollToSection('cara-daftar')"
              >
                <Compass class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Alur & Informasi Pendaftaran</span>
              </button>
            </div>
          </div>

          <!-- Right Column: Hero Highlight Stats Card -->
          <div class="lg:col-span-5">
            <div class="bg-base-100 border border-base-300 rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
              <!-- 2x2 Grid of Highlights -->
              <div class="grid grid-cols-2 gap-4 sm:gap-6">
                <!-- Stat 1: Tahun Pengabdian -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <Calendar class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="font-serif text-2xl sm:text-3xl font-bold text-base-content mt-1.5">{{ stats.tahun_pengabdian }}</p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Tahun Pengabdian (1775 M)</p>
                </div>

                <!-- Stat 2: Alumni Tersebar -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <GraduationCap class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="font-serif text-2xl sm:text-3xl font-bold text-base-content mt-1.5">{{ stats.alumni_tersebar }}</p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Alumni & Santri Tersebar</p>
                </div>

                <!-- Stat 3: Dewan Asatidz -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <Users class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="font-serif text-2xl sm:text-3xl font-bold text-base-content mt-1.5">{{ stats.dewan_asatidz }}</p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Masyayikh & Dewan Guru</p>
                </div>

                <!-- Stat 4: Unit Lembaga Pendidikan -->
                <div class="text-center space-y-1">
                  <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <Layers class="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p class="font-serif text-2xl sm:text-3xl font-bold text-base-content mt-1.5">{{ stats.unit_pendidikan }}</p>
                  <p class="text-[11px] sm:text-xs text-base-content/65 font-medium">Lembaga Terpadu YPPQ</p>
                </div>
              </div>

              <!-- Identity Pill -->
              <div class="pt-2 text-center border-t border-base-300/60">
                <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                  <span class="w-2 h-2 rounded-full bg-emerald-600"></span>
                  <span>Pusat Kaderisasi Ulama & Santri Ulul Albab — Bungah, Gresik</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. SECTION: VISI & MISI RESMI PONDOK PESANTREN QOMARUDDIN -->
      <section id="visi-misi" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-3xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              LANDASAN KEPESANTRENAN
            </span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Visi & Misi <span class="text-emerald-600 dark:text-emerald-400">Pondok Pesantren Qomaruddin</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Meneguhkan tekad pesantren dalam mencetak kader ulama, intelektual muslim, dan cendekiawan berakhlaq karimah yang siap memimpin peradaban.
          </p>
        </div>

        <!-- Large Visi Highlight Card -->
        <div class="bg-base-100 border border-base-300 rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-xs mb-8 sm:mb-10 relative overflow-hidden">
          <div class="absolute -right-10 -bottom-10 opacity-5 pointer-events-none">
            <School class="w-64 h-64 text-emerald-600" />
          </div>
          <div class="max-w-4xl mx-auto text-center space-y-3 relative z-10">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[11px] font-bold uppercase tracking-wider">
              <Sparkles class="w-3.5 h-3.5" />
              <span>Visi Resmi Pesantren</span>
            </div>
            <h3 class="font-serif text-lg sm:text-2xl lg:text-3xl font-bold text-base-content italic leading-relaxed">
              "{{ visiPesantren }}"
            </h3>
            <p class="text-xs sm:text-sm text-base-content/65 font-medium">
              — Dokumen Resmi Yayasan Pondok Pesantren Qomaruddin (YPPQ) Sampurnan, Bungah, Gresik
            </p>
          </div>
        </div>

        <!-- 6 Misi Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <div
            v-for="(item, idx) in misiPesantren"
            :key="idx"
            class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-3 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between"
          >
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-serif font-extrabold text-sm flex items-center justify-center">
                  {{ item.nomor }}
                </span>
                <CheckCircle2 class="w-4 h-4 text-emerald-600/60 dark:text-emerald-400/60" />
              </div>
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">
                {{ item.judul }}
              </h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                {{ item.desc }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. SECTION: KEUNGGULAN KAMI (KENAPA MEMILIH KAMI) -->
      <section id="tentang" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">KENAPA KAMI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Keunggulan <span class="text-emerald-600 dark:text-emerald-400">Pondok Pesantren Qomaruddin</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Menjaga tradisi luhur pesantren salaf sekaligus menjawab tuntutan keilmuan dan tantangan zaman modern.
          </p>
        </div>

        <!-- 6 Feature Cards Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <div
            v-for="(card, cIdx) in keunggulanList"
            :key="cIdx"
            class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between"
          >
            <div class="space-y-3">
              <div class="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <component :is="card.icon" class="w-5 h-5" />
              </div>
              <h3 class="font-serif font-bold text-base text-base-content">{{ card.judul }}</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                {{ card.desc }}
              </p>
            </div>

            <ul class="text-xs text-base-content/75 space-y-1.5 pt-3 border-t border-base-300/50">
              <li v-for="(p, pIdx) in card.points" :key="pIdx" class="flex items-center gap-2">
                <Check class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                <span>{{ p }}</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 5. SECTION: PROGRAM PENDIDIKAN & KEPESANTRENAN -->
      <section id="program" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">PROGRAM KEPESANTRENAN</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Program <span class="text-emerald-600 dark:text-emerald-400">Pendidikan Santri</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Kurikulum terintegrasi yang menempa intelektualitas, kefasihan literatur Islam, hafalan Al-Qur'an, dan wawasan sains.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div
            v-for="(item, idx) in programList"
            :key="idx"
            class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 text-center space-y-3.5 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between"
          >
            <div class="space-y-3">
              <div class="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <component :is="item.icon" class="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 class="font-serif font-bold text-base sm:text-lg text-base-content">{{ item.nama }}</h3>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                {{ item.desc }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- 6. SECTION: FASILITAS PESANTREN -->
      <section id="fasilitas" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">SARANA PRASARANA</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Fasilitas <span class="text-emerald-600 dark:text-emerald-400">Pondok Pesantren</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Sarana belajar, ibadah, hunian asrama, serta fasilitas kesehatan dan koperasi yang representatif.
          </p>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <div
            v-for="(item, idx) in fasilitasList"
            :key="idx"
            class="relative overflow-hidden bg-base-100 border border-base-300 rounded-xl sm:rounded-2xl h-36 sm:h-48 flex flex-col justify-between p-3.5 sm:p-6 group hover:shadow-md transition-all"
          >
            <!-- Center Icon -->
            <div class="flex-1 flex items-center justify-center">
              <component :is="item.icon" class="w-8 h-8 sm:w-12 sm:h-12 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-all duration-300" />
            </div>

            <!-- Bottom Gradient Dark Label Bar -->
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2.5 sm:p-4 text-white">
              <p class="font-serif font-bold text-xs sm:text-sm tracking-wide leading-tight">{{ item.nama }}</p>
              <p class="text-[10px] sm:text-[11px] text-gray-200 line-clamp-1 opacity-90 hidden sm:block">{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 7. SECTION: AKTIVITAS & KESEHARIAN SANTRI -->
      <section id="kegiatan" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">KESEHARIAN SANTRI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Aktivitas & <span class="text-emerald-600 dark:text-emerald-400">Tradisi Santri</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Berbagai kegiatan harian dan ekstrakurikuler untuk menumbuhkan adab, keterampilan, kemandirian, dan kepekaan sosial.
          </p>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          <div
            v-for="(item, idx) in aktivitasList"
            :key="idx"
            class="relative overflow-hidden bg-base-100 border border-base-300 rounded-xl sm:rounded-2xl h-36 sm:h-48 flex flex-col justify-between p-3.5 sm:p-6 group hover:shadow-md transition-all"
          >
            <!-- Center Icon -->
            <div class="flex-1 flex items-center justify-center">
              <component :is="item.icon" class="w-8 h-8 sm:w-12 sm:h-12 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-all duration-300" />
            </div>

            <!-- Bottom Gradient Dark Label Bar -->
            <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2.5 sm:p-4 text-white">
              <p class="font-serif font-bold text-xs sm:text-sm tracking-wide leading-tight">{{ item.nama }}</p>
              <p class="text-[10px] sm:text-[11px] text-gray-200 line-clamp-1 opacity-90 hidden sm:block">{{ item.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 8. SECTION: PRESTASI SANTRI -->
      <section id="prestasi" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">PRESTASI SANTRI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Prestasi <span class="text-emerald-600 dark:text-emerald-400">Pondok Pesantren Qomaruddin</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Dedikasi santri dalam menjuarai berbagai ajang Musabaqah Qira'atil Kutub, tahfidz Al-Qur'an, dan olimpiade sains.
          </p>
        </div>

        <div class="max-w-2xl mx-auto space-y-3 sm:space-y-4">
          <div
            v-for="(pItem, pIdx) in prestasiList"
            :key="pIdx"
            class="bg-base-100 border border-base-300 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4 hover:border-emerald-500/50 shadow-xs transition-all"
          >
            <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <component :is="pItem.icon" class="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">
                {{ pItem.judul }}
              </h4>
              <p class="text-xs sm:text-sm text-base-content/75 mt-1 leading-relaxed">
                {{ pItem.desc }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- 9. SECTION: TESTIMONI ALUMNI & WALI SANTRI -->
      <section id="testimoni" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">TESTIMONI</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Apa Kata <span class="text-emerald-600 dark:text-emerald-400">Mereka</span>?
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Pengalaman nyata para wali santri dan alumni tentang barakah pendidikan di Pondok Pesantren Qomaruddin.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div
            v-for="(item, idx) in testimoniList"
            :key="idx"
            class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-4 hover:border-emerald-500/50 shadow-xs transition-all flex flex-col justify-between"
          >
            <div class="space-y-2.5">
              <!-- 5 Stars -->
              <div class="flex items-center gap-1 text-amber-500">
                <Star v-for="s in item.bintang" :key="s" class="w-3.5 h-3.5 fill-amber-400" />
              </div>
              <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed italic">
                "{{ item.text }}"
              </p>
            </div>

            <div class="pt-3.5 border-t border-base-300/60 flex items-center gap-3">
              <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                {{ item.nama.charAt(0) }}
              </div>
              <div>
                <p class="font-serif font-bold text-xs sm:text-sm text-base-content">{{ item.nama }}</p>
                <p class="text-[10px] sm:text-[11px] text-base-content/60">{{ item.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 10. SECTION: ALUR PENDAFTARAN (PROSES PSB) -->
      <section id="cara-daftar" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">ALUR PENDAFTARAN</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Cara <span class="text-emerald-600 dark:text-emerald-400">Mendaftar Santri Baru</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Hanya perlu 4 tahapan mudah untuk memulai perjalanan mondok dan menuntut ilmu di Pondok Pesantren Qomaruddin.
          </p>
        </div>

        <!-- 4 Steps (2x2 Grid) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
          <!-- Step 1 -->
          <div class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-serif font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              1
            </div>
            <div class="space-y-1">
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">Pengisian Formulir</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Isi data diri calon santri, sekolah asal, pilihan lembaga formal YPPQ, dan data orang tua/wali melalui formulir online.
              </p>
            </div>
          </div>

          <!-- Step 2 -->
          <div class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-serif font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              2
            </div>
            <div class="space-y-1">
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">Unggah Berkas Persyaratan</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Siapkan dokumen penting seperti Kartu Keluarga, Akta Kelahiran, NISN, surat tanda kelulusan/raport, dan pas foto 3x4.
              </p>
            </div>
          </div>

          <!-- Step 3 -->
          <div class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-serif font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              3
            </div>
            <div class="space-y-1">
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">Tes Observasi Al-Qur'an & Wawancara</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Mengikuti uji observasi membaca Al-Qur'an dan wawancara kesiapan mondok bersama dewan penguji/asatidz.
              </p>
            </div>
          </div>

          <!-- Step 4 -->
          <div class="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-6 flex items-start gap-3.5 sm:gap-4 shadow-xs">
            <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-emerald-600 text-white font-serif font-bold text-xs sm:text-sm flex items-center justify-center flex-shrink-0 shadow-xs">
              4
            </div>
            <div class="space-y-1">
              <h4 class="font-serif font-bold text-sm sm:text-base text-base-content">Daftar Ulang & Penempatan Kamar</h4>
              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Pantau pengumuman kelulusan, selesaikan administrasi daftar ulang, sowan masyayikh, dan penempatan kamar asrama santri.
              </p>
            </div>
          </div>
        </div>

        <!-- Center CTA Button -->
        <div class="text-center mt-6 sm:mt-8">
          <button
            type="button"
            class="btn bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-7 py-2.5 text-xs font-semibold shadow-md inline-flex items-center gap-2 border-none"
            @click="handleOpenRegisterModal"
          >
            <FileCheck class="w-4 h-4" />
            <span>Mulai Pendaftaran Santri Baru</span>
          </button>
        </div>
      </section>

      <!-- 11. SECTION: TANGGAL PENTING (JADWAL AGENDA) -->
      <section id="jadwal" class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">JADWAL KALENDER</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Tanggal <span class="text-emerald-600 dark:text-emerald-400">Penting PSB</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Catat jadwal penting agenda Penerimaan Santri Baru Pondok Pesantren Qomaruddin berikut ini.
          </p>
        </div>

        <!-- Responsive Layout: Desktop Table & Mobile Stacked Cards -->
        <div class="max-w-4xl mx-auto">
          <!-- 1. Mobile Android Card View (Shown on mobile screens < 640px) -->
          <div class="block sm:hidden space-y-3">
            <div
              v-for="(item, idx) in jadwalList"
              :key="idx"
              class="bg-base-100 border border-base-300 rounded-xl p-4 space-y-2 shadow-xs"
            >
              <div class="flex items-center justify-between gap-2">
                <span
                  :class="[
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold',
                    item.badgeVariant === 'success'
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                      : item.badgeVariant === 'warning'
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/25'
                      : 'bg-base-200 text-base-content/70 border border-base-300',
                  ]"
                >
                  {{ item.status }}
                </span>
                <span class="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  {{ item.tanggal }}
                </span>
              </div>
              <p class="font-serif font-bold text-xs text-base-content leading-snug">
                {{ item.kegiatan }}
              </p>
            </div>
          </div>

          <!-- 2. Desktop Table View (Shown on >= 640px) -->
          <div class="hidden sm:block overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-xs">
            <table class="w-full text-left text-xs sm:text-sm">
              <thead class="bg-base-200/80 text-base-content/70 font-semibold uppercase tracking-wider text-[11px] border-b border-base-300">
                <tr>
                  <th class="py-3.5 px-5">Agenda Kegiatan</th>
                  <th class="py-3.5 px-5">Tanggal Pelaksanaan</th>
                  <th class="py-3.5 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-base-300/60">
                <tr v-for="(item, idx) in jadwalList" :key="idx" class="hover:bg-base-200/50 transition-colors">
                  <td class="py-4 px-5 font-medium text-base-content">
                    {{ item.kegiatan }}
                  </td>
                  <td class="py-4 px-5 text-base-content/75 whitespace-nowrap">
                    {{ item.tanggal }}
                  </td>
                  <td class="py-4 px-5 text-right whitespace-nowrap">
                    <span
                      :class="[
                        'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold',
                        item.badgeVariant === 'success'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                          : item.badgeVariant === 'warning'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/25'
                          : 'bg-base-200 text-base-content/70 border border-base-300',
                      ]"
                    >
                      {{ item.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- 12. SECTION: CEK STATUS PENDAFTARAN CEPAT -->
      <section id="cek-status" class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div class="bg-base-100 border border-base-300 rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xs space-y-5">
          <div class="flex items-center gap-3.5">
            <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Search class="w-5 h-5" />
            </div>
            <div>
              <h2 class="font-serif font-bold text-base sm:text-xl text-base-content">
                Cek Status Kelulusan & Verifikasi PSB
              </h2>
              <p class="text-[11px] sm:text-xs text-base-content/70 mt-0.5">
                Masukkan Nomor Registrasi (contoh: <code class="font-mono font-bold text-emerald-600 dark:text-emerald-400">REG2026001</code>) atau NIK calon santri
              </p>
            </div>
          </div>

          <!-- Search Form -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
            <div class="flex-1">
              <BaseInput
                v-model="searchStatusQuery"
                label="Nomor Registrasi atau NIK Santri"
                placeholder="Ketik REG2026001 atau NIK 16 digit..."
                :error="searchStatusError"
                @keyup.enter="handleCheckStatus"
              />
            </div>
            <BaseButton
              variant="primary"
              :loading="searchStatusLoading"
              class="w-full sm:w-auto"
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
                  <CheckCircle2 class="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span class="font-bold text-xs sm:text-sm text-base-content">Data Pendaftaran Santri Ditemukan</span>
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
                  <span class="text-base-content/65">Nomor Registrasi:</span>
                  <p class="font-mono font-bold text-base-content">{{ searchStatusResult.no_registrasi }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Nama Calon Santri:</span>
                  <p class="font-bold text-base-content">{{ searchStatusResult.nama_lengkap }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Asal Sekolah:</span>
                  <p class="font-medium text-base-content">{{ searchStatusResult.sekolah_asal || '-' }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Pilihan Unit Sekolah / Takhasus:</span>
                  <p class="font-semibold text-emerald-600 dark:text-emerald-400">{{ searchStatusResult.sekolah_tujuan || 'Takhasus Pondok' }}</p>
                </div>
                <div>
                  <span class="text-base-content/65">Tanggal Pendaftaran:</span>
                  <p class="font-medium text-base-content">{{ searchStatusResult.tanggal_daftar }}</p>
                </div>
              </div>

              <div
                v-if="searchStatusResult.status_verifikasi === 'TERVERIFIKASI'"
                class="p-3 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 rounded-xl text-xs flex items-center gap-2 font-medium"
              >
                <CheckCircle2 class="w-4 h-4 flex-shrink-0" />
                <span>Alhamdulillah! Berkas pendaftaran telah terverifikasi. Silakan menunggu informasi teknis tes observasi Al-Qur'an dan penempatan asrama santri.</span>
              </div>
            </div>
          </transition>
        </div>
      </section>

      <!-- 13. SECTION: PERTANYAAN UMUM (FAQ) -->
      <section id="faq" class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div class="text-center max-w-2xl mx-auto mb-8 sm:mb-14 space-y-2.5">
          <div class="inline-flex items-center gap-2">
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">FAQ</span>
            <span class="w-5 h-0.5 bg-emerald-600 rounded-full"></span>
          </div>
          <h2 class="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-base-content">
            Pertanyaan <span class="text-emerald-600 dark:text-emerald-400">Umum</span>
          </h2>
          <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
            Temukan jawaban atas pertanyaan seputar pendaftaran santri baru di Pondok Pesantren Qomaruddin.
          </p>
        </div>

        <div class="divide-y divide-base-300 border-y border-base-300">
          <div
            v-for="(item, idx) in faqList"
            :key="idx"
            class="py-3.5 sm:py-4 cursor-pointer select-none"
            @click="toggleFaq(idx)"
          >
            <div class="flex items-center justify-between gap-3">
              <span class="font-serif font-bold text-xs sm:text-base text-base-content hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                {{ item.q }}
              </span>
              <span class="text-base-content/50 flex-shrink-0">
                <Minus v-if="openFaqIndex === idx" class="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <Plus v-else class="w-4 h-4" />
              </span>
            </div>

            <!-- Answer Transition -->
            <transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="opacity-0 -translate-y-1"
              enter-to-class="opacity-100 translate-y-0"
            >
              <div v-if="openFaqIndex === idx" class="pt-2.5 pb-1 text-xs sm:text-sm text-base-content/75 leading-relaxed">
                {{ item.a }}
              </div>
            </transition>
          </div>
        </div>
      </section>

      <!-- 14. SECTION: CALL TO ACTION BANNER -->
      <section class="px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div class="bg-base-100 border border-base-300 rounded-2xl sm:rounded-3xl p-6 sm:p-12 text-center shadow-xs space-y-5">
          <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <FileCheck class="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          <div class="space-y-2 max-w-xl mx-auto">
            <h2 class="font-serif text-lg sm:text-2xl lg:text-3xl font-bold text-base-content leading-snug">
              Siap Bergabung dengan <span class="text-emerald-600 dark:text-emerald-400">Keluarga Besar</span> Pondok Pesantren Qomaruddin?
            </h2>
            <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
              Daftarkan putra-putri Anda sekarang dan jadilah bagian dari generasi Ulul Albab yang berakhlaq karimah, mandiri, dan berilmu luas. Kuota santri terbatas!
            </p>
          </div>

          <!-- Buttons (Stack nicely on mobile Android) -->
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
            <button
              type="button"
              class="btn bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-6 py-2.5 text-xs sm:text-sm font-semibold shadow-md inline-flex items-center justify-center gap-2 border-none"
              @click="handleOpenRegisterModal"
            >
              <FileCheck class="w-4 h-4" />
              <span>Daftar Santri Baru</span>
            </button>

            <button
              type="button"
              class="btn btn-outline border-base-300 text-base-content rounded-xl px-6 py-2.5 text-xs sm:text-sm font-semibold hover:bg-base-200 inline-flex items-center justify-center gap-2"
              @click="router.push('/login')"
            >
              <LogIn class="w-4 h-4" />
              <span>Sudah Mendaftar? Login Portal</span>
            </button>
          </div>

          <!-- WhatsApp Link -->
          <div class="pt-2">
            <a
              href="https://wa.me/6281234567890?text=Halo%20Panitia%20PSB%20Pondok%20Pesantren%20Qomaruddin,%20saya%20ingin%20berkonsultasi%20tentang%20pendaftaran%20santri%20baru"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 text-xs text-base-content/75 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              <MessageCircle class="w-4 h-4 text-emerald-600" />
              <span>Hubungi Panitia PSB via WhatsApp untuk informasi pendaftaran</span>
            </a>
          </div>
        </div>
      </section>

      <!-- 15. FOOTER: CLOSING GREETING -->
      <section class="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-4 text-center space-y-2">
        <h3 class="font-serif text-lg sm:text-2xl font-bold text-base-content">
          Wassalamu'alaikum Warahmatullahi Wabarakatuh
        </h3>
        <p class="font-serif text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400">
          — Panitia Penerimaan Santri Baru (PSB) Pondok Pesantren Qomaruddin
        </p>
        <p class="text-[11px] sm:text-xs text-base-content/65 italic pt-1">
          "Pusat Pembentukan Generasi Ulul Albab, Berakhlaqul Karimah" &bull; Sampurnan, Bungah, Gresik &bull; Berdiri Sejak 1775 M
        </p>
      </section>
    </main>

    <!-- 16. BOTTOM FOOTER BAR -->
    <footer class="border-t border-base-300 bg-base-100 py-6 px-4 sm:px-6 lg:px-8 text-xs text-base-content/65">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <!-- Left Logo -->
        <div class="flex items-center justify-center md:justify-start gap-2.5">
          <School class="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span class="font-serif font-bold text-base-content">Pondok Pesantren Qomaruddin</span>
          <span class="hidden sm:inline text-base-content/30">|</span>
          <span class="hidden sm:inline">Penerimaan Santri Baru (PSB) Online</span>
        </div>

        <!-- Middle Quick Links -->
        <div class="flex flex-wrap items-center justify-center gap-3 text-base-content/75 font-medium text-[11px] sm:text-xs">
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="router.push('/login')">Login Petugas</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="handleOpenRegisterModal">Daftar Santri</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="scrollToSection('visi-misi')">Visi & Misi</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="scrollToSection('program')">Program</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="scrollToSection('cara-daftar')">Alur Pendaftaran</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="scrollToSection('faq')">Bantuan</button>
          <span>&bull;</span>
          <button type="button" class="hover:text-emerald-600 transition-colors" @click="router.push('/portal')">Portal Modul</button>
        </div>

        <!-- Right Copyright -->
        <p>&copy; {{ new Date().getFullYear() }} Yayasan Pondok Pesantren Qomaruddin (YPPQ). All rights reserved.</p>
      </div>
    </footer>

    <!-- MODAL REGISTRASI PENDAFTARAN SANTRI BARU -->
    <BaseModal
      v-model="isRegisterModalOpen"
      title="Formulir Pendaftaran Santri Baru — Pondok Pesantren Qomaruddin"
      max-width="2xl"
    >
      <!-- Success State -->
      <div v-if="registrationSuccess" class="py-6 text-center space-y-4">
        <div class="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 class="w-10 h-10" />
        </div>
        <div class="space-y-1">
          <h3 class="font-serif text-xl font-bold text-base-content">Pendaftaran Santri Berhasil Dikirim!</h3>
          <p class="text-xs sm:text-sm text-base-content/70">
            Simpan nomor registrasi resmi Anda untuk melakukan pengecekan status berkas dan tes observasi:
          </p>
        </div>
        <div class="p-4 bg-emerald-500/15 rounded-2xl border border-emerald-500/25 max-w-sm mx-auto">
          <p class="text-xs text-base-content/60 uppercase tracking-wider font-semibold">Nomor Registrasi Santri</p>
          <p class="text-2xl font-mono font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{{ registrationSuccess.no_registrasi }}</p>
        </div>
        <p class="text-xs text-base-content/70">
          Atas nama calon santri: <strong class="text-base-content">{{ registrationSuccess.nama_lengkap }}</strong>
        </p>
        <p class="text-[11px] text-base-content/60">
          Pilihan Lembaga / Takhasus: <strong class="text-emerald-600 dark:text-emerald-400">{{ registrationSuccess.sekolah_tujuan }}</strong>
        </p>
      </div>

      <!-- Input Form -->
      <div v-else class="space-y-4 py-2">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="registerForm.nama_lengkap"
            label="Nama Lengkap Calon Santri *"
            placeholder="Sesuai ijazah / akta kelahiran"
            required
          />
          <BaseInput
            v-model="registerForm.nik"
            label="NIK (Nomor Induk Kependudukan) *"
            placeholder="16 digit nomor NIK"
            required
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="registerForm.nisn"
            label="NISN (Nomor Induk Siswa Nasional)"
            placeholder="10 digit nomor NISN"
          />
          <BaseSelect
            v-model="registerForm.jenis_kelamin"
            label="Jenis Kelamin *"
            :options="genderOptions"
            required
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="registerForm.sekolah_asal"
            label="Asal Sekolah / Madrasah"
            placeholder="MI / SD / MTs / SMP asal"
          />
          <BaseSelect
            v-model="registerForm.sekolah_tujuan"
            label="Pilihan Sekolah Formal / Takhasus Pondok *"
            :options="unitSekolahOptions"
            required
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

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-base-300">
          <BaseInput
            v-model="registerForm.nama_wali"
            label="Nama Orang Tua / Wali *"
            placeholder="Nama ayah / ibu / wali"
            required
          />
          <BaseInput
            v-model="registerForm.telepon_wali"
            type="tel"
            label="Nomor WhatsApp / HP Orang Tua / Wali *"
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
            Kirim Pendaftaran Santri
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
