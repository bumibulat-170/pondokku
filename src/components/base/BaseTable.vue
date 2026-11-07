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

// Reset pagination on items or search change
watch(
  () => [props.items, searchQuery.value],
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

const goToPage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}
</script>

<template>
  <div class="w-full flex flex-col gap-3">
    <!-- Top Bar: Search & Toolbar Slots -->
    <div
      v-if="searchable || $slots.toolbar"
      class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
    >
      <!-- Search Input -->
      <div v-if="searchable" class="relative max-w-sm w-full">
        <Search class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40" />
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="searchPlaceholder"
          class="input input-bordered input-sm w-full pl-9 rounded-lg"
        />
      </div>

      <!-- Extra Toolbar Slot (e.g. Export, Filter Dropdown) -->
      <div v-if="$slots.toolbar" class="flex items-center gap-2 self-end sm:self-auto">
        <slot name="toolbar" />
      </div>
    </div>

    <!-- Table Container -->
    <div class="overflow-x-auto rounded-xl border border-base-300 bg-base-100 shadow-xs">
      <table class="table table-zebra w-full min-w-max text-sm">
        <!-- Table Header -->
        <thead class="bg-base-200/70 text-base-content text-xs uppercase tracking-wider font-semibold border-b border-base-300">
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              :class="['py-3.5 px-4 whitespace-nowrap', col.class || '']"
            >
              {{ col.label }}
            </th>
            <th v-if="$slots.actions" class="py-3.5 px-4 text-right whitespace-nowrap w-[260px] min-w-[260px]">
              <div class="text-right w-full min-w-[240px]">Aksi</div>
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
              <td v-if="$slots.actions" class="py-3 px-4 text-right align-middle whitespace-nowrap w-[260px] min-w-[260px]">
                <div class="inline-flex items-center justify-end gap-1.5 whitespace-nowrap min-w-[240px]">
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
      class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-base-content/70"
    >
      <!-- Page Size Selector & Count -->
      <div class="flex items-center gap-2">
        <span>Menampilkan</span>
        <select
          v-model.number="perPage"
          class="select select-bordered select-xs rounded-md"
        >
          <option v-for="sz in pageSizeOptions" :key="sz" :value="sz">
            {{ sz }}
          </option>
        </select>
        <span>dari <strong>{{ filteredItems.length }}</strong> data</span>
      </div>

      <!-- Pagination Buttons -->
      <div class="join">
        <button
          type="button"
          class="join-item btn btn-xs btn-outline"
          :disabled="currentPage <= 1"
          @click="goToPage(currentPage - 1)"
        >
          <ChevronLeft class="w-3.5 h-3.5" />
        </button>

        <button
          v-for="page in totalPages"
          :key="'p-' + page"
          type="button"
          :class="[
            'join-item btn btn-xs',
            currentPage === page ? 'btn-primary' : 'btn-outline',
          ]"
          @click="goToPage(page)"
        >
          {{ page }}
        </button>

        <button
          type="button"
          class="join-item btn btn-xs btn-outline"
          :disabled="currentPage >= totalPages"
          @click="goToPage(currentPage + 1)"
        >
          <ChevronRight class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>

