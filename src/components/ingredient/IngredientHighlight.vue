<script setup>
import { computed, ref, watch } from 'vue'
import { useLocale } from '../../composables/useLocale'
import { useTranslatedText } from '../../composables/useTranslatedText'
import { getIngredientImageUrl, getShortDescription } from '../../utils/helpers'

const props = defineProps({
  ingredients: {
    type: Array,
    default: () => [],
  },
  maxSpotlightItems: {
    type: Number,
    default: 6,
  },
})

const currentIndex = ref(0)

const spotlightIngredients = computed(() => props.ingredients.slice(0, props.maxSpotlightItems))
const currentIngredient = computed(() => spotlightIngredients.value[currentIndex.value] || null)
const ingredientImage = computed(() => getIngredientImageUrl(currentIngredient.value?.strIngredient))
const ingredientRoute = computed(() =>
  currentIngredient.value?.strIngredient
    ? `/ingredients/${encodeURIComponent(currentIngredient.value.strIngredient)}`
    : '/ingredients'
)
const hasMultipleItems = computed(() => spotlightIngredients.value.length > 1)
const { t, currentLang } = useLocale()
const ingredientNameSource = computed(() => currentIngredient.value?.strIngredient || '')
const ingredientDescriptionSource = computed(() =>
  getShortDescription(currentIngredient.value?.strDescription || '', 220, t('ingredient.noDescription'))
)
const { translatedText: translatedIngredientName, isTranslating: isTranslatingName } = useTranslatedText(ingredientNameSource)
const { translatedText: translatedIngredientDescription, isTranslating: isTranslatingDescription } =
  useTranslatedText(ingredientDescriptionSource)
const showTranslationSkeleton = computed(
  () => currentLang.value === 'id' && (isTranslatingName.value || isTranslatingDescription.value)
)

function showNext() {
  currentIndex.value = (currentIndex.value + 1) % spotlightIngredients.value.length
}

function showPrev() {
  currentIndex.value =
    (currentIndex.value - 1 + spotlightIngredients.value.length) % spotlightIngredients.value.length
}

watch(
  spotlightIngredients,
  () => {
    currentIndex.value = 0
  },
  { deep: true }
)
</script>

<template>
  <section
    v-if="currentIngredient"
    class="grid items-center gap-5 rounded-3xl border border-amber-200/80 bg-white/95 p-5 shadow-sm md:grid-cols-[1.1fr_0.9fr] md:p-7"
  >
    <div class="space-y-3">
      <p class="text-xs font-bold uppercase tracking-wider text-amber-600">{{ t('ingredient.highlightTitle') }}</p>
      <template v-if="showTranslationSkeleton">
        <div class="h-8 w-2/3 animate-pulse rounded bg-amber-100" />
        <div class="h-4 w-full animate-pulse rounded bg-amber-50" />
        <div class="h-4 w-11/12 animate-pulse rounded bg-amber-50" />
        <div class="h-4 w-8/12 animate-pulse rounded bg-amber-50" />
      </template>
      <template v-else>
        <h2 class="text-2xl font-extrabold text-neutral-900 md:text-3xl">{{ translatedIngredientName }}</h2>
        <p class="text-sm leading-relaxed text-neutral-600 md:text-base">
          {{ translatedIngredientDescription }}
        </p>
      </template>
      <div class="flex flex-wrap items-center gap-3 pt-2">
        <RouterLink
          :to="ingredientRoute"
          class="inline-flex rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
        >
          {{ t('ingredient.seeMeals') }}
        </RouterLink>
        <div v-if="hasMultipleItems" class="flex items-center gap-2">
          <button
            type="button"
            class="rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-amber-50"
            @click="showPrev"
          >
            {{ t('ingredient.prev') }}
          </button>
          <button
            type="button"
            class="rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-amber-50"
            @click="showNext"
          >
            {{ t('ingredient.next') }}
          </button>
        </div>
      </div>
    </div>
    <div class="rounded-2xl bg-amber-50 p-4">
      <img
        :src="ingredientImage"
        :alt="currentIngredient.strIngredient"
        loading="lazy"
        class="h-44 w-full object-contain md:h-52"
      />
      <div v-if="hasMultipleItems" class="mt-4 flex justify-center gap-2">
        <button
          v-for="(item, index) in spotlightIngredients"
          :key="item.idIngredient || item.strIngredient"
          type="button"
          class="h-2.5 rounded-full transition"
          :class="index === currentIndex ? 'w-6 bg-amber-500' : 'w-2.5 bg-amber-200 hover:bg-amber-300'"
          :aria-label="`Spotlight ${item.strIngredient}`"
          @click="currentIndex = index"
        />
      </div>
    </div>
  </section>
</template>
