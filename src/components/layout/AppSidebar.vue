<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import {
  LayoutDashboard,
  Users,
  Printer,
  BarChart3,
  FileCheck2,
  Globe,
  BookOpen,
  UserPlus,
  CircleDot,
  FileText,
  Layers,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Folder,
  PenSquare,
  ShieldCheck,
  GraduationCap,
  Award,
  CalendarCheck,
  Home,
  CheckCircle2,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()

// State for open submenu groups
const openSubmenus = ref({})

// Explicit icon dictionary mapping for optimal bundle size (tree-shaking friendly)
const iconMap = {
  LayoutDashboard,
  Users,
  Printer,
  BarChart3,
  FileCheck2,
  Globe,
  BookOpen,
  UserPlus,
  Layers,
  Folder,
  PenSquare,
  ShieldCheck,
  GraduationCap,
  Award,
  CalendarCheck,
  Home,
  CheckCircle2,
}

// Resolve Lucide icon component dynamically from string name
const resolveIcon = (iconName) => {
  if (!iconName) return CircleDot
  return iconMap[iconName] || FileText
}

// Active Module display info
const activeModuleName = computed(() => {
  if (appStore.activeModule?.name) return appStore.activeModule.name
  if (route.meta.module === 'BUKU_INDUK') return 'Buku Induk'
  if (route.meta.module === 'PENDAFTARAN') return 'Pendaftaran'
  return 'Sistem Pondok'
})

// Auto-expand submenu if current route matches child
const syncSubmenuState = () => {
  ;(appStore.sidebarMenus || []).forEach((menu) => {
    if (menu?.children && Array.isArray(menu.children) && menu.children.length > 0) {
      const hasActiveChild = menu.children.some((child) => route?.path === child?.path)
      if (hasActiveChild && menu.id) {
        openSubmenus.value[menu.id] = true
      }
    }
  })
}

// Toggle submenu dropdown accordion
const toggleSubmenu = (menuId) => {
  // If sidebar is collapsed, expanding a submenu should extend sidebar
  if (appStore.isSidebarCollapsed) {
    appStore.setSidebarCollapsed(false)
    openSubmenus.value[menuId] = true
    return
  }
  openSubmenus.value[menuId] = !openSubmenus.value[menuId]
}

// Check if a menu item is active
const isMenuActive = (menu) => {
  if (route.path === menu.path) return true
  if (menu.children && menu.children.length > 0) {
    return menu.children.some((child) => route.path === child.path)
  }
  return false
}

// Navigation handler that closes mobile drawer
const handleNavClick = () => {
  if (appStore.isMobileDrawerOpen) {
    appStore.closeMobileDrawer()
  }
}

// Handle window resize to auto-close mobile drawer on larger screens
const handleResize = () => {
  if (window.innerWidth >= 1024 && appStore.isMobileDrawerOpen) {
    appStore.closeMobileDrawer()
  }
}

// Ensure active menus are loaded if direct URL visit occurs
onMounted(async () => {
  window.addEventListener('resize', handleResize)
  if (appStore.sidebarMenus.length === 0) {
    const currentModuleCode = route.meta.module || (route.path.includes('pendaftaran') ? 'PENDAFTARAN' : 'BUKU_INDUK')
    if (!appStore.activeModule) {
      appStore.activeModule = {
        code: currentModuleCode,
        name: currentModuleCode === 'BUKU_INDUK' ? 'Modul Buku Induk' : 'Modul Pendaftaran',
      }
    }
    await appStore.loadMenusForActiveModule()
  }
  syncSubmenuState()
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

watch(
  () => route.path,
  () => {
    syncSubmenuState()
  }
)

watch(
  () => route.meta.module,
  async (newModule) => {
    if (newModule && appStore.activeModule?.code !== newModule) {
      appStore.activeModule = {
        code: newModule,
        name: newModule === 'BUKU_INDUK' ? 'Modul Buku Induk' : 'Modul Pendaftaran',
      }
      await appStore.loadMenusForActiveModule()
    }
    syncSubmenuState()
  }
)
</script>

<template>
  <div>
    <!-- Mobile Off-Canvas Backdrop -->
    <transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="appStore.isMobileDrawerOpen"
        class="fixed inset-0 z-40 bg-neutral/50 backdrop-blur-xs lg:hidden"
        @click="appStore.closeMobileDrawer"
      ></div>
    </transition>

    <!-- Sidebar Container -->
    <aside
      :class="[
        'fixed top-0 bottom-0 left-0 z-50 flex flex-col bg-base-100 border-r border-base-300 transition-all duration-300 ease-in-out',
        // Desktop width
        appStore.isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64',
        // Mobile visibility & sliding
        appStore.isMobileDrawerOpen
          ? 'translate-x-0 w-64 shadow-2xl'
          : '-translate-x-full lg:translate-x-0',
      ]"
    >
      <!-- Top Brand Header -->
      <div class="h-16 flex items-center justify-between px-4 border-b border-base-300 flex-shrink-0">
        <!-- Logo & Title -->
        <router-link
          to="/portal"
          class="flex items-center gap-3 overflow-hidden focus:outline-none"
          :title="activeModuleName"
          @click="handleNavClick"
        >
          <div class="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center flex-shrink-0 shadow-sm font-bold">
            <BookOpen class="w-5 h-5 text-white" />
          </div>

          <div
            v-if="!appStore.isSidebarCollapsed || appStore.isMobileDrawerOpen"
            class="flex flex-col overflow-hidden transition-opacity duration-200"
          >
            <span class="font-bold text-sm tracking-tight text-base-content truncate">
              SI Buku Induk
            </span>
            <span class="text-[11px] font-medium text-primary truncate">
              {{ activeModuleName }}
            </span>
          </div>
        </router-link>

        <!-- Mobile Close Button (X) -->
        <button
          type="button"
          class="btn btn-ghost btn-sm btn-circle lg:hidden text-base-content/70"
          @click="appStore.closeMobileDrawer"
        >
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Quick Switch to Portal Module Indicator (Extended mode only) -->
      <div
        v-if="!appStore.isSidebarCollapsed || appStore.isMobileDrawerOpen"
        class="px-4 py-3 bg-base-200/50 border-b border-base-300 flex items-center justify-between flex-shrink-0"
      >
        <div class="flex items-center gap-2 text-xs text-base-content/70 truncate">
          <Layers class="w-3.5 h-3.5 text-primary flex-shrink-0" />
          <span class="truncate font-medium">Modul Aktif</span>
        </div>
        <router-link
          to="/portal"
          class="btn btn-xs btn-ghost text-primary text-[11px] gap-1 px-1.5 h-6 min-h-6"
          @click="handleNavClick"
        >
          <ArrowLeft class="w-3 h-3" />
          Portal
        </router-link>
      </div>

      <!-- Center: Navigation Menu Items List -->
      <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 scrollbar-thin">
        <!-- Section Header: MENU UTAMA -->
        <div
          v-if="!appStore.isSidebarCollapsed || appStore.isMobileDrawerOpen"
          class="px-3 pt-1 pb-2 text-[10px] font-bold tracking-wider text-base-content/40 uppercase"
        >
          MENU UTAMA
        </div>

        <template v-for="menu in appStore.sidebarMenus" :key="menu.id">
          <!-- 1. Menu with Children (Accordion Submenu) -->
          <div v-if="menu.children && menu.children.length > 0" class="space-y-1">
            <!-- Parent Toggle Button (When Collapsed) -->
            <div
              v-if="appStore.isSidebarCollapsed && !appStore.isMobileDrawerOpen"
              class="tooltip tooltip-right w-full"
              :data-tip="menu.title"
            >
              <button
                type="button"
                :class="[
                  'w-full flex items-center justify-center p-3 rounded-xl transition-all duration-200',
                  isMenuActive(menu)
                    ? 'bg-primary !text-white shadow-sm'
                    : 'text-base-content/70 hover:bg-base-200 hover:text-base-content',
                ]"
                @click="toggleSubmenu(menu.id)"
              >
                <component
                  :is="resolveIcon(menu.icon)"
                  :class="['w-5 h-5 flex-shrink-0', isMenuActive(menu) ? '!text-white' : '']"
                />
              </button>
            </div>

            <!-- Parent Toggle Button (When Extended) -->
            <button
              v-else
              type="button"
              :class="[
                'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                isMenuActive(menu)
                  ? 'bg-primary/10 text-primary font-semibold dark:bg-base-200'
                  : 'text-base-content/75 hover:bg-base-200/70 hover:text-base-content',
              ]"
              @click="toggleSubmenu(menu.id)"
            >
              <div class="flex items-center gap-3 truncate">
                <component
                  :is="resolveIcon(menu.icon)"
                  :class="['w-5 h-5 flex-shrink-0', isMenuActive(menu) ? 'text-primary' : 'text-base-content/60']"
                />
                <span class="truncate">{{ menu.title }}</span>
              </div>
              <ChevronDown
                :class="[
                  'w-4 h-4 transition-transform duration-200 flex-shrink-0',
                  openSubmenus[menu.id] ? 'rotate-180 text-primary' : 'text-base-content/40',
                ]"
              />
            </button>

            <!-- Submenu Items (Extended mode with vertical guide divider) -->
            <div
              v-if="(!appStore.isSidebarCollapsed || appStore.isMobileDrawerOpen) && openSubmenus[menu.id]"
              class="ml-[22px] pl-3 py-1 my-0.5 space-y-1 border-l-2 border-base-300 dark:border-base-content/20 transition-all"
            >
              <router-link
                v-for="sub in menu.children"
                :key="sub.id"
                :to="sub.path"
                :class="[
                  'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors group',
                  route.path === sub.path
                    ? 'bg-primary !text-white font-semibold shadow-xs'
                    : 'text-base-content/75 hover:bg-base-200 hover:text-base-content',
                ]"
                @click="handleNavClick"
              >
                <component
                  :is="resolveIcon(sub.icon)"
                  :class="[
                    'w-4 h-4 flex-shrink-0 transition-colors',
                    route.path === sub.path ? '!text-white' : 'text-primary/75 group-hover:text-primary',
                  ]"
                />
                <span class="truncate" :class="{ '!text-white': route.path === sub.path }">{{ sub.title }}</span>
              </router-link>
            </div>
          </div>

          <!-- 2. Single Menu Item (No Children) -->
          <div v-else>
            <!-- Collapsed Tooltip Mode -->
            <div
              v-if="appStore.isSidebarCollapsed && !appStore.isMobileDrawerOpen"
              class="tooltip tooltip-right w-full"
              :data-tip="menu.title"
            >
              <router-link
                :to="menu.path"
                :class="[
                  'w-full flex items-center justify-center p-3 rounded-xl transition-all duration-200',
                  route.path === menu.path
                    ? 'bg-primary !text-white shadow-sm'
                    : 'text-base-content/70 hover:bg-base-200 hover:text-base-content',
                ]"
                @click="handleNavClick"
              >
                <component
                  :is="resolveIcon(menu.icon)"
                  :class="['w-5 h-5 flex-shrink-0', route.path === menu.path ? '!text-white' : '']"
                />
              </router-link>
            </div>

            <!-- Extended Mode Link -->
            <router-link
              v-else
              :to="menu.path"
              :class="[
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                route.path === menu.path
                  ? 'bg-primary !text-white shadow-sm font-semibold'
                  : 'text-base-content/75 hover:bg-base-200 hover:text-base-content',
              ]"
              @click="handleNavClick"
            >
              <component
                :is="resolveIcon(menu.icon)"
                :class="[
                  'w-5 h-5 flex-shrink-0',
                  route.path === menu.path ? '!text-white' : 'text-base-content/60',
                ]"
              />
              <span class="truncate" :class="{ '!text-white': route.path === menu.path }">{{ menu.title }}</span>
            </router-link>
          </div>
        </template>
      </nav>
    </aside>
  </div>
</template>
