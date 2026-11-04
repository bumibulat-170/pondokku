<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (val) =>
      ['primary', 'secondary', 'accent', 'neutral', 'ghost', 'outline', 'error', 'success', 'info', 'warning'].includes(val),
  },
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['xs', 'sm', 'md', 'lg'].includes(val),
  },
  loading: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  block: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: 'button',
    validator: (val) => ['button', 'submit', 'reset'].includes(val),
  },
})

const emit = defineEmits(['click'])

const buttonClasses = computed(() => {
  const classes = ['btn', 'transition-all', 'duration-200']

  // Variant class
  if (props.variant === 'outline') {
    classes.push('btn-outline')
  } else if (props.variant) {
    classes.push(`btn-${props.variant}`)
  }

  // Size class
  if (props.size) {
    classes.push(`btn-${props.size}`)
  }

  // Block class (full width)
  if (props.block) {
    classes.push('btn-block')
  }

  // Disabled or loading state
  if (props.disabled || props.loading) {
    classes.push('btn-disabled')
  }

  return classes.join(' ')
})

const spinnerSizeClass = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'loading-xs'
    case 'sm':
      return 'loading-sm'
    case 'lg':
      return 'loading-lg'
    default:
      return 'loading-md'
  }
})

const handleClick = (event) => {
  if (props.disabled || props.loading) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <button
    :type="type"
    :class="buttonClasses"
    :disabled="disabled || loading"
    :aria-busy="loading"
    @click="handleClick"
  >
    <!-- Loading Spinner -->
    <span v-if="loading" class="loading loading-spinner" :class="spinnerSizeClass"></span>

    <!-- Icon Left Slot (Hidden during loading) -->
    <span v-if="$slots['icon-left'] && !loading" class="inline-flex items-center">
      <slot name="icon-left" />
    </span>

    <!-- Default Content Slot -->
    <span v-if="$slots.default" class="inline-flex items-center gap-1.5 font-medium">
      <slot />
    </span>

    <!-- Icon Right Slot (Hidden during loading) -->
    <span v-if="$slots['icon-right'] && !loading" class="inline-flex items-center">
      <slot name="icon-right" />
    </span>
  </button>
</template>

