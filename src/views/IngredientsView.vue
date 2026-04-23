<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import BaseContainer from '../components/base/BaseContainer.vue'
import BaseHeading from '../components/base/BaseHeading.vue'
import BaseButton from '../components/base/BaseButton.vue'
import SearchInput from '../components/common/SearchInput.vue'
import IngredientGrid from '../components/ingredient/IngredientGrid.vue'
import IngredientHighlight from '../components/ingredient/IngredientHighlight.vue'
import { useIngredients } from '../composables/useIngredients'
import { useLocale } from '../composables/useLocale'
import { getFilteredIngredients } from '../utils/helpers'

const keyword = ref('')
const INITIAL_BATCH = 12
const LOAD_MORE_BATCH = 12
const visibleCount = ref(INITIAL_BATCH)
const { ingredients, loading, error, fetchIngredients } = useIngredients()
const { t } = useLocale()

const filteredIngredients = computed(() => getFilteredIngredients(ingredients.value, keyword.value))
const visibleIngredients = computed(() => filteredIngredients.value.slice(0, visibleCount.value))
const hasMoreIngredients = computed(() => filteredIngredients.value.length > visibleCount.value)

function showMoreIngredients() {
  visibleCount.value += LOAD_MORE_BATCH
}

watch(keyword, () => {
  visibleCount.value = INITIAL_BATCH
})

onMounted(() => {
  fetchIngredients()
})
</script>

<template>
  <BaseContainer>
    <section class="space-y-8 py-10 md:py-14">
      <BaseHeading
        :title="t('ingredient.pageTitle')"
        :subtitle="t('ingredient.pageSubtitle')"
      />

      <SearchInput v-model="keyword" :placeholder="t('ingredient.searchPlaceholder')" />

      <div v-if="loading" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="index in 9" :key="index" class="h-44 animate-pulse rounded-2xl bg-white/80" />
      </div>

      <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        <p class="mb-3">{{ error }}</p>
        <BaseButton @click="fetchIngredients">{{ t('ingredient.retry') }}</BaseButton>
      </div>

      <div v-else-if="!ingredients.length" class="rounded-2xl border border-neutral-200 bg-white p-5 text-neutral-600">
        {{ t('ingredient.apiEmpty') }}
      </div>

      <div v-else-if="!filteredIngredients.length" class="rounded-2xl border border-neutral-200 bg-white p-5 text-neutral-600">
        {{ t('ingredient.searchEmpty', { keyword }) }}
      </div>

      <template v-else>
        <IngredientHighlight :ingredients="filteredIngredients" />

        <IngredientGrid :ingredients="visibleIngredients" />

        <div v-if="hasMoreIngredients" class="mt-8 flex justify-center">
          <BaseButton variant="secondary" @click="showMoreIngredients">{{ t('ingredient.loadMore') }}</BaseButton>
        </div>
      </template>
    </section>
  </BaseContainer>
</template>
