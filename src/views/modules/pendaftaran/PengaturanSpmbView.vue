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
  Eye,
  RotateCcw,
  Info,
  ChevronDown,
  Calendar,
  Clock,
  Download,
  Upload,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

// Tabs definition matching launched system
const tabs = [
  { id: 'status', label: 'Status PSB', icon: CircleDot, description: 'Kontrol buka/tutup pendaftaran di portal publik dan periode aktif.' },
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

// 1. STATE STATUS SPMB / PSB
const spmbStatus = ref({
  isOpen: true,
  tahun_ajaran_aktif: '2027/2028',
  gelombang_aktif: 'Inden 2027-2028',
  tgl_mulai: '2026-11-01',
  tgl_selesai: '2027-01-31',
  pesan_pengumuman: 'Pendaftaran Santri Baru Tahun Ajaran 2027/2028 Jalur Inden telah dibuka resmi.',
})

// Riwayat Catatan Status PSB
const statusLogList = ref([
  { id: 'log-1', tanggal: '01 Nov 2026', jenis: 'Pembukaan Pendaftaran', status: 'DIBUKA', keterangan: 'Pembukaan resmi pendaftaran santri baru Jalur Inden 2027/2028.' },
  { id: 'log-2', tanggal: '15 Okt 2026', jenis: 'Penetapan Kuota & Biaya', status: 'UPDATE', keterangan: 'Penetapan kuota 240 santri dan jadwal tes seleksi masuk.' },
  { id: 'log-3', tanggal: '01 Okt 2026', jenis: 'Pengarsipan Periode', status: 'ARSIP', keterangan: 'Penutupan dan pengarsipan data pendaftaran periode 2026/2027.' },
])

// 2. STATE TAHUN AJARAN
const tahunAjaranList = ref([
  { id: 'ta-2728', nama: '2027/2028', is_active: true, total_pendaftar: 65, status: 'Aktif Berjalan', keterangan: 'Tahun ajaran reguler untuk penerimaan santri baru saat ini.' },
  { id: 'ta-2627', nama: '2026/2027', is_active: false, total_pendaftar: 301, status: 'Selesai / Diarsipkan', keterangan: 'Arsip periode pendaftaran tahun ajaran 2026/2027.' },
  { id: 'ta-2526', nama: '2025/2026', is_active: false, total_pendaftar: 285, status: 'Arsip', keterangan: 'Data historis penerimaan santri baru tahun ajaran 2025/2026.' },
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
    deskripsi: 'Jalur inden prioritas khusus santri mukim dengan potongan infak pendaftaran.',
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
    deskripsi: 'Jalur reguler terbuka untuk seluruh calon santri madrasah wustho dan ulya.',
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
    deskripsi: 'Gelombang cadangan bila kuota reguler masih belum terpenuhi.',
  },
])

// 4. STATE KEGIATAN & JADWAL SELEKSI
const kegiatanList = ref([
  { id: 'keg-1', nama: 'Pendaftaran Online & Verifikasi Berkas', tgl: '01 Nov 2026 - 31 Jan 2027', lokasi: 'Portal Online PSB', status: 'SEDANG BERJALAN', deskripsi: 'Pengisian formulir biodata online, upload dokumen KK, Akte, dan pas foto calon santri.' },
  { id: 'keg-2', nama: 'Tes Potensi Akademik (CBT Online)', tgl: '07 Feb 2027', lokasi: 'Lab Komputer MTs Assa\'adah II', status: 'TERJADWAL', deskripsi: 'Ujian seleksi berbasis komputer untuk mengukur kemampuan akademik dasar & skolastik.' },
  { id: 'keg-3', nama: 'Ujian Baca Kitab & Tahfidz Al-Qur\'an', tgl: '08 Feb 2027', lokasi: 'Aula Utama Pondok', status: 'TERJADWAL', deskripsi: 'Tes lisan membaca kitab kuning Fathul Qorib dan kelancaran hafalan juz 30.' },
  { id: 'keg-4', nama: 'Wawancara Calon Santri & Orang Tua', tgl: '08 Feb 2027', lokasi: 'Ruang Tamu & Asrama', status: 'TERJADWAL', deskripsi: 'Wawancara kesiapan mondok, tata tertib asrama, dan penandatanganan pakta integritas.' },
  { id: 'keg-5', nama: 'Pengumuman Kelulusan Akhir', tgl: '15 Feb 2027', lokasi: 'Website Resmi PSB', status: 'TERJADWAL', deskripsi: 'Pengumuman hasil kelulusan seleksi santri baru secara online melalui akun registrasi.' },
  { id: 'keg-6', nama: 'Daftar Ulang & Pengambilan Seragam', tgl: '16 Feb - 28 Feb 2027', lokasi: 'Sekretariat Panitia', status: 'TERJADWAL', deskripsi: 'Verifikasi berkas fisik asli, pelunasan administrasi, dan pengambilan seragam pondok.' },
])

// 5. STATE INFORMASI & TEMPLATE
const templateList = ref([
  { id: 'tpl-1', judul: 'Surat Pernyataan Kesanggupan Mondok & Patuh Tata Tertib', format: 'PDF / DOCX', size: '145 KB', deskripsi: 'Wajib ditandatangani di atas meterai Rp10.000 oleh calon santri dan orang tua/wali.' },
  { id: 'tpl-2', judul: 'Formulir Surat Keterangan Sehat dari Faskes / Dokter', format: 'PDF', size: '98 KB', deskripsi: 'Format standar pemeriksaan kesehatan fisik bebas penyakit menular dari faskes terdekat.' },
  { id: 'tpl-3', judul: 'Buku Panduan Pendaftaran & Alur Seleksi Masuk Santri Baru', format: 'PDF', size: '2.4 MB', deskripsi: 'Petunjuk teknis lengkap mulai pembuatan akun, alur seleksi, hingga jadwal daftar ulang.' },
  { id: 'tpl-4', judul: 'Format Pakta Integritas Wali Santri', format: 'PDF / DOCX', size: '112 KB', deskripsi: 'Pakta integritas wali santri dalam mendukung kedisiplinan dan program kepesantrenan.' },
])

// Save notification
const isSaving = ref(false)
const showSuccessNotice = ref(false)
const successMessage = ref('Pengaturan PSB berhasil disimpan!')

const triggerSuccessNotice = (msg) => {
  successMessage.value = msg || 'Pengaturan PSB berhasil disimpan!'
  showSuccessNotice.value = true
  setTimeout(() => {
    showSuccessNotice.value = false
  }, 3500)
}

const handleSave = () => {
  isSaving.value = true
  setTimeout(() => {
    isSaving.value = false
    triggerSuccessNotice('Seluruh perubahan konfigurasi PSB berhasil disimpan!')
  }, 400)
}

// Reset Status Form
const resetStatusForm = () => {
  spmbStatus.value = {
    isOpen: true,
    tahun_ajaran_aktif: '2027/2028',
    gelombang_aktif: 'Inden 2027-2028',
    tgl_mulai: '2026-11-01',
    tgl_selesai: '2027-01-31',
    pesan_pengumuman: 'Pendaftaran Santri Baru Tahun Ajaran 2027/2028 Jalur Inden telah dibuka resmi.',
  }
  triggerSuccessNotice('Konfigurasi Status PSB berhasil direset ke standar bawaan.')
}

// ==================== DETAIL / LIHAT MODAL ====================
const isDetailModalOpen = ref(false)
const detailTitle = ref('')
const detailType = ref('')
const detailData = ref({})

const openDetailModal = (type, item) => {
  detailType.value = type
  if (type === 'status') {
    detailTitle.value = 'Pratinjau Status Publik PSB'
    detailData.value = { ...item }
  } else if (type === 'status_log') {
    detailTitle.value = `Detail Riwayat: ${item.jenis}`
    detailData.value = { ...item }
  } else if (type === 'tahun') {
    detailTitle.value = `Detail Tahun Ajaran ${item.nama}`
    detailData.value = { ...item }
  } else if (type === 'gelombang') {
    detailTitle.value = `Detail Gelombang: ${item.nama}`
    detailData.value = { ...item }
  } else if (type === 'kegiatan') {
    detailTitle.value = `Detail Agenda: ${item.nama}`
    detailData.value = { ...item }
  } else if (type === 'template') {
    detailTitle.value = `Detail Dokumen: ${item.judul}`
    detailData.value = { ...item }
  }
  isDetailModalOpen.value = true
}

// ==================== 1. MODAL TAMBAH & EDIT TAHUN AJARAN ====================
const isAddTahunModalOpen = ref(false)
const formTahun = ref({
  nama: '',
  is_active: false,
  keterangan: '',
})

const openAddTahunModal = () => {
  formTahun.value = {
    nama: '',
    is_active: false,
    keterangan: '',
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
    keterangan: formTahun.value.keterangan || 'Periode tahun ajaran baru.',
  })

  isAddTahunModalOpen.value = false
  triggerSuccessNotice(`Tahun ajaran "${nama}" berhasil ditambahkan.`)
}

const isEditTahunModalOpen = ref(false)
const formEditTahun = ref({ id: '', nama: '', is_active: false, status: '', total_pendaftar: 0, keterangan: '' })

const openEditTahunModal = (item) => {
  formEditTahun.value = { ...item }
  isEditTahunModalOpen.value = true
}

const saveEditTahun = () => {
  const nama = formEditTahun.value.nama?.trim()
  if (!nama) return
  const idx = tahunAjaranList.value.findIndex(t => t.id === formEditTahun.value.id)
  if (idx !== -1) {
    if (formEditTahun.value.is_active) {
      tahunAjaranList.value.forEach(t => {
        t.is_active = false
        if (t.status === 'Aktif Berjalan') t.status = 'Selesai / Diarsipkan'
      })
      spmbStatus.value.tahun_ajaran_aktif = nama
    }
    tahunAjaranList.value[idx] = { ...formEditTahun.value }
    triggerSuccessNotice(`Tahun ajaran "${nama}" berhasil diperbarui.`)
  }
  isEditTahunModalOpen.value = false
}

// ==================== 2. MODAL TAMBAH & EDIT GELOMBANG ====================
const isAddGelombangModalOpen = ref(false)
const formGelombang = ref({
  nama: '',
  mulai: '',
  selesai: '',
  kuota: 100,
  biaya: 250000,
  status: 'AKAN DIBUKA',
  deskripsi: '',
})

const openAddGelombangModal = () => {
  formGelombang.value = {
    nama: '',
    mulai: '01 Jul 2027',
    selesai: '31 Ags 2027',
    kuota: 100,
    biaya: 300000,
    status: 'AKAN DIBUKA',
    deskripsi: '',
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
    deskripsi: formGelombang.value.deskripsi || 'Jalur pendaftaran baru.',
  })

  isAddGelombangModalOpen.value = false
  triggerSuccessNotice(`Gelombang "${nama}" berhasil ditambahkan.`)
}

const isEditGelombangModalOpen = ref(false)
const formEditGelombang = ref({ id: '', nama: '', mulai: '', selesai: '', kuota: 0, terisi: 0, biaya: 0, status: 'BUKA', deskripsi: '' })

const openEditGelombangModal = (item) => {
  formEditGelombang.value = { ...item }
  isEditGelombangModalOpen.value = true
}

const saveEditGelombang = () => {
  const nama = formEditGelombang.value.nama?.trim()
  if (!nama) return
  const idx = gelombangList.value.findIndex(g => g.id === formEditGelombang.value.id)
  if (idx !== -1) {
    gelombangList.value[idx] = {
      ...formEditGelombang.value,
      kuota: Number(formEditGelombang.value.kuota) || 0,
      terisi: Number(formEditGelombang.value.terisi) || 0,
      biaya: Number(formEditGelombang.value.biaya) || 0,
    }
    triggerSuccessNotice(`Gelombang "${nama}" berhasil diperbarui.`)
  }
  isEditGelombangModalOpen.value = false
}

// ==================== 3. MODAL TAMBAH & EDIT KEGIATAN ====================
const isAddKegiatanModalOpen = ref(false)
const formKegiatan = ref({
  nama: '',
  tgl: '',
  lokasi: '',
  status: 'TERJADWAL',
  deskripsi: '',
})

const openAddKegiatanModal = () => {
  formKegiatan.value = {
    nama: '',
    tgl: '',
    lokasi: 'MTs Assa\'adah II',
    status: 'TERJADWAL',
    deskripsi: '',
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
    deskripsi: formKegiatan.value.deskripsi || 'Agenda kegiatan penerimaan santri baru.',
  })

  isAddKegiatanModalOpen.value = false
  triggerSuccessNotice(`Kegiatan seleksi "${nama}" berhasil ditambahkan.`)
}

const isEditKegiatanModalOpen = ref(false)
const formEditKegiatan = ref({ id: '', nama: '', tgl: '', lokasi: '', status: 'TERJADWAL', deskripsi: '' })

const openEditKegiatanModal = (item) => {
  formEditKegiatan.value = { ...item }
  isEditKegiatanModalOpen.value = true
}

const saveEditKegiatan = () => {
  const nama = formEditKegiatan.value.nama?.trim()
  if (!nama) return
  const idx = kegiatanList.value.findIndex(k => k.id === formEditKegiatan.value.id)
  if (idx !== -1) {
    kegiatanList.value[idx] = { ...formEditKegiatan.value }
    triggerSuccessNotice(`Agenda kegiatan "${nama}" berhasil diperbarui.`)
  }
  isEditKegiatanModalOpen.value = false
}

// ==================== 4. MODAL TAMBAH & EDIT TEMPLATE ====================
const isAddTemplateModalOpen = ref(false)
const formTemplate = ref({
  judul: '',
  format: 'PDF',
  size: '150 KB',
  deskripsi: '',
})

const openAddTemplateModal = () => {
  formTemplate.value = {
    judul: '',
    format: 'PDF',
    size: '150 KB',
    deskripsi: '',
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
    deskripsi: formTemplate.value.deskripsi || 'Dokumen berkas persyaratan pendaftaran santri baru.',
  })

  isAddTemplateModalOpen.value = false
  triggerSuccessNotice(`Dokumen template "${judul}" berhasil ditambahkan.`)
}

const isEditTemplateModalOpen = ref(false)
const formEditTemplate = ref({ id: '', judul: '', format: 'PDF', size: '100 KB', deskripsi: '', fileName: '' })

const openEditTemplateModal = (item) => {
  formEditTemplate.value = { ...item }
  isEditTemplateModalOpen.value = true
}

const saveEditTemplate = () => {
  const judul = formEditTemplate.value.judul?.trim()
  if (!judul) return
  const idx = templateList.value.findIndex(t => t.id === formEditTemplate.value.id)
  if (idx !== -1) {
    templateList.value[idx] = { ...formEditTemplate.value }
    triggerSuccessNotice(`Dokumen template "${judul}" berhasil diperbarui.`)
  }
  isEditTemplateModalOpen.value = false
}

// File Upload Handler for Templates
const templateFileInputRef = ref(null)
const targetUploadTemplate = ref(null)

const triggerDirectUpload = (tpl) => {
  targetUploadTemplate.value = tpl
  if (templateFileInputRef.value) {
    templateFileInputRef.value.value = ''
    templateFileInputRef.value.click()
  }
}

const onDirectFileChange = (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  const sizeKb = Math.round(file.size / 1024)
  const sizeStr = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`
  const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF'

  if (targetUploadTemplate.value) {
    const idx = templateList.value.findIndex(t => t.id === targetUploadTemplate.value.id)
    if (idx !== -1) {
      templateList.value[idx].size = sizeStr
      templateList.value[idx].format = ext
      templateList.value[idx].fileName = file.name
      triggerSuccessNotice(`Berkas "${file.name}" (${sizeStr}) berhasil diunggah untuk "${templateList.value[idx].judul}".`)
    }
    targetUploadTemplate.value = null
  }
}

const onModalFileChange = (e, formRef) => {
  const file = e.target.files?.[0]
  if (!file) return
  const sizeKb = Math.round(file.size / 1024)
  const sizeStr = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`
  const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF'
  formRef.size = sizeStr
  if (['PDF', 'DOCX', 'XLSX'].includes(ext)) {
    formRef.format = ext
  }
  formRef.fileName = file.name
  triggerSuccessNotice(`File "${file.name}" terpilih (${sizeStr}).`)
}

// ==================== 5. EDIT STATUS LOG ====================
const isEditStatusLogModalOpen = ref(false)
const formEditStatusLog = ref({ id: '', tanggal: '', jenis: '', status: '', keterangan: '' })

const openEditStatusLogModal = (item) => {
  formEditStatusLog.value = { ...item }
  isEditStatusLogModalOpen.value = true
}

const saveEditStatusLog = () => {
  const idx = statusLogList.value.findIndex(l => l.id === formEditStatusLog.value.id)
  if (idx !== -1) {
    statusLogList.value[idx] = { ...formEditStatusLog.value }
    triggerSuccessNotice('Catatan status berhasil diperbarui.')
  }
  isEditStatusLogModalOpen.value = false
}

// ==================== 6. MODAL KONFIRMASI HAPUS ====================
const isDeleteModalOpen = ref(false)
const deleteTarget = ref({ type: '', item: null, title: '', message: '' })

const openDeleteModal = (type, item) => {
  let title = 'Konfirmasi Hapus Data'
  let message = 'Apakah Anda yakin ingin menghapus data ini?'

  if (type === 'tahun') {
    title = `Hapus Tahun Ajaran "${item.nama}"?`
    message = item.is_active
      ? 'PERINGATAN: Tahun ajaran ini sedang berstatus aktif. Disarankan menetapkan tahun ajaran aktif lain terlebih dahulu sebelum menghapus.'
      : `Data tahun ajaran "${item.nama}" beserta seluruh relasi historisnya akan dihapus.`
  } else if (type === 'gelombang') {
    title = `Hapus Gelombang "${item.nama}"?`
    message = `Seluruh konfigurasi periode, kuota (${item.kuota} santri), dan biaya gelombang "${item.nama}" akan dihapus permanen.`
  } else if (type === 'kegiatan') {
    title = `Hapus Agenda "${item.nama}"?`
    message = `Jadwal pelaksanaan "${item.tgl}" di lokasi "${item.lokasi}" akan dihapus dari agenda penerimaan.`
  } else if (type === 'template') {
    title = `Hapus Dokumen "${item.judul}"?`
    message = `Dokumen berkas template format ${item.format} ini akan dihapus dari portal download santri.`
  } else if (type === 'status_log') {
    title = `Hapus Catatan Riwayat?`
    message = `Catatan status "${item.jenis}" tertanggal ${item.tanggal} akan dihapus.`
  }

  deleteTarget.value = { type, item, title, message }
  isDeleteModalOpen.value = true
}

const confirmDelete = () => {
  const { type, item } = deleteTarget.value
  if (!item) return

  if (type === 'tahun') {
    tahunAjaranList.value = tahunAjaranList.value.filter(t => t.id !== item.id)
    triggerSuccessNotice(`Tahun ajaran "${item.nama}" berhasil dihapus.`)
  } else if (type === 'gelombang') {
    gelombangList.value = gelombangList.value.filter(g => g.id !== item.id)
    triggerSuccessNotice(`Gelombang "${item.nama}" berhasil dihapus.`)
  } else if (type === 'kegiatan') {
    kegiatanList.value = kegiatanList.value.filter(k => k.id !== item.id)
    triggerSuccessNotice(`Agenda "${item.nama}" berhasil dihapus.`)
  } else if (type === 'template') {
    templateList.value = templateList.value.filter(t => t.id !== item.id)
    triggerSuccessNotice(`Dokumen "${item.judul}" berhasil dihapus.`)
  } else if (type === 'status_log') {
    statusLogList.value = statusLogList.value.filter(l => l.id !== item.id)
    triggerSuccessNotice(`Catatan status berhasil dihapus.`)
  }

  isDeleteModalOpen.value = false
  deleteTarget.value = { type: '', item: null, title: '', message: '' }
}
</script>

<template>
  <div class="space-y-5">
    <!-- Header Page (Directly reflecting active sidebar section without duplicate inner tabs) -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <span class="text-xs font-semibold text-base-content/50">Pengaturan PSB</span>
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

    <!-- ==================== TAB 1: STATUS PSB ==================== -->
    <div v-if="activeTab === 'status'" class="space-y-5">
      <BaseCard title="Status Penerimaan Santri Baru" subtitle="Kontrol buka/tutup pendaftaran di portal publik dan periode aktif.">
        <template #header-action>
          <div class="flex items-center gap-2">
            <BaseButton
              variant="outline"
              size="xs"
              class="gap-1.5"
              @click="openDetailModal('status', spmbStatus)"
            >
              <Eye class="w-3.5 h-3.5 text-info" />
              <span>Lihat Pratinjau Publik</span>
            </BaseButton>
            <BaseButton
              variant="ghost"
              size="xs"
              class="text-error hover:bg-error/10 gap-1.5"
              @click="resetStatusForm"
            >
              <RotateCcw class="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </BaseButton>
          </div>
        </template>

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

      <!-- Riwayat & Catatan Status PSB (Dengan Aksi Lihat, Edit, Hapus) -->
      <BaseCard title="Riwayat & Catatan Status PSB" subtitle="Rekam jejak aktivasi status, kuota, dan catatan periode pendaftaran.">
        <div class="overflow-x-auto pt-2 min-h-[220px]">
          <table class="table table-sm w-full min-w-max">
            <thead>
              <tr class="text-xs uppercase text-base-content/60 border-b border-base-200">
                <th>Tanggal</th>
                <th>Jenis Aktivitas</th>
                <th>Keterangan</th>
                <th>Status</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(log, idx) in statusLogList" :key="log.id" class="border-b border-base-200 hover:bg-base-200/30 transition-colors">
                <td class="font-mono text-xs whitespace-nowrap">{{ log.tanggal }}</td>
                <td class="font-bold text-xs sm:text-sm text-base-content">{{ log.jenis }}</td>
                <td class="text-xs text-base-content/70 max-w-xs truncate">{{ log.keterangan }}</td>
                <td>
                  <BaseBadge
                    :variant="log.status === 'DIBUKA' ? 'success' : log.status === 'UPDATE' ? 'info' : 'ghost'"
                    size="xs"
                    class="font-bold tracking-wide"
                  >
                    {{ log.status }}
                  </BaseBadge>
                </td>
                <td class="text-right">
                  <div :class="['dropdown dropdown-end', idx >= 2 ? 'dropdown-top' : 'dropdown-bottom']">
                    <button
                      tabindex="0"
                      type="button"
                      class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                      title="Menu Aksi"
                    >
                      <span class="leading-none select-none">Aksi</span>
                      <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                    </button>
                    <ul
                      tabindex="0"
                      class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-44 border border-base-200 text-xs space-y-0.5 my-1"
                    >
                      <li>
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                          @click="openDetailModal('status_log', log)"
                        >
                          <Eye class="w-4 h-4 text-primary shrink-0" />
                          <span>Detail</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                          @click="openEditStatusLogModal(log)"
                        >
                          <Edit class="w-4 h-4 text-warning shrink-0" />
                          <span>Edit</span>
                        </button>
                      </li>
                      <li class="border-t border-base-200 my-1"></li>
                      <li>
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                          @click="openDeleteModal('status_log', log)"
                        >
                          <Trash2 class="w-4 h-4 text-error shrink-0" />
                          <span>Hapus</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 2: TAHUN AJARAN ==================== -->
    <div v-if="activeTab === 'tahun-ajaran'" class="space-y-4">
      <BaseCard title="Master Tahun Ajaran PSB" subtitle="Daftar tahun penerimaan santri baru.">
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

        <div class="overflow-x-auto pt-2 min-h-[220px]">
          <table class="table table-sm w-full min-w-max">
            <thead>
              <tr class="text-xs uppercase text-base-content/60 border-b border-base-200">
                <th>Tahun Ajaran</th>
                <th>Status</th>
                <th>Total Pendaftar</th>
                <th>Keterangan</th>
                <th class="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(ta, idx) in tahunAjaranList" :key="ta.id" class="border-b border-base-200 hover:bg-base-200/30 transition-colors">
                <td class="font-bold text-sm text-base-content">{{ ta.nama }}</td>
                <td>
                  <BaseBadge
                    :variant="ta.is_active ? 'success' : 'ghost'"
                    size="sm"
                    class="font-bold tracking-wide"
                  >
                    {{ ta.status }}
                  </BaseBadge>
                </td>
                <td class="font-mono text-xs">{{ ta.total_pendaftar }} Pendaftar</td>
                <td class="text-xs text-base-content/65 max-w-xs truncate">{{ ta.keterangan || '-' }}</td>
                <td class="text-right">
                  <div :class="['dropdown dropdown-end', idx >= 2 ? 'dropdown-top' : 'dropdown-bottom']">
                    <button
                      tabindex="0"
                      type="button"
                      class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                      title="Menu Aksi"
                    >
                      <span class="leading-none select-none">Aksi</span>
                      <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                    </button>
                    <ul
                      tabindex="0"
                      class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-48 border border-base-200 text-xs space-y-0.5 my-1"
                    >
                      <li v-if="!ta.is_active">
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-success hover:bg-success/10 rounded-xl transition-colors"
                          @click="tahunAjaranList.forEach(t => t.is_active = (t.id === ta.id)); spmbStatus.tahun_ajaran_aktif = ta.nama; triggerSuccessNotice(`Tahun ajaran ${ta.nama} ditetapkan aktif!`)"
                        >
                          <CheckCircle2 class="w-4 h-4 text-success shrink-0" />
                          <span>Set Aktif</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                          @click="openDetailModal('tahun', ta)"
                        >
                          <Eye class="w-4 h-4 text-primary shrink-0" />
                          <span>Detail</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                          @click="openEditTahunModal(ta)"
                        >
                          <Edit class="w-4 h-4 text-warning shrink-0" />
                          <span>Edit</span>
                        </button>
                      </li>
                      <li class="border-t border-base-200 my-1"></li>
                      <li>
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                          @click="openDeleteModal('tahun', ta)"
                        >
                          <Trash2 class="w-4 h-4 text-error shrink-0" />
                          <span>Hapus</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 3: GELOMBANG ==================== -->
    <div v-if="activeTab === 'gelombang'" class="space-y-4">
      <BaseCard title="Daftar Gelombang Pendaftaran" subtitle="Atur kuota, jadwal pembukaan, dan biaya setiap gelombang penerimaan.">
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

        <div class="overflow-x-auto pt-2 min-h-[220px]">
          <table class="table table-sm w-full min-w-max">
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
              <tr v-for="(g, idx) in gelombangList" :key="g.id" class="border-b border-base-200 hover:bg-base-200/30 transition-colors">
                <td>
                  <div class="font-bold text-sm text-base-content">{{ g.nama }}</div>
                  <div class="text-[11px] text-base-content/60 max-w-xs truncate">{{ g.deskripsi }}</div>
                </td>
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
                  <BaseBadge
                    :variant="g.status === 'BUKA' ? 'success' : g.status === 'AKAN DIBUKA' ? 'warning' : 'ghost'"
                    size="sm"
                    class="font-bold tracking-wide"
                  >
                    {{ g.status }}
                  </BaseBadge>
                </td>
                <td class="text-right">
                  <div :class="['dropdown dropdown-end', idx >= 2 ? 'dropdown-top' : 'dropdown-bottom']">
                    <button
                      tabindex="0"
                      type="button"
                      class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                      title="Menu Aksi"
                    >
                      <span class="leading-none select-none">Aksi</span>
                      <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                    </button>
                    <ul
                      tabindex="0"
                      class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-44 border border-base-200 text-xs space-y-0.5 my-1"
                    >
                      <li>
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                          @click="openDetailModal('gelombang', g)"
                        >
                          <Eye class="w-4 h-4 text-primary shrink-0" />
                          <span>Detail</span>
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                          @click="openEditGelombangModal(g)"
                        >
                          <Edit class="w-4 h-4 text-warning shrink-0" />
                          <span>Edit</span>
                        </button>
                      </li>
                      <li class="border-t border-base-200 my-1"></li>
                      <li>
                        <button
                          type="button"
                          class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                          @click="openDeleteModal('gelombang', g)"
                        >
                          <Trash2 class="w-4 h-4 text-error shrink-0" />
                          <span>Hapus</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 4: KEGIATAN ==================== -->
    <div v-if="activeTab === 'kegiatan'" class="space-y-4">
      <BaseCard title="Jadwal Kegiatan & Seleksi" subtitle="Agenda ujian masuk, CBT online, baca kitab, dan wawancara.">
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
            class="p-3.5 rounded-2xl border border-base-300 bg-base-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-primary/40 transition-colors"
          >
            <div class="flex items-start gap-3 min-w-0">
              <div class="w-8 h-8 rounded-xl bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0 text-xs">
                {{ idx + 1 }}
              </div>
              <div class="min-w-0">
                <h4 class="font-bold text-sm text-base-content truncate">{{ keg.nama }}</h4>
                <div class="flex items-center gap-3 text-xs text-base-content/60 mt-0.5 flex-wrap">
                  <span class="flex items-center gap-1">
                    <Calendar class="w-3.5 h-3.5 text-primary" />
                    {{ keg.tgl }}
                  </span>
                  <span>•</span>
                  <span>{{ keg.lokasi }}</span>
                </div>
                <p v-if="keg.deskripsi" class="text-[11px] text-base-content/60 mt-1 line-clamp-1">
                  {{ keg.deskripsi }}
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3 self-end sm:self-auto shrink-0">
              <BaseBadge
                :variant="keg.status === 'SEDANG BERJALAN' ? 'success' : keg.status === 'TERJADWAL' ? 'info' : 'ghost'"
                size="xs"
                class="font-bold tracking-wide"
              >
                {{ keg.status }}
              </BaseBadge>

              <div :class="['dropdown dropdown-end', idx >= 3 ? 'dropdown-top' : 'dropdown-bottom']">
                <button
                  tabindex="0"
                  type="button"
                  class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                  title="Menu Aksi"
                >
                  <span class="leading-none select-none">Aksi</span>
                  <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                </button>
                <ul
                  tabindex="0"
                  class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-44 border border-base-200 text-xs space-y-0.5 my-1"
                >
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="openDetailModal('kegiatan', keg)"
                    >
                      <Eye class="w-4 h-4 text-primary shrink-0" />
                      <span>Detail</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="openEditKegiatanModal(keg)"
                    >
                      <Edit class="w-4 h-4 text-warning shrink-0" />
                      <span>Edit</span>
                    </button>
                  </li>
                  <li class="border-t border-base-200 my-1"></li>
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                      @click="openDeleteModal('kegiatan', keg)"
                    >
                      <Trash2 class="w-4 h-4 text-error shrink-0" />
                      <span>Hapus</span>
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- ==================== TAB 5: INFORMASI & TEMPLATE ==================== -->
    <div v-if="activeTab === 'informasi'" class="space-y-4">
      <BaseCard title="Informasi & Dokumen Template" subtitle="File berkas syarat pendaftaran santri baru dan surat pernyataan.">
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
            class="p-4 rounded-2xl border border-base-300 bg-base-100 flex flex-col justify-between gap-3 group hover:border-primary/50 transition-colors"
          >
            <div class="min-w-0">
              <h4 class="font-bold text-xs sm:text-sm text-base-content group-hover:text-primary transition-colors">
                {{ tpl.judul }}
              </h4>
              <span class="text-[11px] text-base-content/60 block mt-1">
                Format: <strong>{{ tpl.format }}</strong> • Ukuran: {{ tpl.size }}
              </span>
              <p v-if="tpl.deskripsi" class="text-[11px] text-base-content/65 mt-1.5 line-clamp-2">
                {{ tpl.deskripsi }}
              </p>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-base-200">
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  class="btn btn-xs btn-outline btn-primary gap-1"
                  title="Unduh Berkas Template"
                  @click="triggerSuccessNotice(`Memulai pengunduhan ${tpl.judul}...`)"
                >
                  <Download class="w-3.5 h-3.5" />
                  Unduh
                </button>
                <button
                  type="button"
                  class="btn btn-xs btn-outline btn-accent gap-1"
                  title="Upload / Ganti File Template"
                  @click="triggerDirectUpload(tpl)"
                >
                  <Upload class="w-3.5 h-3.5" />
                  Upload
                </button>
              </div>

              <div class="dropdown dropdown-end">
                <button
                  tabindex="0"
                  type="button"
                  class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
                  title="Menu Aksi"
                >
                  <span class="leading-none select-none">Aksi</span>
                  <ChevronDown class="w-3.5 h-3.5 shrink-0 opacity-70" />
                </button>
                <ul
                  tabindex="0"
                  class="dropdown-content menu z-50 p-1.5 shadow-2xl bg-base-100 rounded-2xl w-44 border border-base-200 text-xs space-y-0.5 my-1"
                >
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="openDetailModal('template', tpl)"
                    >
                      <Eye class="w-4 h-4 text-primary shrink-0" />
                      <span>Detail</span>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-base-content hover:bg-base-200 rounded-xl transition-colors"
                      @click="openEditTemplateModal(tpl)"
                    >
                      <Edit class="w-4 h-4 text-warning shrink-0" />
                      <span>Edit</span>
                    </button>
                  </li>
                  <li class="border-t border-base-200 my-1"></li>
                  <li>
                    <button
                      type="button"
                      class="flex items-center gap-3 py-2 px-3 font-medium text-error hover:bg-error/10 rounded-xl transition-colors"
                      @click="openDeleteModal('template', tpl)"
                    >
                      <Trash2 class="w-4 h-4 text-error shrink-0" />
                      <span>Hapus</span>
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- Hidden file input for direct card template upload -->
        <input
          ref="templateFileInputRef"
          type="file"
          accept=".pdf,.docx,.doc,.xlsx,.xls"
          class="hidden"
          @change="onDirectFileChange"
        />
      </BaseCard>
    </div>

    <!-- ==================== MODAL LIHAT / DETAIL (UNIVERSAL) ==================== -->
    <BaseModal
      v-model="isDetailModalOpen"
      :title="detailTitle"
      size="md"
    >
      <div class="py-2 space-y-4 text-xs sm:text-sm">
        <!-- View Status PSB -->
        <div v-if="detailType === 'status'" class="space-y-3">
          <div class="p-3.5 rounded-xl bg-base-200/50 border border-base-300 flex items-center justify-between">
            <span class="font-semibold text-base-content/70">Status Pendaftaran Publik:</span>
            <BaseBadge
              :variant="detailData.isOpen ? 'success' : 'error'"
              size="sm"
              class="font-bold tracking-wide"
            >
              {{ detailData.isOpen ? 'DIBUKA RESMI' : 'DITUTUP' }}
            </BaseBadge>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Tahun Ajaran Aktif</span>
              <span class="font-bold text-base-content text-sm">{{ detailData.tahun_ajaran_aktif }}</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Gelombang Aktif</span>
              <span class="font-bold text-base-content text-sm">{{ detailData.gelombang_aktif }}</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Tanggal Buka</span>
              <span class="font-mono font-bold text-base-content">{{ detailData.tgl_mulai }}</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Tanggal Selesai</span>
              <span class="font-mono font-bold text-base-content">{{ detailData.tgl_selesai }}</span>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-primary/5 border border-primary/20 space-y-1">
            <span class="text-[11px] font-bold text-primary block uppercase">Pesan Banner Pengumuman</span>
            <p class="text-xs text-base-content leading-relaxed">{{ detailData.pesan_pengumuman }}</p>
          </div>
        </div>

        <!-- View Status Log -->
        <div v-else-if="detailType === 'status_log'" class="space-y-3">
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Tanggal Catatan</span>
              <span class="font-mono font-bold text-base-content">{{ detailData.tanggal }}</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Status Perubahan</span>
              <BaseBadge
                :variant="detailData.status === 'DIBUKA' ? 'success' : 'info'"
                size="xs"
                class="font-bold tracking-wide mt-1"
              >
                {{ detailData.status }}
              </BaseBadge>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-base-200/50 border border-base-300 space-y-1">
            <span class="text-[11px] font-bold text-base-content/70 block">Jenis Aktivitas</span>
            <p class="font-bold text-sm text-base-content">{{ detailData.jenis }}</p>
          </div>
          <div class="p-3.5 rounded-xl bg-base-200/50 border border-base-300 space-y-1">
            <span class="text-[11px] font-bold text-base-content/70 block">Keterangan / Detail Rekam Jejak</span>
            <p class="text-xs text-base-content leading-relaxed">{{ detailData.keterangan }}</p>
          </div>
        </div>

        <!-- View Tahun Ajaran -->
        <div v-else-if="detailType === 'tahun'" class="space-y-3">
          <div class="p-4 rounded-xl bg-base-200/50 border border-base-300 flex items-center justify-between">
            <div>
              <span class="text-[11px] text-base-content/60 block">Tahun Penerimaan Santri</span>
              <span class="text-lg font-bold text-base-content">{{ detailData.nama }}</span>
            </div>
            <BaseBadge
              :variant="detailData.is_active ? 'success' : 'ghost'"
              size="sm"
              class="font-bold tracking-wide"
            >
              {{ detailData.status }}
            </BaseBadge>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Total Pendaftar Terdata</span>
              <span class="text-base font-mono font-bold text-primary">{{ detailData.total_pendaftar }} Santri</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Status Sistem</span>
              <span class="text-xs font-bold text-base-content">{{ detailData.is_active ? 'Periode Aktif Berjalan' : 'Arsip / Tidak Aktif' }}</span>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-base-200/40 border border-base-300 space-y-1">
            <span class="text-[11px] text-base-content/60 block">Catatan & Keterangan</span>
            <p class="text-xs text-base-content leading-relaxed">{{ detailData.keterangan || 'Tidak ada catatan tambahan.' }}</p>
          </div>
        </div>

        <!-- View Gelombang -->
        <div v-else-if="detailType === 'gelombang'" class="space-y-3">
          <div class="p-4 rounded-xl bg-base-200/50 border border-base-300 flex items-center justify-between">
            <div>
              <span class="text-[11px] text-base-content/60 block">Nama Gelombang</span>
              <span class="text-base font-bold text-base-content">{{ detailData.nama }}</span>
            </div>
            <BaseBadge
              :variant="detailData.status === 'BUKA' ? 'success' : detailData.status === 'AKAN DIBUKA' ? 'warning' : 'ghost'"
              size="sm"
              class="font-bold tracking-wide"
            >
              {{ detailData.status }}
            </BaseBadge>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Jadwal Periode</span>
              <span class="text-xs font-bold text-base-content">{{ detailData.mulai }} s/d {{ detailData.selesai }}</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Biaya Pendaftaran</span>
              <span class="text-xs font-mono font-bold text-emerald-600">Rp {{ Number(detailData.biaya || 0).toLocaleString('id-ID') }}</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Kuota Pendaftar</span>
              <span class="text-sm font-mono font-bold text-base-content">{{ detailData.kuota }} Santri</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Terisi / Terdaftar</span>
              <span class="text-sm font-mono font-bold text-primary">{{ detailData.terisi }} Santri</span>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-base-200/40 border border-base-300 space-y-1">
            <span class="text-[11px] text-base-content/60 block">Keterangan / Sasaran Jalur</span>
            <p class="text-xs text-base-content leading-relaxed">{{ detailData.deskripsi || 'Tidak ada deskripsi khusus.' }}</p>
          </div>
        </div>

        <!-- View Kegiatan -->
        <div v-else-if="detailType === 'kegiatan'" class="space-y-3">
          <div class="p-4 rounded-xl bg-base-200/50 border border-base-300 flex items-center justify-between">
            <div>
              <span class="text-[11px] text-base-content/60 block">Nama Agenda Kegiatan</span>
              <span class="text-base font-bold text-base-content">{{ detailData.nama }}</span>
            </div>
            <BaseBadge
              :variant="detailData.status === 'SEDANG BERJALAN' ? 'success' : detailData.status === 'TERJADWAL' ? 'info' : 'ghost'"
              size="sm"
              class="font-bold tracking-wide"
            >
              {{ detailData.status }}
            </BaseBadge>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Jadwal Pelaksanaan</span>
              <span class="text-xs font-bold text-base-content">{{ detailData.tgl }}</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Tempat / Lokasi</span>
              <span class="text-xs font-bold text-base-content">{{ detailData.lokasi }}</span>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-base-200/40 border border-base-300 space-y-1">
            <span class="text-[11px] text-base-content/60 block">Petunjuk Teknis / Deskripsi Agenda</span>
            <p class="text-xs text-base-content leading-relaxed">{{ detailData.deskripsi || 'Tidak ada petunjuk teknis tambahan.' }}</p>
          </div>
        </div>

        <!-- View Template -->
        <div v-else-if="detailType === 'template'" class="space-y-3">
          <div class="p-4 rounded-xl bg-base-200/50 border border-base-300">
            <span class="text-[11px] text-base-content/60 block">Judul Dokumen Template</span>
            <span class="text-base font-bold text-base-content">{{ detailData.judul }}</span>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Format Berkas</span>
              <span class="text-xs font-bold text-primary">{{ detailData.format }}</span>
            </div>
            <div class="p-3 rounded-xl bg-base-200/40 border border-base-300">
              <span class="text-[11px] text-base-content/60 block">Estimasi Ukuran File</span>
              <span class="text-xs font-mono font-bold text-base-content">{{ detailData.size }}</span>
            </div>
          </div>
          <div class="p-3.5 rounded-xl bg-base-200/40 border border-base-300 space-y-1">
            <span class="text-[11px] text-base-content/60 block">Deskripsi & Syarat Penggunaan</span>
            <p class="text-xs text-base-content leading-relaxed">{{ detailData.deskripsi || 'Tidak ada deskripsi khusus berkas.' }}</p>
          </div>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end">
          <BaseButton variant="ghost" size="sm" @click="isDetailModalOpen = false">
            Tutup
          </BaseButton>
        </div>
      </template>
    </BaseModal>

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

        <BaseInput
          v-model="formTahun.keterangan"
          label="Keterangan / Catatan"
          placeholder="Contoh: Periode pendaftaran tahun ajaran baru"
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

    <!-- ==================== MODAL EDIT TAHUN AJARAN ==================== -->
    <BaseModal
      v-model="isEditTahunModalOpen"
      title="Ubah Tahun Ajaran"
      size="sm"
    >
      <div class="space-y-4 py-2">
        <BaseInput
          v-model="formEditTahun.nama"
          label="Tahun Ajaran"
          placeholder="Contoh: 2027/2028"
          required
        />

        <BaseInput
          v-model="formEditTahun.keterangan"
          label="Keterangan"
          placeholder="Contoh: Periode reguler PSB"
        />

        <div class="p-3 rounded-xl bg-base-200/50 border border-base-300 space-y-2">
          <label class="flex items-center gap-2.5 cursor-pointer">
            <input
              v-model="formEditTahun.is_active"
              type="checkbox"
              class="checkbox checkbox-primary checkbox-sm rounded-md"
            />
            <span class="text-xs font-semibold text-base-content">
              Status Aktif Berjalan
            </span>
          </label>
          <p class="text-[11px] text-base-content/60 pl-6 leading-relaxed">
            Jika diaktifkan, tahun ajaran ini akan menjadi acuan utama pada formulir publik dan modul seleksi.
          </p>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isEditTahunModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!formEditTahun.nama.trim()"
            @click="saveEditTahun"
          >
            Simpan Perubahan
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

        <BaseInput
          v-model="formGelombang.deskripsi"
          label="Keterangan / Sasaran Jalur"
          placeholder="Contoh: Khusus santri mukim jalur tambahan"
        />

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

    <!-- ==================== MODAL EDIT GELOMBANG ==================== -->
    <BaseModal
      v-model="isEditGelombangModalOpen"
      title="Ubah Pengaturan Gelombang"
      size="md"
    >
      <div class="space-y-3.5 py-2">
        <BaseInput
          v-model="formEditGelombang.nama"
          label="Nama Gelombang"
          placeholder="Contoh: Gelombang 1 Reguler"
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="formEditGelombang.mulai"
            label="Tanggal Mulai"
            placeholder="Contoh: 01 Feb 2027"
          />
          <BaseInput
            v-model="formEditGelombang.selesai"
            label="Tanggal Selesai"
            placeholder="Contoh: 30 Apr 2027"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <BaseInput
            v-model.number="formEditGelombang.kuota"
            type="number"
            label="Kuota Total"
            placeholder="150"
          />
          <BaseInput
            v-model.number="formEditGelombang.terisi"
            type="number"
            label="Kuota Terisi"
            placeholder="0"
          />
          <BaseInput
            v-model.number="formEditGelombang.biaya"
            type="number"
            label="Biaya Pendaftaran (Rp)"
            placeholder="300000"
          />
        </div>

        <BaseInput
          v-model="formEditGelombang.deskripsi"
          label="Keterangan / Sasaran Jalur"
          placeholder="Keterangan jalur pendaftaran"
        />

        <div>
          <label class="label py-1 text-xs font-semibold text-base-content/80">Status Gelombang</label>
          <select
            v-model="formEditGelombang.status"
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
          <BaseButton variant="ghost" size="sm" @click="isEditGelombangModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!formEditGelombang.nama.trim()"
            @click="saveEditGelombang"
          >
            Simpan Perubahan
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

        <BaseInput
          v-model="formKegiatan.deskripsi"
          label="Petunjuk Teknis / Deskripsi Agenda"
          placeholder="Contoh: Peserta wajib membawa kartu ujian dan berkas asli"
        />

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

    <!-- ==================== MODAL EDIT KEGIATAN ==================== -->
    <BaseModal
      v-model="isEditKegiatanModalOpen"
      title="Ubah Agenda Kegiatan & Seleksi"
      size="md"
    >
      <div class="space-y-3.5 py-2">
        <BaseInput
          v-model="formEditKegiatan.nama"
          label="Nama Agenda Kegiatan"
          placeholder="Nama agenda"
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <BaseInput
            v-model="formEditKegiatan.tgl"
            label="Jadwal Pelaksanaan"
            placeholder="Jadwal"
          />
          <BaseInput
            v-model="formEditKegiatan.lokasi"
            label="Lokasi / Tempat"
            placeholder="Lokasi"
          />
        </div>

        <BaseInput
          v-model="formEditKegiatan.deskripsi"
          label="Petunjuk Teknis / Deskripsi Agenda"
          placeholder="Petunjuk teknis agenda kegiatan"
        />

        <div>
          <label class="label py-1 text-xs font-semibold text-base-content/80">Status Agenda</label>
          <select
            v-model="formEditKegiatan.status"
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
          <BaseButton variant="ghost" size="sm" @click="isEditKegiatanModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!formEditKegiatan.nama.trim()"
            @click="saveEditKegiatan"
          >
            Simpan Perubahan
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL 4: TAMBAH TEMPLATE ==================== -->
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

        <div>
          <label class="label py-1 text-xs font-semibold text-base-content/80">File Dokumen Template (Unggah Berkas)</label>
          <input
            type="file"
            accept=".pdf,.docx,.doc,.xlsx,.xls"
            class="file-input file-input-bordered file-input-sm w-full rounded-xl text-xs"
            @change="(e) => onModalFileChange(e, formTemplate)"
          />
          <p class="text-[10px] text-base-content/50 mt-1">Mendukung file format PDF, DOCX, atau Excel (Maks. 5 MB).</p>
        </div>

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

        <BaseInput
          v-model="formTemplate.deskripsi"
          label="Deskripsi / Panduan Dokumen"
          placeholder="Contoh: Wajib ditandatangani di atas meterai Rp10.000"
        />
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

    <!-- ==================== MODAL EDIT TEMPLATE ==================== -->
    <BaseModal
      v-model="isEditTemplateModalOpen"
      title="Ubah Dokumen Template"
      size="sm"
    >
      <div class="space-y-3.5 py-2">
        <BaseInput
          v-model="formEditTemplate.judul"
          label="Judul Template / Berkas"
          placeholder="Judul dokumen"
          required
        />

        <div>
          <label class="label py-1 text-xs font-semibold text-base-content/80">File Dokumen Template (Unggah Berkas Baru)</label>
          <input
            type="file"
            accept=".pdf,.docx,.doc,.xlsx,.xls"
            class="file-input file-input-bordered file-input-sm w-full rounded-xl text-xs"
            @change="(e) => onModalFileChange(e, formEditTemplate)"
          />
          <p class="text-[10px] text-base-content/50 mt-1">Mendukung file format PDF, DOCX, atau Excel (Maks. 5 MB).</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="label py-1 text-xs font-semibold text-base-content/80">Format File</label>
            <select
              v-model="formEditTemplate.format"
              class="select select-bordered select-sm w-full rounded-xl text-xs"
            >
              <option value="PDF">PDF</option>
              <option value="PDF / DOCX">PDF / DOCX</option>
              <option value="DOCX">DOCX</option>
              <option value="XLSX">XLSX</option>
            </select>
          </div>

          <BaseInput
            v-model="formEditTemplate.size"
            label="Estimasi Ukuran File"
            placeholder="Contoh: 150 KB"
          />
        </div>

        <BaseInput
          v-model="formEditTemplate.deskripsi"
          label="Deskripsi / Panduan Dokumen"
          placeholder="Panduan berkas dokumen"
        />
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isEditTemplateModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!formEditTemplate.judul.trim()"
            @click="saveEditTemplate"
          >
            Simpan Perubahan
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL EDIT STATUS LOG ==================== -->
    <BaseModal
      v-model="isEditStatusLogModalOpen"
      title="Ubah Catatan Riwayat Status"
      size="sm"
    >
      <div class="space-y-3.5 py-2">
        <BaseInput
          v-model="formEditStatusLog.tanggal"
          label="Tanggal Catatan"
          placeholder="Contoh: 01 Nov 2026"
        />
        <BaseInput
          v-model="formEditStatusLog.jenis"
          label="Jenis Aktivitas"
          placeholder="Contoh: Pembukaan Pendaftaran"
          required
        />
        <BaseInput
          v-model="formEditStatusLog.keterangan"
          label="Uraian Keterangan"
          placeholder="Keterangan catatan status"
        />
        <div>
          <label class="label py-1 text-xs font-semibold text-base-content/80">Status</label>
          <select
            v-model="formEditStatusLog.status"
            class="select select-bordered select-sm w-full rounded-xl text-xs"
          >
            <option value="DIBUKA">DIBUKA</option>
            <option value="UPDATE">UPDATE</option>
            <option value="ARSIP">ARSIP</option>
            <option value="DITUTUP">DITUTUP</option>
          </select>
        </div>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isEditStatusLogModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="primary"
            size="sm"
            :disabled="!formEditStatusLog.jenis.trim()"
            @click="saveEditStatusLog"
          >
            Simpan Catatan
          </BaseButton>
        </div>
      </template>
    </BaseModal>

    <!-- ==================== MODAL KONFIRMASI HAPUS ==================== -->
    <BaseModal
      v-model="isDeleteModalOpen"
      :title="deleteTarget.title"
      size="sm"
    >
      <div class="py-2 space-y-3">
        <div class="p-3.5 rounded-xl bg-error/10 border border-error/30 flex items-start gap-3">
          <AlertCircle class="w-5 h-5 text-error shrink-0 mt-0.5" />
          <p class="text-xs text-base-content leading-relaxed">
            {{ deleteTarget.message }}
          </p>
        </div>
        <p class="text-[11px] text-base-content/60">
          Tindakan ini tidak dapat dibatalkan setelah data dihapus dari daftar.
        </p>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <BaseButton variant="ghost" size="sm" @click="isDeleteModalOpen = false">
            Batal
          </BaseButton>
          <BaseButton
            variant="error"
            size="sm"
            @click="confirmDelete"
          >
            <template #icon-left><Trash2 class="w-4 h-4" /></template>
            Ya, Hapus Data
          </BaseButton>
        </div>
      </template>
    </BaseModal>
  </div>
</template>
