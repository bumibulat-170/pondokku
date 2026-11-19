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
    <header class="sticky top-0 z-30 bg-base-100/90 backdrop-blur-md border-b border-base-300 px-4 sm:px-8 py-3.5 transition-colors">
      <div class="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <!-- Logo & Title -->
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-white p-1 shadow-xs border border-base-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img
              src="/images/Logo_Qomaruddin.png"
              alt="Logo Pondok Pesantren Qomaruddin"
              class="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 class="font-bold text-sm sm:text-base text-base-content leading-tight">
              Portal Modul Terpadu
            </h1>
            <p class="text-[11px] text-base-content/60">
              Pondok Pesantren Qomaruddin Bungah Gresik
            </p>
          </div>
        </div>

        <!-- Right User Actions & Theme Toggle -->
        <div class="flex items-center gap-2 sm:gap-3">
          <!-- Theme Toggle -->
          <BaseButton
            variant="ghost"
            size="sm"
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
              class="btn btn-ghost btn-sm pl-1 pr-2.5 rounded-full flex items-center gap-2 border border-base-300"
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
              <span class="text-xs font-semibold text-base-content hidden sm:inline max-w-[120px] truncate">
                {{ authStore.userName }}
              </span>
            </label>

            <ul
              tabindex="0"
              class="dropdown-content menu p-2 shadow-2xl bg-base-100 rounded-2xl w-60 max-w-[calc(100vw-2rem)] border border-base-300 z-50 text-xs space-y-1 mt-2"
            >
              <li class="menu-title px-3 py-2 border-b border-base-200 mb-1">
                <div class="flex flex-col gap-0.5">
                  <span class="font-bold text-sm text-base-content">{{ authStore.userName }}</span>
                  <span class="text-[11px] text-base-content/60 truncate">{{ authStore.user?.email }}</span>
                  <div class="pt-1">
                    <BaseBadge variant="primary" size="xs">
                      {{ authStore.userRoleLabel }}
                    </BaseBadge>
                  </div>
                </div>
              </li>

              <li>
                <router-link to="/pendaftaran" class="py-2 flex items-center gap-2">
                  <Globe class="w-4 h-4 text-secondary" />
                  <span>Lihat Landing Page Publik</span>
                </router-link>
              </li>

              <li>
                <router-link to="/design-system" class="py-2 flex items-center gap-2">
                  <Sparkles class="w-4 h-4 text-accent" />
                  <span>Prototype Design System</span>
                </router-link>
              </li>

              <div class="divider my-1"></div>

              <li>
                <a @click="handleLogout" class="py-2 text-error hover:bg-error/10 flex items-center gap-2 font-medium">
                  <LogOut class="w-4 h-4" />
                  <span>Keluar (Logout)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Portal Body -->
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 space-y-8">
      <!-- Greeting Banner Card -->
      <BaseCard>
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="space-y-1">
            <h2 class="text-xl sm:text-2xl font-extrabold text-base-content flex items-center gap-2">
              Selamat Datang, {{ authStore.userName }}!
            </h2>
            <p class="text-xs sm:text-sm text-base-content/70">
              Silakan pilih modul kerja di bawah ini untuk memulai pengelolaan data pesantren.
            </p>
          </div>

          <div class="flex items-center gap-2 bg-base-200/80 px-3 py-2 rounded-xl border border-base-300 text-xs">
            <ShieldCheck class="w-4 h-4 text-primary flex-shrink-0" />
            <div>
              <span class="text-base-content/60 block text-[10px]">Akses Aktif:</span>
              <span class="font-bold text-base-content">{{ authStore.userRoleLabel }}</span>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Modules Grid -->
      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base sm:text-lg font-bold text-base-content flex items-center gap-2">
            <Layers class="w-5 h-5 text-primary" />
            Modul yang Tersedia
          </h3>
          <span class="text-xs text-base-content/60">
            {{ modules.length }} Modul Terdaftar
          </span>
        </div>

        <!-- Loading Skeleton -->
        <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="n in 3" :key="'skel-' + n" class="card bg-base-100 border border-base-300 p-6 rounded-2xl shadow-sm animate-pulse space-y-4">
            <div class="w-12 h-12 bg-base-300 rounded-xl"></div>
            <div class="h-5 bg-base-300 rounded w-1/2"></div>
            <div class="h-14 bg-base-300 rounded"></div>
            <div class="h-9 bg-base-300 rounded w-full"></div>
          </div>
        </div>

        <!-- Module Cards Grid -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
