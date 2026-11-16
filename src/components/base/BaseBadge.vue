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

// Static map to ensure Tailwind CSS statically extracts all daisyUI badge classes
const variantMap = {
  primary: 'badge-primary text-white',
  secondary: 'badge-secondary text-white',
  accent: 'badge-accent text-neutral',
  neutral: 'badge-neutral text-neutral-content',
  info: 'badge-info text-white',
  success: 'badge-success text-white',
  warning: 'badge-warning text-neutral-900',
  error: 'badge-error text-white',
  ghost: 'badge-ghost',
}

const sizeMap = {
  xs: 'badge-xs px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide leading-tight min-h-[1.25rem] h-auto',
  sm: 'badge-sm px-3 py-1 text-xs font-semibold tracking-wide leading-normal min-h-[1.5rem] h-auto',
  md: 'badge-md px-3.5 py-1.5 text-sm font-semibold leading-normal min-h-[1.75rem] h-auto',
  lg: 'badge-lg px-4 py-2 text-base font-semibold leading-normal min-h-[2rem] h-auto',
}

const badgeClasses = computed(() => {
  const classes = [
    'badge',
    'font-semibold',
    'gap-1.5',
    'rounded-full',
    'inline-flex',
    'items-center',
    'justify-center',
    'whitespace-nowrap',
    'shadow-2xs',
    'transition-colors',
  ]

  if (props.variant && variantMap[props.variant]) {
    classes.push(variantMap[props.variant])
  } else if (props.variant) {
    classes.push(`badge-${props.variant}`)
  }

  if (props.size && sizeMap[props.size]) {
    classes.push(sizeMap[props.size])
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

