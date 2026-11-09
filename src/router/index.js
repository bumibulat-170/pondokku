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
                path: 'kelompok-belajar',
                name: 'buku-induk-master-rombel',
                component: () => import('@/views/modules/buku-induk/master/MasterKelompokBelajarView.vue'),
                meta: { title: 'Master Kelompok Belajar', requiresAuth: true, module: 'BUKU_INDUK' },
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
            path: 'verifikasi',
            name: 'pendaftaran-verifikasi',
            component: () => import('@/views/modules/pendaftaran/VerifikasiPendaftarView.vue'),
            meta: { title: 'Data Calon Pendaftar', requiresAuth: true, module: 'PENDAFTARAN' },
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
  scrollBehavior() {
    return { top: 0 }
  },
})

// Navigation Guards
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // Update document title
  if (to.meta.title) {
    document.title = `${to.meta.title} - Sistem Informasi Pondok`
  }

  // Check guest-only routes (e.g. login)
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return next({ name: 'portal' })
  }

  // Check routes that require authentication
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }

  next()
})

export default router
