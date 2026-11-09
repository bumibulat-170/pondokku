<script setup>
import { ref, onErrorCaptured, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/appStore'
import { AlertTriangle, RefreshCw, Home } from 'lucide-vue-next'

const appStore = useAppStore()
const router = useRouter()

const capturedError = ref(null)
const errorInfo = ref('')

// Error boundary captures errors from any descendant component
onErrorCaptured((err, instance, info) => {
  console.error('[App Error Boundary Caught]:', err, info)
  capturedError.value = err
  errorInfo.value = info || ''
  // Return false to prevent error from bubbling further
  return false
})

const handleResetError = () => {
  capturedError.value = null
  errorInfo.value = ''
}

const handleReloadPage = () => {
  window.location.reload()
}

const handleGoHome = () => {
  capturedError.value = null
  router.push('/')
}

onMounted(() => {
  appStore.initTheme()
})
</script>

<template>
  <div id="app-root" class="min-h-screen bg-base-200 text-base-content font-sans antialiased">
    <!-- Error Boundary Fallback View -->
    <div
      v-if="capturedError"
      class="min-h-screen flex items-center justify-center p-4 sm:p-6"
    >
      <div class="max-w-lg w-full bg-base-100 border border-base-300 rounded-3xl p-6 sm:p-8 shadow-xl text-center space-y-5">
        <div class="w-16 h-16 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
          <AlertTriangle class="w-8 h-8" />
        </div>

        <div class="space-y-2">
          <h2 class="text-xl sm:text-2xl font-bold text-base-content tracking-tight">
            Terjadi Kendala Memuat Modul
          </h2>
          <p class="text-sm text-base-content/70 leading-relaxed">
            Sistem mendeteksi kendala rendering komponen secara aman. Data Anda tetap terlindungi dan sesi tetap aktif.
          </p>
        </div>

        <div
          v-if="capturedError"
          class="p-3 bg-base-200/70 border border-base-300 rounded-xl text-left text-xs font-mono text-base-content/80 overflow-x-auto max-h-32"
        >
          <span class="text-error font-semibold">Detail:</span> {{ capturedError.message || capturedError }}
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors shadow-sm"
            @click="handleReloadPage"
          >
            <RefreshCw class="w-4 h-4" />
            <span>Muat Ulang Halaman</span>
          </button>

          <button
            type="button"
            class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-base-200 hover:bg-base-300 text-base-content font-semibold text-sm transition-colors border border-base-300"
            @click="handleGoHome"
          >
            <Home class="w-4 h-4" />
            <span>Ke Beranda</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Normal Application View -->
    <RouterView v-else />
  </div>
</template>
