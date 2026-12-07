<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import { portalService } from '@/services/portalService'
import { BaseCard, BaseButton, BaseBadge } from '@/components/base'
import {
  BookOpen,
  UserPlus,
  CalendarCheck,
  Wallet,
  Sparkles,
  ArrowRight,
  LogOut,
  Sun,
  Moon,
  Layers,
  User,
  ShieldCheck,
  Globe,
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const appStore = useAppStore()

const modules = ref([])
const loading = ref(true)
const selectingModuleId = ref(null)

const fetchModules = async () => {
  loading.value = true
  try {
    const role = authStore.userRole
    const res = await portalService.getModules(role)
    modules.value = res.data || []
  } catch (err) {
    console.error('Gagal memuat modul:', err)
  } finally {
    loading.value = false
  }
}

const handleSelectModule = async (mod) => {
  if (!mod?.id) return
  selectingModuleId.value = mod.id
  try {
    await appStore.selectModule(mod)
    if (mod.route) {
      router.push(mod.route)
    }
  } catch (err) {
    console.error('Gagal mengaktifkan modul:', err)
  } finally {
    selectingModuleId.value = null
  }
}

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  appStore.initTheme()
  fetchModules()
})
</script>

<template>
  <div class="min-h-screen bg-base-200 text-base-content flex flex-col">
    <!-- Portal Sticky Header -->
    <header class="sticky top-0 z-30 bg-base-100/90 backdrop-blur-md border-b border-base-300 px-3 sm:px-8 py-3 transition-colors">
      <div class="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <!-- Logo & Title -->
        <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white p-1 shadow-xs border border-base-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img
              src="/images/Logo_Qomaruddin.png"
              alt="Logo Pondok Pesantren Qomaruddin"
              class="w-full h-full object-contain"
            />
          </div>
          <div class="min-w-0">
            <h1 class="font-bold text-sm sm:text-base text-base-content leading-tight truncate">
              Portal Modul Terpadu
            </h1>
            <p class="text-[11px] text-base-content/60 truncate">
              Pondok Pesantren Qomaruddin Bungah Gresik
            </p>
          </div>
        </div>

        <!-- Right User Actions & Theme Toggle -->
        <div class="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
          <!-- Theme Toggle -->
          <BaseButton
            variant="ghost"
            size="sm"
            class="min-h-[44px] min-w-[44px] sm:min-h-8 sm:min-w-8"
            aria-label="Toggle tema tampilan"
            @click="appStore.toggleTheme"
          >
            <template #icon-left>
              <Sun v-if="appStore.isDark" class="w-4 h-4 text-warning" />
              <Moon v-else class="w-4 h-4 text-secondary" />
            </template>
          </BaseButton>

          <!-- User Profile Dropdown -->
          <div class="dropdown dropdown-end">
            <label
              tabindex="0"
              role="button"
              class="btn btn-ghost btn-sm min-h-[44px] sm:min-h-8 pl-1.5 pr-2 sm:pr-2.5 rounded-full flex items-center gap-2 border border-base-300"
            >
              <div class="avatar">
                <div class="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                  <img
                    v-if="authStore.user?.avatar"
                    :src="authStore.userAvatar"
                    :alt="authStore.userName"
                    class="w-full h-full object-cover rounded-full"
                  />
                  <User v-else class="w-4 h-4" />
                </div>
              </div>
              <span class="text-xs font-semibold text-base-content hidden sm:inline max-w-[140px] truncate">
                {{ authStore.userName }}
              </span>
            </label>

            <div
              tabindex="0"
              class="dropdown-content portal-profile-dropdown p-2 shadow-2xl bg-base-100 rounded-2xl w-72 max-w-[calc(100vw-1.5rem)] border border-base-300 z-50 text-xs mt-2 overflow-hidden"
            >
              <div class="px-3 py-2.5 border-b border-base-200 mb-1.5 min-w-0">
                <div class="flex flex-col gap-1 min-w-0">
                  <span class="font-bold text-sm text-base-content break-words leading-snug">
                    {{ authStore.userName }}
                  </span>
                  <span class="text-[11px] text-base-content/65 truncate block w-full" :title="authStore.user?.email">
                    {{ authStore.user?.email }}
                  </span>
                  <div class="pt-1">
                    <BaseBadge variant="primary" size="xs" class="max-w-full">
                      <span class="truncate">{{ authStore.userRoleLabel }}</span>
                    </BaseBadge>
                  </div>
                </div>
              </div>

              <div class="space-y-1">
                <router-link
                  to="/pendaftaran"
                  class="flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl hover:bg-base-200 text-base-content font-medium transition-colors"
                >
                  <Globe class="w-4 h-4 text-secondary shrink-0" />
                  <span class="truncate">Lihat Landing Page Publik</span>
                </router-link>

                <router-link
                  to="/design-system"
                  class="flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl hover:bg-base-200 text-base-content font-medium transition-colors"
                >
                  <Sparkles class="w-4 h-4 text-accent shrink-0" />
                  <span class="truncate">Prototype Design System</span>
                </router-link>

                <div class="border-t border-base-200 my-1.5"></div>

                <button
                  type="button"
                  class="w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl text-error hover:bg-error/10 font-medium transition-colors text-left"
                  @click="handleLogout"
                >
                  <LogOut class="w-4 h-4 shrink-0" />
                  <span>Keluar (Logout)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Portal Body -->
    <main class="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      <!-- Greeting Banner Card -->
      <BaseCard>
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="space-y-1 min-w-0 flex-1">
            <h2 class="text-lg sm:text-2xl font-extrabold text-base-content break-words leading-snug">
              Selamat Datang, {{ authStore.userName }}!
            </h2>
            <p class="text-xs sm:text-sm text-base-content/70">
              Silakan pilih modul kerja di bawah ini untuk memulai pengelolaan data pesantren.
            </p>
          </div>

          <div class="flex items-center gap-2.5 bg-base-200/80 px-3.5 py-2.5 rounded-xl border border-base-300 text-xs w-full sm:w-auto max-w-full min-w-0 shrink-0">
            <ShieldCheck class="w-4 h-4 text-primary flex-shrink-0" />
            <div class="min-w-0">
              <span class="text-base-content/60 block text-[10px]">Akses Aktif:</span>
              <span class="font-bold text-base-content block truncate">{{ authStore.userRoleLabel }}</span>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Modules Grid -->
      <section class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-base sm:text-lg font-bold text-base-content flex items-center gap-2">
            <Layers class="w-5 h-5 text-primary shrink-0" />
            <span>Modul yang Tersedia</span>
          </h3>
          <span class="text-xs text-base-content/60 whitespace-nowrap">
            {{ modules.length }} Modul Terdaftar
          </span>
        </div>

        <!-- Loading Skeleton -->
        <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <div v-for="n in 3" :key="'skel-' + n" class="card bg-base-100 border border-base-300 p-5 sm:p-6 rounded-2xl shadow-sm animate-pulse space-y-4">
            <div class="w-12 h-12 bg-base-300 rounded-xl"></div>
            <div class="h-5 bg-base-300 rounded w-1/2"></div>
            <div class="h-14 bg-base-300 rounded"></div>
            <div class="h-9 bg-base-300 rounded w-full"></div>
          </div>
        </div>

        <!-- Module Cards Grid -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <!-- Dynamic Module Cards from API -->
          <BaseCard
            v-for="mod in modules"
            :key="mod.id"
            :title="mod.name"
            hoverable
            class="h-full flex flex-col justify-between"
            @click="handleSelectModule(mod)"
          >
            <!-- Badge in Header Slot -->
            <template #header-action>
              <BaseBadge
                :variant="
                  mod.code === 'BUKU_INDUK'
                    ? 'primary'
                    : mod.code === 'ABSENSI'
                    ? 'accent'
                    : mod.code === 'PEMBAYARAN'
                    ? 'success'
                    : 'secondary'
                "
                size="sm"
              >
                {{ mod.badge }}
              </BaseBadge>
            </template>

            <!-- Card Body Content -->
            <div class="space-y-4 flex-1">
              <div
                class="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg"
                :class="
                  mod.code === 'BUKU_INDUK'
                    ? 'bg-primary/10 text-primary'
                    : mod.code === 'ABSENSI'
                    ? 'bg-accent/10 text-accent'
                    : mod.code === 'PEMBAYARAN'
                    ? 'bg-success/10 text-success'
                    : 'bg-secondary/10 text-secondary'
                "
              >
                <BookOpen v-if="mod.icon === 'BookOpen'" class="w-6 h-6" />
                <UserPlus v-else-if="mod.icon === 'UserPlus'" class="w-6 h-6" />
                <CalendarCheck v-else-if="mod.icon === 'CalendarCheck'" class="w-6 h-6" />
                <Wallet v-else-if="mod.icon === 'Wallet'" class="w-6 h-6" />
                <Layers v-else class="w-6 h-6" />
              </div>

              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                {{ mod.description }}
              </p>
            </div>

            <!-- Footer Action Slot -->
            <template #footer>
              <BaseButton
                variant="primary"
                size="sm"
                block
                :loading="selectingModuleId === mod.id"
                @click.stop="handleSelectModule(mod)"
              >
                <template #icon-right>
                  <ArrowRight class="w-4 h-4" />
                </template>
                Buka Modul
              </BaseButton>
            </template>
          </BaseCard>

          <!-- 3. Prototype Design System Shortcut Card -->
          <BaseCard
            title="Prototype Design System"
            hoverable
            class="h-full flex flex-col justify-between border-dashed border-primary/40"
            @click="router.push('/design-system')"
          >
            <template #header-action>
              <BaseBadge variant="accent" size="sm">Developer</BaseBadge>
            </template>

            <div class="space-y-4 flex-1">
              <div class="w-12 h-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center font-bold text-lg">
                <Sparkles class="w-6 h-6" />
              </div>

              <p class="text-xs sm:text-sm text-base-content/75 leading-relaxed">
                Katalog interaktif komponen antarmuka, warna semantik daisyUI, variasi Base Components, serta pengujian state UI.
              </p>
            </div>

            <template #footer>
              <BaseButton
                variant="outline"
                size="sm"
                block
                @click.stop="router.push('/design-system')"
              >
                <template #icon-right>
                  <ArrowRight class="w-4 h-4" />
                </template>
                Buka Katalog UI
              </BaseButton>
            </template>
          </BaseCard>
        </div>
      </section>
    </main>

    <!-- Portal Footer -->
    <footer class="py-4 px-6 text-center text-xs text-base-content/50 border-t border-base-300">
      <p>&copy; {{ new Date().getFullYear() }} Sistem Informasi Buku Induk & PSB &bull; Pondok Pesantren Qomaruddin.</p>
    </footer>
  </div>
</template>

<style scoped>
@media (max-width: 639px) {
  .portal-profile-dropdown {
    position: fixed !important;
    right: 0.75rem !important;
    left: 0.75rem !important;
    top: 4.25rem !important;
    width: auto !important;
    max-width: 22rem !important;
    margin-left: auto !important;
  }
}
</style>
