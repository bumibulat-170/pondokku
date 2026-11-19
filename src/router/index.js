import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const routes = [
  {
    path: '/',
    redirect: '/pendaftaran',
  },
  {
    path: '/pendaftaran',
    name: 'landing-page',
    component: () => import('@/views/modules/pendaftaran/LandingPageView.vue'),
    meta: { title: 'Portal Pendaftaran & Buku Induk', public: true },
  },
  {
    path: '/pendaftaran/daftar',
    alias: '/daftar',
    name: 'pendaftaran-public-form',
    component: () => import('@/views/modules/pendaftaran/FormPendaftaranPublicView.vue'),
    meta: { title: 'Formulir Pendaftaran Santri Baru - PP. Qomaruddin', public: true },
  },
  {
    path: '/pendaftaran/portal-santri',
    alias: '/portal-santri',
    name: 'portal-santri',
    component: () => import('@/views/modules/pendaftaran/PortalSantriView.vue'),
    meta: { title: 'Portal Akun Calon Santri - PP. Qomaruddin', public: true },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { title: 'Masuk - Buku Induk', guestOnly: true },
  },
  {
    path: '/portal',
    name: 'portal',
    component: () => import('@/views/portal/PortalView.vue'),
    meta: { title: 'Portal Modul', requiresAuth: true },
  },
  {
    path: '/design-system',
    name: 'design-system',
    component: () => import('@/views/design-system/DesignSystemView.vue'),
    meta: { title: 'Prototype Design System', requiresAuth: false },
  },
  // Module Routes wrapped inside MainLayout
  {
    path: '/modules',
    component: () => import('@/components/layout/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'buku-induk',
        redirect: '/modules/buku-induk/dashboard',
        children: [
          {
            path: 'dashboard',
            name: 'buku-induk-dashboard',
            component: () => import('@/views/modules/buku-induk/DashboardView.vue'),
            meta: { title: 'Dashboard Ringkasan', requiresAuth: true, module: 'BUKU_INDUK' },
          },
          {
            path: 'data-pokok',
            redirect: '/modules/buku-induk/data-pokok/list',
            children: [
              {
                path: 'list',
                name: 'buku-induk-list',
                component: () => import('@/views/modules/buku-induk/DataPokokListView.vue'),
                meta: { title: 'Daftar Buku Induk Santri', requiresAuth: true, module: 'BUKU_INDUK' },
              },
              {
                path: 'detail/:id',
                name: 'buku-induk-detail',
                component: () => import('@/views/modules/buku-induk/DetailSantriView.vue'),
                meta: { title: 'Detail Santri', requiresAuth: true, module: 'BUKU_INDUK' },
              },
              {
                path: 'tambah',
                name: 'buku-induk-tambah',
                component: () => import('@/views/modules/buku-induk/FormSantriView.vue'),
                meta: { title: 'Tambah Santri Baru', requiresAuth: true, module: 'BUKU_INDUK' },
              },
              {
                path: 'edit/:id',
                name: 'buku-induk-edit',
                component: () => import('@/views/modules/buku-induk/FormSantriView.vue'),
                meta: { title: 'Ubah Data Santri', requiresAuth: true, module: 'BUKU_INDUK' },
              },
              {
                path: 'mutasi',
                name: 'buku-induk-mutasi',
                component: () => import('@/views/modules/buku-induk/MutasiView.vue'),
                meta: { title: 'Riwayat & Mutasi', requiresAuth: true, module: 'BUKU_INDUK' },
              },
            ],
          },
          {
            path: 'kts',
            name: 'buku-induk-kts',
            component: () => import('@/views/modules/buku-induk/CetakKtsView.vue'),
            meta: { title: 'Cetak Kartu Tanda Santri (KTS)', requiresAuth: true, module: 'BUKU_INDUK' },
          },
          {
            path: 'cetak',
            name: 'buku-induk-cetak',
            component: () => import('@/views/modules/buku-induk/CetakView.vue'),
            meta: { title: 'Cetak & Ekspor Arsip', requiresAuth: true, module: 'BUKU_INDUK' },
          },
          // Master Menus
          {
            path: 'master',
            children: [
              {
                path: 'user',
                name: 'buku-induk-master-user',
                component: () => import('@/views/modules/buku-induk/master/MasterUserView.vue'),
                meta: { title: 'Master User', requiresAuth: true, module: 'BUKU_INDUK' },
              },
              {
                path: 'santri',
                name: 'buku-induk-master-santri',
                redirect: '/modules/buku-induk/data-pokok/list',
              },
              {
                path: 'guru',
                name: 'buku-induk-master-guru',
                component: () => import('@/views/modules/buku-induk/master/MasterGuruView.vue'),
                meta: { title: 'Master Guru', requiresAuth: true, module: 'BUKU_INDUK' },
              },
              {
                path: 'tahun-ajaran',
                name: 'buku-induk-master-tahun',
                component: () => import('@/views/modules/buku-induk/master/MasterTahunAjaranView.vue'),
                meta: { title: 'Master Tahun Ajaran', requiresAuth: true, module: 'BUKU_INDUK' },
              },
              {
                path: 'kelas-madin',
                name: 'buku-induk-master-kelas-madin',
                redirect: '/modules/absensi/master/kelas-madin',
              },
              {
                path: 'kelompok-belajar',
                name: 'buku-induk-master-rombel',
                redirect: '/modules/absensi/master/kelompok-belajar',
              },
              {
                path: 'kamar-asrama',
                name: 'buku-induk-master-kamar',
                component: () => import('@/views/modules/buku-induk/master/MasterKamarAsramaView.vue'),
                meta: { title: 'Master Kamar Asrama', requiresAuth: true, module: 'BUKU_INDUK' },
              },
            ],
          },
          // Set Data Menus
          {
            path: 'set-data',
            children: [
              {
                path: 'status',
                name: 'buku-induk-set-status',
                component: () => import('@/views/modules/buku-induk/set-data/SetDataStatusView.vue'),
                meta: { title: 'Status Santri', requiresAuth: true, module: 'BUKU_INDUK' },
              },
              {
                path: 'kelompok',
                name: 'buku-induk-set-kelompok',
                component: () => import('@/views/modules/buku-induk/set-data/SetDataKelompokView.vue'),
                meta: { title: 'Kelompok Kamar Santri', requiresAuth: true, module: 'BUKU_INDUK' },
              },
            ],
          },
        ],
      },
      {
        path: 'pendaftaran',
        redirect: '/modules/pendaftaran/dashboard',
        children: [
          {
            path: 'dashboard',
            name: 'pendaftaran-dashboard',
            component: () => import('@/views/modules/pendaftaran/DashboardPendaftaranView.vue'),
            meta: { title: 'Dashboard Pendaftaran', requiresAuth: true, module: 'PENDAFTARAN' },
          },
          {
            path: 'akun',
            name: 'pendaftaran-akun',
            component: () => import('@/views/modules/pendaftaran/AkunPendaftarView.vue'),
            meta: { title: 'Akun Pendaftar', requiresAuth: true, module: 'PENDAFTARAN' },
          },
          {
            path: 'verifikasi',
            name: 'pendaftaran-verifikasi',
            component: () => import('@/views/modules/pendaftaran/VerifikasiPendaftarView.vue'),
            meta: { title: 'Biodata Pendaftar', requiresAuth: true, module: 'PENDAFTARAN' },
          },
          {
            path: 'pengaturan/:tab?',
            name: 'pendaftaran-pengaturan',
            component: () => import('@/views/modules/pendaftaran/PengaturanSpmbView.vue'),
            meta: { title: 'Pengaturan PSB', requiresAuth: true, module: 'PENDAFTARAN' },
          },
          {
            path: 'cms',
            name: 'pendaftaran-cms',
            component: () => import('@/views/modules/pendaftaran/CmsLandingPageView.vue'),
            meta: { title: 'Pengaturan Web PSB (CMS)', requiresAuth: true, module: 'PENDAFTARAN' },
          },
        ],
      },
      {
        path: 'absensi',
        redirect: '/modules/absensi/dashboard',
        children: [
          {
            path: 'dashboard',
            name: 'absensi-dashboard',
            component: () => import('@/views/modules/absensi/DashboardAbsensiView.vue'),
            meta: { title: 'Dashboard Presensi', requiresAuth: true, module: 'ABSENSI' },
          },
          {
            path: 'madin',
            name: 'absensi-madin',
            component: () => import('@/views/modules/absensi/AbsenMadinView.vue'),
            meta: { title: 'Absen Madrasah Diniyah', requiresAuth: true, module: 'ABSENSI' },
          },
          {
            path: 'sholat',
            name: 'absensi-sholat',
            component: () => import('@/views/modules/absensi/AbsenSholatView.vue'),
            meta: { title: 'Absen Sholat Berjamaah', requiresAuth: true, module: 'ABSENSI' },
          },
          {
            path: 'ngaji',
            name: 'absensi-ngaji',
            component: () => import('@/views/modules/absensi/AbsenNgajiView.vue'),
            meta: { title: 'Absen Pengajian Kitab & Tahfidz', requiresAuth: true, module: 'ABSENSI' },
          },
          {
            path: 'harian',
            redirect: '/modules/absensi/madin',
          },
          {
            path: 'presensi',
            redirect: '/modules/absensi/madin',
          },
          {
            path: 'laporan',
            redirect: '/modules/absensi/rekapitulasi',
          },
          {
            path: 'master',
            redirect: '/modules/absensi/master/mapel',
            children: [
              {
                path: 'mapel',
                name: 'absensi-master-mapel',
                component: () => import('@/views/modules/absensi/master/MasterMapelMadinView.vue'),
                meta: { title: 'Master Mata Pelajaran Madin', requiresAuth: true, module: 'ABSENSI' },
              },
              {
                path: 'kelas-madin',
                name: 'absensi-master-kelas-madin',
                component: () => import('@/views/modules/absensi/master/MasterKelasMadinView.vue'),
                meta: { title: 'Master Kelas Madin', requiresAuth: true, module: 'ABSENSI' },
              },
              {
                path: 'kelompok-belajar',
                name: 'absensi-master-kelompok-belajar',
                component: () => import('@/views/modules/absensi/master/MasterKelompokBelajarView.vue'),
                meta: { title: 'Master Kelompok Belajar', requiresAuth: true, module: 'ABSENSI' },
              },
              {
                path: 'jadwal-pelajaran',
                name: 'absensi-master-jadwal-pelajaran',
                component: () => import('@/views/modules/absensi/master/MasterJadwalPelajaranView.vue'),
                meta: { title: 'Master Jadwal Pelajaran Madin', requiresAuth: true, module: 'ABSENSI' },
              },
              {
                path: 'jadwal-ngaji',
                name: 'absensi-master-jadwal-ngaji',
                component: () => import('@/views/modules/absensi/master/MasterJadwalNgajiView.vue'),
                meta: { title: 'Master Jadwal Ngaji Subuh & Sore', requiresAuth: true, module: 'ABSENSI' },
              },
              {
                path: 'jadwal-sholat',
                name: 'absensi-master-jadwal-sholat',
                component: () => import('@/views/modules/absensi/master/MasterJadwalSholatView.vue'),
                meta: { title: 'Master Jadwal Waktu Sholat', requiresAuth: true, module: 'ABSENSI' },
              },
            ],
          },
          {
            path: 'perizinan',
            name: 'absensi-perizinan',
            component: () => import('@/views/modules/absensi/PerizinanSantriView.vue'),
            meta: { title: 'Perizinan Santri', requiresAuth: true, module: 'ABSENSI' },
          },
          {
            path: 'rekapitulasi',
            name: 'absensi-rekapitulasi',
            component: () => import('@/views/modules/absensi/RekapitulasiAbsensiView.vue'),
            meta: { title: 'Rekapitulasi Kehadiran', requiresAuth: true, module: 'ABSENSI' },
          },
          {
            path: 'pengaturan',
            name: 'absensi-pengaturan',
            component: () => import('@/views/modules/absensi/PengaturanAbsensiView.vue'),
            meta: { title: 'Pengaturan Presensi', requiresAuth: true, module: 'ABSENSI' },
          },
          {
            path: 'users',
            name: 'absensi-users',
            component: () => import('@/views/modules/absensi/master/MasterUserAbsensiView.vue'),
            meta: { title: 'User Presensi', requiresAuth: true, module: 'ABSENSI' },
          },
        ],
      },
      {
        path: 'pembayaran',
        redirect: '/modules/pembayaran/dashboard',
        children: [
          {
            path: 'dashboard',
            name: 'pembayaran-dashboard',
            component: () => import('@/views/modules/pembayaran/DashboardPembayaranView.vue'),
            meta: { title: 'Dashboard Pembayaran Santri', requiresAuth: true, module: 'PEMBAYARAN' },
          },
          {
            path: 'cek-tagihan',
            name: 'pembayaran-cek-tagihan',
            component: () => import('@/views/modules/pembayaran/CekTagihanView.vue'),
            meta: { title: 'Cek Tagihan Santri', requiresAuth: true, module: 'PEMBAYARAN' },
          },
          {
            path: 'transaksi/bayar',
            alias: 'kasir',
            name: 'pembayaran-santri',
            component: () => import('@/views/modules/pembayaran/PembayaranSantriView.vue'),
            meta: { title: 'Transaksi Pembayaran Santri', requiresAuth: true, module: 'PEMBAYARAN' },
          },
          {
            path: 'transaksi',
            name: 'pembayaran-transaksi',
            component: () => import('@/views/modules/pembayaran/RiwayatTransaksiView.vue'),
            meta: { title: 'Riwayat Pembayaran Santri', requiresAuth: true, module: 'PEMBAYARAN' },
          },
          {
            path: 'tagihan',
            name: 'pembayaran-tagihan',
            component: () => import('@/views/modules/pembayaran/GenerateTagihanView.vue'),
            meta: { title: 'Generate Tagihan Massal', requiresAuth: true, module: 'PEMBAYARAN' },
          },
          {
            path: 'tagihan-santri',
            alias: 'tunggakan',
            name: 'pembayaran-tagihan-santri',
            component: () => import('@/views/modules/pembayaran/TagihanSantriView.vue'),
            meta: { title: 'Daftar Tagihan Santri', requiresAuth: true, module: 'PEMBAYARAN' },
          },
          {
            path: 'master',
            redirect: '/modules/pembayaran/master/tarif',
            children: [
              {
                path: 'tarif',
                name: 'pembayaran-master-tarif',
                component: () => import('@/views/modules/pembayaran/master/MasterTarifView.vue'),
                meta: { title: 'Master Tipe Pembayaran & Tarif', requiresAuth: true, module: 'PEMBAYARAN' },
              },
              {
                path: 'keringanan',
                name: 'pembayaran-master-keringanan',
                component: () => import('@/views/modules/pembayaran/master/MasterKeringananView.vue'),
                meta: { title: 'Keringanan & Beasiswa Santri', requiresAuth: true, module: 'PEMBAYARAN' },
              },
            ],
          },
          {
            path: 'laporan',
            name: 'pembayaran-laporan',
            component: () => import('@/views/modules/pembayaran/LaporanKeuanganView.vue'),
            meta: { title: 'Laporan Pembayaran Santri', requiresAuth: true, module: 'PEMBAYARAN' },
          },
          {
            path: 'users',
            name: 'pembayaran-users',
            component: () => import('@/views/modules/pembayaran/master/MasterUserKeuanganView.vue'),
            meta: { title: 'User Pembayaran Pondok', requiresAuth: true, module: 'PEMBAYARAN' },
          },
        ],
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/portal',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    return { top: 0 }
  },
})

// Defensive Navigation Guards
router.beforeEach((to, from, next) => {
  try {
    const authStore = useAuthStore()

    // Update document title safely
    if (to.meta && to.meta.title) {
      document.title = `${to.meta.title} - Sistem Informasi Pondok`
    } else {
      document.title = 'Sistem Informasi Pondok Pesantren Qomaruddin'
    }

    // Check guest-only routes (e.g. login)
    if (to.meta && to.meta.guestOnly && authStore?.isAuthenticated) {
      return next({ name: 'portal' })
    }

    // Check routes that require authentication
    if (to.meta && to.meta.requiresAuth && !authStore?.isAuthenticated) {
      return next({ name: 'login', query: { redirect: to.fullPath } })
    }

    // Check Role-Based Access Control (RBAC) permissions
    if (to.meta && to.meta.roles && authStore?.isAuthenticated) {
      const isAllowed = authStore.hasRole(to.meta.roles)
      if (!isAllowed) {
        console.warn(`[Router Guard] Access denied to "${to.path}" for role: ${authStore.userRole}`)
        return next({ name: 'portal' })
      }
    }

    next()
  } catch (err) {
    console.error('[Router Guard Error]:', err)
    // Fail-closed: If route requires authentication, redirect to login safely
    if (to.meta && to.meta.requiresAuth) {
      return next({ name: 'login' })
    }
    next()
  }
})

// Global Router Error Recovery
router.onError((error, to) => {
  console.error('[Vue Router Caught Navigation Error]:', error)

  // Auto-recover from dynamic module chunk loading failure (e.g., after deployment or cache mismatch)
  const isChunkLoadFailed =
    error?.message?.includes('Failed to fetch dynamically imported module') ||
    error?.message?.includes('Importing a module script failed') ||
    error?.message?.includes('Loading chunk')

  if (isChunkLoadFailed) {
    const reloadKey = '__chunk_reload_lock__'
    const lastReload = sessionStorage.getItem(reloadKey)
    const now = Date.now()

    // Only reload once within 10 seconds to avoid infinite loop
    if (!lastReload || now - Number(lastReload) > 10000) {
      sessionStorage.setItem(reloadKey, String(now))
      console.warn('[Vue Router] Chunk load failure detected. Reloading page to fetch updated assets...')
      window.location.assign(to?.fullPath || window.location.href)
    }
  }
})

export default router
