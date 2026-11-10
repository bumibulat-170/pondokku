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

onMounted(() => {
  loadSantri()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Page with Breadcrumb & Action Toolbar -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-2xl font-bold tracking-tight text-base-content">Master</h1>
          <span class="text-primary font-semibold text-xl">Santri</span>
        </div>
        <p class="text-xs text-base-content/70 mt-0.5">
          Rincian lengkap arsip buku induk dan profil biodata santri
        </p>
      </div>

      <!-- Breadcrumbs & Quick Action -->
      <div class="flex flex-wrap items-center gap-3">
        <div class="text-xs breadcrumbs py-0 text-base-content/70 hidden sm:block">
          <ul>
            <li><router-link to="/modules/buku-induk/dashboard">Dashboard</router-link></li>
            <li><span>Master</span></li>
            <li><router-link to="/modules/buku-induk/data-pokok/list">Santri</router-link></li>
            <li class="font-semibold text-primary">Detail Santri</li>
          </ul>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton
            variant="ghost"
            size="sm"
            @click="goBack"
          >
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Kembali
          </BaseButton>

          <BaseButton
            variant="outline"
            size="sm"
            @click="goToEdit"
          >
            <template #icon-left>
              <Edit class="w-4 h-4 text-primary" />
            </template>
            Ubah Data
          </BaseButton>

          <BaseButton
            variant="primary"
            size="sm"
            @click="goToPrint"
          >
            <template #icon-left>
              <Printer class="w-4 h-4" />
            </template>
            Cetak Arsip
          </BaseButton>
        </div>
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
          <!-- Print Button matching the screenshot (square cyan/blue button with printer icon) -->
          <button
            type="button"
            class="btn btn-sm btn-primary btn-square shadow-sm"
            title="Cetak Lembar Biodata Santri"
            @click="goToPrint"
          >
            <Printer class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- Card Body -->
      <div class="p-6 lg:p-8 space-y-8">
        <!-- Top Metadata Summary (NIS & NISN) as positioned in screenshot -->
        <div class="flex flex-wrap items-center justify-end gap-x-8 gap-y-2 pb-4 border-b border-base-200/80 text-sm font-mono">
          <div class="flex items-center gap-2">
            <span class="text-base-content/60 font-sans font-bold text-xs uppercase tracking-wider">NIS :</span>
            <span class="text-base-content font-bold px-2 py-0.5 rounded bg-base-200 text-sm">
              {{ santri.nomor_induk || '-' }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-base-content/60 font-sans font-bold text-xs uppercase tracking-wider">NISN :</span>
            <span class="text-base-content font-bold px-2 py-0.5 rounded bg-base-200 text-sm">
              {{ santri.nisn || '-' }}
            </span>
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
          <div class="lg:col-span-9 space-y-8">
            <!-- SECTION I: SANTRI -->
            <div class="space-y-3">
              <div class="border-b border-base-200 pb-1.5">
                <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                  I. SANTRI
                </h3>
              </div>

              <div class="text-sm space-y-2.5 divide-y divide-base-200/50">
                <!-- 1. Nama -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">1. Nama Lengkap</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 font-bold text-base-content uppercase tracking-wide">
                    {{ santri.nama_lengkap }}
                  </div>
                </div>

                <!-- 2. Jenis Kelamin -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">2. Jenis Kelamin</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content">
                    {{ santri.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan' }}
                  </div>
                </div>

                <!-- 3. Tempat dan Tanggal Lahir -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">3. Tempat dan Tanggal Lahir</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content flex flex-wrap gap-x-4 gap-y-1">
                    <span class="font-medium">{{ santri.tempat_lahir || '-' }}</span>
                    <span class="text-base-content/40 hidden sm:inline">•</span>
                    <span class="font-mono text-xs bg-base-200 px-2 py-0.5 rounded">{{ santri.tanggal_lahir || '-' }}</span>
                    <span class="text-xs text-base-content/60">({{ formatDateIndo(santri.tanggal_lahir) }})</span>
                  </div>
                </div>

                <!-- 4. Anak Ke -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">4. Anak Ke</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content">
                    {{ santri.anak_ke || 1 }}
                  </div>
                </div>

                <!-- 5. NIK Santri -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">5. NIK (Kependudukan)</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 font-mono font-medium text-base-content">
                    {{ santri.nik || '-' }}
                  </div>
                </div>

                <!-- 6. Nomor KK -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">6. Nomor Kartu Keluarga (KK)</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 font-mono font-medium text-base-content">
                    {{ santri.nomor_kk || '-' }}
                  </div>
                </div>

                <!-- 7. Riwayat Sakit Berat -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">7. Riwayat Sakit / Alergi</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content">
                    {{ santri.riwayat_sakit || 'Tidak ada riwayat sakit berat' }}
                  </div>
                </div>

                <!-- 8. Alamat Lengkap Domisili -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">8. Alamat Domisili</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content leading-relaxed">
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
            </div>

            <!-- SECTION II: ORANG TUA / WALI -->
            <div class="space-y-3">
              <div class="border-b border-base-200 pb-1.5">
                <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                  II. ORANG TUA / WALI
                </h3>
              </div>

              <div class="text-sm space-y-2.5 divide-y divide-base-200/50">
                <!-- A. Data Ayah Kandung -->
                <div class="pt-2">
                  <p class="text-xs font-bold text-primary uppercase tracking-wider mb-2">A. Data Ayah Kandung</p>
                  <div class="space-y-2 pl-2">
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">1. Nama Ayah</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 font-bold text-base-content uppercase">{{ santri.nama_ayah || '-' }}</div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">2. NIK Ayah</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 font-mono text-base-content">{{ santri.nik_ayah || '-' }}</div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">3. Pekerjaan Ayah</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 text-base-content">{{ santri.pekerjaan_ayah || '-' }}</div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">4. Pendidikan Terakhir</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 text-base-content">{{ santri.pendidikan_ayah || '-' }}</div>
                    </div>
                  </div>
                </div>

                <!-- B. Data Ibu Kandung -->
                <div class="pt-4">
                  <p class="text-xs font-bold text-primary uppercase tracking-wider mb-2">B. Data Ibu Kandung</p>
                  <div class="space-y-2 pl-2">
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">1. Nama Ibu</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 font-bold text-base-content uppercase">{{ santri.nama_ibu || '-' }}</div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">2. NIK Ibu</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 font-mono text-base-content">{{ santri.nik_ibu || '-' }}</div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">3. Pekerjaan Ibu</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 text-base-content">{{ santri.pekerjaan_ibu || '-' }}</div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">4. Pendidikan Terakhir</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 text-base-content">{{ santri.pendidikan_ibu || '-' }}</div>
                    </div>
                  </div>
                </div>

                <!-- C. Wali & Kontak Darurat -->
                <div class="pt-4">
                  <p class="text-xs font-bold text-primary uppercase tracking-wider mb-2">C. Kontak Darurat & Wali</p>
                  <div class="space-y-2 pl-2">
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">1. Nama Wali</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 text-base-content">{{ santri.nama_wali || santri.nama_ayah || '-' }}</div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">2. No. WhatsApp / Telepon</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 font-mono text-base-content flex items-center gap-2">
                        <span>{{ santri.telepon_wali || '-' }}</span>
                        <BaseBadge
                          v-if="santri?.telepon_wali"
                          tag="a"
                          variant="success"
                          size="sm"
                          :href="'https://wa.me/' + String(santri.telepon_wali || '').replace(/\D/g, '')"
                          target="_blank"
                          class="gap-1 text-[10px] text-white hover:opacity-90 transition-opacity"
                        >
                          <Phone class="w-2.5 h-2.5" /> Chat WA
                        </BaseBadge>
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 items-baseline">
                      <div class="sm:col-span-4 text-base-content/75 font-medium">3. Email Wali</div>
                      <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                      <div class="sm:col-span-7 text-base-content font-mono text-xs">
                        {{ santri.email_wali || '-' }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- SECTION III: AKADEMIK, MADIN & ASRAMA PONDOK -->
            <div class="space-y-3">
              <div class="border-b border-base-200 pb-1.5">
                <h3 class="text-base font-bold uppercase tracking-wider text-base-content flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span>
                  III. KELAS MADIN, KELOMPOK & ASRAMA
                </h3>
              </div>

              <div class="text-sm space-y-2.5 divide-y divide-base-200/50">
                <!-- 1. Kelas Madin -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">1. Kelas Madin (Diniyah)</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 font-bold text-primary">
                    {{ santri.kelas_madin || santri.kelas_rombel || '-' }}
                  </div>
                </div>

                <!-- 2. Kelompok Belajar -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">2. Kelompok Belajar / Halaqah</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content font-medium">
                    {{ santri.kelompok_belajar || 'Kelompok Belajar Reguler' }}
                  </div>
                </div>

                <!-- 3. Status Mondok & Asrama -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">3. Status Mondok & Asrama</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content flex flex-wrap items-center gap-2">
                    <BaseBadge variant="neutral" outline size="sm" class="font-semibold">
                      {{ santri.status_mondok || 'Mondok (Santri Mukim)' }}
                    </BaseBadge>
                    <span v-if="santri.kamar_pondok && !santri.kamar_pondok.includes('Kalong')" class="text-xs text-base-content/70">
                      • {{ santri.kamar_pondok }}
                    </span>
                  </div>
                </div>

                <!-- 4. Sekolah Formal di Pondok -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">4. Lembaga Sekolah Formal</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content font-medium">
                    {{ santri.sekolah_tujuan || 'MTs Assa\'adah II' }}
                  </div>
                </div>

                <!-- 5. Sekolah Asal -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">5. Sekolah / Madrasah Asal</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content">
                    {{ santri.sekolah_asal || '-' }} <span v-if="santri.tahun_lulus" class="text-xs text-base-content/60">(Lulus: {{ santri.tahun_lulus }})</span>
                  </div>
                </div>

                <!-- 6. Tahun Masuk -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">6. Tahun Masuk Pondok</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7 text-base-content">
                    {{ santri.tahun_masuk || '2026' }}
                  </div>
                </div>

                <!-- 7. Status Santri -->
                <div class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 pt-2 items-baseline">
                  <div class="sm:col-span-4 text-base-content/75 font-medium">7. Status Buku Induk</div>
                  <div class="sm:col-span-1 hidden sm:block text-center font-bold text-base-content/50">:</div>
                  <div class="sm:col-span-7">
                    <BaseBadge
                      :variant="santri.status === 'AKTIF' ? 'success' : santri.status === 'MUTASI' ? 'warning' : 'neutral'"
                      size="sm"
                    >
                      {{ santri.status || 'AKTIF' }}
                    </BaseBadge>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer Action Toolbar -->
            <div class="pt-6 border-t border-base-200 flex flex-wrap items-center justify-between gap-4">
              <BaseButton variant="ghost" size="md" @click="goBack">
                <template #icon-left>
                  <ArrowLeft class="w-4 h-4" />
                </template>
                Kembali ke Daftar Santri
              </BaseButton>

              <div class="flex items-center gap-2">
                <BaseButton variant="outline" size="md" @click="goToEdit">
                  <template #icon-left>
                    <Edit class="w-4 h-4" />
                  </template>
                  Ubah Biodata
                </BaseButton>

                <BaseButton variant="primary" size="md" @click="goToPrint">
                  <template #icon-left>
                    <Printer class="w-4 h-4" />
                  </template>
                  Cetak Lembar Biodata
                </BaseButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

