<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import { BaseCard, BaseInput, BaseButton, BaseBadge } from '@/components/base'
import {
  BookOpen,
  LogIn,
  Sun,
  Moon,
  ArrowLeft,
  KeyRound,
  User,
  ShieldCheck,
  AlertCircle,
  Sparkles,
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const appStore = useAppStore()

const form = ref({
  username: 'admin',
  password: 'admin123',
})

const errorMessage = ref('')
const loading = ref(false)

// Session expired notification check
if (route.query.sessionExpired) {
  errorMessage.value = 'Sesi Anda telah berakhir. Silakan login kembali.'
}

const handleLogin = async () => {
  errorMessage.value = ''

  if (!form.value.username || !form.value.password) {
    errorMessage.value = 'Username dan kata sandi wajib diisi.'
    return
  }

  loading.value = true
  try {
    await authStore.login({
      username: form.value.username,
      password: form.value.password,
    })

    const redirectPath = getSafeRedirect(route.query.redirect)
    router.push(redirectPath)
  } catch (err) {
    errorMessage.value = err.message || 'Login gagal. Periksa username dan password.'
  } finally {
    loading.value = false
  }
}

const getSafeRedirect = (redirect) => {
  if (typeof redirect !== 'string') return '/portal'
  // Disallow non-relative paths, protocol-relative (//), or external schemes
  if (!redirect.startsWith('/') || redirect.startsWith('//') || redirect.includes('://')) {
    return '/portal'
  }
  // Prevent redirect loop back to login
  if (redirect.startsWith('/login')) {
    return '/portal'
  }
  return redirect
}

const fillDemoAccount = () => {
  form.value.username = 'admin'
  form.value.password = 'admin123'
  errorMessage.value = ''
}
</script>

<template>
  <div class="min-h-screen bg-base-200 text-base-content flex flex-col justify-between p-4 sm:p-6 relative">
    <!-- Top Action Bar (Back to Landing Page & Theme Switcher) -->
    <header class="w-full max-w-6xl mx-auto flex items-center justify-between">
      <BaseButton
        variant="ghost"
        size="sm"
        @click="router.push('/pendaftaran')"
      >
        <template #icon-left>
          <ArrowLeft class="w-4 h-4" />
        </template>
        Landing Page
      </BaseButton>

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
        <span class="capitalize hidden sm:inline">{{ appStore.theme }}</span>
      </BaseButton>
    </header>

    <!-- Center Login Card Box -->
    <main class="w-full max-w-md mx-auto my-auto py-8">
      <div class="text-center mb-6 space-y-2">
        <div class="w-16 h-16 rounded-2xl bg-white p-2 shadow-sm border border-base-200 flex items-center justify-center mx-auto overflow-hidden">
          <img
            src="/images/Logo_Qomaruddin.png"
            alt="Logo Pondok Pesantren Qomaruddin"
            class="w-full h-full object-contain"
          />
        </div>
        <h1 class="text-2xl font-extrabold text-base-content tracking-tight">
          Masuk ke Sistem
        </h1>
        <p class="text-xs text-base-content/65">
          Portal Buku Induk & Administrasi Pondok Pesantren
        </p>
      </div>

      <BaseCard>
        <form class="space-y-4" @submit.prevent="handleLogin">
          <!-- Error Alert Banner -->
          <div
            v-if="errorMessage"
            class="p-3 bg-error/10 border border-error/20 rounded-xl text-error text-xs flex items-center gap-2"
          >
            <AlertCircle class="w-4 h-4 flex-shrink-0" />
            <span>{{ errorMessage }}</span>
          </div>

          <!-- Username Input -->
          <BaseInput
            v-model="form.username"
            label="Username atau Email"
            placeholder="Ketik username Anda..."
            required
          >
            <template #icon-left>
              <User class="w-4 h-4" />
            </template>
          </BaseInput>

          <!-- Password Input -->
          <BaseInput
            v-model="form.password"
            type="password"
            label="Kata Sandi (Password)"
            placeholder="••••••••"
            required
          >
            <template #icon-left>
              <KeyRound class="w-4 h-4" />
            </template>
          </BaseInput>

          <!-- Submit Button -->
          <div class="pt-2">
            <BaseButton
              type="submit"
              variant="primary"
              block
              size="md"
              :loading="loading"
            >
              <template #icon-left>
                <LogIn class="w-4 h-4" />
              </template>
              Masuk Sekarang
            </BaseButton>
          </div>
        </form>

        <!-- Demo Credentials Helper -->
        <div class="mt-6 pt-4 border-t border-base-200">
          <div class="flex items-center justify-between text-xs text-base-content/70 mb-2">
            <span class="font-semibold flex items-center gap-1">
              <ShieldCheck class="w-3.5 h-3.5 text-primary" />
              Akun Uji Coba (Demo):
            </span>
            <button
              type="button"
              class="text-primary hover:underline font-bold text-[11px]"
              @click="fillDemoAccount"
            >
              Isi Otomatis
            </button>
          </div>
          <div class="p-2.5 bg-base-200/80 rounded-xl text-[11px] font-mono text-base-content/80 space-y-0.5">
            <p>Username: <strong class="text-base-content">admin</strong></p>
            <p>Password: <strong class="text-base-content">admin123</strong></p>
            <p class="text-[10px] text-base-content/50 pt-1">Role: Superadmin IT - Admin Utama (Abdullah Syauqillah, S.Kom.)</p>
          </div>
        </div>
      </BaseCard>

      <!-- Design System Link for Developer Testing -->
      <div class="text-center mt-4">
        <router-link
          to="/design-system"
          class="inline-flex items-center gap-1.5 text-xs text-base-content/60 hover:text-primary transition-colors"
        >
          <Sparkles class="w-3.5 h-3.5" />
          Lihat Katalog Prototype Design System
        </router-link>
      </div>
    </main>

    <!-- Simple Footer -->
    <footer class="text-center text-xs text-base-content/50 py-2">
      &copy; {{ new Date().getFullYear() }} Sistem Informasi Pondok Pesantren.
    </footer>
  </div>
</template>
