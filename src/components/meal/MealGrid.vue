<script setup>
import MealCard from './MealCard.vue'

defineProps({
  meals: {
    type: Array,
    default: () => [],
  },
  fromIngredient: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <section class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    <MealCard v-for="meal in meals" :key="meal.idMeal" :meal="meal" :from-ingredient="fromIngredient" />
  </section>
</template>
