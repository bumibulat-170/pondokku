<script setup>
import { computed } from 'vue'

const props = defineProps({
  tag: {
    type: String,
    default: 'span',
  },
  variant: {
    type: String,
    default: 'neutral',
    validator: (val) =>
      ['neutral', 'primary', 'secondary', 'accent', 'info', 'success', 'warning', 'error', 'ghost'].includes(val),
  },
  size: {
    type: String,
    default: 'sm',
    validator: (val) => ['xs', 'sm', 'md', 'lg'].includes(val),
  },
  outline: {
    type: Boolean,
    default: false,
  },
})

const badgeClasses = computed(() => {
  const classes = ['badge', 'font-medium', 'gap-1', 'rounded-md']

  if (props.variant) {
    classes.push(`badge-${props.variant}`)
  }

  if (props.size) {
    classes.push(`badge-${props.size}`)
  }

  if (props.outline) {
    classes.push('badge-outline')
  }

  return classes.join(' ')
})
</script>

<template>
  <component :is="tag" :class="badgeClasses">
    <slot name="icon-left" />
    <slot />
  </component>
</template>

