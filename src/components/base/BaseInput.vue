<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'text',
    validator: (val) =>
      ['text', 'email', 'password', 'number', 'date', 'search', 'tel', 'url'].includes(val),
  },
  placeholder: {
    type: String,
    default: '',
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
  maxlength: {
    type: [String, Number],
    default: undefined,
  },
  min: {
    type: [String, Number],
    default: undefined,
  },
  max: {
    type: [String, Number],
    default: undefined,
  },
  id: {
    type: String,
    default: () => `input-${Math.random().toString(36).substring(2, 9)}`,
  },
})

const emit = defineEmits(['update:modelValue', 'blur', 'focus'])

const inputClasses = computed(() => {
  const classes = ['input', 'input-bordered', 'w-full', 'transition-colors']

  if (props.size) {
    classes.push(`input-${props.size}`)
  }

  if (props.error) {
    classes.push('input-error', 'border-error')
  }

  return classes.join(' ')
})

const handleInput = (event) => {
  emit('update:modelValue', event.target.value)
}
</script>

<template>
  <div class="form-control w-full">
    <!-- Top Label -->
    <label v-if="label" :for="id" class="label pb-1.5">
      <span class="label-text font-medium text-base-content flex items-center gap-1">
        {{ label }}
        <span v-if="required" class="text-error font-bold">*</span>
      </span>
    </label>

    <!-- Input Field Container -->
    <div class="relative w-full flex items-center">
      <!-- Left Icon / Prefix Slot -->
      <div
        v-if="$slots['icon-left'] || $slots.prefix"
        class="absolute left-3.5 z-10 flex items-center pointer-events-none text-base-content/50"
      >
        <slot name="icon-left" />
        <slot name="prefix" />
      </div>

      <!-- Native Input -->
      <input
        :id="id"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        :maxlength="maxlength"
        :min="min"
        :max="max"
        :class="[
          inputClasses,
          ($slots['icon-left'] || $slots.prefix) ? 'pl-10' : '',
          ($slots['icon-right'] || $slots.suffix) ? 'pr-10' : '',
        ]"
        @input="handleInput"
        @blur="emit('blur', $event)"
        @focus="emit('focus', $event)"
      />

      <!-- Right Icon / Suffix Slot -->
      <div
        v-if="$slots['icon-right'] || $slots.suffix"
        class="absolute right-3.5 z-10 flex items-center text-base-content/50"
      >
        <slot name="icon-right" />
        <slot name="suffix" />
      </div>
    </div>

    <!-- Error Message or Hint Bottom -->
    <div v-if="error || hint" class="label pt-1 pb-0">
      <span v-if="error" class="label-text-alt text-error text-xs font-medium">
        {{ error }}
      </span>
      <span v-else-if="hint" class="label-text-alt text-base-content/60 text-xs">
        {{ hint }}
      </span>
    </div>
  </div>
</template>

