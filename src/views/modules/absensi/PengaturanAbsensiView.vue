<script setup>
import { ref, onMounted } from 'vue'
import { absensiService } from '@/services/absensiService'
import {
  BaseCard,
  BaseButton,
  BaseBadge,
  BaseInput,
  BaseSelect,
} from '@/components/base'
import {
  Settings,
  Clock,
  Save,
  CheckCircle2,
  Bell,
  Shield,
  Smartphone,
  QrCode,
  AlertCircle,
  MapPin,
  User,
} from 'lucide-vue-next'

const loading = ref(false)
const loadError = ref('')
const saving = ref(false)
const notification = ref(null)

const config = ref({
  toleransi_terlambat_menit: 15,
  waktu_buka_presensi_menit: 30,
  sanksi_alpha_berturut: 'Panggilan Wali Santri & Takzir Kebersihan Lingkungan',
  notifikasi_wali_santri: true,
  metode_presensi: 'MANUAL_DAN_SCANNER',
})

const jadwalKegiatan = ref([
  {
    id: 'md-01',
    kategori: 'MADIN',
    nama: 'Madrasah Diniyah Malam (Jam I & Jam II)',
    waktu_mulai: '18:30',
    waktu_selesai: '21:00',
    lokasi: 'Gedung Madin Putra & Putri (39 Kelas Sifir)',
    pengawas: 'Dewan Guru Pengampu Mapel Madin',
    wajib_untuk: 'Seluruh Santri Sifir',
  },
  {
    id: 'sh-01',
    kategori: 'SHOLAT',
    nama: 'Sholat Subuh Berjamaah (Scan QR KTS)',
    waktu_mulai: '04:05',
    waktu_selesai: '05:00',
    lokasi: "Pos Scanner Masjid Jami' & Musholla Putri",
    pengawas: 'Pengurus Keamanan & Ubudiyah Pondok',
    wajib_untuk: 'Santri Mukim (PA & PI)',
  },
  {
    id: 'sh-02',
    kategori: 'SHOLAT',
    nama: 'Sholat Maghrib Berjamaah (Scan QR KTS)',
    waktu_mulai: '17:20',
    waktu_selesai: '18:10',
    lokasi: "Pos Scanner Masjid Jami' & Musholla Putri",
    pengawas: 'Pengurus Keamanan & Ubudiyah Pondok',
    wajib_untuk: 'Santri Mukim (PA & PI)',
  },
  {
    id: 'sh-03',
    kategori: 'SHOLAT',
    nama: "Sholat Isya' Berjamaah (Scan QR KTS)",
    waktu_mulai: '18:50',
    waktu_selesai: '19:45',
    lokasi: "Pos Scanner Masjid Jami' & Musholla Putri",
    pengawas: 'Pengurus Keamanan & Ubudiyah Pondok',
    wajib_untuk: 'Santri Mukim (PA & PI)',
  },
  {
    id: 'ng-01',
    kategori: 'NGAJI',
    nama: 'Ngaji Subuh (Tahfidz, Sorogan & Kitab)',
    waktu_mulai: '05:15',
    waktu_selesai: '06:30',
    lokasi: 'Serambi Masjid, Ruang Tahfidz & Musholla Putri',
    pengawas: 'Ustadz & Ustadzah Pengampu Kelompok',
    wajib_untuk: 'Santri Peserta Ngaji Subuh',
  },
  {
    id: 'ng-02',
    kategori: 'NGAJI',
    nama: 'Ngaji Sore (Tahsin, Pegon & Kitab Dasar)',
    waktu_mulai: '15:45',
    waktu_selesai: '17:00',
    lokasi: 'Gedung Madin & Serambi Selatan Masjid',
    pengawas: 'Ustadz & Ustadzah Pengampu Kelompok',
    wajib_untuk: 'Santri Peserta Ngaji Sore',
  },
])

const loadSettings = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const res = await absensiService.getPengaturan()
    if (res?.data) {
      config.value = { ...config.value, ...res.data }
    }
  } catch (err) {
    loadError.value = err.message || 'Gagal memuat konfigurasi aturan presensi.'
  } finally {
    loading.value = false
  }
}

const handleSave = async () => {
  saving.value = true
  try {
    await absensiService.savePengaturan(config.value)
    showNotification('Konfigurasi aturan presensi berhasil disimpan.', 'success')
  } catch (err) {
    console.error('Gagal menyimpan pengaturan:', err)
    showNotification('Terjadi kesalahan saat menyimpan.', 'error')
  } finally {
    saving.value = false
  }
}

const showNotification = (msg, type = 'success') => {
  notification.value = { msg, type }
  setTimeout(() => {
    notification.value = null
  }, 4000)
}

onMounted(() => {
  loadSettings()
})
</script>

<template>
  <div class="space-y-4 sm:space-y-5 pb-16">
    <!-- Header Title & Save Button -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-base-content flex items-center gap-2">
          <span>Pengaturan Presensi & Kedisiplinan</span>
        </h1>
        <p class="text-xs sm:text-sm text-base-content/70 mt-0.5">
          Konfigurasi jadwal kegiatan wajib, batas toleransi, dan integrasi notifikasi wali santri.
        </p>
      </div>

      <div class="flex items-center gap-2.5">
        <BaseButton
          variant="primary"
          size="sm"
          class="gap-1.5"
          :loading="saving"
          @click="handleSave"
        >
          <Save class="w-4 h-4" />
          <span>Simpan Konfigurasi</span>
        </BaseButton>
      </div>
    </div>

    <!-- Alert / Toast Notification -->
    <div
      v-if="notification"
      class="alert rounded-xl text-xs font-medium shadow-md transition-all"
      :class="notification.type === 'success' ? 'alert-success text-white' : 'alert-error text-white'"
    >
      <CheckCircle2 v-if="notification.type === 'success'" class="w-4 h-4" />
      <AlertCircle v-else class="w-4 h-4" />
      <span>{{ notification.msg }}</span>
    </div>

    <!-- Loading / Error States -->
    <div v-if="loading" class="card bg-base-100 border border-base-200 p-10 text-center">
      <div class="flex flex-col items-center gap-2">
        <span class="loading loading-spinner loading-md text-primary"></span>
        <p class="text-xs text-base-content/70">Memuat konfigurasi presensi pondok...</p>
      </div>
    </div>

    <div v-else-if="loadError" class="alert alert-error text-xs sm:text-sm" role="alert">
      <span>{{ loadError }}</span>
      <BaseButton variant="outline" size="sm" @click="loadSettings">Muat Ulang</BaseButton>
    </div>

    <!-- Main Grid Configuration -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <!-- Left Column: Jadwal Kegiatan Wajib (2 Cols) -->
      <div class="lg:col-span-2 space-y-5">
        <BaseCard class="p-5 border border-base-200">
          <div class="flex items-center justify-between mb-4 pb-3 border-b border-base-200">
            <div>
              <h2 class="text-base font-bold text-base-content flex items-center gap-2">
                <Clock class="w-4 h-4 text-primary" />
                <span>Jadwal Kegiatan & Presensi Wajib</span>
              </h2>
              <p class="text-xs text-base-content/65 mt-0.5">
                Jam operasional dan petugas pengawas untuk masing-masing sesi harian
              </p>
            </div>
          </div>

          <div class="space-y-4">
            <div
              v-for="(item, idx) in jadwalKegiatan"
              :key="item.id"
              class="p-4 rounded-xl border border-base-200 bg-base-100 space-y-3"
            >
              <div class="flex items-center justify-between">
                <div class="font-bold text-sm text-base-content flex items-center gap-2">
                  <span class="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-mono">
                    {{ idx + 1 }}
                  </span>
                  <span>{{ item.nama }}</span>
                </div>
                <div class="flex items-center gap-1.5">
                  <span
                    class="badge badge-xs font-bold"
                    :class="
                      item.kategori === 'MADIN'
                        ? 'badge-primary text-white'
                        : item.kategori === 'SHOLAT'
                          ? 'badge-accent text-white'
                          : 'badge-secondary text-white'
                    "
                  >
                    {{ item.kategori }}
                  </span>
                  <span class="badge badge-sm badge-outline text-[11px] font-medium">
                    {{ item.wajib_untuk }}
                  </span>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <!-- Waktu Mulai & Selesai -->
                <div>
                  <label class="block font-semibold text-base-content/70 mb-1">
                    Waktu Mulai
                  </label>
                  <input
                    v-model="item.waktu_mulai"
                    type="time"
                    class="input input-bordered input-xs w-full bg-base-100 rounded-lg text-xs font-mono"
                  />
                </div>

                <div>
                  <label class="block font-semibold text-base-content/70 mb-1">
                    Waktu Selesai
                  </label>
                  <input
                    v-model="item.waktu_selesai"
                    type="time"
                    class="input input-bordered input-xs w-full bg-base-100 rounded-lg text-xs font-mono"
                  />
                </div>

                <!-- Lokasi -->
                <div>
                  <label class="block font-semibold text-base-content/70 mb-1">
                    Lokasi Kegiatan
                  </label>
                  <input
                    v-model="item.lokasi"
                    type="text"
                    class="input input-bordered input-xs w-full bg-base-100 rounded-lg text-xs"
                  />
                </div>
              </div>

              <!-- Pengawas -->
              <div class="text-xs">
                <label class="block font-semibold text-base-content/70 mb-1">
                  Koordinator / Pengawas Presensi
                </label>
                <input
                  v-model="item.pengawas"
                  type="text"
                  class="input input-bordered input-xs w-full bg-base-100 rounded-lg text-xs"
                />
              </div>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Right Column: Kebijakan Toleransi & Notifikasi (1 Col) -->
      <div class="space-y-5">
        <!-- Toleransi & Waktu Buka Presensi -->
        <BaseCard class="p-5 border border-base-200">
          <div class="flex items-center gap-2 text-primary font-bold text-sm mb-3 pb-2 border-b border-base-200">
            <Shield class="w-4 h-4" />
            <span>Toleransi & Kedisiplinan</span>
          </div>

          <div class="space-y-4 text-xs">
            <div>
              <label class="block font-semibold text-base-content mb-1">
                Toleransi Keterlambatan (Menit)
              </label>
              <input
                v-model.number="config.toleransi_terlambat_menit"
                type="number"
                min="0"
                max="60"
                class="input input-bordered input-sm w-full bg-base-100 rounded-lg text-xs"
              />
              <span class="text-[10px] text-base-content/60 mt-1 block">
                Santri hadir setelah batas ini tercatat terlambat.
              </span>
            </div>

            <div>
              <label class="block font-semibold text-base-content mb-1">
                Waktu Buka Presensi Sebelum Sesi (Menit)
              </label>
              <input
                v-model.number="config.waktu_buka_presensi_menit"
                type="number"
                min="5"
                max="120"
                class="input input-bordered input-sm w-full bg-base-100 rounded-lg text-xs"
              />
              <span class="text-[10px] text-base-content/60 mt-1 block">
                Musyrif dapat mulai mencatat presensi sebelum jadwal mulai.
              </span>
            </div>

            <div>
              <label class="block font-semibold text-base-content mb-1">
                Sanksi & Tindak Lanjut Alpha
              </label>
              <textarea
                v-model="config.sanksi_alpha_berturut"
                rows="2"
                class="textarea textarea-bordered textarea-sm w-full bg-base-100 rounded-lg text-xs"
              ></textarea>
              <span class="text-[10px] text-base-content/60 mt-0.5 block">
                Peringatan standar saat santri tidak hadir berturut-turut.
              </span>
            </div>
          </div>
        </BaseCard>

        <!-- Metode Presensi & Integrasi Notifikasi -->
        <BaseCard class="p-5 border border-base-200">
          <div class="flex items-center gap-2 text-primary font-bold text-sm mb-3 pb-2 border-b border-base-200">
            <Smartphone class="w-4 h-4" />
            <span>Integrasi & Notifikasi</span>
          </div>

          <div class="space-y-4 text-xs">
            <div>
              <label class="block font-semibold text-base-content mb-1">
                Metode Input Presensi
              </label>
              <select
                v-model="config.metode_presensi"
                class="select select-bordered select-sm w-full bg-base-100 rounded-lg text-xs"
              >
                <option value="MANUAL_DAN_SCANNER">Manual Musyrif & Barcode Scanner</option>
                <option value="MANUAL_ONLY">Manual Oleh Asatidz / Musyrif</option>
                <option value="RFID_SCANNER">Kartu Santri RFID / Barcode Scanner</option>
              </select>
            </div>

            <div class="p-3 rounded-xl bg-base-200/50 border border-base-200 flex items-center justify-between">
              <div>
                <div class="font-semibold text-base-content text-xs">
                  Notifikasi WhatsApp Wali
                </div>
                <div class="text-[11px] text-base-content/60 mt-0.5">
                  Kirim notifikasi otomatis saat izin disetujui / alpha
                </div>
              </div>
              <input
                v-model="config.notifikasi_wali_santri"
                type="checkbox"
                class="toggle toggle-primary toggle-sm"
              />
            </div>
          </div>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
