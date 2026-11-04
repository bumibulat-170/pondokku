<script setup>
import { onMounted } from 'vue'
import { useAppStore } from '@/stores/appStore'

const appStore = useAppStore()

onMounted(() => {
  appStore.initTheme()
})
</script>

<template>
  <div id="app-root" class="min-h-screen bg-base-200 text-base-content font-sans">
    <RouterView />
  </div>
</template>

