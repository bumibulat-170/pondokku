<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronRight, Home } from 'lucide-vue-next'

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
    // Each item: { label: String, to?: String | Object, icon?: any }
  },
})

const route = useRoute()

// Auto-derive breadcrumb items from route matched if items prop is empty
const breadcrumbItems = computed(() => {
  if (props.items && props.items.length > 0) {
    return props.items
  }

  // Fallback: derive from matched route records
  if (!route || !route.matched) return []

  const matched = route.matched.filter((r) => r.meta && r.meta.title)
  return matched.map((record, index) => {
    const isLast = index === matched.length - 1
    return {
      label: record.meta.title,
      to: isLast ? null : record.path,
    }
  })
})
</script>

<template>
  <nav class="breadcrumbs text-xs sm:text-sm py-1" aria-label="Breadcrumb">
    <ul class="flex items-center gap-1.5 flex-wrap">
      <!-- Home Icon / First Link -->
      <li>
        <router-link
          to="/portal"
          class="inline-flex items-center gap-1 text-base-content/60 hover:text-primary transition-colors"
        >
          <Home class="w-3.5 h-3.5" />
          <span class="hidden sm:inline">Portal</span>
        </router-link>
      </li>

      <!-- Dynamic Items -->
      <li v-for="(item, index) in breadcrumbItems" :key="index" class="flex items-center gap-1.5">
        <ChevronRight class="w-3.5 h-3.5 text-base-content/40" />

        <!-- Link if `to` is provided and not current page -->
        <router-link
          v-if="item.to && index < breadcrumbItems.length - 1"
          :to="item.to"
          class="inline-flex items-center gap-1 text-base-content/70 hover:text-primary transition-colors font-medium"
        >
          <component :is="item.icon" v-if="item.icon" class="w-3.5 h-3.5" />
          <span>{{ item.label }}</span>
        </router-link>

        <!-- Active Page (Text only) -->
        <span
          v-else
          class="inline-flex items-center gap-1 text-base-content font-semibold"
          aria-current="page"
        >
          <component :is="item.icon" v-if="item.icon" class="w-3.5 h-3.5" />
          <span>{{ item.label }}</span>
        </span>
      </li>
    </ul>
  </nav>
</template>

