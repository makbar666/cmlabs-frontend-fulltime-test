<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  subtitle: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <div class="space-y-2">
    <h1 class="text-2xl font-extrabold tracking-tight text-neutral-900 md:text-4xl">{{ title }}</h1>
    <p v-if="subtitle" class="max-w-3xl text-sm text-neutral-600 md:text-base">{{ subtitle }}</p>
  </div>
</template>
