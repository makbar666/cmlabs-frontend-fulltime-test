<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import BaseContainer from '../components/base/BaseContainer.vue'
import BaseHeading from '../components/base/BaseHeading.vue'
import BaseButton from '../components/base/BaseButton.vue'
import SearchInput from '../components/common/SearchInput.vue'
import Breadcrumb from '../components/common/Breadcrumb.vue'
import MealGrid from '../components/meal/MealGrid.vue'
import { useMeals } from '../composables/useMeals'
import { useLocale } from '../composables/useLocale'
import { getFilteredMeals } from '../utils/helpers'

const route = useRoute()
const keyword = ref('')
const { t } = useLocale()

const { meals, loading, error, fetchMeals } = useMeals()

const ingredientName = computed(() => decodeURIComponent(route.params.ingredientName || ''))
const filteredMeals = computed(() => getFilteredMeals(meals.value, keyword.value))

watch(
  () => route.params.ingredientName,
  (value) => {
    if (value) {
      keyword.value = ''
      fetchMeals(decodeURIComponent(value))
    }
  },
  { immediate: true }
)

const breadcrumbItems = computed(() => [{ label: t('ingredientDetail.breadcrumbIngredients'), to: '/ingredients' }])
</script>

<template>
  <BaseContainer>
    <section class="space-y-8 py-10 md:py-14">
      <Breadcrumb :items="breadcrumbItems" :current="ingredientName" />

      <BaseHeading
        :title="t('ingredientDetail.title', { ingredient: ingredientName })"
        :subtitle="t('ingredientDetail.subtitle')"
      />

      <SearchInput v-model="keyword" :placeholder="t('ingredientDetail.searchPlaceholder')" />

      <div v-if="loading" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <div v-for="index in 8" :key="index" class="h-72 animate-pulse rounded-2xl bg-white/80" />
      </div>

      <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        <p class="mb-3">{{ error }}</p>
        <BaseButton @click="fetchMeals(ingredientName)">{{ t('ingredientDetail.retry') }}</BaseButton>
      </div>

      <div v-else-if="!meals.length" class="rounded-2xl border border-neutral-200 bg-white p-5 text-neutral-600">
        {{ t('ingredientDetail.mealEmpty', { ingredient: ingredientName }) }}
      </div>

      <div v-else-if="!filteredMeals.length" class="rounded-2xl border border-neutral-200 bg-white p-5 text-neutral-600">
        {{ t('ingredientDetail.searchEmpty', { keyword }) }}
      </div>

      <MealGrid v-else :meals="filteredMeals" :from-ingredient="ingredientName" />
    </section>
  </BaseContainer>
</template>
