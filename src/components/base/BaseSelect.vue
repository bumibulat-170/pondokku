<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ChevronDown, Search, X, Check, SearchX } from 'lucide-vue-next'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  options: {
    type: Array,
    default: () => [],
    // Each option: string | number | { label: String, value: String | Number, disabled?: Boolean }
  },
  placeholder: {
    type: String,
    default: 'Pilih salah satu...',
  },
  searchable: {
    type: Boolean,
    default: false,
  },
  searchPlaceholder: {
    type: String,
    default: 'Ketik untuk mencari...',
  },
  clearable: {
    type: Boolean,
    default: true,
  },
  error: {
    type: String,
    default: '',
  },
  hint: {
    type: String,
    default: '',
  },
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['xs', 'sm', 'md', 'lg'].includes(val),
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  required: {
    type: Boolean,
    default: false,
  },
  id: {
    type: String,
    default: () => `select-${Math.random().toString(36).substring(2, 9)}`,
  },
})

const emit = defineEmits(['update:modelValue', 'change'])

// Standard Native Select Classes
const selectClasses = computed(() => {
  const classes = ['select', 'select-bordered', 'w-full', 'transition-colors']

  if (props.size) {
    classes.push(`select-${props.size}`)
  }

  if (props.error) {
    classes.push('select-error', 'border-error')
  }

  return classes.join(' ')
})

const handleNativeChange = (event) => {
  emit('update:modelValue', event.target.value)
  emit('change', event.target.value)
}

// ==========================================
// SEARCHABLE COMBOBOX LOGIC
// ==========================================
const isOpen = ref(false)
const searchQuery = ref('')
const highlightedIndex = ref(0)
const triggerRef = ref(null)
const searchInputRef = ref(null)
const dropdownPos = ref({ top: 0, left: 0, width: 0, openUpwards: false })

// Normalisasi opsi array baik berupa string sederhana maupun objek { label, value }
const normalizedOptions = computed(() => {
  return props.options.map((opt) => {
    if (typeof opt === 'object' && opt !== null) {
      return {
        label: opt.label !== undefined ? String(opt.label) : String(opt.value),
        value: opt.value !== undefined ? opt.value : opt.label,
        disabled: Boolean(opt.disabled),
        raw: opt,
      }
    }
    return {
      label: String(opt),
      value: opt,
      disabled: false,
      raw: opt,
    }
  })
})

// Opsi yang sedang terpilih
const selectedOption = computed(() => {
  return (
    normalizedOptions.value.find((opt) => String(opt.value) === String(props.modelValue)) || null
  )
})

// Opsi terfilter berdasarkan pencarian teks
const filteredOptions = computed(() => {
  if (!searchQuery.value) return normalizedOptions.value
  const q = searchQuery.value.toLowerCase().trim()
  return normalizedOptions.value.filter((opt) => {
    return (
      opt.label.toLowerCase().includes(q) ||
      String(opt.value).toLowerCase().includes(q)
    )
  })
})

const updateDropdownPosition = () => {
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const dropdownHeight = 290
  const spaceBelow = window.innerHeight - rect.bottom
  const openUpwards = spaceBelow < dropdownHeight && rect.top > dropdownHeight

  dropdownPos.value = {
    top: openUpwards ? rect.top - dropdownHeight - 6 : rect.bottom + 6,
    left: rect.left,
    width: Math.max(rect.width, 240),
    openUpwards,
  }
}

const openDropdown = () => {
  if (props.disabled) return
  updateDropdownPosition()
  isOpen.value = true
  searchQuery.value = ''
  highlightedIndex.value = 0

  nextTick(() => {
    searchInputRef.value?.focus()
  })
}

const closeDropdown = () => {
  isOpen.value = false
  searchQuery.value = ''
}

const toggleDropdown = () => {
  if (isOpen.value) {
    closeDropdown()
  } else {
    openDropdown()
  }
}

const selectOption = (opt) => {
  if (opt.disabled) return
  emit('update:modelValue', opt.value)
  emit('change', opt.value)
  closeDropdown()
}

const handleClear = (event) => {
  event?.stopPropagation()
  emit('update:modelValue', '')
  emit('change', '')
}

// Navigasi Keyboard
const handleKeyDown = (e) => {
  if (!isOpen.value) {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openDropdown()
    }
    return
  }

  if (e.key === 'Escape') {
    e.preventDefault()
    closeDropdown()
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (highlightedIndex.value < filteredOptions.value.length - 1) {
      highlightedIndex.value += 1
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (highlightedIndex.value > 0) {
      highlightedIndex.value -= 1
    }
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const target = filteredOptions.value[highlightedIndex.value]
    if (target) {
      selectOption(target)
    }
  }
}

watch(searchQuery, () => {
  highlightedIndex.value = 0
})

const handleWindowScroll = () => {
  if (isOpen.value) {
    closeDropdown()
  }
}

const handleWindowResize = () => {
  if (isOpen.value) {
    updateDropdownPosition()
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleWindowScroll, true)
  window.addEventListener('resize', handleWindowResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleWindowScroll, true)
  window.removeEventListener('resize', handleWindowResize)
})
</script>

<template>
  <div class="form-control w-full relative">
    <!-- Top Label -->
    <label v-if="label" :for="id" class="label pb-1.5">
      <span class="label-text font-medium text-base-content flex items-center gap-1">
        {{ label }}
        <span v-if="required" class="text-error font-bold">*</span>
      </span>
    </label>

    <!-- SEARCHABLE SELECT (COMBOBOX DENGAN FITUR PENCARIAN) -->
    <template v-if="searchable">
      <div class="relative w-full">
        <!-- Trigger Button -->
        <button
          :id="id"
          ref="triggerRef"
          type="button"
          :disabled="disabled"
          class="btn btn-outline border-base-300 hover:border-primary hover:bg-transparent font-normal w-full justify-between items-center text-left normal-case rounded-xl shadow-2xs transition-all"
          :class="[
            size === 'xs' ? 'h-8 min-h-[2rem] px-2.5 text-xs' : '',
            size === 'sm' ? 'h-9 min-h-[2.25rem] px-3 text-xs' : '',
            size === 'md' ? 'h-11 min-h-[2.75rem] px-3.5 text-sm' : '',
            size === 'lg' ? 'h-13 min-h-[3.25rem] px-4 text-base' : '',
            error ? 'border-error text-error' : '',
            disabled ? 'opacity-60 cursor-not-allowed bg-base-200' : 'bg-base-100',
            isOpen ? 'border-primary ring-2 ring-primary/20' : '',
          ]"
          @click="toggleDropdown"
          @keydown="handleKeyDown"
        >
          <!-- Display Text / Placeholder -->
          <span
            class="truncate mr-2"
            :class="selectedOption ? 'text-base-content font-medium' : 'text-base-content/40'"
          >
            {{ selectedOption ? selectedOption.label : placeholder }}
          </span>

          <!-- Right Action Icons (Clear & Chevron) -->
          <div class="flex items-center gap-1 shrink-0 text-base-content/60">
            <span
              v-if="clearable && selectedOption && !disabled"
              class="hover:text-error transition-colors p-0.5 rounded-full hover:bg-base-200 cursor-pointer"
              title="Hapus pilihan"
              @click="handleClear"
            >
              <X class="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <ChevronDown
              class="w-4 h-4 transition-transform duration-150"
              :class="{ 'rotate-180': isOpen }"
              aria-hidden="true"
            />
          </div>
        </button>

        <!-- Dropdown Portal Teleport to Body (Bebas dari clipping & layout shift) -->
        <Teleport to="body">
          <div
            v-if="isOpen"
            class="fixed inset-0 z-[9998] pointer-events-auto"
            @click="closeDropdown"
          >
            <!-- Dropdown Container -->
            <div
              class="fixed z-[9999] bg-base-100 rounded-2xl shadow-2xl border border-base-300 p-2 text-xs space-y-1.5 animate-in fade-in zoom-in-95 duration-100 flex flex-col"
              :style="{
                top: `${dropdownPos.top}px`,
                left: `${dropdownPos.left}px`,
                width: `${dropdownPos.width}px`,
                maxHeight: '320px',
              }"
              @click.stop
            >
              <!-- Integrated Search Input -->
              <div class="relative px-0.5 pt-0.5">
                <Search
                  class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-base-content/45"
                  aria-hidden="true"
                />
                <input
                  ref="searchInputRef"
                  v-model="searchQuery"
                  type="text"
                  :placeholder="searchPlaceholder"
                  class="input input-sm input-bordered w-full pl-9 pr-7 rounded-xl text-xs bg-base-200/50 focus:bg-base-100 focus:border-primary"
                  @keydown="handleKeyDown"
                />
                <button
                  v-if="searchQuery"
                  type="button"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content p-0.5 rounded-full"
                  title="Hapus pencarian"
                  @click="searchQuery = ''"
                >
                  <X class="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <!-- Options List -->
              <div class="overflow-y-auto max-h-56 space-y-0.5 scrollbar-thin px-0.5 py-1">
                <!-- Option Button -->
                <button
                  v-for="(opt, idx) in filteredOptions"
                  :key="opt.value"
                  type="button"
                  :disabled="opt.disabled"
                  class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left transition-colors"
                  :class="[
                    String(opt.value) === String(modelValue)
                      ? 'bg-primary/15 text-primary font-bold'
                      : 'hover:bg-base-200 text-base-content',
                    highlightedIndex === idx ? 'ring-1 ring-primary/40 bg-base-200/70' : '',
                    opt.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
                  ]"
                  @click="selectOption(opt)"
                  @mouseenter="highlightedIndex = idx"
                >
                  <span class="truncate pr-2">{{ opt.label }}</span>
                  <Check
                    v-if="String(opt.value) === String(modelValue)"
                    class="w-4 h-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                </button>

                <!-- Empty State -->
                <div
                  v-if="filteredOptions.length === 0"
                  class="py-6 px-3 text-center text-xs text-base-content/60 space-y-1"
                >
                  <SearchX class="w-7 h-7 mx-auto text-base-content/30 mb-1" />
                  <p class="font-semibold text-base-content/80">Tidak ada hasil cocok</p>
                  <p class="text-[11px] text-base-content/50">Coba gunakan kata kunci pencarian nama atau kode lain.</p>
                </div>
              </div>
            </div>
          </div>
        </Teleport>
      </div>
    </template>

    <!-- NATIVE SELECT (DEFAULT / JIKA BUKAN SEARCHABLE) -->
    <template v-else>
      <select
        :id="id"
        :value="modelValue"
        :disabled="disabled"
        :required="required"
        :class="selectClasses"
        @change="handleNativeChange"
      >
        <option value="" disabled :selected="!modelValue">
          {{ placeholder }}
        </option>
        <option
          v-for="opt in normalizedOptions"
          :key="opt.value"
          :value="opt.value"
          :disabled="opt.disabled"
        >
          {{ opt.label }}
        </option>
      </select>
    </template>

    <!-- Error Message -->
    <label v-if="error" class="label pb-0 pt-1">
      <span class="label-text-alt text-error font-medium">{{ error }}</span>
    </label>

    <!-- Hint Message -->
    <label v-else-if="hint" class="label pb-0 pt-1">
      <span class="label-text-alt text-base-content/60">{{ hint }}</span>
    </label>
  </div>
</template>
