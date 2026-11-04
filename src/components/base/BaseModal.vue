<script setup>
import { computed, watch, onMounted, onUnmounted } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  maxWidth: {
    type: String,
    default: 'lg',
    validator: (val) => ['sm', 'md', 'lg', '2xl', '3xl', '4xl', '5xl'].includes(val),
  },
  closeOnBackdrop: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['update:modelValue', 'close'])

const maxWidthClass = computed(() => {
  switch (props.maxWidth) {
    case 'sm':
      return 'max-w-sm'
    case 'md':
      return 'max-w-md'
    case '2xl':
      return 'max-w-2xl'
    case '3xl':
      return 'max-w-3xl'
    case '4xl':
      return 'max-w-4xl'
    case '5xl':
      return 'max-w-5xl'
    case 'lg':
    default:
      return 'max-w-lg'
  }
})

const handleClose = () => {
  emit('update:modelValue', false)
  emit('close')
}

const handleBackdropClick = () => {
  if (props.closeOnBackdrop) {
    handleClose()
  }
}

// Handle Escape key to close
const handleKeydown = (e) => {
  if (e.key === 'Escape' && props.modelValue) {
    handleClose()
  }
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      document.body.classList.add('overflow-hidden')
    } else {
      document.body.classList.remove('overflow-hidden')
    }
  }
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.body.classList.remove('overflow-hidden')
})
</script>

<template>
  <teleport to="body">
    <div
      v-if="modelValue"
      class="modal modal-open modal-bottom sm:modal-middle z-50 transition-all duration-300"
      role="dialog"
      aria-modal="true"
    >
      <!-- Modal Box -->
      <div
        :class="[
          'modal-box relative w-full bg-base-100 border border-base-300 rounded-2xl shadow-2xl p-6 transition-all',
          maxWidthClass,
        ]"
      >
        <!-- Close Button (X) -->
        <button
          type="button"
          class="btn btn-sm btn-circle btn-ghost absolute right-4 top-4 text-base-content/60 hover:text-base-content"
          aria-label="Tutup modal"
          @click="handleClose"
        >
          <X class="w-4 h-4" />
        </button>

        <!-- Header -->
        <div v-if="title || $slots['header-extra']" class="flex items-center justify-between pr-8 mb-4">
          <h3 v-if="title" class="font-bold text-lg sm:text-xl text-base-content leading-snug">
            {{ title }}
          </h3>
          <slot name="header-extra" />
        </div>

        <!-- Body Content -->
        <div class="text-sm text-base-content/90 max-h-[70vh] overflow-y-auto pr-1">
          <slot />
        </div>

        <!-- Footer Actions -->
        <div
          v-if="$slots.footer"
          class="modal-action mt-6 pt-4 border-t border-base-200 flex items-center justify-end gap-2"
        >
          <slot name="footer" />
        </div>
      </div>

      <!-- Backdrop (Click Outside to Close) -->
      <div class="modal-backdrop bg-neutral/40 backdrop-blur-xs" @click="handleBackdropClick"></div>
    </div>
  </teleport>
</template>

