<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { bukuIndukService } from '@/services/bukuIndukService'
import { BaseBadge, BaseButton } from '@/components/base'
import {
  Printer,
  Edit,
  ArrowLeft,
  User,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Building,
  GraduationCap,
  AlertCircle,
  FileText,
  Trophy,
  QrCode,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const error = ref('')
const santri = ref(null)
const imageLoadError = ref(false)

// Format ISO date YYYY-MM-DD to Indonesian readable format (e.g. 15 April 2010)
const formatDateIndo = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ]
    const parts = dateStr.split('-')
    if (parts.length === 3) {
      const year = parts[0]
      const monthIndex = parseInt(parts[1], 10) - 1
      const day = parseInt(parts[2], 10)
      if (monthIndex >= 0 && monthIndex < 12) {
        return `${day} ${months[monthIndex]} ${year}`
      }
    }
    return dateStr
  } catch {
    return dateStr
  }
}

// Load Santri Detail
const loadSantri = async () => {
  loading.value = true
  error.value = ''
  imageLoadError.value = false
  try {
    const santriId = route.params.id
    if (!santriId) {
      error.value = 'ID santri tidak ditemukan.'
      return
    }
    const res = await bukuIndukService.getById(santriId)
    santri.value = res.data
  } catch (err) {
    error.value = err.message || 'Gagal memuat rincian data santri.'
  } finally {
    loading.value = false
  }
}

// Actions
const goBack = () => {
  router.push('/modules/buku-induk/data-pokok/list')
}

const goToEdit = () => {
  if (santri.value?.id) {
    router.push(`/modules/buku-induk/data-pokok/edit/${santri.value.id}`)
  }
}

const goToPrint = () => {
  if (santri.value?.id) {
    router.push({
      path: '/modules/buku-induk/cetak',
      query: { id: santri.value.id },
    })
  }
}

const goToKts = () => {
  if (santri.value?.id) {
    router.push({
      path: '/modules/buku-induk/kts',
      query: { id: santri.value.id },
    })
  }
}

onMounted(() => {
  loadSantri()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Page with Breadcrumb -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-2xl font-bold tracking-tight text-base-content">Master</h1>
          <span class="text-primary font-semibold text-xl">Santri</span>
        </div>
        <p class="text-xs text-base-content/70 mt-0.5">
          Arsip lengkap buku induk dan biodata santri.
        </p>
      </div>

      <!-- Breadcrumbs Navigation -->
      <div class="text-xs breadcrumbs py-0 text-base-content/70">
        <ul>
          <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
          <li><span>Master</span></li>
          <li><router-link to="/modules/buku-induk/data-pokok/list">Santri</router-link></li>
          <li class="font-semibold text-primary">Detail Santri</li>
        </ul>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="card bg-base-100 border border-base-200 p-12 text-center shadow-sm">
      <div class="flex flex-col items-center justify-center gap-3">
        <span class="loading loading-spinner loading-lg text-primary"></span>
        <p class="text-sm text-base-content/70">Memuat berkas biodata santri...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="alert alert-error shadow-sm">
      <AlertCircle class="w-5 h-5" />
      <span>{{ error }}</span>
      <div>
        <BaseButton variant="ghost" size="sm" @click="loadSantri">Coba Lagi</BaseButton>
        <BaseButton variant="outline" size="sm" @click="goBack">Kembali</BaseButton>
      </div>
    </div>

    <!-- Detail Santri Card (Identik dengan format screenshot tim) -->
    <div v-else-if="santri" class="card bg-base-100 border-t-4 border-t-primary border-x border-b border-base-200 shadow-sm rounded-xl overflow-hidden">
      <!-- Card Top Header -->
      <div class="flex items-center justify-between px-6 py-4 bg-base-100 border-b border-base-200">
        <div class="flex items-center gap-2">
          <FileText class="w-5 h-5 text-primary" />
          <h2 class="text-lg font-bold text-base-content tracking-tight">Detail Santri</h2>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton
            variant="outline"
            size="sm"
            title="Cetak Kartu Tanda Santri (QR Code)"
            @click="goToKts"
          >
            <template #icon-left>
              <QrCode class="w-4 h-4 text-primary" />
            </template>
            <span class="hidden sm:inline">Cetak KTS</span>
          </BaseButton>

          <BaseButton
            variant="primary"
            size="sm"
            class="btn-square shadow-sm"
            aria-label="Cetak Lembar Biodata Santri"
            title="Cetak Lembar Biodata Santri"
            @click="goToPrint"
          >
            <template #icon-left>
              <Printer class="w-4 h-4" />
            </template>
          </BaseButton>
        </div>
      </div>

      <!-- Card Body -->
      <div class="p-6 lg:p-8 space-y-8">
        <!-- Top Metadata Summary (NIS & NISN) as positioned in screenshot -->
        <div class="flex flex-wrap items-center justify-between sm:justify-end gap-x-6 gap-y-2.5 pb-4 border-b border-base-200/80 text-sm font-mono">
          <div class="flex items-center gap-2">
            <span class="text-base-content/60 font-sans font-bold text-xs uppercase tracking-wider">NIS :</span>
            <span class="text-base-content font-bold px-2.5 py-0.5 rounded bg-base-200 text-sm">
              {{ santri.nomor_induk || '-' }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-base-content/60 font-sans font-bold text-xs uppercase tracking-wider">QR KTS :</span>
            <span class="text-primary font-bold px-2.5 py-0.5 rounded bg-primary/10 text-xs">
              {{ santri.kts_code || `KTS-PPQ-${santri.nomor_induk}` }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-base-content/60 font-sans font-bold text-xs uppercase tracking-wider">NISN :</span>
            <span class="text-base-content font-bold px-2.5 py-0.5 rounded bg-base-200 text-sm">
              {{ santri.nisn || '-' }}
            </span>
          </div>
          <div class="flex items-center gap-2 font-sans">
            <span class="text-base-content/60 font-bold text-xs uppercase tracking-wider">Kategori :</span>
            <BaseBadge
              :variant="santri.kategori_santri === 'VIP' ? 'accent' : santri.kategori_santri === 'BIASA' ? 'ghost' : 'primary'"
              size="sm"
              class="font-bold tracking-wide"
            >
              {{ santri.kategori_santri || 'REGULER' }}
            </BaseBadge>
          </div>
          <div class="flex items-center gap-2 font-sans">
            <span class="text-base-content/60 font-bold text-xs uppercase tracking-wider">Status :</span>
            <BaseBadge
              :variant="santri.status === 'AKTIF' ? 'success' : santri.status === 'MUTASI' ? 'warning' : 'neutral'"
              size="sm"
            >
              {{ santri.status || 'AKTIF' }}
            </BaseBadge>
          </div>
        </div>

        <!-- Main Content Grid: Photo Profile on Left, Sections on Right -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- Left Column: Photo Silhouette & Quick Metadata -->
          <div class="lg:col-span-3 flex flex-col items-center text-center">
            <div class="relative w-44 h-56 rounded-xl border-2 border-dashed border-base-300 bg-base-200/70 p-1 flex items-center justify-center shadow-inner overflow-hidden group">
              <!-- Real Photo if Available and not broken -->
              <img
                v-if="santri.foto_santri && !imageLoadError && !santri.foto_santri.includes('drive.google.com')"
                :src="santri.foto_santri"
                :alt="santri.nama_lengkap"
                width="176"
                height="224"
                class="w-full h-full object-cover rounded-lg"
                @error="imageLoadError = true"
              />
              <!-- Default Silhouette Placeholder as in screenshot -->
              <div v-else class="flex flex-col items-center justify-center text-base-content/40">
                <div class="w-24 h-24 rounded-full bg-base-300/80 flex items-center justify-center mb-2">
                  <User class="w-16 h-16 text-base-content/30" />
                </div>
                <span class="text-[11px] font-bold uppercase tracking-wider text-base-content/50">Foto 3 x 4</span>
                <span class="text-[9px] text-base-content/40">Arsip Resmi</span>
              </div>
            </div>

            <div class="mt-4 w-full max-w-[200px] text-xs space-y-1.5 p-3 rounded-lg bg-base-200/50 border border-base-200">
              <div class="flex justify-between text-base-content/70">
                <span>Kelas Madin</span>
                <span class="font-bold text-primary">{{ santri.kelas_madin || santri.kelas_rombel || '-' }}</span>
              </div>
              <div class="flex justify-between text-base-content/70">
                <span>Kategori</span>
                <span class="font-bold text-base-content">{{ santri.kategori_santri || 'REGULER' }}</span>
              </div>
              <div class="flex justify-between text-base-content/70">
                <span>Status</span>
                <span class="font-bold text-base-content">{{ santri.status_mondok ? (santri.status_mondok.includes('Mukim') ? 'Santri Mukim' : 'Santri Kalong') : 'Mukim' }}</span>
              </div>
              <div class="flex justify-between text-base-content/70">
                <span>Angkatan</span>
                <span class="font-bold text-base-content">{{ santri.tahun_masuk || '2026' }}</span>
              </div>
              <div class="flex justify-between text-base-content/70">
                <span>Kelamin</span>
                <span class="font-bold text-base-content">
                  {{ santri.jenis_kelamin === 'L' ? 'Laki-laki (PA)' : 'Perempuan (PI)' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Right Column: Structured Sections (I. SANTRI, II. ORANG TUA/WALI, III. AKADEMIK) -->
          <div class="lg:col-span-9 space-y-10 sm:space-y-12">
            <!-- SECTION I: SANTRI -->
            <div>
              <div class="border-b-2 border-base-200/80 pb-3 mb-2">
                <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                  I. SANTRI
                </h3>
              </div>

              <div class="text-sm divide-y divide-base-200/60">
                <!-- 1. Nama Lengkap -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Nama Lengkap</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 font-bold text-base-content uppercase tracking-wide text-sm">
                      {{ santri.nama_lengkap }}
                    </div>
                  </div>
                </div>

                <!-- 2. Jenis Kelamin -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. Jenis Kelamin</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm">
                      {{ santri.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan' }}
                    </div>
                  </div>
                </div>

                <!-- 3. Tempat dan Tanggal Lahir -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Tempat dan Tanggal Lahir</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
                      <span class="font-medium">{{ santri.tempat_lahir || '-' }}</span>
                      <span class="text-base-content/40 hidden sm:inline">•</span>
                      <span class="font-mono text-xs bg-base-200 px-2 py-0.5 rounded">{{ santri.tanggal_lahir || '-' }}</span>
                      <span class="text-xs text-base-content/60">({{ formatDateIndo(santri.tanggal_lahir) }})</span>
                    </div>
                  </div>
                </div>

                <!-- 4. Anak Ke -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">4. Anak Ke</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm">
                      {{ santri.anak_ke || 1 }}
                    </div>
                  </div>
                </div>

                <!-- 5. NIK Santri -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">5. NIK (Kependudukan)</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 font-mono font-medium text-base-content text-sm">
                      {{ santri.nik || '-' }}
                    </div>
                  </div>
                </div>

                <!-- 6. Nomor KK -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">6. Nomor Kartu Keluarga (KK)</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 font-mono font-medium text-base-content text-sm">
                      {{ santri.nomor_kk || '-' }}
                    </div>
                  </div>
                </div>

                <!-- 7. Riwayat Sakit Berat -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">7. Riwayat Sakit / Alergi</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm">
                      {{ santri.riwayat_sakit || 'Tidak ada riwayat sakit berat' }}
                    </div>
                  </div>
                </div>

                <!-- 8. Alamat Lengkap Domisili -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">8. Alamat Domisili</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content leading-relaxed text-sm">
                      <p class="font-medium">{{ santri.alamat || '-' }}</p>
                      <p class="text-xs text-base-content/70 mt-0.5">
                        RT {{ santri.rt || '001' }} / RW {{ santri.rw || '001' }},
                        <span v-if="santri.dusun">Dusun {{ santri.dusun }},</span>
                        Desa {{ santri.desa || '-' }}, Kec. {{ santri.kecamatan || '-' }},
                        {{ santri.kabupaten || 'Kab. Gresik' }}, {{ santri.provinsi || 'Jawa Timur' }}
                        <span v-if="santri.kode_pos">({{ santri.kode_pos }})</span>
                      </p>
                    </div>
                  </div>
                </div>

                <!-- 9. Kewarganegaraan -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">9. Kewarganegaraan</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm">
                      {{ santri.kewarganegaraan || 'Indonesia (WNI)' }} <span v-if="santri.negara" class="text-xs text-base-content/60">({{ santri.negara }})</span>
                    </div>
                  </div>
                </div>

                <!-- 10. Tempat Tinggal & Transportasi -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">10. Tempat Tinggal & Moda</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm">
                      {{ santri.tempat_tinggal || 'Bersama Orang Tua' }} <span v-if="santri.transportasi" class="text-xs text-base-content/70">• Transportasi: {{ santri.transportasi }}</span>
                    </div>
                  </div>
                </div>

                <!-- 11. Saudara Kandung & Kontak WhatsApp -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">11. Saudara & Kontak Santri</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm flex flex-wrap items-center gap-2">
                      <span>{{ santri.jumlah_saudara || 1 }} Saudara</span>
                      <span class="text-base-content/40">•</span>
                      <span class="font-mono text-xs">{{ santri.no_whatsapp || santri.telepon_wali || '-' }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- SECTION II: ORANG TUA / WALI -->
            <div class="space-y-6 sm:space-y-8">
              <div class="border-b-2 border-base-200/80 pb-3">
                <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                  II. ORANG TUA / WALI
                </h3>
              </div>

              <!-- A. Data Ayah Kandung -->
              <div class="space-y-2">
                <div class="flex items-center gap-2 pb-2 border-b border-base-200/60">
                  <span class="w-1.5 h-3.5 bg-primary/70 rounded-full inline-block"></span>
                  <p class="text-xs font-bold text-primary uppercase tracking-wider">A. Data Ayah Kandung</p>
                </div>
                <div class="text-sm divide-y divide-base-200/50">
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Nama Ayah</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-bold text-base-content uppercase text-sm">{{ santri.nama_ayah || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. NIK Ayah</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-mono text-base-content text-sm">{{ santri.nik_ayah || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Pekerjaan Ayah</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">{{ santri.pekerjaan_ayah || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">4. Pendidikan Terakhir</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">{{ santri.pendidikan_ayah || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">5. Status & Penghasilan</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">
                        {{ santri.status_ayah || 'Masih Hidup' }} <span v-if="santri.penghasilan_ayah">• Penghasilan: {{ santri.penghasilan_ayah }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- B. Data Ibu Kandung -->
              <div class="space-y-2 pt-4 sm:pt-6">
                <div class="flex items-center gap-2 pb-2 border-b border-base-200/60">
                  <span class="w-1.5 h-3.5 bg-primary/70 rounded-full inline-block"></span>
                  <p class="text-xs font-bold text-primary uppercase tracking-wider">B. Data Ibu Kandung</p>
                </div>
                <div class="text-sm divide-y divide-base-200/50">
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Nama Ibu</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-bold text-base-content uppercase text-sm">{{ santri.nama_ibu || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. NIK Ibu</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-mono text-base-content text-sm">{{ santri.nik_ibu || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Pekerjaan Ibu</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">{{ santri.pekerjaan_ibu || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">4. Pendidikan Terakhir</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">{{ santri.pendidikan_ibu || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">5. Status & Penghasilan</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">
                        {{ santri.status_ibu || 'Masih Hidup' }} <span v-if="santri.penghasilan_ibu">• Penghasilan: {{ santri.penghasilan_ibu }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- C. Wali & Kontak Darurat -->
              <div class="space-y-2 pt-4 sm:pt-6">
                <div class="flex items-center gap-2 pb-2 border-b border-base-200/60">
                  <span class="w-1.5 h-3.5 bg-primary/70 rounded-full inline-block"></span>
                  <p class="text-xs font-bold text-primary uppercase tracking-wider">C. Kontak Darurat & Wali</p>
                </div>
                <div class="text-sm divide-y divide-base-200/50">
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Nama Wali</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content text-sm">{{ santri.nama_wali || santri.nama_ayah || '-' }}</div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. No. WhatsApp / Telepon</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 font-mono text-base-content flex items-center gap-2.5 flex-wrap text-sm">
                        <span>{{ santri.telepon_wali || '-' }}</span>
                        <a
                          v-if="santri?.telepon_wali"
                          :href="'https://wa.me/' + String(santri.telepon_wali || '').replace(/\D/g, '')"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors shrink-0"
                          title="Chat via WhatsApp"
                        >
                          <Phone class="w-3 h-3 text-white" />
                          <span>Chat WA</span>
                        </a>
                      </div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                    <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Email Wali</div>
                    <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                      <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                      <div class="flex-1 min-w-0 text-base-content font-mono text-xs sm:text-sm">
                        {{ santri.email_wali || '-' }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- SECTION III: AKADEMIK, MADIN & ASRAMA PONDOK -->
            <div>
              <div class="border-b-2 border-base-200/80 pb-3 mb-2">
                <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2.5">
                  <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                  III. KELAS MADIN, KELOMPOK & ASRAMA
                </h3>
              </div>

              <div class="text-sm divide-y divide-base-200/60">
                <!-- 1. Kelas Madin -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">1. Kelas Madin (Diniyah)</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 font-bold text-primary text-sm">
                      {{ santri.kelas_madin || santri.kelas_rombel || '-' }}
                    </div>
                  </div>
                </div>

                <!-- 2. Kelompok Belajar -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">2. Kelompok Belajar / Halaqah</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content font-medium text-sm">
                      {{ santri.kelompok_belajar || 'Kelompok Belajar Reguler' }}
                    </div>
                  </div>
                </div>

                <!-- 3. Status Mondok & Asrama -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">3. Status Mondok & Asrama</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content flex flex-wrap items-center gap-2 text-sm">
                      <span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-base-200 text-base-content border border-base-300/80">
                        {{ santri.status_mondok || 'Mondok (Santri Mukim)' }}
                      </span>
                      <span v-if="santri.kamar_pondok && !santri.kamar_pondok.includes('Kalong')" class="text-xs text-base-content/70">
                        • {{ santri.kamar_pondok }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- 4. Kategori Santri & Skema Biaya -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">4. Kategori & Skema Tarif</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content flex flex-wrap items-center gap-2 text-sm">
                      <BaseBadge
                        :variant="santri.kategori_santri === 'VIP' ? 'accent' : santri.kategori_santri === 'BIASA' ? 'ghost' : 'primary'"
                        size="sm"
                        class="font-bold tracking-wide"
                      >
                        {{ santri.kategori_santri || 'REGULER' }}
                      </BaseBadge>
                      <span class="text-xs text-base-content/60">
                        (Skema tarif tagihan pembayaran SPP & biaya pondok: {{ santri.kategori_santri || 'REGULER' }})
                      </span>
                    </div>
                  </div>
                </div>

                <!-- 5. Sekolah Formal di Pondok -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">5. Lembaga Sekolah Formal</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content font-medium text-sm">
                      {{ santri.sekolah_tujuan || 'MTs Assa\'adah II' }}
                    </div>
                  </div>
                </div>

                <!-- 5. Sekolah Asal -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">5. Sekolah / Madrasah Asal</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm">
                      {{ santri.sekolah_asal || '-' }} <span v-if="santri.tahun_lulus" class="text-xs text-base-content/60">(Lulus: {{ santri.tahun_lulus }})</span>
                    </div>
                  </div>
                </div>

                <!-- 6. Tahun Masuk -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">6. Tahun Masuk Pondok</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm">
                      {{ santri.tahun_masuk || '2026' }}
                    </div>
                  </div>
                </div>

                <!-- 7. Status Santri -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">7. Status Buku Induk</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0">
                      <BaseBadge
                        :variant="santri.status === 'AKTIF' ? 'success' : santri.status === 'MUTASI' ? 'warning' : 'neutral'"
                        size="sm"
                      >
                        {{ santri.status || 'AKTIF' }}
                      </BaseBadge>
                    </div>
                  </div>
                </div>

                <!-- 8. No. Registrasi PSB -->
                <div v-if="santri.no_registrasi || santri.id_pendaftaran" class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">8. No. Registrasi PSB</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 font-mono font-bold text-primary text-sm">
                      {{ santri.no_registrasi || santri.id_pendaftaran }}
                    </div>
                  </div>
                </div>

                <!-- 9. Jalur & Jenis Pendaftaran -->
                <div v-if="santri.jenis_pendaftaran || santri.gelombang" class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">9. Jalur & Pendaftaran</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm flex items-center gap-2 flex-wrap">
                      <span class="font-medium">{{ santri.jenis_pendaftaran || 'Siswa Baru' }}</span>
                      <span class="text-base-content/40">•</span>
                      <BaseBadge variant="ghost" outline size="sm">{{ santri.gelombang || 'Gelombang 1' }}</BaseBadge>
                    </div>
                  </div>
                </div>

                <!-- 10. Hafalan Al-Qur'an -->
                <div v-if="santri.hafalan_quran" class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-2.5 sm:py-3 items-baseline hover:bg-base-200/30 px-2.5 rounded-lg transition-colors">
                  <div class="sm:col-span-5 lg:col-span-4 text-xs sm:text-sm text-base-content/70 font-medium">10. Hafalan Al-Qur'an</div>
                  <div class="sm:col-span-7 lg:col-span-8 flex items-baseline gap-2.5 min-w-0">
                    <span class="hidden sm:inline-block font-bold text-base-content/40 select-none shrink-0">:</span>
                    <div class="flex-1 min-w-0 text-base-content text-sm flex items-center gap-2">
                      <BaseBadge :variant="santri.hafalan_quran === 'Ya' ? 'success' : 'ghost'" size="sm">
                        {{ santri.hafalan_quran === 'Ya' ? 'Memiliki Hafalan' : 'Belum Memiliki' }}
                      </BaseBadge>
                      <span v-if="santri.hafalan_quran === 'Ya' && santri.jumlah_juz" class="font-semibold text-primary">
                        {{ santri.jumlah_juz }} Juz
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- SECTION IV: RIWAYAT PRESTASI SANTRI -->
            <div>
              <div class="border-b-2 border-base-200/80 pb-3 mb-4">
                <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2.5">
                  <Trophy class="w-4 h-4 text-warning" />
                  IV. RIWAYAT PRESTASI SANTRI
                </h3>
              </div>

              <div v-if="santri.prestasi && santri.prestasi.length > 0" class="overflow-x-auto border border-base-200 rounded-lg">
                <table class="table table-sm w-full text-xs">
                  <thead class="bg-base-200/60 text-base-content/80 font-bold">
                    <tr>
                      <th class="w-12 text-center">No</th>
                      <th>Jenis Prestasi</th>
                      <th>Tingkat</th>
                      <th>Nama Prestasi / Kejuaraan</th>
                      <th class="text-center">Tahun</th>
                      <th>Penyelenggara</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-base-200/50">
                    <tr v-for="(p, idx) in santri.prestasi" :key="idx" class="hover:bg-base-200/30">
                      <td class="text-center font-bold text-base-content/60">{{ idx + 1 }}</td>
                      <td>
                        <BaseBadge :variant="p.jenis === 'Sains' ? 'primary' : p.jenis === 'Agama / Tahfidz' ? 'success' : 'neutral'" size="sm">
                          {{ p.jenis }}
                        </BaseBadge>
                      </td>
                      <td class="font-medium">{{ p.tingkat }}</td>
                      <td class="font-bold text-base-content">{{ p.nama }}</td>
                      <td class="text-center font-mono">{{ p.tahun }}</td>
                      <td class="text-base-content/70">{{ p.penyelenggara || '-' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="p-4 rounded-lg bg-base-200/40 text-xs text-base-content/60 italic text-center border border-dashed border-base-200">
                Belum ada data riwayat prestasi yang dicatat.
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Card Full-Width Footer Action Toolbar -->
      <div class="px-6 py-4 bg-base-200/40 border-t border-base-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
        <BaseButton
          variant="ghost"
          size="md"
          class="w-full sm:w-auto justify-center"
          @click="goBack"
        >
          <template #icon-left>
            <ArrowLeft class="w-4 h-4" />
          </template>
          Kembali ke Daftar Santri
        </BaseButton>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
          <BaseButton
            variant="outline"
            size="md"
            class="w-full sm:w-auto justify-center"
            @click="goToEdit"
          >
            <template #icon-left>
              <Edit class="w-4 h-4 text-primary" />
            </template>
            Ubah Biodata
          </BaseButton>

          <BaseButton
            variant="outline"
            size="md"
            class="w-full sm:w-auto justify-center"
            @click="goToKts"
          >
            <template #icon-left>
              <QrCode class="w-4 h-4 text-primary" />
            </template>
            Cetak KTS (QR)
          </BaseButton>

          <BaseButton
            variant="primary"
            size="md"
            class="w-full sm:w-auto justify-center"
            @click="goToPrint"
          >
            <template #icon-left>
              <Printer class="w-4 h-4" />
            </template>
            Cetak Lembar Biodata
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="card bg-base-100 border border-base-200 p-10 text-center shadow-sm">
      <p class="text-sm font-semibold text-base-content">Data santri tidak tersedia.</p>
      <div class="mt-3">
        <BaseButton variant="outline" size="sm" @click="goBack">Kembali ke Daftar Santri</BaseButton>
      </div>
    </div>
  </div>
</template>

