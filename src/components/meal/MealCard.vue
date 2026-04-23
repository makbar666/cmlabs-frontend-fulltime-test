<script setup>
import { computed } from 'vue'
import { useLocale } from '../../composables/useLocale'
import { useTranslatedText } from '../../composables/useTranslatedText'
import { useFavorites } from '../../composables/useFavorites'
import { useToast } from '../../composables/useToast'

const props = defineProps({
  meal: {
    type: Object,
    required: true,
  },
  fromIngredient: {
    type: String,
    default: '',
  },
})

const mealRoute = computed(() => ({
  path: `/meals/${props.meal.idMeal}`,
  query: props.fromIngredient ? { ingredient: props.fromIngredient } : {},
}))
const { t, currentLang } = useLocale()
const { isFavoriteMeal, toggleFavoriteMeal } = useFavorites()
const { showToast } = useToast()
const mealTitleSource = computed(() => props.meal?.strMeal || '')
const { translatedText: translatedMealTitle, isTranslating } = useTranslatedText(mealTitleSource)
const showTranslationSkeleton = computed(() => currentLang.value === 'id' && isTranslating.value)
const isFavorite = computed(() => isFavoriteMeal(props.meal?.idMeal))

function toggleFavorite() {
  const action = toggleFavoriteMeal(props.meal, props.fromIngredient)

  if (action === 'added') {
    showToast(t('nav.addedToFavorites', { meal: translatedMealTitle.value || props.meal?.strMeal || 'Meal' }))
  } else if (action === 'removed') {
    showToast(t('nav.removedFromFavorites', { meal: translatedMealTitle.value || props.meal?.strMeal || 'Meal' }))
  }
}
</script>

<template>
  <article class="group relative overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
    <button
      type="button"
      class="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-neutral-700 shadow-sm transition hover:scale-105"
      @click="toggleFavorite"
    >
      <svg
        class="h-5 w-5"
        viewBox="0 0 24 24"
        :fill="isFavorite ? '#ef4444' : 'none'"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
    <img
      :src="meal.strMealThumb"
      :alt="meal.strMeal"
      loading="lazy"
      class="h-48 w-full object-cover transition duration-300 group-hover:scale-105"
    />
    <div class="space-y-3 p-4">
      <div v-if="showTranslationSkeleton" class="space-y-2">
        <div class="h-4 w-full animate-pulse rounded bg-amber-50" />
        <div class="h-4 w-2/3 animate-pulse rounded bg-amber-50" />
      </div>
      <h3 v-else class="max-h-12 overflow-hidden text-base font-semibold text-neutral-900">{{ translatedMealTitle }}</h3>
      <RouterLink :to="mealRoute" class="inline-flex text-sm font-semibold text-amber-600 hover:text-amber-700">{{ t('meal.seeDetail') }}</RouterLink>
    </div>
  </article>
</template>
