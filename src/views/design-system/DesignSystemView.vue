<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import {
  BaseButton,
  BaseInput,
  BaseSelect,
  BaseCard,
  BaseBadge,
  BaseModal,
  BaseBreadcrumb,
  BaseTable,
} from '@/components/base'
import {
  Sun,
  Moon,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
  Plus,
  Trash2,
  Edit3,
  Search,
  Eye,
  Send,
  Layers,
  Palette,
  Type,
  SquareCode,
} from 'lucide-vue-next'
import bukuIndukMock from '@/mocks/buku-induk.json'

const router = useRouter()
const appStore = useAppStore()

// State for interactive testing
const isBtnLoading = ref(false)
const isModalOpen = ref(false)
const modalFormData = ref({
  nama: 'Ahmad Fauzan Pratama',
  nisn: '0081234561',
  kelas: 'X-IPA-1',
  status: 'AKTIF',
})
const lastSavedData = ref(null)

// Form test states
const testInputText = ref('Santri Baru')
const testInputEmail = ref('santri@pondok.sch.id')
const testInputError = ref('Format NIK tidak valid (harus 16 digit)')
const testSelectVal = ref('AKTIF')

const statusOptions = [
  { label: 'Aktif / Aktif Bersekolah', value: 'AKTIF' },
  { label: 'Mutasi / Pindah', value: 'MUTASI' },
  { label: 'Lulus / Alumni', value: 'LULUS' },
]

// Table test states
const tableLoading = ref(false)
const tableData = ref([...bukuIndukMock.data])

const tableColumns = [
  { key: 'nomor_induk', label: 'No. Induk', class: 'font-mono text-xs font-semibold' },
  { key: 'nama_lengkap', label: 'Nama Lengkap' },
  { key: 'jenis_kelamin', label: 'L/P', class: 'text-center' },
  { key: 'kelas_rombel', label: 'Kelas' },
  { key: 'tahun_masuk', label: 'Tahun' },
  { key: 'status', label: 'Status' },
]

const breadcrumbDemoItems = [
  { label: 'Portal Modul', to: '/portal' },
  { label: 'Design System', to: '/design-system' },
  { label: 'Katalog Komponen', to: null },
]

// Actions
const toggleLoadingDemo = () => {
  isBtnLoading.value = !isBtnLoading.value
}

const toggleTableLoadingDemo = () => {
  tableLoading.value = true
  setTimeout(() => {
    tableLoading.value = false
  }, 1200)
}

const handleSaveModal = () => {
  lastSavedData.value = { ...modalFormData.value }
  isModalOpen.value = false
}

const handleViewItem = (item) => {
  modalFormData.value = {
    nama: item.nama_lengkap,
    nisn: item.nisn,
    kelas: item.kelas_rombel,
    status: item.status,
  }
  isModalOpen.value = true
}

onMounted(() => {
  appStore.initTheme()
})
</script>

<template>
  <div class="min-h-screen bg-base-200 text-base-content pb-20">
    <!-- Sticky Top Header -->
    <header class="sticky top-0 z-30 bg-base-100/90 backdrop-blur-md border-b border-base-300 px-4 sm:px-8 py-3.5 transition-colors">
      <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <!-- Title & Back -->
        <div class="flex items-center gap-3">
          <BaseButton
            variant="ghost"
            size="sm"
            @click="router.push('/portal')"
          >
            <template #icon-left>
              <ArrowLeft class="w-4 h-4" />
            </template>
            Kembali ke Portal
          </BaseButton>

          <div class="h-5 w-px bg-base-300"></div>

          <div>
            <h1 class="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Sparkles class="w-5 h-5 text-primary" />
              Prototype Design System
            </h1>
            <p class="text-xs text-base-content/60">
              Katalog UI Base Components & Theming daisyUI (Live Preview)
            </p>
          </div>
        </div>

        <!-- Theme Switcher Controls -->
        <div class="flex items-center gap-2">
          <!-- Light / Dark Toggle -->
          <BaseButton
            variant="outline"
            size="sm"
            @click="appStore.toggleTheme"
          >
            <template #icon-left>
              <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning" />
              <Moon v-else class="w-4 h-4 text-secondary" />
            </template>
            Mode: <span class="capitalize font-bold">{{ appStore.theme }}</span>
          </BaseButton>

          <!-- Theme Dropdown -->
          <div class="dropdown dropdown-end">
            <label tabindex="0" class="btn btn-sm btn-ghost border border-base-300">
              <Palette class="w-4 h-4" />
              Pilih Tema
            </label>
            <ul tabindex="0" class="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box w-44 border border-base-300 z-50 text-xs">
              <li><a :class="{ active: appStore.theme === 'light' }" @click="appStore.setTheme('light')">Light (Default)</a></li>
              <li><a :class="{ active: appStore.theme === 'dark' }" @click="appStore.setTheme('dark')">Dark (Nightfall)</a></li>
              <li><a :class="{ active: appStore.theme === 'corporate' }" @click="appStore.setTheme('corporate')">Corporate</a></li>
              <li><a :class="{ active: appStore.theme === 'night' }" @click="appStore.setTheme('night')">Night</a></li>
            </ul>
          </div>
        </div>
      </div>
    </header>

    <!-- Page Content Container -->
    <main class="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-12">
      <!-- 1. Palet Warna Semantik & Tipografi -->
      <section class="space-y-4">
        <div class="flex items-center gap-2 border-b border-base-300 pb-2">
          <Palette class="w-5 h-5 text-primary" />
          <h2 class="text-xl font-bold">1. Palet Warna Semantik & Tipografi</h2>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
          <div class="p-4 rounded-xl bg-primary text-primary-content font-medium text-xs shadow-xs">
            <span class="block font-bold">primary</span>
            <span>Aksi Utama</span>
          </div>
          <div class="p-4 rounded-xl bg-secondary text-secondary-content font-medium text-xs shadow-xs">
            <span class="block font-bold">secondary</span>
            <span>Aksen Sekunder</span>
          </div>
          <div class="p-4 rounded-xl bg-accent text-accent-content font-medium text-xs shadow-xs">
            <span class="block font-bold">accent</span>
            <span>Highlight</span>
          </div>
          <div class="p-4 rounded-xl bg-neutral text-neutral-content font-medium text-xs shadow-xs">
            <span class="block font-bold">neutral</span>
            <span>Kontras Tinggi</span>
          </div>
          <div class="p-4 rounded-xl bg-base-100 text-base-content border border-base-300 font-medium text-xs shadow-xs">
            <span class="block font-bold">base-100</span>
            <span>Background Kartu</span>
          </div>
          <div class="p-4 rounded-xl bg-base-200 text-base-content border border-base-300 font-medium text-xs shadow-xs">
            <span class="block font-bold">base-200</span>
            <span>Background Body</span>
          </div>
          <div class="p-4 rounded-xl bg-success text-success-content font-medium text-xs shadow-xs">
            <span class="block font-bold">success</span>
            <span>Status Berhasil</span>
          </div>
          <div class="p-4 rounded-xl bg-warning text-warning-content font-medium text-xs shadow-xs">
            <span class="block font-bold">warning</span>
            <span>Status Peringatan</span>
          </div>
          <div class="p-4 rounded-xl bg-error text-error-content font-medium text-xs shadow-xs">
            <span class="block font-bold">error</span>
            <span>Status Gagal</span>
          </div>
          <div class="p-4 rounded-xl bg-info text-info-content font-medium text-xs shadow-xs">
            <span class="block font-bold">info</span>
            <span>Informasi</span>
          </div>
        </div>

        <!-- Typography Demo -->
        <BaseCard title="Hierarki Tipografi ('Plus Jakarta Sans' / 'Inter')">
          <div class="space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-base-200 pb-2">
              <h1 class="text-2xl font-bold text-base-content">Heading 1: Judul Halaman Utama</h1>
              <span class="text-xs font-mono text-base-content/50">text-2xl font-bold</span>
            </div>
            <div class="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-base-200 pb-2">
              <h2 class="text-lg font-semibold text-base-content">Heading 2: Judul Seksi atau Kartu</h2>
              <span class="text-xs font-mono text-base-content/50">text-lg font-semibold</span>
            </div>
            <div class="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-base-200 pb-2">
              <h3 class="text-base font-medium text-base-content">Heading 3: Sub-judul atau Label Penting</h3>
              <span class="text-xs font-mono text-base-content/50">text-base font-medium</span>
            </div>
            <div class="flex flex-col sm:flex-row sm:items-baseline justify-between">
              <p class="text-sm text-base-content/80">Body: Teks paragraf umum, tabel, dan form input data induk.</p>
              <span class="text-xs font-mono text-base-content/50">text-sm text-base-content/80</span>
            </div>
          </div>
        </BaseCard>
      </section>

      <!-- 2. BaseBreadcrumb Component -->
      <section class="space-y-4">
        <div class="flex items-center gap-2 border-b border-base-300 pb-2">
          <Layers class="w-5 h-5 text-primary" />
          <h2 class="text-xl font-bold">2. &lt;BaseBreadcrumb&gt;</h2>
        </div>

        <BaseCard title="Contoh Navigasi Breadcrumbs" subtitle="Otomatis menyesuaikan dengan alur modul aktif">
          <BaseBreadcrumb :items="breadcrumbDemoItems" />
        </BaseCard>
      </section>

      <!-- 3. BaseButton Component -->
      <section class="space-y-4">
        <div class="flex items-center justify-between border-b border-base-300 pb-2">
          <div class="flex items-center gap-2">
            <SquareCode class="w-5 h-5 text-primary" />
            <h2 class="text-xl font-bold">3. &lt;BaseButton&gt;</h2>
          </div>
          <BaseButton variant="outline" size="xs" @click="toggleLoadingDemo">
            Toggle Loading State ({{ isBtnLoading ? 'Aktif' : 'Nonaktif' }})
          </BaseButton>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Button Variants -->
          <BaseCard title="Variasi Warna (Variants)" subtitle="Mendukung semantic styling daisyUI">
            <div class="flex flex-wrap gap-2.5 items-center">
              <BaseButton variant="primary" :loading="isBtnLoading">Primary</BaseButton>
              <BaseButton variant="secondary" :loading="isBtnLoading">Secondary</BaseButton>
              <BaseButton variant="accent" :loading="isBtnLoading">Accent</BaseButton>
              <BaseButton variant="neutral" :loading="isBtnLoading">Neutral</BaseButton>
              <BaseButton variant="outline" :loading="isBtnLoading">Outline</BaseButton>
              <BaseButton variant="ghost" :loading="isBtnLoading">Ghost</BaseButton>
              <BaseButton variant="success" :loading="isBtnLoading">Success</BaseButton>
              <BaseButton variant="warning" :loading="isBtnLoading">Warning</BaseButton>
              <BaseButton variant="error" :loading="isBtnLoading">Error</BaseButton>
            </div>
          </BaseCard>

          <!-- Button Sizes & With Icons -->
          <BaseCard title="Ukuran & Slot Ikon" subtitle="Dapat dikombinasikan dengan pustaka Lucide Icons">
            <div class="space-y-4">
              <!-- Sizes -->
              <div class="flex flex-wrap items-center gap-2">
                <BaseButton size="xs" variant="primary">Size XS</BaseButton>
                <BaseButton size="sm" variant="primary">Size SM</BaseButton>
                <BaseButton size="md" variant="primary">Size MD</BaseButton>
                <BaseButton size="lg" variant="primary">Size LG</BaseButton>
              </div>

              <!-- Icons -->
              <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-base-200">
                <BaseButton variant="primary">
                  <template #icon-left>
                    <Plus class="w-4 h-4" />
                  </template>
                  Tambah Data
                </BaseButton>

                <BaseButton variant="outline">
                  <template #icon-right>
                    <Send class="w-4 h-4" />
                  </template>
                  Kirim Berkas
                </BaseButton>

                <BaseButton variant="error" size="sm">
                  <template #icon-left>
                    <Trash2 class="w-4 h-4" />
                  </template>
                  Hapus
                </BaseButton>

                <BaseButton variant="neutral" disabled>
                  Tombol Disabled
                </BaseButton>
              </div>
            </div>
          </BaseCard>
        </div>
      </section>

      <!-- 4. BaseInput & BaseSelect Components -->
      <section class="space-y-4">
        <div class="flex items-center gap-2 border-b border-base-300 pb-2">
          <Type class="w-5 h-5 text-primary" />
          <h2 class="text-xl font-bold">4. &lt;BaseInput&gt; & &lt;BaseSelect&gt;</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Input Demonstrations -->
          <BaseCard title="Form Input Standard & Validasi">
            <div class="space-y-4">
              <BaseInput
                v-model="testInputText"
                label="Nama Lengkap Calon Santri"
                placeholder="Contoh: Muhammad Ali"
                hint="Sesuai dengan akta kelahiran"
                required
              />

              <BaseInput
                v-model="testInputEmail"
                type="email"
                label="Alamat Email Wali Santri"
                placeholder="wali@example.com"
              >
                <template #icon-left>
                  <Search class="w-4 h-4" />
                </template>
              </BaseInput>

              <BaseInput
                model-value="32730123"
                label="Nomor Induk Kependudukan (NIK)"
                :error="testInputError"
                required
              />

              <BaseInput
                model-value="Akun Terkunci"
                label="Status Akun (Disabled Input)"
                disabled
              />
            </div>
          </BaseCard>

          <!-- Select & Selection Demonstrations -->
          <BaseCard title="Form Select Dropdown">
            <div class="space-y-4">
              <BaseSelect
                v-model="testSelectVal"
                label="Status Keaktifan Santri"
                :options="statusOptions"
                hint="Menentukan hak akses dan status buku induk"
                required
              />

              <BaseSelect
                model-value=""
                label="Pilihan Kelas Rombel (Error State)"
                :options="[
                  { label: 'Kelas X-IPA-1', value: '1' },
                  { label: 'Kelas X-IPA-2', value: '2' },
                ]"
                error="Wajib memilih kelas rombel peserta didik"
                required
              />

              <!-- Live preview value -->
              <div class="p-3 bg-base-200 rounded-lg text-xs font-mono">
                <span class="text-base-content/60">Live Value v-model:</span>
                <p class="mt-1 font-bold">Input: {{ testInputText }}</p>
                <p class="font-bold">Select: {{ testSelectVal }}</p>
              </div>
            </div>
          </BaseCard>
        </div>
      </section>

      <!-- 5. BaseBadge Component -->
      <section class="space-y-4">
        <div class="flex items-center gap-2 border-b border-base-300 pb-2">
          <Sparkles class="w-5 h-5 text-primary" />
          <h2 class="text-xl font-bold">5. &lt;BaseBadge&gt;</h2>
        </div>

        <BaseCard title="Status Badges" subtitle="Digunakan untuk status data induk, pendaftaran, dan label modul">
          <div class="space-y-4">
            <!-- Solid Badges -->
            <div>
              <p class="text-xs font-semibold text-base-content/70 mb-2">Variasi Warna Solid:</p>
              <div class="flex flex-wrap items-center gap-2">
                <BaseBadge variant="neutral">Neutral</BaseBadge>
                <BaseBadge variant="primary">Primary</BaseBadge>
                <BaseBadge variant="secondary">Secondary</BaseBadge>
                <BaseBadge variant="accent">Accent</BaseBadge>
                <BaseBadge variant="info">Info / Menunggu</BaseBadge>
                <BaseBadge variant="success">Success / Aktif</BaseBadge>
                <BaseBadge variant="warning">Warning / Mutasi</BaseBadge>
                <BaseBadge variant="error">Error / Ditolak</BaseBadge>
              </div>
            </div>

            <!-- Outline Badges -->
            <div class="pt-3 border-t border-base-200">
              <p class="text-xs font-semibold text-base-content/70 mb-2">Variasi Outline:</p>
              <div class="flex flex-wrap items-center gap-2">
                <BaseBadge variant="primary" outline>Aktif</BaseBadge>
                <BaseBadge variant="warning" outline>Mutasi Keluar</BaseBadge>
                <BaseBadge variant="error" outline>Tidak Lolos</BaseBadge>
                <BaseBadge variant="info" outline>Verifikasi Dokumen</BaseBadge>
              </div>
            </div>

            <!-- Sizes -->
            <div class="pt-3 border-t border-base-200">
              <p class="text-xs font-semibold text-base-content/70 mb-2">Variasi Ukuran:</p>
              <div class="flex flex-wrap items-center gap-2">
                <BaseBadge size="xs" variant="primary">Badge XS</BaseBadge>
                <BaseBadge size="sm" variant="primary">Badge SM (Default)</BaseBadge>
                <BaseBadge size="md" variant="primary">Badge MD</BaseBadge>
                <BaseBadge size="lg" variant="primary">Badge LG</BaseBadge>
              </div>
            </div>
          </div>
        </BaseCard>
      </section>

      <!-- 6. BaseCard Component -->
      <section class="space-y-4">
        <div class="flex items-center gap-2 border-b border-base-300 pb-2">
          <Layers class="w-5 h-5 text-primary" />
          <h2 class="text-xl font-bold">6. &lt;BaseCard&gt;</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- Standard Card -->
          <BaseCard
            title="Kartu Standar"
            subtitle="Menampilkan data ringkas statis"
          >
            <p class="text-sm text-base-content/80">
              Digunakan untuk formulir dan panel informasi pada dashboard dan halaman operasional.
            </p>
            <template #footer>
              <BaseButton variant="ghost" size="xs">Detail</BaseButton>
            </template>
          </BaseCard>

          <!-- Hoverable Card (Used in Portal Modules) -->
          <BaseCard
            title="Modul Buku Induk"
            subtitle="Klik untuk masuk ke dalam modul"
            hoverable
          >
            <p class="text-sm text-base-content/80">
              Kartu dengan properti <code class="font-mono text-xs bg-base-200 px-1 py-0.5 rounded">hoverable</code> memiliki efek transisi lift dan border primary saat kursor diarahkan.
            </p>
            <template #header-action>
              <BaseBadge variant="primary">Aktif</BaseBadge>
            </template>
            <template #footer>
              <BaseButton variant="primary" size="sm">Buka Modul</BaseButton>
            </template>
          </BaseCard>

          <!-- Action Card -->
          <BaseCard
            title="Kartu Statistik"
            subtitle="Rekapitulasi Santri"
          >
            <div class="flex items-center justify-between py-2">
              <span class="text-3xl font-extrabold text-primary">1,248</span>
              <BaseBadge variant="success" size="sm">+12% Bulan Ini</BaseBadge>
            </div>
            <p class="text-xs text-base-content/60">Total santri aktif di seluruh rombel tahun 2026.</p>
          </BaseCard>
        </div>
      </section>

      <!-- 7. BaseModal Component -->
      <section class="space-y-4">
        <div class="flex items-center justify-between border-b border-base-300 pb-2">
          <div class="flex items-center gap-2">
            <SquareCode class="w-5 h-5 text-primary" />
            <h2 class="text-xl font-bold">7. &lt;BaseModal&gt;</h2>
          </div>
        </div>

        <BaseCard title="Pengujian Dialog Modal Interaktif">
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p class="text-sm text-base-content/80">
                Modal dialog reusable dengan tombol close (X), backdrop click-to-close, keyboard Escape listener, dan lock scroll.
              </p>
              <div v-if="lastSavedData" class="mt-2 text-xs text-success flex items-center gap-1 font-medium">
                <CheckCircle2 class="w-4 h-4" /> Data terakhir disimpan: <strong>{{ lastSavedData.nama }}</strong> ({{ lastSavedData.status }})
              </div>
            </div>

            <BaseButton variant="primary" @click="isModalOpen = true">
              <template #icon-left>
                <Plus class="w-4 h-4" />
              </template>
              Buka Form Modal
            </BaseButton>
          </div>
        </BaseCard>

        <!-- The Modal Component Instance -->
        <BaseModal
          v-model="isModalOpen"
          title="Edit Data Santri Buku Induk"
          max-width="lg"
        >
          <div class="space-y-4 py-2">
            <BaseInput
              v-model="modalFormData.nama"
              label="Nama Lengkap"
              required
            />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <BaseInput
                v-model="modalFormData.nisn"
                label="NISN"
                required
              />
              <BaseInput
                v-model="modalFormData.kelas"
                label="Kelas / Rombel"
                required
              />
            </div>
            <BaseSelect
              v-model="modalFormData.status"
              label="Status Santri"
              :options="statusOptions"
              required
            />
          </div>

          <template #footer>
            <BaseButton variant="ghost" size="sm" @click="isModalOpen = false">
              Batal
            </BaseButton>
            <BaseButton variant="primary" size="sm" @click="handleSaveModal">
              Simpan Perubahan
            </BaseButton>
          </template>
        </BaseModal>
      </section>

      <!-- 8. BaseTable Component -->
      <section class="space-y-4">
        <div class="flex items-center justify-between border-b border-base-300 pb-2">
          <div class="flex items-center gap-2">
            <Layers class="w-5 h-5 text-primary" />
            <h2 class="text-xl font-bold">8. &lt;BaseTable&gt;</h2>
          </div>
          <BaseButton variant="outline" size="xs" @click="toggleTableLoadingDemo">
            Uji Skeleton Loading (1.2 detik)
          </BaseButton>
        </div>

        <BaseCard no-padding>
          <div class="p-5">
            <BaseTable
              :columns="tableColumns"
              :items="tableData"
              :loading="tableLoading"
              searchable
              search-placeholder="Cari berdasarkan nama, no. induk, atau kelas..."
              paginated
              :page-size="4"
              :page-size-options="[2, 4, 10]"
            >
              <!-- Toolbar Slot -->
              <template #toolbar>
                <BaseButton variant="primary" size="sm" @click="isModalOpen = true">
                  <template #icon-left>
                    <Plus class="w-4 h-4" />
                  </template>
                  Tambah Santri
                </BaseButton>
              </template>

              <!-- Custom Cell for Status Badge -->
              <template #cell-status="{ value }">
                <BaseBadge
                  :variant="value === 'AKTIF' ? 'success' : value === 'MUTASI' ? 'warning' : 'neutral'"
                  size="sm"
                >
                  {{ value }}
                </BaseBadge>
              </template>

              <!-- Custom Cell for Gender -->
              <template #cell-jenis_kelamin="{ value }">
                <BaseBadge variant="ghost" size="sm" class="font-mono">
                  {{ value === 'L' ? 'Laki-laki' : 'Perempuan' }}
                </BaseBadge>
              </template>

              <!-- Actions Column -->
              <template #actions="{ item }">
                <div class="join border border-base-300 bg-base-100 shadow-2xs">
                  <BaseButton
                    variant="ghost"
                    size="xs"
                    class="join-item btn-square hover:bg-base-200"
                    title="Edit Santri"
                    @click="handleViewItem(item)"
                  >
                    <Edit3 class="w-3.5 h-3.5 text-warning" />
                  </BaseButton>
                </div>
              </template>
            </BaseTable>
          </div>
        </BaseCard>
      </section>
    </main>
  </div>
</template>
