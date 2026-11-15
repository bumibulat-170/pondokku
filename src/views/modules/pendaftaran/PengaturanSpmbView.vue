<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  BaseCard,
  BaseButton,
  BaseInput,
  BaseBadge,
  BaseModal,
  BaseSelect,
} from '@/components/base'
import {
  Settings,
  CircleDot,
  CalendarCheck,
  Layers,
  BookOpen,
  FileText,
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Edit,
  Calendar,
  Clock,
  Download,
  Upload,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

// Tabs definition matching launched system
const tabs = [
  { id: 'status', label: 'Status SPMB', icon: CircleDot, description: 'Kontrol buka/tutup pendaftaran di portal publik dan periode aktif.' },
  { id: 'tahun-ajaran', label: 'Tahun Ajaran', icon: CalendarCheck, description: 'Kelola master tahun penerimaan santri baru.' },
  { id: 'gelombang', label: 'Gelombang Pendaftaran', icon: Layers, description: 'Atur kuota, jadwal, dan biaya setiap gelombang penerimaan.' },
  { id: 'kegiatan', label: 'Agenda & Jadwal Kegiatan', icon: BookOpen, description: 'Agenda ujian seleksi masuk, tes CBT, dan wawancara santri.' },
  { id: 'informasi', label: 'Informasi & Dokumen Template', icon: FileText, description: 'Dokumen syarat pendaftaran, format surat, dan panduan.' },
]

const activeTab = ref('status')

// Active tab information
const currentTabInfo = computed(() => {
  return tabs.find((t) => t.id === activeTab.value) || tabs[0]
})

// Sync tab with URL parameter
const syncTabFromRoute = () => {
  const paramTab = route.params.tab
  if (paramTab && tabs.some((t) => t.id === paramTab)) {
    activeTab.value = paramTab
  } else {
    activeTab.value = 'status'
  }
}

onMounted(() => {
  syncTabFromRoute()
})

watch(
  () => route.params.tab,
  () => {
    syncTabFromRoute()
  }
)

// 1. STATE STATUS SPMB
const spmbStatus = ref({
  isOpen: true,
  tahun_ajaran_aktif: '2027/2028',
  gelombang_aktif: 'Inden 2027-2028',
  tgl_mulai: '2026-11-01',
  tgl_selesai: '2027-01-31',
  pesan_pengumuman: 'Pendaftaran Santri Baru Tahun Ajaran 2027/2028 Jalur Inden telah dibuka resmi.',
})

// 2. STATE TAHUN AJARAN
const tahunAjaranList = ref([
  { id: 'ta-2728', nama: '2027/2028', is_active: true, total_pendaftar: 65, status: 'Aktif Berjalan' },
  { id: 'ta-2627', nama: '2026/2027', is_active: false, total_pendaftar: 301, status: 'Selesai / Diarsipkan' },
  { id: 'ta-2526', nama: '2025/2026', is_active: false, total_pendaftar: 285, status: 'Arsip' },
])

// 3. STATE GELOMBANG
const gelombangList = ref([
  {
    id: 'gel-inden',
    nama: 'Inden 2027-2028',
    mulai: '01 Nov 2026',
    selesai: '31 Jan 2027',
    kuota: 100,
    terisi: 65,
    biaya: 250000,
    status: 'BUKA',
  },
  {
    id: 'gel-1',
    nama: 'Gelombang 1 Reguler',
    mulai: '01 Feb 2027',
    selesai: '30 Apr 2027',
    kuota: 150,
    terisi: 0,
    biaya: 300000,
    status: 'AKAN DIBUKA',
  },
  {
    id: 'gel-2',
    nama: 'Gelombang 2 Tambahan',
    mulai: '01 Mei 2027',
    selesai: '30 Jun 2027',
    kuota: 50,
    terisi: 0,
    biaya: 350000,
    status: 'TUTUP',
  },
])

// 4. STATE KEGIATAN & JADWAL SELEKSI
const kegiatanList = ref([
  { id: 'keg-1', nama: 'Pendaftaran Online & Verifikasi Berkas', tgl: '01 Nov 2026 - 31 Jan 2027', lokasi: 'Portal Online SPMB', status: 'SEDANG BERJALAN' },
  { id: 'keg-2', nama: 'Tes Potensi Akademik (CBT Online)', tgl: '07 Feb 2027', lokasi: 'Lab Komputer MTs Assa\'adah II', status: 'TERJADWAL' },
  { id: 'keg-3', nama: 'Ujian Baca Kitab & Tahfidz Al-Qur\'an', tgl: '08 Feb 2027', lokasi: 'Aula Utama Pondok', status: 'TERJADWAL' },
  { id: 'keg-4', nama: 'Wawancara Calon Santri & Orang Tua', tgl: '08 Feb 2027', lokasi: 'Ruang Tamu & Asrama', status: 'TERJADWAL' },
  { id: 'keg-5', nama: 'Pengumuman Kelulusan Akhir', tgl: '15 Feb 2027', lokasi: 'Website Resmi SPMB', status: 'TERJADWAL' },
  { id: 'keg-6', nama: 'Daftar Ulang & Pengambilan Seragam', tgl: '16 Feb - 28 Feb 2027', lokasi: 'Sekretariat Panitia', status: 'TERJADWAL' },
])

// 5. STATE INFORMASI & TEMPLATE
const templateList = ref([
  { id: 'tpl-1', judul: 'Surat Pernyataan Kesanggupan Mondok & Patuh Tata Tertib', format: 'PDF / DOCX', size: '145 KB' },
  { id: 'tpl-2', judul: 'Formulir Surat Keterangan Sehat dari Faskes / Dokter', format: 'PDF', size: '98 KB' },
  { id: 'tpl-3', judul: 'Buku Panduan Pendaftaran & Alur Seleksi Masuk Santri Baru', format: 'PDF', size: '2.4 MB' },
  { id: 'tpl-4', judul: 'Format Pakta Integritas Wali Santri', format: 'PDF / DOCX', size: '112 KB' },
])

// Save notification
const isSaving = ref(false)
const showSuccessNotice = ref(false)
const successMessage = ref('Pengaturan SPMB berhasil disimpan!')

const triggerSuccessNotice = (msg) => {
  successMessage.value = msg || 'Pengaturan SPMB berhasil disimpan!'
  showSuccessNotice.value = true
  setTimeout(() => {
    showSuccessNotice.value = false
  }, 3500)
}

const handleSave = () => {
  isSaving.value = true
  setTimeout(() => {
    isSaving.value = false
    triggerSuccessNotice('Seluruh perubahan konfigurasi SPMB berhasil disimpan!')
  }, 400)
}

// ==================== 1. MODAL TAMBAH TAHUN AJARAN ====================
const isAddTahunModalOpen = ref(false)
const formTahun = ref({
  nama: '',
  is_active: false,
})

const openAddTahunModal = () => {
  formTahun.value = {
    nama: '',
    is_active: false,
  }
  isAddTahunModalOpen.value = true
}

const saveNewTahun = () => {
  const nama = formTahun.value.nama?.trim()
  if (!nama) return

  const isAct = formTahun.value.is_active
  if (isAct) {
    tahunAjaranList.value.forEach((t) => {
      t.is_active = false
      t.status = 'Selesai / Diarsipkan'
    })
    spmbStatus.value.tahun_ajaran_aktif = nama
  }

  tahunAjaranList.value.unshift({
    id: `ta-${Date.now()}`,
    nama: nama,
    is_active: isAct,
    total_pendaftar: 0,
    status: isAct ? 'Aktif Berjalan' : 'Draft / Akan Datang',
  })

  isAddTahunModalOpen.value = false
  triggerSuccessNotice(`Tahun ajaran "${nama}" berhasil ditambahkan.`)
}

// ==================== 2. MODAL TAMBAH GELOMBANG ====================
const isAddGelombangModalOpen = ref(false)
const formGelombang = ref({
  nama: '',
  mulai: '',
  selesai: '',
  kuota: 100,
  biaya: 250000,
  status: 'AKAN DIBUKA',
})

const openAddGelombangModal = () => {
  formGelombang.value = {
    nama: '',
    mulai: '01 Jul 2027',
    selesai: '31 Ags 2027',
    kuota: 100,
    biaya: 300000,
    status: 'AKAN DIBUKA',
  }
  isAddGelombangModalOpen.value = true
}

const saveNewGelombang = () => {
  const nama = formGelombang.value.nama?.trim()
  if (!nama) return

  gelombangList.value.push({
    id: `gel-${Date.now()}`,
    nama: nama,
    mulai: formGelombang.value.mulai || '01 Jul 2027',
    selesai: formGelombang.value.selesai || '31 Ags 2027',
    kuota: Number(formGelombang.value.kuota) || 100,
    terisi: 0,
    biaya: Number(formGelombang.value.biaya) || 0,
    status: formGelombang.value.status,
  })

  isAddGelombangModalOpen.value = false
  triggerSuccessNotice(`Gelombang "${nama}" berhasil ditambahkan.`)
}

// ==================== 3. MODAL TAMBAH KEGIATAN ====================
const isAddKegiatanModalOpen = ref(false)
const formKegiatan = ref({
  nama: '',
  tgl: '',
  lokasi: '',
  status: 'TERJADWAL',
})

const openAddKegiatanModal = () => {
  formKegiatan.value = {
    nama: '',
    tgl: '',
    lokasi: 'MTs Assa\'adah II',
    status: 'TERJADWAL',
  }
  isAddKegiatanModalOpen.value = true
}

const saveNewKegiatan = () => {
  const nama = formKegiatan.value.nama?.trim()
  if (!nama) return

  kegiatanList.value.push({
    id: `keg-${Date.now()}`,
    nama: nama,
    tgl: formKegiatan.value.tgl || 'Jadwal Menyusul',
    lokasi: formKegiatan.value.lokasi || 'Kampus Pondok',
    status: formKegiatan.value.status,
  })

  isAddKegiatanModalOpen.value = false
  triggerSuccessNotice(`Kegiatan seleksi "${nama}" berhasil ditambahkan.`)
}

// ==================== 4. MODAL TAMBAH INFORMASI / TEMPLATE ====================
const isAddTemplateModalOpen = ref(false)
const formTemplate = ref({
  judul: '',
  format: 'PDF',
  size: '120 KB',
})

const openAddTemplateModal = () => {
  formTemplate.value = {
    judul: '',
    format: 'PDF',
    size: '150 KB',
  }
  isAddTemplateModalOpen.value = true
}

const saveNewTemplate = () => {
  const judul = formTemplate.value.judul?.trim()
  if (!judul) return

  templateList.value.push({
    id: `tpl-${Date.now()}`,
    judul: judul,
    format: formTemplate.value.format || 'PDF',
    size: formTemplate.value.size || '150 KB',
  })

  isAddTemplateModalOpen.value = false
  triggerSuccessNotice(`Dokumen template "${judul}" berhasil ditambahkan.`)
}
</script>

<template>
  <div class="space-y-5">
    <!-- Header Page (Directly reflecting active sidebar section without duplicate inner tabs) -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <span class="text-xs font-semibold text-base-content/50">Pengaturan SPMB</span>
          <span class="text-xs text-base-content/30">•</span>
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-primary/10 text-primary border border-primary/30">
            <component :is="currentTabInfo.icon" class="w-3.5 h-3.5" />
            {{ currentTabInfo.label }}
          </span>
        </div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>{{ currentTabInfo.label }}</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/65 mt-0.5">
          {{ currentTabInfo.description }}
        </p>
      </div>

      <div class="flex items-center gap-2">
        <BaseButton
          variant="primary"
          size="sm"
          :loading="isSaving"
          @click="handleSave"
        >
          <template #icon-left>
            <Save class="w-4 h-4" />
          </template>
          Simpan Perubahan
        </BaseButton>
      </div>
    </div>

    <!-- Success Toast Alert -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="showSuccessNotice" class="alert alert-success text-xs py-2.5 px-4 shadow-sm flex items-center justify-between">
        <div class="flex items-center gap-2">
          <CheckCircle2 class="w-4 h-4 text-success-content" />
          <span class="font-bold text-success-content">{{ successMessage }}</span>
        </div>
      </div>
    </transition>

    <!-- TAB 1: STATUS SPMB -->
    <div v-if="activeTab === 'status'" class="space-y-4">
      <BaseCard title="Status Penerimaan Santri Baru" subtitle="Kontrol buka/tutup pendaftaran di portal publik.">
        <div class="space-y-5 pt-2">
          <!-- Toggle Buka Tutup -->
          <div class="p-4 rounded-2xl border border-base-300 bg-base-200/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span class="text-sm font-bold text-base-content block">Buka Pendaftaran Online</span>
              <p class="text-xs text-base-content/65 mt-0.5">
                Jika dinonaktifkan, formulir pendaftaran online akan ditutup dan menampilkan pesan penutupan.
              </p>
            </div>
            <div class="flex items-center gap-3">
              <span class="text-xs font-bold" :class="spmbStatus.isOpen ? 'text-success' : 'text-error'">
                {{ spmbStatus.isOpen ? 'PENDAFTARAN DIBUKA' : 'PENDAFTARAN DITUTUP' }}
              </span>
              <input
                v-model="spmbStatus.isOpen"
                type="checkbox"
                class="toggle toggle-primary toggle-md"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="label text-xs font-bold text-base-content/70">Tahun Ajaran Aktif</label>
              <input
                v-model="spmbStatus.tahun_ajaran_aktif"
                type="text"
                class="input input-sm input-bordered w-full rounded-xl"
              />
            </div>
            <div>
              <label class="label text-xs font-bold text-base-content/70">Gelombang Berjalan</label>
              <input
                v-model="spmbStatus.gelombang_aktif"
                type="text"
                class="input input-sm input-bordered w-full rounded-xl"
              />
            </div>
            <div>
              <label class="label text-xs font-bold text-base-content/70">Tanggal Buka Pendaftaran</label>
              <input
                v-model="spmbStatus.tgl_mulai"
                type="date"
                class="input input-sm input-bordered w-full rounded-xl"
              />
            </div>
            <div>
              <label class="label text-xs font-bold text-base-content/70">Tanggal Penutupan</label>
              <input
                v-model="spmbStatus.tgl_selesai"
                type="date"
                class="input input-sm input-bordered w-full rounded-xl"
              />
            </div>
          </div>

          <div>
            <label class="label text-xs font-bold text-base-content/70">Pesan Pengumuman di Web Pendaftaran</label>
            <textarea
              v-model="spmbStatus.pesan_pengumuman"
              rows="3"
              class="textarea textarea-bordered w-full rounded-xl text-xs"
            ></textarea>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- TAB 2: TAHUN AJARAN -->
    <div v-if="activeTab === 'tahun-ajaran'" class="space-y-4">
      <BaseCard title="Master Tahun Ajaran SPMB" subtitle="Daftar tahun penerimaan santri.">
        <template #header-action>
          <BaseButton
            variant="primary"
            size="sm"
            class="rounded-xl shadow-xs gap-1.5"
            @click="openAddTahunModal"
          >
            <Plus class="w-4 h-4" />
            <span>Tambah Tahun Ajaran</span>
          </BaseButton>
        </template>

        <div class="overflow-x-auto pt-2">
          <table class="table table-sm w-full">
            <thead>
              <tr class="text-xs uppercase text-base-content/60 border-b border-base-200">
                <th>Tahun Ajaran</th>
                <th>Status</th>
                <th>Total Pendaftar</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="ta in tahunAjaranList" :key="ta.id" class="border-b border-base-200">
                <td class="font-bold text-sm text-base-content">{{ ta.nama }}</td>
                <td>
                  <span
                    class="badge badge-sm font-bold"
                    :class="ta.is_active ? 'badge-success text-white' : 'badge-ghost'"
                  >
                    {{ ta.status }}
                  </span>
                </td>
                <td class="font-mono text-xs">{{ ta.total_pendaftar }} Pendaftar</td>
                <td class="text-right">
                  <div class="join border border-base-300 bg-base-100 shadow-2xs inline-flex">
                    <button
                      v-if="!ta.is_active"
                      type="button"
                      class="join-item btn btn-ghost btn-xs text-primary hover:bg-base-200 gap-1"
                      title="Tetapkan Tahun Ajaran Berjalan"
                      @click="tahunAjaranList.forEach(t => t.is_active = (t.id === ta.id))"
                    >
                      <CheckCircle2 class="w-3.5 h-3.5" />
                      <span class="text-[11px]">Set Aktif</span>
                    </button>
                    <span v-else class="join-item px-2.5 py-1 text-[11px] font-bold text-success bg-success/10 flex items-center gap-1">
                      <CheckCircle2 class="w-3.5 h-3.5" />
                      Aktif
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>
    </div>

    <!-- TAB 3: GELOMBANG -->
    <div v-if="activeTab === 'gelombang'" class="space-y-4">
      <BaseCard title="Daftar Gelombang Pendaftaran" subtitle="Atur kuota dan periode setiap gelombang.">
        <template #header-action>
          <BaseButton
            variant="primary"
            size="sm"
            class="rounded-xl shadow-xs gap-1.5"
            @click="openAddGelombangModal"
          >
            <Plus class="w-4 h-4" />
            <span>Tambah Gelombang</span>
          </BaseButton>
        </template>

        <div class="overflow-x-auto pt-2">
          <table class="table table-sm w-full">
            <thead>
              <tr class="text-xs uppercase text-base-content/60 border-b border-base-200">
                <th>Nama Gelombang</th>
                <th>Periode</th>
                <th>Kuota & Terisi</th>
                <th>Biaya Pendaftaran</th>
                <th>Status</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="g in gelombangList" :key="g.id" class="border-b border-base-200">
                <td class="font-bold text-sm text-base-content">{{ g.nama }}</td>
                <td class="text-xs text-base-content/75">{{ g.mulai }} - {{ g.selesai }}</td>
                <td>
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-bold font-mono">{{ g.terisi }} / {{ g.kuota }}</span>
                    <progress
                      class="progress progress-primary w-16"
                      :value="g.terisi"
                      :max="g.kuota"
                    ></progress>
                  </div>
                </td>
                <td class="text-xs font-mono font-bold">Rp {{ g.biaya.toLocaleString('id-ID') }}</td>
                <td>
                  <span
                    class="badge badge-sm font-bold"
                    :class="g.status === 'BUKA' ? 'badge-success text-white' : g.status === 'AKAN DIBUKA' ? 'badge-warning' : 'badge-ghost'"
                  >
                    {{ g.status }}
                  </span>
                </td>
                <td class="text-right">
                  <div class="join border border-base-300 bg-base-100 shadow-2xs inline-flex">
                    <button
                      type="button"
                      class="join-item btn btn-ghost btn-xs btn-square hover:bg-base-200 text-warning"
                      title="Ubah Pengaturan Gelombang"
                    >
                      <Edit class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>
    </div>

    <!-- TAB 4: KEGIATAN -->
    <div v-if="activeTab === 'kegiatan'" class="space-y-4">
      <BaseCard title="Jadwal Kegiatan & Seleksi" subtitle="Agenda ujian masuk, CBT, dan wawancara.">
        <template #header-action>
          <BaseButton
            variant="primary"
            size="sm"
            class="rounded-xl shadow-xs gap-1.5"
            @click="openAddKegiatanModal"
          >
            <Plus class="w-4 h-4" />
            <span>Tambah Kegiatan</span>
          </BaseButton>
        </template>

        <div class="space-y-3 pt-2">
          <div
            v-for="(keg, idx) in kegiatanList"
            :key="keg.id"
            class="p-3.5 rounded-2xl border border-base-300 bg-base-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div class="flex items-start gap-3">
              <div class="w-8 h-8 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0 text-xs">
                {{ idx + 1 }}
              </div>
              <div>
                <h4 class="font-bold text-sm text-base-content">{{ keg.nama }}</h4>
                <div class="flex items-center gap-3 text-xs text-base-content/60 mt-0.5 flex-wrap">
                  <span class="flex items-center gap-1">
                    <Calendar class="w-3.5 h-3.5 text-primary" />
                    {{ keg.tgl }}
                  </span>
                  <span>•</span>
                  <span>{{ keg.lokasi }}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 self-end sm:self-auto">
              <span
                class="badge badge-xs font-bold"
                :class="keg.status === 'SEDANG BERJALAN' ? 'badge-success text-white' : 'badge-ghost'"
              >
                {{ keg.status }}
              </span>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- TAB 5: INFORMASI & TEMPLATE -->
    <div v-if="activeTab === 'informasi'" class="space-y-4">
      <BaseCard title="Informasi & Dokumen Template" subtitle="File berkas syarat pendaftaran santri baru.">
        <template #header-action>
          <BaseButton
            variant="primary"
            size="sm"
            class="rounded-xl shadow-xs gap-1.5"
            @click="openAddTemplateModal"
          >
            <Plus class="w-4 h-4" />
            <span>Tambah Template</span>
          </BaseButton>
        </template>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
          <div
            v-for="tpl in templateList"
            :key="tpl.id"
            class="p-4 rounded-2xl border border-base-300 bg-base-100 flex items-start justify-between gap-3 group hover:border-primary/50 transition-colors"
          >
            <div class="min-w-0">
              <h4 class="font-bold text-xs sm:text-sm text-base-content group-hover:text-primary transition-colors">
                {{ tpl.judul }}
              </h4>
              <span class="text-[11px] text-base-content/60 block mt-1">
                Format: <strong>{{ tpl.format }}</strong> • Ukuran: {{ tpl.size }}
              </span>
            </div>

            <div class="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                class="btn btn-xs btn-outline btn-primary gap-1"
                title="Unduh Template"
              >
                <Download class="w-3.5 h-3.5" />
                Unduh
              </button>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== MODAL 1: TAMBAH TAHUN AJARAN ==================== -->
    <BaseModal
      v-model="isAddTahunModalOpen"
      title="Tambah Tahun Ajaran Baru"
      size="sm"
    >
      <div class="space-y-4 py-2">
        <BaseInput
          v-model="formTahun.nama"
          label="Tahun Ajaran"
          placeholder="Contoh: 2028/2029"
          required
        />

        <div class="p-3 rounded-xl bg-base-200/50 border border-base-300 space-y-2">
          <label class="flex items-center gap-2.5 cursor-pointer">
            <input
              v-model="formTahun.is_active"
              type="checkbox"
              class="checkbox checkbox-primary checkbox-sm rounded-md"
            />
            <span class="text-xs font-semibold text-base-content">
              Tetapkan sebagai Tahun Ajaran Aktif Berjalan
            </span>
          </label>
          <p class="text-[11px] text-base-content/60 pl-6 leading-relaxed">
            Jika dicentang, tahun ajaran ini akan langsung aktif di sistem pendaftaran dan periode sebelumnya akan otomatis diarsipkan.
          </p>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isAddTahunModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!formTahun.nama.trim()"
            @click="saveNewTahun"
          >
            Simpan Tahun Ajaran
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL 2: TAMBAH GELOMBANG ==================== -->
    <BaseModal
      v-model="isAddGelombangModalOpen"
      title="Tambah Gelombang Pendaftaran Baru"
      size="md"
    >
      <div class="space-y-3.5 py-2">
        <BaseInput
          v-model="formGelombang.nama"
          label="Nama Gelombang"
          placeholder="Contoh: Gelombang 3 Reguler Tambahan"
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="formGelombang.mulai"
            label="Tanggal Mulai"
            placeholder="Contoh: 01 Jul 2027"
          />
          <BaseInput
            v-model="formGelombang.selesai"
            label="Tanggal Selesai"
            placeholder="Contoh: 31 Ags 2027"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model.number="formGelombang.kuota"
            type="number"
            label="Kuota Pendaftar"
            placeholder="100"
          />
          <BaseInput
            v-model.number="formGelombang.biaya"
            type="number"
            label="Biaya Pendaftaran (Rp)"
            placeholder="300000"
          />
        </div>

        <div>
          <label class="label py-1 text-xs font-semibold text-base-content/80">Status Gelombang</label>
          <select
            v-model="formGelombang.status"
            class="select select-bordered select-sm w-full rounded-xl text-xs"
          >
            <option value="AKAN DIBUKA">AKAN DIBUKA (Terjadwal)</option>
            <option value="BUKA">BUKA (Aktif Menerima Pendaftaran)</option>
            <option value="TUTUP">TUTUP (Selesai)</option>
          </select>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isAddGelombangModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!formGelombang.nama.trim()"
            @click="saveNewGelombang"
          >
            Simpan Gelombang
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL 3: TAMBAH KEGIATAN ==================== -->
    <BaseModal
      v-model="isAddKegiatanModalOpen"
      title="Tambah Agenda Kegiatan & Seleksi"
      size="md"
    >
      <div class="space-y-3.5 py-2">
        <BaseInput
          v-model="formKegiatan.nama"
          label="Nama Agenda Kegiatan"
          placeholder="Contoh: Tes CBT Online & Wawancara Tambahan"
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="formKegiatan.tgl"
            label="Jadwal Pelaksanaan"
            placeholder="Contoh: 20 Feb 2027 atau 20 - 25 Feb 2027"
          />
          <BaseInput
            v-model="formKegiatan.lokasi"
            label="Lokasi / Tempat"
            placeholder="Contoh: Lab Komputer MTs Assa'adah II"
          />
        </div>

        <div>
          <label class="label py-1 text-xs font-semibold text-base-content/80">Status Agenda</label>
          <select
            v-model="formKegiatan.status"
            class="select select-bordered select-sm w-full rounded-xl text-xs"
          >
            <option value="TERJADWAL">TERJADWAL</option>
            <option value="SEDANG BERJALAN">SEDANG BERJALAN</option>
            <option value="SELESAI">SELESAI</option>
          </select>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isAddKegiatanModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!formKegiatan.nama.trim()"
            @click="saveNewKegiatan"
          >
            Simpan Agenda
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL 4: TAMBAH INFORMASI / TEMPLATE ==================== -->
    <BaseModal
      v-model="isAddTemplateModalOpen"
      title="Tambah Dokumen Template / Informasi"
      size="sm"
    >
      <div class="space-y-3.5 py-2">
        <BaseInput
          v-model="formTemplate.judul"
          label="Judul Template / Berkas"
          placeholder="Contoh: Formulir Surat Izin Tinggal Asrama"
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="label py-1 text-xs font-semibold text-base-content/80">Format File</label>
            <select
              v-model="formTemplate.format"
              class="select select-bordered select-sm w-full rounded-xl text-xs"
            >
              <option value="PDF">PDF</option>
              <option value="PDF / DOCX">PDF / DOCX</option>
              <option value="DOCX">DOCX</option>
              <option value="XLSX">XLSX</option>
            </select>
          </div>

          <BaseInput
            v-model="formTemplate.size"
            label="Estimasi Ukuran File"
            placeholder="Contoh: 150 KB"
          />
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isAddTemplateModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!formTemplate.judul.trim()"
            @click="saveNewTemplate"
          >
            Simpan Dokumen
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
