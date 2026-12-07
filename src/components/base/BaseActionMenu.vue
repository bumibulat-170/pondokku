<script setup>
import { ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ChevronDown } from 'lucide-vue-next'

const props = defineProps({
  label: {
    type: String,
    default: 'Aksi',
  },
  buttonClass: {
    type: String,
    default: '',
  },
  menuWidth: {
    type: Number,
    default: 200,
  },
})

const isOpen = ref(false)
const triggerRef = ref(null)
const desktopMenuRef = ref(null)
const pos = ref({ top: 0, left: 0, openUpwards: false })

const updatePosition = (measuredHeight = null) => {
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const menuW = props.menuWidth
  const menuH = measuredHeight || desktopMenuRef.value?.offsetHeight || 160

  const spaceBelow = window.innerHeight - rect.bottom
  const openUpwards = spaceBelow < menuH + 12 && rect.top > menuH + 12

  let top = openUpwards ? rect.top - menuH - 6 : rect.bottom + 6
  if (top + menuH > window.innerHeight - 10) {
    top = Math.max(10, window.innerHeight - menuH - 10)
  }
  if (top < 10) top = 10

  let left = rect.right - menuW
  if (left < 10) left = 10
  if (left + menuW > window.innerWidth - 10) {
    left = window.innerWidth - menuW - 10
  }

  pos.value = { top, left, openUpwards }
}

const toggleMenu = async (event) => {
  event?.stopPropagation()
  if (isOpen.value) {
    isOpen.value = false
    return
  }
  updatePosition()
  isOpen.value = true
  await nextTick()
  if (desktopMenuRef.value) {
    updatePosition(desktopMenuRef.value.offsetHeight)
  }
}

const closeMenu = () => {
  isOpen.value = false
}

const handleWindowScroll = () => {
  if (isOpen.value) {
    closeMenu()
  }
}

const handleKeyDown = (e) => {
  if (e.key === 'Escape' && isOpen.value) {
    closeMenu()
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleWindowScroll, true)
  window.addEventListener('resize', handleWindowScroll)
  window.addEventListener('keydown', handleKeyDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleWindowScroll, true)
  window.removeEventListener('resize', handleWindowScroll)
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<template>
  <div class="inline-block relative">
    <!-- Trigger Button -->
    <slot name="trigger" :toggle="toggleMenu" :is-open="isOpen">
      <button
        ref="triggerRef"
        type="button"
        class="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-xl font-medium inline-flex items-center justify-center flex-nowrap whitespace-nowrap gap-1.5 px-3 h-8 min-h-[2rem] shadow-2xs transition-all text-xs"
        :class="[buttonClass, { 'btn-active border-primary text-primary': isOpen }]"
        title="Buka menu aksi"
        :aria-expanded="isOpen"
        aria-haspopup="menu"
        @click="toggleMenu"
      >
        <span class="leading-none select-none">{{ label }}</span>
        <ChevronDown
          class="w-3.5 h-3.5 shrink-0 opacity-70 transition-transform duration-150"
          :class="{ 'rotate-180': isOpen }"
          aria-hidden="true"
        />
      </button>
    </slot>

    <!-- Teleport Portal Menu ke Body (100% bebas clipping overflow tabel) -->
    <Teleport to="body">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[9999] pointer-events-auto bg-black/20 sm:bg-transparent"
        @click="closeMenu"
      >
        <!-- Desktop / Tablet Floating Action Menu -->
        <div
          ref="desktopMenuRef"
          role="menu"
          class="hidden sm:block fixed bg-base-100 rounded-2xl shadow-2xl border border-base-300 p-1.5 text-xs z-[10000] space-y-0.5"
          :style="{
            width: `${menuWidth}px`,
            top: `${pos.top}px`,
            left: `${pos.left}px`,
          }"
          @click.stop
        >
          <slot :close="closeMenu" />
        </div>

        <!-- Mobile Bottom Sheet Action Menu (Tap target lega min 44px) -->
        <div
          role="menu"
          class="sm:hidden fixed inset-x-0 bottom-0 bg-base-100 rounded-t-3xl shadow-2xl border-t border-base-300 p-4 space-y-2 z-[10000] max-h-[85vh] overflow-y-auto"
          @click.stop
        >
          <div class="w-12 h-1 bg-base-300 rounded-full mx-auto mb-2"></div>

          <div v-if="$slots.header" class="pb-2 border-b border-base-200">
            <slot name="header" />
          </div>

          <div class="space-y-1.5 pt-1 [&_button]:min-h-[44px] [&_button]:text-sm">
            <slot :close="closeMenu" />
          </div>

          <button
            type="button"
            class="btn btn-ghost w-full min-h-[44px] mt-3 rounded-xl text-base-content/75"
            @click="closeMenu"
          >
            Tutup
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
