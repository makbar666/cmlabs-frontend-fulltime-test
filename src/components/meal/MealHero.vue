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
})

const { t, currentLang } = useLocale()
const { isFavoriteMeal, toggleFavoriteMeal } = useFavorites()
const { showToast } = useToast()
const mealTitleSource = computed(() => props.meal?.strMeal || '')
const { translatedText: translatedMealTitle, isTranslating } = useTranslatedText(mealTitleSource)
const showTranslationSkeleton = computed(() => currentLang.value === 'id' && isTranslating.value)
const isFavorite = computed(() => isFavoriteMeal(props.meal?.idMeal))

function toggleFavorite() {
  const action = toggleFavoriteMeal(props.meal)

  if (action === 'added') {
    showToast(t('nav.addedToFavorites', { meal: translatedMealTitle.value || props.meal?.strMeal || 'Meal' }))
  } else if (action === 'removed') {
    showToast(t('nav.removedFromFavorites', { meal: translatedMealTitle.value || props.meal?.strMeal || 'Meal' }))
  }
}
</script>

<template>
  <section class="overflow-hidden rounded-3xl border border-amber-100 bg-white shadow-md">
    <img :src="meal.strMealThumb" :alt="translatedMealTitle || meal.strMeal" class="h-72 w-full object-cover md:h-96" />
    <div class="space-y-3 p-6 md:p-8">
      <div v-if="showTranslationSkeleton" class="space-y-2">
        <div class="h-8 w-3/4 animate-pulse rounded bg-amber-100" />
        <div class="h-8 w-1/2 animate-pulse rounded bg-amber-100" />
      </div>
      <h1 v-else class="text-2xl font-extrabold text-neutral-900 md:text-4xl">{{ translatedMealTitle }}</h1>
      <div class="flex flex-wrap gap-2 text-sm">
        <span class="rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-800">{{ meal.strCategory || t('meal.unknownCategory') }}</span>
        <span v-if="meal.strArea" class="rounded-full bg-orange-100 px-3 py-1 font-medium text-orange-800">{{ meal.strArea }}</span>
        <button
          type="button"
          class="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white px-3 py-1 font-medium text-neutral-700 transition hover:bg-amber-50"
          @click="toggleFavorite"
        >
          <svg
            class="h-4 w-4"
            viewBox="0 0 24 24"
            :fill="isFavorite ? '#ef4444' : 'none'"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <span>{{ isFavorite ? t('nav.removeFavorite') : t('nav.favorites') }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
