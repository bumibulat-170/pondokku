<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'
import { BaseBreadcrumb, BaseBadge, BaseButton } from '@/components/base'
import {
  Menu,
  Sun,
  Moon,
  Bell,
  LogOut,
  Grid,
  Sparkles,
  CheckCheck,
  User,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Calendar,
} from 'lucide-vue-next'

const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

// Unread notifications count
const unreadCount = computed(() => appStore.unreadNotificationsCount)

// Current formatted date
const currentDate = computed(() => {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
})

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

const handleGoToPortal = () => {
  router.push('/portal')
}

const handleGoToDesignSystem = () => {
  router.push('/design-system')
}

const handleQuickSearch = (e) => {
  const q = e.target.value
  if (q && q.trim()) {
    router.push({ path: '/modules/buku-induk/data-pokok/list', query: { q: q.trim() } })
  }
}
</script>

<template>
  <header
    class="sticky top-0 z-30 h-16 bg-base-100/80 backdrop-blur-xl border-b border-base-300 px-4 sm:px-6 transition-colors flex items-center justify-between gap-4"
  >
    <!-- Left Section: Sidebar Toggle & Search Bar / Breadcrumbs -->
    <div class="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
      <!-- Mobile Drawer Hamburger Toggle -->
      <button
        type="button"
        class="btn btn-ghost btn-sm btn-circle lg:hidden text-base-content/70 hover:text-base-content"
        aria-label="Toggle menu mobile"
        @click="appStore.toggleMobileDrawer"
      >
        <Menu class="w-5 h-5" />
      </button>

      <!-- Desktop Sidebar Collapse Toggle -->
      <button
        type="button"
        class="hidden lg:flex btn btn-ghost btn-sm btn-circle text-base-content/70 hover:text-base-content"
        :aria-label="appStore.isSidebarCollapsed ? 'Perlebar sidebar' : 'Perkecil sidebar'"
        :title="appStore.isSidebarCollapsed ? 'Perlebar Sidebar' : 'Perkecil Sidebar'"
        @click="appStore.toggleSidebarCollapse"
      >
        <PanelLeftOpen v-if="appStore.isSidebarCollapsed" class="w-5 h-5" />
        <PanelLeftClose v-else class="w-5 h-5" />
      </button>

      <div class="h-5 w-px bg-base-300 hidden sm:block"></div>

      <!-- Sleek Pill Search Bar (Inspired by the Instagram design) -->
      <div class="relative max-w-xs w-full hidden md:block">
        <Search class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
        <input
          type="text"
          placeholder="Cari santri, NIS, berkas..."
          class="input input-sm w-full pl-9 pr-4 rounded-full bg-base-200/60 border-base-300 focus:border-primary text-xs transition-all focus:bg-base-100 focus:shadow-xs"
          @keyup.enter="handleQuickSearch"
        />
      </div>

      <!-- Dynamic Breadcrumb on Tablet/Mobile or next to search -->
      <div class="min-w-0 flex-1 hidden lg:block">
        <BaseBreadcrumb />
      </div>
    </div>

    <!-- Right Section: Actions (Date Badge, Theme Toggle, Notifications, User Menu) -->
    <div class="flex items-center gap-2 sm:gap-3 flex-shrink-0">
      <!-- Date Pill Badge (Inspired by screenshot) -->
      <div class="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-base-200/80 border border-base-300 text-[11px] font-medium text-base-content/70">
        <Calendar class="w-3.5 h-3.5 text-primary" />
        <span>{{ currentDate }}</span>
      </div>

      <!-- 1. Light / Dark Theme Switcher Toggle -->
      <button
        type="button"
        class="btn btn-ghost btn-sm btn-circle text-base-content/70 hover:text-base-content rounded-full border border-base-300/60"
        :title="appStore.isDark ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'"
        aria-label="Toggle tema tampilan"
        @click="appStore.toggleTheme"
      >
        <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning transition-transform hover:rotate-45" />
        <Moon v-else class="w-4 h-4 text-secondary transition-transform hover:-rotate-12" />
      </button>

      <!-- 2. Notification Dropdown -->
      <div class="dropdown dropdown-end">
        <label
          tabindex="0"
          role="button"
          class="btn btn-ghost btn-sm btn-circle relative text-base-content/70 hover:text-base-content rounded-full border border-base-300/60"
          aria-label="Notifikasi"
        >
          <Bell class="w-4 h-4" />
          <span
            v-if="unreadCount > 0"
            class="badge badge-xs badge-error absolute -top-0.5 -right-0.5 min-w-[16px] h-4 p-0.5 text-[10px] font-bold text-white flex items-center justify-center animate-pulse"
          >
            {{ unreadCount }}
          </span>
        </label>

        <!-- Dropdown Menu Content -->
        <div
          tabindex="0"
          class="dropdown-content menu p-0 shadow-2xl bg-base-100 rounded-2xl w-80 sm:w-96 border border-base-300 z-50 overflow-hidden mt-2"
        >
          <!-- Notification Header -->
          <div class="flex items-center justify-between px-4 py-3 bg-base-200/50 border-b border-base-300">
            <div class="flex items-center gap-2">
              <span class="font-bold text-sm text-base-content">Notifikasi</span>
              <BaseBadge v-if="unreadCount > 0" variant="primary" size="xs">
                {{ unreadCount }} baru
              </BaseBadge>
            </div>
            <button
              v-if="unreadCount > 0"
              type="button"
              class="text-xs text-primary hover:underline font-medium flex items-center gap-1"
              @click="appStore.markAllNotificationsRead"
            >
              <CheckCheck class="w-3.5 h-3.5" />
              Tandai Dibaca
            </button>
          </div>

          <!-- Notification Items List -->
          <div class="max-h-72 overflow-y-auto divide-y divide-base-200">
            <template v-if="appStore.notifications && appStore.notifications.length > 0">
              <div
                v-for="notif in appStore.notifications"
                :key="notif.id"
                :class="[
                  'p-3.5 hover:bg-base-200/50 transition-colors flex gap-3 text-xs',
                  !notif.read ? 'bg-primary/5' : '',
                ]"
              >
                <div class="mt-0.5 w-2 h-2 rounded-full flex-shrink-0" :class="!notif.read ? 'bg-primary' : 'bg-transparent'"></div>
                <div class="flex-1 space-y-1">
                  <p class="font-semibold text-base-content">{{ notif.title }}</p>
                  <p class="text-base-content/70 leading-relaxed">{{ notif.message }}</p>
                  <p class="text-[10px] text-base-content/40 pt-0.5">{{ notif.time }}</p>
                </div>
              </div>
            </template>
            <div v-else class="p-6 text-center text-xs text-base-content/60">
              Belum ada notifikasi baru.
            </div>
          </div>
        </div>
      </div>

      <!-- 3. User Profile Dropdown with Glowing Ring -->
      <div class="dropdown dropdown-end">
        <label
          tabindex="0"
          role="button"
          class="btn btn-ghost btn-sm pl-1 pr-2.5 rounded-full flex items-center gap-2 border border-base-300/80 hover:border-primary/50"
        >
          <div class="avatar">
            <div class="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs ring-2 ring-primary/40 ring-offset-base-100 ring-offset-1">
              <img
                v-if="authStore.user?.avatar"
                :src="authStore.userAvatar"
                :alt="authStore.userName"
                class="w-full h-full object-cover rounded-full"
              />
              <User v-else class="w-4 h-4" />
            </div>
          </div>
          <span class="text-xs font-semibold text-base-content hidden sm:inline max-w-[120px] truncate">
            {{ authStore.userName }}
          </span>
        </label>

        <!-- Dropdown Menu Content -->
        <ul
          tabindex="0"
          class="dropdown-content menu p-2 shadow-2xl bg-base-100 rounded-2xl w-64 border border-base-300 z-50 text-xs space-y-1 mt-2"
        >
          <!-- User Profile Details Header -->
          <li class="menu-title px-3 py-2 border-b border-base-200 mb-1">
            <div class="flex flex-col gap-0.5">
              <span class="font-bold text-sm text-base-content">{{ authStore.userName }}</span>
              <span class="text-[11px] text-base-content/60 truncate">{{ authStore.user?.email || 'admin@institusi.sch.id' }}</span>
              <div class="pt-1">
                <BaseBadge variant="primary" size="xs">
                  {{ authStore.userRoleLabel }}
                </BaseBadge>
              </div>
            </div>
          </li>

          <!-- Navigation Links -->
          <li>
            <a @click="handleGoToPortal" class="py-2 flex items-center gap-2">
              <Grid class="w-4 h-4 text-primary" />
              <span>Pindah Modul (Portal)</span>
            </a>
          </li>

          <li>
            <a @click="handleGoToDesignSystem" class="py-2 flex items-center gap-2">
              <Sparkles class="w-4 h-4 text-accent" />
              <span>Prototype Design System</span>
            </a>
          </li>

          <div class="divider my-1"></div>

          <!-- Logout Button -->
          <li>
            <a @click="handleLogout" class="py-2 text-error hover:bg-error/10 flex items-center gap-2 font-medium">
              <LogOut class="w-4 h-4" />
              <span>Keluar (Logout)</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>
