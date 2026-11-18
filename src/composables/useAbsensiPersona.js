import { ref, computed } from 'vue'

const STORAGE_KEY = 'absensi_active_persona'
const GURU_STORAGE_KEY = 'absensi_selected_guru'

// Daftar peran yang tersedia di modul presensi
export const PERSONA_ROLES = [
  {
    id: 'admin_it',
    label: 'Superadmin IT',
    sublabel: 'Pengembang & Pengatur Sistem Penuh',
    badgeVariant: 'primary',
    userNama: 'Abdullah Syauqillah, S.Kom.',
  },
  {
    id: 'admin_pengurus',
    label: 'Pengurus Pondok',
    sublabel: 'Pengatur Jadwal & Alokasi Santri',
    badgeVariant: 'secondary',
    userNama: 'Ust. M. Wahyu Amrulloh',
  },
  {
    id: 'guru',
    label: 'Guru / Ustadz Pengampu',
    sublabel: 'Tampilan Praktis Jadwal & Absen Pribadi',
    badgeVariant: 'accent',
    userNama: 'Ust. Fadlu Ainul Izzi',
  },
  {
    id: 'kepala_madin',
    label: 'Kepala Madin / Pondok',
    sublabel: 'Monitoring Realtime KBM & Mengajar',
    badgeVariant: 'warning',
    userNama: 'K.H. Moh. Rusydi',
  },
]

// State global reactive agar tersinkronisasi di semua halaman presensi
const activePersona = ref(
  (typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY)) || 'admin_it'
)

const selectedGuruName = ref(
  (typeof window !== 'undefined' && localStorage.getItem(GURU_STORAGE_KEY)) || 'Ust. Fadlu Ainul Izzi'
)

// Mode tampilan Kepala: 'monitoring' (pantau seluruh kelas) atau 'mengajar' (jadwal pribadi)
const kepalaViewMode = ref('monitoring')

export function useAbsensiPersona() {
  const currentPersonaInfo = computed(() => {
    return PERSONA_ROLES.find((p) => p.id === activePersona.value) || PERSONA_ROLES[0]
  })

  const setPersona = (personaId, guruName = null) => {
    activePersona.value = personaId
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, personaId)
    }
    if (guruName) {
      selectedGuruName.value = guruName
      if (typeof window !== 'undefined') {
        localStorage.setItem(GURU_STORAGE_KEY, guruName)
      }
    }
  }

  const setGuruName = (guruName) => {
    selectedGuruName.value = guruName
    if (typeof window !== 'undefined') {
      localStorage.setItem(GURU_STORAGE_KEY, guruName)
    }
  }

  const isGuru = computed(() => activePersona.value === 'guru')
  const isKepala = computed(() => activePersona.value === 'kepala_madin')
  const isAdminPengurus = computed(() => activePersona.value === 'admin_pengurus')
  const isAdminIT = computed(() => activePersona.value === 'admin_it')
  const hasFullMasterAccess = computed(() => isAdminIT.value || isAdminPengurus.value)

  return {
    activePersona,
    selectedGuruName,
    kepalaViewMode,
    currentPersonaInfo,
    PERSONA_ROLES,
    setPersona,
    setGuruName,
    isGuru,
    isKepala,
    isAdminPengurus,
    isAdminIT,
    hasFullMasterAccess,
  }
}
