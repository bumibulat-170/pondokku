<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'
import { BaseBadge } from '@/components/base'
import {
  Menu,
  Sun,
  Moon,
  Bell,
  LogOut,
  Grid,
  Palette,
  CheckCheck,
  User,
  PanelLeftClose,
  PanelLeftOpen,
  Calendar,
  ChevronDown,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

const unreadCount = computed(() => appStore.unreadNotificationsCount)

const currentDate = computed(() => {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
})

const isPathActive = (targetPath) => {
  if (!targetPath) return false
  if (targetPath.includes('?')) {
    return route.fullPath === targetPath
  }
  return route.path === targetPath
}

const isGroupActive = (menu) => {
  if (isPathActive(menu.path)) return true
  if (Array.isArray(menu.children) && menu.children.length > 0) {
    return menu.children.some((sub) => isPathActive(sub.path))
  }
  return false
}

const closeActiveDropdown = () => {
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur()
  }
}

const handleNavigate = (path) => {
  closeActiveDropdown()
  router.push(path)
}

const handleLogout = () => {
  closeActiveDropdown()
  authStore.logout()
  router.push('/login')
}

const handleGoToPortal = () => {
  closeActiveDropdown()
  router.push('/portal')
}

const handleGoToDesignSystem = () => {
  closeActiveDropdown()
  router.push('/design-system')
}
</script>

<template>
  <header
    class="sticky top-0 z-30 h-16 bg-base-100/90 backdrop-blur-md border-b border-base-300 px-3 sm:px-6 transition-colors flex items-center justify-between gap-3"
  >
    <!-- Left Section: Sidebar Toggle & Grouped Module Submenu Navigation -->
    <div class="flex items-center gap-2 sm:gap-3 min-w-0">
      <button
        type="button"
        class="btn btn-ghost btn-sm btn-square min-h-[44px] min-w-[44px] lg:hidden text-base-content/75 hover:text-base-content rounded-xl"
        aria-label="Buka menu navigasi"
        @click="appStore.toggleMobileDrawer"
      >
        <Menu class="w-5 h-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        class="hidden lg:inline-flex btn btn-ghost btn-sm btn-square text-base-content/75 hover:text-base-content rounded-xl border border-base-300/70"
        :aria-label="appStore.isSidebarCollapsed ? 'Perlebar sidebar' : 'Perkecil sidebar'"
        :title="appStore.isSidebarCollapsed ? 'Perlebar Sidebar' : 'Perkecil Sidebar'"
        @click="appStore.toggleSidebarCollapse"
      >
        <PanelLeftOpen v-if="appStore.isSidebarCollapsed" class="w-4 h-4" aria-hidden="true" />
        <PanelLeftClose v-else class="w-4 h-4" aria-hidden="true" />
      </button>

      <!-- Mobile Current Page Title -->
      <span class="lg:hidden text-xs sm:text-sm font-bold text-base-content truncate">
        {{ route.meta?.title || appStore.activeModule?.name || 'Sistem Pondok' }}
      </span>

      <!-- Desktop Grouped Menu & Submenu Bar -->
      <nav
        aria-label="Navigasi kelompok menu modul"
        class="hidden lg:flex items-center gap-1 pl-1 border-l border-base-300"
      >
        <template v-for="menu in appStore.sidebarMenus" :key="`hdr-${menu.id}`">
          <div
            v-if="menu.children && menu.children.length > 0"
            class="dropdown dropdown-bottom"
          >
            <button
              type="button"
              tabindex="0"
              :class="[
                'btn btn-sm rounded-xl font-semibold text-xs gap-1.5 px-3 normal-case transition-colors',
                isGroupActive(menu)
                  ? 'btn-primary text-white'
                  : 'btn-ghost text-base-content/80 hover:bg-base-200 hover:text-base-content',
              ]"
            >
              <span>{{ menu.title }}</span>
              <ChevronDown class="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
            </button>
            <ul
              tabindex="0"
              class="dropdown-content menu p-1.5 mt-2 shadow-xl bg-base-100 rounded-2xl w-56 border border-base-300 z-50 space-y-0.5 text-xs"
            >
              <li v-for="sub in menu.children" :key="`hdr-sub-${sub.id}`">
                <button
                  type="button"
                  :class="[
                    'w-full text-left py-2 px-3 rounded-xl font-medium transition-colors',
                    isPathActive(sub.path)
                      ? 'bg-primary text-white font-semibold'
                      : 'text-base-content/80 hover:bg-base-200 hover:text-base-content',
                  ]"
                  @click="handleNavigate(sub.path)"
                >
                  {{ sub.title }}
                </button>
              </li>
            </ul>
          </div>

          <router-link
            v-else
            :to="menu.path"
            :class="[
              'btn btn-sm rounded-xl font-semibold text-xs px-3 normal-case transition-colors',
              isPathActive(menu.path)
                ? 'btn-primary text-white'
                : 'btn-ghost text-base-content/80 hover:bg-base-200 hover:text-base-content',
            ]"
          >
            {{ menu.title }}
          </router-link>
        </template>
      </nav>
    </div>

    <!-- Right Section: Date, Theme, Notifications, User Profile -->
    <div class="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
      <div class="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-base-200/80 border border-base-300 text-xs font-medium text-base-content/80">
        <Calendar class="w-3.5 h-3.5 text-primary" aria-hidden="true" />
        <span>{{ currentDate }}</span>
      </div>

      <button
        type="button"
        class="btn btn-ghost btn-sm btn-square min-h-[44px] min-w-[44px] sm:min-h-8 sm:min-w-8 text-base-content/75 hover:text-base-content rounded-xl border border-base-300/70"
        :title="appStore.isDark ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'"
        aria-label="Ubah tema terang atau gelap"
        @click="appStore.toggleTheme"
      >
        <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning" aria-hidden="true" />
        <Moon v-else class="w-4 h-4 text-secondary" aria-hidden="true" />
      </button>

      <div class="dropdown dropdown-end">
        <button
          type="button"
          tabindex="0"
          class="btn btn-ghost btn-sm btn-square min-h-[44px] min-w-[44px] sm:min-h-8 sm:min-w-8 relative text-base-content/75 hover:text-base-content rounded-xl border border-base-300/70"
          aria-label="Buka daftar notifikasi"
        >
          <Bell class="w-4 h-4" aria-hidden="true" />
          <BaseBadge
            v-if="unreadCount > 0"
            variant="error"
            size="xs"
            class="absolute -top-1 -right-1 min-w-[18px] h-[18px] p-0.5 text-[10px] font-bold text-white flex items-center justify-center"
          >
            {{ unreadCount }}
          </BaseBadge>
        </button>

        <div
          tabindex="0"
          class="dropdown-content notification-dropdown-box menu p-0 shadow-xl bg-base-100 rounded-2xl border border-base-300 z-50 overflow-hidden mt-2 sm:right-0 sm:w-96"
        >
          <div class="flex items-center justify-between px-4 py-3 bg-base-200/60 border-b border-base-300">
            <div class="flex items-center gap-2">
              <span class="font-bold text-sm text-base-content">Notifikasi</span>
              <BaseBadge v-if="unreadCount > 0" variant="primary" size="xs">
                {{ unreadCount }} baru
              </BaseBadge>
            </div>
            <button
              v-if="unreadCount > 0"
              type="button"
              class="text-xs text-primary hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              @click="appStore.markAllNotificationsRead"
            >
              <CheckCheck class="w-3.5 h-3.5" aria-hidden="true" />
              Tandai Dibaca
            </button>
          </div>

          <div class="max-h-[calc(100dvh-8rem)] sm:max-h-72 overflow-y-auto divide-y divide-base-200">
            <template v-if="appStore.notifications && appStore.notifications.length > 0">
              <div
                v-for="notif in appStore.notifications"
                :key="notif.id"
                :class="[
                  'p-3.5 hover:bg-base-200/50 transition-colors flex gap-3 text-xs',
                  !notif.read ? 'bg-primary/5' : '',
                ]"
              >
                <div class="mt-1 w-2 h-2 rounded-full flex-shrink-0" :class="!notif.read ? 'bg-primary' : 'bg-transparent'"></div>
                <div class="flex-1 space-y-1 min-w-0">
                  <p class="font-semibold text-base-content">{{ notif.title }}</p>
                  <p class="text-base-content/75 leading-relaxed break-words">{{ notif.message }}</p>
                  <p class="text-[11px] text-base-content/60 pt-0.5">{{ notif.time }}</p>
                </div>
              </div>
            </template>
            <div v-else class="p-6 text-center text-xs text-base-content/70">
              Belum ada notifikasi baru saat ini.
            </div>
          </div>
        </div>
      </div>

      <div class="dropdown dropdown-end">
        <button
          type="button"
          tabindex="0"
          aria-label="Buka menu profil pengguna"
          class="btn btn-ghost btn-sm min-h-[44px] sm:min-h-8 pl-1.5 pr-2.5 rounded-xl flex items-center gap-2 border border-base-300/80 hover:border-primary/60"
        >
          <div class="avatar">
            <div class="w-7 h-7 rounded-lg bg-primary/15 text-primary flex items-center justify-center font-bold text-xs">
              <img
                v-if="authStore.user?.avatar"
                :src="authStore.userAvatar"
                :alt="authStore.userName"
                width="28"
                height="28"
                class="w-full h-full object-cover rounded-lg"
              />
              <User v-else class="w-4 h-4" aria-hidden="true" />
            </div>
          </div>
          <span class="text-xs font-semibold text-base-content hidden sm:inline max-w-[120px] truncate">
            {{ authStore.userName }}
          </span>
        </button>

        <ul
          tabindex="0"
          class="dropdown-content menu p-2 shadow-xl bg-base-100 rounded-2xl w-64 max-w-[calc(100vw-2rem)] border border-base-300 z-50 text-xs space-y-1 mt-2"
        >
          <li class="menu-title px-3 py-2 border-b border-base-200 mb-1">
            <div class="flex flex-col gap-0.5">
              <span class="font-bold text-sm text-base-content">{{ authStore.userName }}</span>
              <span class="text-[11px] text-base-content/70 truncate">{{ authStore.user?.email || 'admin@qomaruddin.com' }}</span>
              <div class="pt-1">
                <BaseBadge variant="primary" size="xs">
                  {{ authStore.userRoleLabel }}
                </BaseBadge>
              </div>
            </div>
          </li>

          <li>
            <button type="button" class="py-2 flex items-center gap-2" @click="handleGoToPortal">
              <Grid class="w-4 h-4 text-primary" aria-hidden="true" />
              <span>Pindah Modul (Portal)</span>
            </button>
          </li>

          <li>
            <button type="button" class="py-2 flex items-center gap-2" @click="handleGoToDesignSystem">
              <Palette class="w-4 h-4 text-secondary" aria-hidden="true" />
              <span>Prototype Design System</span>
            </button>
          </li>

          <li class="border-t border-base-200 my-1"></li>

          <li>
            <button type="button" class="py-2 text-error hover:bg-error/10 flex items-center gap-2 font-medium" @click="handleLogout">
              <LogOut class="w-4 h-4" aria-hidden="true" />
              <span>Keluar (Logout)</span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </header>
</template>

<style scoped>
@media (max-width: 639px) {
  .notification-dropdown-box {
    position: fixed !important;
    left: 0.75rem !important;
    right: 0.75rem !important;
    top: 4.25rem !important;
    width: auto !important;
    max-width: 24rem !important;
    margin-left: auto !important;
    margin-right: auto !important;
    inset-inline-end: auto !important;
  }
}
</style>
