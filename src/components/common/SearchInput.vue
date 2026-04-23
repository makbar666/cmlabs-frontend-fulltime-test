<script setup>
defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: 'Search...',
  },
})

const emit = defineEmits(['update:modelValue'])

function handleInput(event) {
  emit('update:modelValue', event.target.value)
}
</script>

<template>
  <div class="relative">
    <input
      :value="modelValue"
      :placeholder="placeholder"
      type="search"
      class="w-full rounded-2xl border border-amber-200/80 bg-white/90 px-4 py-3 text-sm text-neutral-700 outline-none ring-amber-300 transition placeholder:text-neutral-400 focus:ring-2"
      @input="handleInput"
    />
  </div>
</template>
