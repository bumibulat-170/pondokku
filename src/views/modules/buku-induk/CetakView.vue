<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { bukuIndukService } from '@/services/bukuIndukService'
import {
  BaseCard,
  BaseButton,
  BaseSelect,
  BaseBadge,
} from '@/components/base'
import {
  Printer,
  FileText,
  User,
  Download,
  CheckCircle2,
  BookOpen,
} from 'lucide-vue-next'

const route = useRoute()
const loading = ref(false)
const loadError = ref('')
const students = ref([])
const selectedStudentId = ref('')

// Load students list
const loadStudents = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const res = await bukuIndukService.getAll()
    students.value = res.data || []
    if (route.query.id && students.value.some((s) => s.id === route.query.id)) {
      selectedStudentId.value = route.query.id
    } else if (students.value.length > 0) {
      selectedStudentId.value = students.value[0].id
    }
  } catch (err) {
    loadError.value = err.message || 'Gagal memuat daftar santri untuk pencetakan lembar buku induk.'
  } finally {
    loading.value = false
  }
}

// Student selector options
const studentOptions = computed(() => {
  return students.value.map((s) => ({
    label: `${s.nomor_induk} - ${s.nama_lengkap} (${s.kelas_rombel} • ${s.kategori_santri || 'REGULER'} • ${s.status})`,
    value: s.id,
  }))
})

// Current selected student details
const currentStudent = computed(() => {
  return students.value.find((s) => s.id === selectedStudentId.value) || null
})

// Print Action
const handlePrint = () => {
  window.print()
}

onMounted(() => {
  loadStudents()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Non-print Control Bar -->
    <div class="print:hidden space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
            <Printer class="w-6 h-6 text-primary" />
            Cetak Lembar Buku Induk
          </h1>
          <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
            Pratinjau dan cetak formulir arsip resmi buku induk santri.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <BaseButton
            variant="primary"
            size="md"
            @click="handlePrint"
          >
            <template #icon-left>
              <Printer class="w-4 h-4" />
            </template>
            Cetak Lembar Arsip (Print / PDF)
          </BaseButton>
        </div>
      </div>

      <!-- Student Selector Card -->
      <BaseCard>
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div class="flex-1 max-w-xl">
            <BaseSelect
              v-model="selectedStudentId"
              label="Pilih Santri yang Ingin Dicetak"
              :options="studentOptions"
              placeholder="Pilih santri dari Buku Induk..."
            />
          </div>

          <div v-if="currentStudent" class="flex items-center gap-3 self-end pb-1 text-xs text-base-content/70">
            <div class="flex items-center gap-1.5">
              <span>Kategori:</span>
              <BaseBadge
                :variant="currentStudent.kategori_santri === 'VIP' ? 'accent' : currentStudent.kategori_santri === 'BIASA' ? 'ghost' : 'primary'"
                size="sm"
                class="font-bold tracking-wide"
              >
                {{ currentStudent.kategori_santri || 'REGULER' }}
              </BaseBadge>
            </div>
            <div class="flex items-center gap-1.5">
              <span>Status:</span>
              <BaseBadge
                :variant="currentStudent.status === 'AKTIF' ? 'success' : currentStudent.status === 'MUTASI' ? 'warning' : 'neutral'"
                size="sm"
              >
                {{ currentStudent.status }}
              </BaseBadge>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Loading / Error / Empty States -->
    <div v-if="loading" class="card bg-base-100 border border-base-200 p-10 text-center print:hidden">
      <div class="flex flex-col items-center gap-2">
        <span class="loading loading-spinner loading-md text-primary"></span>
        <p class="text-xs text-base-content/70">Memuat berkas arsip buku induk santri...</p>
      </div>
    </div>

    <div v-else-if="loadError" class="alert alert-error text-xs sm:text-sm print:hidden" role="alert">
      <span>{{ loadError }}</span>
      <BaseButton variant="outline" size="sm" @click="loadStudents">Muat Ulang</BaseButton>
    </div>

    <BaseCard v-else-if="!currentStudent" class="p-10 text-center print:hidden">
      <p class="text-sm font-semibold text-base-content">Belum ada santri yang dipilih untuk dicetak.</p>
    </BaseCard>

    <!-- Official Printable Sheet (A4 Sheet Container) -->
    <div
      v-else
      id="printable-sheet"
      class="bg-white text-slate-900 border border-slate-300 rounded-xl shadow-lg p-8 sm:p-12 max-w-4xl mx-auto print:border-none print:shadow-none print:p-0 print:m-0 print:max-w-none print:text-black"
    >
      <!-- Kop Lembaga Resmi -->
      <div class="border-b-2 border-slate-900 pb-4 mb-6 flex items-center justify-between gap-4">
        <div class="w-16 h-16 rounded-xl bg-white p-1 border border-slate-300 flex items-center justify-center font-bold flex-shrink-0 overflow-hidden">
          <img src="/images/Logo_Qomaruddin.png" alt="Logo Pondok Pesantren Qomaruddin" width="56" height="56" class="w-full h-full object-contain" />
        </div>
        <div class="text-center flex-1 space-y-0.5">
          <h2 class="text-xs uppercase tracking-widest font-semibold text-slate-600">YAYASAN PONDOK PESANTREN QOMARUDDIN</h2>
          <h1 class="text-xl sm:text-2xl font-black uppercase text-slate-900 tracking-tight">LEMBAR BUKU INDUK PESERTA DIDIK</h1>
          <p class="text-[11px] text-slate-600">
            NSPP: 510035250001 • Akte Notaris: No. 24 Th. 1982 • Terakreditasi "A" (Unggul)
          </p>
          <p class="text-[10px] text-slate-500">
            Jl. Raya Bungah No. 01, Dusun Sampurnan, Desa Bungah, Kec. Bungah, Kab. Gresik, Jawa Timur 61152 • Website: www.qomaruddin.com
          </p>
        </div>
        <div class="w-16 flex-shrink-0"></div>
      </div>

      <!-- Pas Foto & Nomor Induk Box -->
      <div class="flex items-start justify-between gap-6 mb-6 pb-4 border-b border-slate-200">
        <div>
          <span class="text-xs text-slate-500 uppercase tracking-wider block font-semibold">Nomor Induk Santri (NIS):</span>
          <span class="text-xl font-mono font-bold text-slate-900">{{ currentStudent.nomor_induk }}</span>
          <span class="text-xs text-slate-500 block mt-1">NISN: <strong class="font-mono text-slate-800">{{ currentStudent.nisn || '-' }}</strong></span>
        </div>

        <!-- 3x4 Photo Box -->
        <div class="w-24 h-32 border-2 border-dashed border-slate-400 rounded flex flex-col items-center justify-center text-[10px] text-slate-400 text-center p-2">
          <User class="w-8 h-8 mb-1 text-slate-300" />
          <span>Pas Foto</span>
          <span>3 x 4 cm</span>
        </div>
      </div>

      <!-- Bagian Data Santri (Standard Indonesian Format) -->
      <div class="space-y-6 text-xs sm:text-sm">
        <!-- A. Keterangan Diri -->
        <div>
          <h3 class="font-bold uppercase tracking-wider text-xs bg-slate-100 p-2 border-l-4 border-slate-800 mb-3 text-slate-800">
            A. Keterangan Tentang Diri Peserta Didik
          </h3>
          <table class="w-full text-xs">
            <tbody>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 w-1/3 text-slate-600 font-medium">1. Nama Lengkap Santri</td>
                <td class="py-1.5 font-bold uppercase text-slate-900">: {{ currentStudent.nama_lengkap }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">2. Jenis Kelamin</td>
                <td class="py-1.5 font-medium">: {{ currentStudent.jenis_kelamin === 'L' ? 'Laki-laki (L)' : 'Perempuan (P)' }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">3. NIK (KTP / Santri)</td>
                <td class="py-1.5 font-mono font-medium">: {{ currentStudent.nik || '-' }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">4. Nomor Kartu Keluarga (KK)</td>
                <td class="py-1.5 font-mono font-medium">: {{ currentStudent.nomor_kk || '-' }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">5. Tempat, Tanggal Lahir</td>
                <td class="py-1.5 font-medium">: {{ currentStudent.tempat_lahir }}, {{ currentStudent.tanggal_lahir }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">6. Anak Ke- / Riwayat Sakit</td>
                <td class="py-1.5 font-medium">: Anak ke-{{ currentStudent.anak_ke || 1 }} / {{ currentStudent.riwayat_sakit || 'Tidak ada riwayat sakit' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- B. Keterangan Tempat Tinggal -->
        <div>
          <h3 class="font-bold uppercase tracking-wider text-xs bg-slate-100 p-2 border-l-4 border-slate-800 mb-3 text-slate-800">
            B. Keterangan Tempat Tinggal & Domisili
          </h3>
          <table class="w-full text-xs">
            <tbody>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 w-1/3 text-slate-600 font-medium">1. Alamat Jalan / Blok</td>
                <td class="py-1.5 font-medium">: {{ currentStudent.alamat }} (RT {{ currentStudent.rt || '001' }} / RW {{ currentStudent.rw || '001' }})</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">2. Dusun / Desa / Kelurahan</td>
                <td class="py-1.5 font-medium">: {{ currentStudent.dusun ? currentStudent.dusun + ', ' : '' }}{{ currentStudent.desa || '-' }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">3. Kecamatan & Kabupaten</td>
                <td class="py-1.5 font-medium">: Kec. {{ currentStudent.kecamatan || '-' }}, Kab. {{ currentStudent.kabupaten || 'Gresik' }} - {{ currentStudent.provinsi || 'Jawa Timur' }} ({{ currentStudent.kode_pos || '61162' }})</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">4. Nomor Telepon / HP Wali</td>
                <td class="py-1.5 font-medium font-mono">: {{ currentStudent.telepon_wali }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- C. Keterangan Orang Tua / Wali -->
        <div>
          <h3 class="font-bold uppercase tracking-wider text-xs bg-slate-100 p-2 border-l-4 border-slate-800 mb-3 text-slate-800">
            C. Keterangan Orang Tua Kandung & Wali
          </h3>
          <table class="w-full text-xs">
            <tbody>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 w-1/3 text-slate-600 font-medium">1. Nama Ayah Kandung</td>
                <td class="py-1.5 font-semibold text-slate-900">: {{ currentStudent.nama_ayah || currentStudent.nama_wali }} (NIK: {{ currentStudent.nik_ayah || '-' }})</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">2. Pekerjaan & Pend. Ayah</td>
                <td class="py-1.5 font-medium">: {{ currentStudent.pekerjaan_ayah || 'Swasta' }} / {{ currentStudent.pendidikan_ayah || 'SLTA' }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">3. Nama Ibu Kandung</td>
                <td class="py-1.5 font-semibold text-slate-900">: {{ currentStudent.nama_ibu || '-' }} (NIK: {{ currentStudent.nik_ibu || '-' }})</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">4. Pekerjaan & Pend. Ibu</td>
                <td class="py-1.5 font-medium">: {{ currentStudent.pekerjaan_ibu || 'Ibu Rumah Tangga' }} / {{ currentStudent.pendidikan_ibu || 'SLTA' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- D. Riwayat Masuk Pendidikan -->
        <div>
          <h3 class="font-bold uppercase tracking-wider text-xs bg-slate-100 p-2 border-l-4 border-slate-800 mb-3 text-slate-800">
            D. Riwayat Masuk & Pendidikan di Pesantren
          </h3>
          <table class="w-full text-xs">
            <tbody>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 w-1/3 text-slate-600 font-medium">1. Sekolah / Madrasah Asal</td>
                <td class="py-1.5 font-semibold">: {{ currentStudent.sekolah_asal || '-' }} (Lulus Tahun {{ currentStudent.tahun_lulus || '2026' }})</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">2. Satuan Pendidikan Tujuan</td>
                <td class="py-1.5 font-semibold text-primary">: {{ currentStudent.sekolah_tujuan || 'Madrasah Pondok Pesantren' }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">3. Rombongan Belajar (Rombel)</td>
                <td class="py-1.5 font-semibold">: {{ currentStudent.kelas_rombel }} (Tahun Masuk: {{ currentStudent.tahun_masuk }})</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">4. Status Keaktifan Terkini</td>
                <td class="py-1.5 font-bold uppercase">: {{ currentStudent.status }}</td>
              </tr>
              <tr class="border-b border-slate-100">
                <td class="py-1.5 text-slate-600 font-medium">5. Kategori Santri / Skema Tarif</td>
                <td class="py-1.5 font-bold uppercase text-slate-900">: {{ currentStudent.kategori_santri || 'REGULER' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Bagian Tanda Tangan & Pengesahan Resmi -->
      <div class="mt-12 pt-6 border-t border-slate-300 flex items-end justify-between text-xs">
        <div class="text-center space-y-1">
          <p class="text-slate-500">Pas Foto & Cap Lembaga</p>
          <div class="w-24 h-16 border border-dashed border-slate-300 rounded mx-auto"></div>
        </div>

        <div class="text-center space-y-1">
          <p class="text-slate-600">Ditetapkan di: Bungah, Gresik</p>
          <p class="text-slate-600">Pada tanggal: {{ new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
          <p class="font-bold pt-10 text-slate-900 underline">KH. Muh. Ala'uddin</p>
          <p class="text-[11px] text-slate-500">Pengasuh / Dewan Pembina Pondok Pesantren Qomaruddin</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@media print {
  body {
    background-color: white !important;
    color: black !important;
  }
  #printable-sheet {
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    margin: 0 !important;
    max-width: 100% !important;
  }
}
</style>
