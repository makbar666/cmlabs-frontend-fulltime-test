<script setup>
defineProps({
  type: {
    type: String,
    default: 'button',
  },
  variant: {
    type: String,
    default: 'primary',
  },
})
</script>

<template>
  <button
    :type="type"
    class="inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition"
    :class="
      variant === 'secondary'
        ? 'bg-white text-neutral-800 ring-1 ring-neutral-300 hover:bg-neutral-50'
        : 'bg-amber-500 text-white shadow-sm hover:bg-amber-600'
    "
  >
    <slot />
  </button>
</template>
