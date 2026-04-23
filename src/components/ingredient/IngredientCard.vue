<script setup>
import { computed } from 'vue'
import { useLocale } from '../../composables/useLocale'
import { useTranslatedText } from '../../composables/useTranslatedText'
import { getIngredientImageUrl, getShortDescription } from '../../utils/helpers'

const props = defineProps({
  ingredient: {
    type: Object,
    required: true,
  },
})

const ingredientRoute = computed(() => `/ingredients/${encodeURIComponent(props.ingredient?.strIngredient || '')}`)
const ingredientImage = computed(() => getIngredientImageUrl(props.ingredient?.strIngredient))
const { t, currentLang } = useLocale()
const ingredientNameSource = computed(() => props.ingredient?.strIngredient || '')
const ingredientDescriptionSource = computed(() =>
  getShortDescription(props.ingredient?.strDescription || '', 120, t('ingredient.noDescription'))
)
const { translatedText: translatedIngredientName, isTranslating: isTranslatingName } = useTranslatedText(ingredientNameSource)
const { translatedText: translatedIngredientDescription, isTranslating: isTranslatingDescription } =
  useTranslatedText(ingredientDescriptionSource)
const showTranslationSkeleton = computed(
  () => currentLang.value === 'id' && (isTranslatingName.value || isTranslatingDescription.value)
)
</script>

<template>
  <article class="group rounded-2xl border border-amber-100/80 bg-white/95 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
    <img
      :src="ingredientImage"
      :alt="ingredient.strIngredient"
      loading="lazy"
      class="mb-4 h-36 w-full rounded-xl bg-amber-50 object-contain p-3"
    />
    <template v-if="showTranslationSkeleton">
      <div class="mb-2 h-6 w-2/3 animate-pulse rounded bg-amber-100" />
      <div class="mb-1 h-4 w-full animate-pulse rounded bg-amber-50" />
      <div class="mb-1 h-4 w-11/12 animate-pulse rounded bg-amber-50" />
      <div class="mb-4 h-4 w-8/12 animate-pulse rounded bg-amber-50" />
    </template>
    <template v-else>
      <h3 class="mb-2 text-lg font-semibold text-neutral-900">{{ translatedIngredientName }}</h3>
      <p class="mb-4 text-sm leading-relaxed text-neutral-600">
        {{ translatedIngredientDescription }}
      </p>
    </template>
    <RouterLink :to="ingredientRoute" class="inline-flex text-sm font-semibold text-amber-600 transition group-hover:text-amber-700">
      {{ t('ingredient.seeMeal') }}
    </RouterLink>
  </article>
</template>
