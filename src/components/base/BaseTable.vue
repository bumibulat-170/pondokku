<script setup>
import { ref, computed, watch } from 'vue'
import { Search, ChevronLeft, ChevronRight, Inbox } from 'lucide-vue-next'

const props = defineProps({
  columns: {
    type: Array,
    required: true,
    // [{ key: 'id', label: 'ID', class?: 'text-center', sortable?: boolean }]
  },
  items: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  emptyText: {
    type: String,
    default: 'Tidak ada data ditemukan',
  },
  searchable: {
    type: Boolean,
    default: false,
  },
  searchPlaceholder: {
    type: String,
    default: 'Cari data...',
  },
  paginated: {
    type: Boolean,
    default: false,
  },
  pageSize: {
    type: Number,
    default: 10,
  },
  pageSizeOptions: {
    type: Array,
    default: () => [5, 10, 20, 50],
  },
  skeletonRows: {
    type: Number,
    default: 5,
  },
})

// Search state
const searchQuery = ref('')

// Pagination state
const currentPage = ref(1)
const perPage = ref(props.pageSize)

// Reset or clamp pagination on items, search, or perPage change
watch(
  () => [props.items, searchQuery.value, perPage.value],
  () => {
    currentPage.value = 1
  }
)

// Filtered items (client-side search if searchable is true)
const filteredItems = computed(() => {
  if (!props.searchable || !searchQuery.value.trim()) {
    return props.items
  }

  const q = searchQuery.value.toLowerCase().trim()
  return props.items.filter((item) =>
    Object.values(item).some((val) =>
      val !== null && val !== undefined && String(val).toLowerCase().includes(q)
    )
  )
})

// Total pages computation
const totalPages = computed(() => {
  if (!props.paginated || perPage.value <= 0) return 1
  return Math.ceil(filteredItems.value.length / perPage.value) || 1
})

// Paginated items
const displayItems = computed(() => {
  if (!props.paginated) {
    return filteredItems.value
  }
  const start = (currentPage.value - 1) * perPage.value
  return filteredItems.value.slice(start, start + perPage.value)
})

const visiblePages = computed(() => {
  const total = totalPages.value
  const current = currentPage.value

  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1)
  }

  const pages = [1]
  let start = Math.max(2, current - 1)
  let end = Math.min(total - 1, current + 1)

  if (current <= 3) {
    start = 2
    end = 4
  } else if (current >= total - 2) {
    start = total - 3
    end = total - 1
  }

  if (start > 2) pages.push('ellipsis-left')
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < total - 1) pages.push('ellipsis-right')
  pages.push(total)

  return pages
})

const goToPage = (page) => {
  if (typeof page === 'number' && page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}
</script>

<template>
  <div class="w-full min-w-0 flex flex-col gap-3">
    <!-- Top Bar: Search & Toolbar Slots -->
    <div
      v-if="searchable || $slots.toolbar"
      class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 min-w-0"
    >
      <!-- Search Input -->
      <div v-if="searchable" class="relative w-full sm:max-w-sm min-w-0">
        <Search class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="searchPlaceholder"
          class="input input-bordered input-sm w-full pl-9 rounded-lg"
        />
      </div>

      <!-- Extra Toolbar Slot (e.g. Export, Filter Dropdown) -->
      <div v-if="$slots.toolbar" class="flex flex-wrap items-center gap-2 self-end sm:self-auto">
        <slot name="toolbar" />
      </div>
    </div>

    <!-- Table Container -->
    <div class="w-full max-w-full overflow-x-auto rounded-xl border border-base-300 bg-base-100 shadow-sm">
      <table class="table table-zebra w-full min-w-max text-sm">
        <!-- Table Header -->
        <thead class="bg-base-200/90 text-base-content text-xs uppercase tracking-wider font-bold border-b border-base-300">
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              :class="['py-3.5 px-4 whitespace-nowrap', col.class || '']"
            >
              {{ col.label }}
            </th>
            <th v-if="$slots.actions" class="py-3.5 px-4 text-center whitespace-nowrap w-px">
              Aksi
            </th>
          </tr>
        </thead>

        <!-- Table Body -->
        <tbody>
          <!-- Loading State (Skeleton) -->
          <template v-if="loading">
            <tr v-for="n in skeletonRows" :key="'skel-' + n" class="animate-pulse">
              <td v-for="col in columns" :key="'col-skel-' + col.key" class="py-3 px-4">
                <div class="h-4 bg-base-300 rounded w-3/4"></div>
              </td>
              <td v-if="$slots.actions" class="py-3 px-4 text-right">
                <div class="h-4 bg-base-300 rounded w-16 ml-auto"></div>
              </td>
            </tr>
          </template>

          <!-- Empty State -->
          <template v-else-if="displayItems.length === 0">
            <tr>
              <td
                :colspan="columns.length + ($slots.actions ? 1 : 0)"
                class="py-12 text-center text-base-content/60"
              >
                <slot name="empty">
                  <div class="flex flex-col items-center justify-center gap-2">
                    <Inbox class="w-10 h-10 stroke-1 text-base-content/40" />
                    <p class="font-medium text-sm">{{ emptyText }}</p>
                  </div>
                </slot>
              </td>
            </tr>
          </template>

          <!-- Data Rows -->
          <template v-else>
            <tr
              v-for="(item, index) in displayItems"
              :key="item.id || index"
              class="hover:bg-base-200/50 transition-colors"
            >
              <td
                v-for="col in columns"
                :key="col.key"
                :class="['py-3 px-4 align-middle whitespace-nowrap', col.class || '']"
              >
                <!-- Custom column slot or fallback -->
                <slot
                  :name="`cell-${col.key}`"
                  :item="item"
                  :index="index"
                  :value="item[col.key]"
                >
                  {{ item[col.key] !== null && item[col.key] !== undefined ? item[col.key] : '-' }}
                </slot>
              </td>

              <!-- Actions column slot -->
              <td v-if="$slots.actions" class="py-2.5 px-4 text-center align-middle whitespace-nowrap w-px">
                <div class="inline-flex items-center justify-center">
                  <slot name="actions" :item="item" :index="index" />
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <!-- Pagination Footer -->
    <div
      v-if="paginated && !loading && filteredItems.length > 0"
      class="flex flex-col md:flex-row items-center justify-between gap-3 pt-2 text-xs text-base-content/70 w-full min-w-0"
    >
      <!-- Page Size Selector & Count -->
      <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 whitespace-nowrap shrink-0">
        <span>Menampilkan</span>
        <select
          v-model.number="perPage"
          aria-label="Jumlah data per halaman"
          class="select select-bordered select-xs sm:select-sm rounded-md min-h-8"
        >
          <option v-for="sz in pageSizeOptions" :key="sz" :value="sz">
            {{ sz }}
          </option>
        </select>
        <span>dari <strong>{{ filteredItems.length }}</strong> data</span>
      </div>

      <!-- Pagination Buttons (Windowed + Responsive) -->
      <nav
        aria-label="Navigasi halaman tabel"
        class="flex flex-wrap items-center justify-center gap-1 max-w-full"
      >
        <button
          type="button"
          aria-label="Halaman sebelumnya"
          class="btn btn-xs sm:btn-sm btn-outline min-w-8 min-h-8 px-2"
          :disabled="currentPage <= 1"
          @click="goToPage(currentPage - 1)"
        >
          <ChevronLeft class="w-3.5 h-3.5" />
        </button>

        <!-- Compact mobile indicator (< sm) -->
        <span class="sm:hidden px-2.5 py-1 font-medium text-base-content whitespace-nowrap">
          Hal {{ currentPage }} / {{ totalPages }}
        </span>

        <!-- Windowed numbered pages (sm+) -->
        <template v-for="item in visiblePages" :key="'p-' + item">
          <span
            v-if="typeof item !== 'number'"
            class="hidden sm:inline-flex items-center justify-center px-1.5 text-base-content/50 select-none"
          >
            &hellip;
          </span>
          <button
            v-else
            type="button"
            :aria-label="'Halaman ' + item"
            :aria-current="currentPage === item ? 'page' : undefined"
            :class="[
              'hidden sm:inline-flex btn btn-xs sm:btn-sm min-w-8 min-h-8 px-2.5',
              currentPage === item ? 'btn-primary' : 'btn-outline',
            ]"
            @click="goToPage(item)"
          >
            {{ item }}
          </button>
        </template>

        <button
          type="button"
          aria-label="Halaman berikutnya"
          class="btn btn-xs sm:btn-sm btn-outline min-w-8 min-h-8 px-2"
          :disabled="currentPage >= totalPages"
          @click="goToPage(currentPage + 1)"
        >
          <ChevronRight class="w-3.5 h-3.5" />
        </button>
      </nav>
    </div>
  </div>
</template>

