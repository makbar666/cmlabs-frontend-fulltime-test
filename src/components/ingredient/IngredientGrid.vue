<script setup>
import IngredientCard from './IngredientCard.vue'

defineProps({
  ingredients: {
    type: Array,
    default: () => [],
  },
})
</script>

<template>
  <section class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
    <IngredientCard v-for="ingredient in ingredients" :key="ingredient.idIngredient || ingredient.strIngredient" :ingredient="ingredient" />
  </section>
</template>
