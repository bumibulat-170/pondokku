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
  options: {
    type: Array,
    default: () => [],
    // Each option: { label: String, value: String | Number, disabled?: Boolean }
  },
  placeholder: {
    type: String,
    default: 'Pilih salah satu...',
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

const handleChange = (event) => {
  emit('update:modelValue', event.target.value)
  emit('change', event.target.value)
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

    <!-- Native Select -->
    <select
      :id="id"
      :value="modelValue"
      :disabled="disabled"
      :required="required"
      :class="selectClasses"
      @change="handleChange"
    >
      <option value="" disabled :selected="!modelValue">
        {{ placeholder }}
      </option>
      <option
        v-for="opt in options"
        :key="opt.value"
        :value="opt.value"
        :disabled="opt.disabled"
      >
        {{ opt.label }}
      </option>
    </select>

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

