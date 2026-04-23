<script setup>
defineProps({
  fluid: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div :class="fluid ? 'w-full px-4 md:px-8' : 'mx-auto w-full max-w-7xl px-4 md:px-8'">
    <slot />
  </div>
</template>
