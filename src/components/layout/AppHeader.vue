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

const currentPageTitle = computed(() => {
  return route.meta?.title || appStore.activeModule?.name || 'Sistem Informasi Pondok'
})

const closeActiveDropdown = () => {
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur()
  }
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
    <!-- Left Section: Sidebar Toggle & Clean Page Context -->
    <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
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

      <div class="flex items-center gap-2 min-w-0 pl-0.5 lg:pl-2 lg:border-l lg:border-base-300">
        <span
          v-if="appStore.activeModule?.name"
          class="hidden sm:inline-block text-xs font-semibold text-primary whitespace-nowrap"
        >
          {{ appStore.activeModule.name }}
        </span>
        <span v-if="appStore.activeModule?.name" class="hidden sm:inline-block text-base-content/30 text-xs">/</span>
        <span class="text-xs sm:text-sm font-bold text-base-content truncate">
          {{ currentPageTitle }}
        </span>
      </div>
    </div>

    <!-- Right Section: Date, Theme, Notifications, User Profile -->
    <div class="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
      <div class="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-base-200/80 border border-base-300 text-xs font-medium text-base-content/80">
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

        <div
          tabindex="0"
          class="dropdown-content profile-dropdown-box p-2 shadow-xl bg-base-100 rounded-2xl w-72 max-w-[calc(100vw-1.5rem)] border border-base-300 z-50 text-xs mt-2 overflow-hidden"
        >
          <div class="px-3 py-2.5 border-b border-base-200 mb-1.5 min-w-0">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="font-bold text-sm text-base-content break-words leading-snug">{{ authStore.userName }}</span>
              <span class="text-[11px] text-base-content/70 truncate block w-full" :title="authStore.user?.email || 'admin@qomaruddin.com'">
                {{ authStore.user?.email || 'admin@qomaruddin.com' }}
              </span>
              <div class="pt-1">
                <BaseBadge variant="primary" size="xs" class="max-w-full">
                  <span class="truncate">{{ authStore.userRoleLabel }}</span>
                </BaseBadge>
              </div>
            </div>
          </div>

          <div class="space-y-1">
            <button
              type="button"
              class="w-full px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl hover:bg-base-200 text-base-content font-medium flex items-center gap-2.5 text-left transition-colors"
              @click="handleGoToPortal"
            >
              <Grid class="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span class="truncate">Pindah Modul (Portal)</span>
            </button>

            <button
              type="button"
              class="w-full px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl hover:bg-base-200 text-base-content font-medium flex items-center gap-2.5 text-left transition-colors"
              @click="handleGoToDesignSystem"
            >
              <Palette class="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
              <span class="truncate">Prototype Design System</span>
            </button>

            <div class="border-t border-base-200 my-1.5"></div>

            <button
              type="button"
              class="w-full px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl text-error hover:bg-error/10 flex items-center gap-2.5 font-medium text-left transition-colors"
              @click="handleLogout"
            >
              <LogOut class="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Keluar (Logout)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
@media (max-width: 639px) {
  .notification-dropdown-box,
  .profile-dropdown-box {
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
