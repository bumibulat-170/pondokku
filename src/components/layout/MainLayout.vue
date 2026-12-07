<script setup>
import { computed } from 'vue'
import { useAppStore } from '@/stores/appStore'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'

const appStore = useAppStore()

// Main content left padding based on desktop sidebar collapsed state
const mainContentPaddingClass = computed(() => {
  return appStore.isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
})
</script>

<template>
  <div class="min-h-screen bg-base-200 text-base-content flex flex-col">
    <!-- 1. Dynamic Sidebar -->
    <AppSidebar />

    <!-- 2. Main Content Wrapper with Dynamic Padding -->
    <div
      :class="[
        'flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out',
        mainContentPaddingClass,
      ]"
    >
      <!-- Sticky Header -->
      <AppHeader />

      <!-- Main Router View Area -->
      <main class="flex-1 min-w-0 p-3.5 sm:p-5 lg:p-6 xl:p-8 w-full max-w-[1600px] mx-auto">
        <router-view v-slot="{ Component }">
          <transition
            name="page-fade"
            mode="out-in"
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-1"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-1"
          >
            <component :is="Component" />
          </transition>
        </router-view>
      </main>

      <!-- Minimalist App Footer -->
      <footer class="py-4 px-6 text-center text-xs text-base-content/50 border-t border-base-300">
        <p>Sistem Informasi Buku Induk & Pendaftaran &bull; Pondok Pesantren Qomaruddin &copy; {{ new Date().getFullYear() }}. All rights reserved.</p>
      </footer>
    </div>
  </div>
</template>

