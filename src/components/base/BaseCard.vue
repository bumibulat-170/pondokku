<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: '',
  },
  hoverable: {
    type: Boolean,
    default: false,
  },
  noPadding: {
    type: Boolean,
    default: false,
  },
})

const cardClasses = computed(() => {
  const classes = [
    'card',
    'min-w-0',
    'max-w-full',
    'bg-base-100',
    'border',
    'border-base-300',
    'rounded-2xl',
    'shadow-sm',
    'transition-all',
    'duration-300',
  ]

  if (props.hoverable) {
    classes.push(
      'hover:shadow-lg',
      'hover:-translate-y-1',
      'hover:border-primary/50',
      'cursor-pointer',
      'group'
    )
  }

  return classes.join(' ')
})
</script>

<template>
  <div :class="cardClasses">
    <div :class="['card-body min-w-0 max-w-full', noPadding ? 'p-0' : 'p-4 sm:p-6']">
      <!-- Card Header (if title, subtitle, or header-action slot exists) -->
      <div
        v-if="title || subtitle || $slots['header-action']"
        :class="['flex flex-wrap sm:flex-nowrap items-start justify-between gap-2.5 sm:gap-4 mb-4', noPadding ? 'p-5 sm:p-6 pb-2' : '']"
      >
        <div class="min-w-0 flex-1">
          <h3 v-if="title" class="card-title text-base sm:text-lg font-semibold text-base-content leading-snug break-words">
            {{ title }}
          </h3>
          <p v-if="subtitle" class="text-xs sm:text-sm text-base-content/70 mt-0.5 break-words">
            {{ subtitle }}
          </p>
        </div>

        <div v-if="$slots['header-action']" class="flex-shrink-0 max-w-full">
          <slot name="header-action" />
        </div>
      </div>

      <!-- Main Slot Content -->
      <slot />

      <!-- Footer Slot -->
      <div
        v-if="$slots.footer"
        :class="['card-actions justify-end mt-4 pt-4 border-t border-base-200', noPadding ? 'p-5 sm:p-6 pt-4' : '']"
      >
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

