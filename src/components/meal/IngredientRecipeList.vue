<script setup>
import { ref, watch } from 'vue'
import { useLocale } from '../../composables/useLocale'
import { translateText } from '../../services/translateApi'

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
})

const { t, currentLang } = useLocale()
const translatedItems = ref([])
const isTranslatingItems = ref(false)

async function updateTranslatedItems() {
  if (!props.items.length) {
    translatedItems.value = []
    isTranslatingItems.value = false
    return
  }

  if (currentLang.value === 'en') {
    translatedItems.value = props.items
    isTranslatingItems.value = false
    return
  }

  isTranslatingItems.value = true
  const lang = currentLang.value
  const mapped = await Promise.all(
    props.items.map(async (item) => ({
      ingredient: await translateText(item.ingredient, { sourceLang: 'en', targetLang: lang, maxLength: 120 }),
      measure: await translateText(item.measure, { sourceLang: 'en', targetLang: lang, maxLength: 60 }),
    }))
  )

  translatedItems.value = mapped
  isTranslatingItems.value = false
}

watch([() => props.items, currentLang], updateTranslatedItems, { immediate: true, deep: true })
</script>

<template>
  <section class="rounded-3xl border border-amber-100 bg-white p-6 shadow-sm md:p-7">
    <h2 class="mb-4 text-xl font-bold text-neutral-900">{{ t('meal.ingredientsAndMeasures') }}</h2>
    <ul v-if="isTranslatingItems" class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <li
        v-for="index in 6"
        :key="`skeleton-${index}`"
        class="rounded-xl border border-amber-100 bg-amber-50/40 px-4 py-3 text-sm"
      >
        <div class="mb-2 h-4 w-2/3 animate-pulse rounded bg-amber-100" />
        <div class="h-3 w-1/2 animate-pulse rounded bg-amber-50" />
      </li>
    </ul>
    <ul v-else class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <li
        v-for="(item, index) in translatedItems"
        :key="`${item.ingredient}-${index}`"
        class="rounded-xl border border-amber-100 bg-amber-50/40 px-4 py-3 text-sm"
      >
        <p class="font-semibold text-neutral-900">{{ item.ingredient }}</p>
        <p class="text-neutral-600">{{ item.measure }}</p>
      </li>
    </ul>
  </section>
</template>
