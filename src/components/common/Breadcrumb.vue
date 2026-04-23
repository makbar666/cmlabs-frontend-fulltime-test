<script setup>
defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  current: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <nav class="mb-5 flex flex-wrap items-center gap-2 text-sm text-neutral-600" aria-label="Breadcrumb">
    <template v-for="(item, index) in items" :key="`${item.label}-${index}`">
      <RouterLink :to="item.to" class="hover:text-amber-600">{{ item.label }}</RouterLink>
      <span>/</span>
    </template>
    <span class="font-medium text-neutral-900">{{ current }}</span>
  </nav>
</template>
