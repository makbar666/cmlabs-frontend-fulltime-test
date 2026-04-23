<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { getIngredients, searchMealsByName } from './services/mealApi'
import { useLocale } from './composables/useLocale'
import { useFavorites } from './composables/useFavorites'
import { useToast } from './composables/useToast'
import { translateText } from './services/translateApi'
import { getFilteredIngredients } from './utils/helpers'

const isDarkMode = ref(false)
const searchQuery = ref('')
const isSearchDialogOpen = ref(false)
const isFavoritesDialogOpen = ref(false)
const ingredientList = ref([])
const mealResults = ref([])
const mealLoading = ref(false)
const searchLookupQuery = ref('')
const { currentLang, setLanguage, t } = useLocale()
const { favoriteMeals, removeFavoriteMeal } = useFavorites()
const { toasts } = useToast()

const filteredIngredientResults = computed(() => {
  const fromOriginal = getFilteredIngredients(ingredientList.value, searchQuery.value)
  const fromLookup =
    searchLookupQuery.value && searchLookupQuery.value !== searchQuery.value
      ? getFilteredIngredients(ingredientList.value, searchLookupQuery.value)
      : []

  const merged = [...fromOriginal, ...fromLookup]
  const unique = merged.filter(
    (item, index) =>
      merged.findIndex((other) => (other.idIngredient || other.strIngredient) === (item.idIngredient || item.strIngredient)) === index
  )

  return unique.slice(0, 5)
})

const shouldShowMealSection = computed(() => searchQuery.value.trim().length >= 2)
const hasAnyResults = computed(() => filteredIngredientResults.value.length > 0 || mealResults.value.length > 0)

let searchTimer
let lookupTimer

function applyTheme() {
  document.documentElement.classList.toggle('dark', isDarkMode.value)
  localStorage.setItem('meal-app-theme', isDarkMode.value ? 'dark' : 'light')
}

function toggleDarkMode() {
  isDarkMode.value = !isDarkMode.value
  applyTheme()
}

function openSearchDialog() {
  isFavoritesDialogOpen.value = false
  isSearchDialogOpen.value = true
}

function closeSearchDialog() {
  isSearchDialogOpen.value = false
  searchQuery.value = ''
  mealResults.value = []
}

function openFavoritesDialog() {
  isSearchDialogOpen.value = false
  isFavoritesDialogOpen.value = true
}

function closeFavoritesDialog() {
  isFavoritesDialogOpen.value = false
}

function toggleLanguage() {
  setLanguage(currentLang.value === 'en' ? 'id' : 'en')
}

function handleResultClick() {
  closeSearchDialog()
}

function handleFavoriteClick() {
  closeFavoritesDialog()
}

async function loadIngredientsForSearch() {
  try {
    ingredientList.value = await getIngredients()
  } catch {
    ingredientList.value = []
  }
}

async function runMealSearch(keyword) {
  const cleanKeyword = keyword.trim()

  if (cleanKeyword.length < 2) {
    mealResults.value = []
    mealLoading.value = false
    return
  }

  mealLoading.value = true

  try {
    const meals = await searchMealsByName(cleanKeyword)
    mealResults.value = meals.slice(0, 5)
  } catch {
    mealResults.value = []
  } finally {
    mealLoading.value = false
  }
}

async function resolveLookupKeyword(value) {
  const cleanValue = value.trim()

  if (!cleanValue) {
    searchLookupQuery.value = ''
    return ''
  }

  if (currentLang.value !== 'id') {
    searchLookupQuery.value = cleanValue
    return cleanValue
  }

  const translated = await translateText(cleanValue, {
    sourceLang: 'id',
    targetLang: 'en',
    maxLength: 120,
  })

  const lookup = translated.trim() || cleanValue
  searchLookupQuery.value = lookup
  return lookup
}

watch(searchQuery, (value) => {
  clearTimeout(searchTimer)
  clearTimeout(lookupTimer)

  if (!value.trim()) {
    mealResults.value = []
    searchLookupQuery.value = ''
    return
  }

  lookupTimer = setTimeout(async () => {
    const lookupKeyword = await resolveLookupKeyword(value)
    searchTimer = setTimeout(() => runMealSearch(lookupKeyword), 220)
  }, 180)
})

watch(currentLang, async () => {
  const activeQuery = searchQuery.value.trim()
  if (!activeQuery) {
    return
  }

  const lookupKeyword = await resolveLookupKeyword(activeQuery)
  runMealSearch(lookupKeyword)
})

onMounted(() => {
  isDarkMode.value = localStorage.getItem('meal-app-theme') === 'dark'
  applyTheme()
  loadIngredientsForSearch()
})
</script>

<template>
  <div class="app-shell">
    <header class="app-header sticky top-0 z-20 border-b border-amber-100/80 backdrop-blur">
      <div class="mx-auto flex min-h-16 w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:flex-nowrap md:px-8">
        <RouterLink to="/ingredients" class="text-lg font-extrabold tracking-tight text-amber-600">
          Meal Scope
        </RouterLink>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded-xl border border-amber-200 bg-white p-2 text-neutral-700 transition hover:bg-amber-50"
            :aria-label="t('nav.openSearch')"
            @click="openSearchDialog"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.65" y1="16.65" x2="21" y2="21" />
            </svg>
          </button>

          <button
            type="button"
            class="rounded-xl border border-amber-200 bg-white p-2 text-neutral-700 transition hover:bg-amber-50"
            :aria-label="t('nav.openFavorites')"
            @click="openFavoritesDialog"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>

          <button
            type="button"
            class="rounded-xl border border-amber-200 bg-white p-2 text-neutral-700 transition hover:bg-amber-50"
            :aria-label="t('nav.toggleDarkMode')"
            @click="toggleDarkMode"
          >
            <svg
              v-if="isDarkMode"
              class="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
            <svg
              v-else
              class="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3c0 0 0 0 0 0a7 7 0 0 0 9.79 9.79z" />
            </svg>
          </button>

          <button
            type="button"
            class="rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-amber-50"
            @click="toggleLanguage"
          >
            {{ currentLang === 'en' ? 'ID' : 'EN' }}
          </button>

          <RouterLink
            to="/ingredients"
            class="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
          >
            {{ t('nav.browseIngredients') }}
          </RouterLink>
        </div>
      </div>
    </header>

    <Transition name="dialog">
      <div
        v-if="isSearchDialogOpen"
        class="dialog-backdrop fixed inset-0 z-40 flex items-start justify-center bg-black/45 p-4 pt-20"
        @click.self="closeSearchDialog"
      >
        <div class="dialog-content app-search-panel w-full max-w-2xl rounded-2xl border border-amber-100 bg-white p-4 shadow-2xl">
          <div class="mb-3 flex items-center gap-2">
            <input
              v-model="searchQuery"
              type="search"
              autofocus
              :placeholder="t('nav.searchPlaceholder')"
              class="app-search-input w-full rounded-xl border px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-amber-300"
            />
            <button
              type="button"
              class="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
              @click="closeSearchDialog"
            >
              {{ t('nav.close') }}
            </button>
          </div>

          <div class="space-y-3">
            <div>
              <p class="mb-2 text-xs font-bold uppercase tracking-wide text-amber-600">{{ t('nav.ingredients') }}</p>
              <div v-if="filteredIngredientResults.length" class="space-y-1">
                <RouterLink
                  v-for="item in filteredIngredientResults"
                  :key="item.idIngredient || item.strIngredient"
                  :to="`/ingredients/${encodeURIComponent(item.strIngredient)}`"
                  class="block rounded-lg px-2 py-2 text-sm text-neutral-700 transition hover:bg-amber-50"
                  @click="handleResultClick"
                >
                  {{ item.strIngredient }}
                </RouterLink>
              </div>
              <p v-else class="text-xs text-neutral-500">{{ t('nav.noIngredientMatch') }}</p>
            </div>

            <div v-if="shouldShowMealSection">
              <p class="mb-2 text-xs font-bold uppercase tracking-wide text-amber-600">{{ t('nav.meals') }}</p>
              <p v-if="mealLoading" class="text-xs text-neutral-500">{{ t('nav.searchingMeals') }}</p>
              <div v-else-if="mealResults.length" class="space-y-1">
                <RouterLink
                  v-for="meal in mealResults"
                  :key="meal.idMeal"
                  :to="`/meals/${meal.idMeal}`"
                  class="block rounded-lg px-2 py-2 text-sm text-neutral-700 transition hover:bg-amber-50"
                  @click="handleResultClick"
                >
                  {{ meal.strMeal }}
                </RouterLink>
              </div>
              <p v-else class="text-xs text-neutral-500">{{ t('nav.noMealMatch') }}</p>
            </div>

            <p v-if="!hasAnyResults && !mealLoading && !shouldShowMealSection" class="text-xs text-neutral-500">
              {{ t('nav.mealHint') }}
            </p>
          </div>
        </div>
      </div>
    </Transition>

    <Transition name="dialog">
      <div
        v-if="isFavoritesDialogOpen"
        class="dialog-backdrop fixed inset-0 z-40 flex items-start justify-center bg-black/45 p-4 pt-20"
        @click.self="closeFavoritesDialog"
      >
        <div class="dialog-content app-search-panel w-full max-w-2xl rounded-2xl border border-amber-100 bg-white p-4 shadow-2xl">
          <div class="mb-3 flex items-center justify-between gap-2">
            <h3 class="text-lg font-bold text-neutral-900">{{ t('nav.favorites') }}</h3>
            <button
              type="button"
              class="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
              @click="closeFavoritesDialog"
            >
              {{ t('nav.close') }}
            </button>
          </div>

          <div v-if="favoriteMeals.length" class="space-y-2">
            <div
              v-for="meal in favoriteMeals"
              :key="meal.idMeal"
              class="flex items-center gap-3 rounded-xl border border-amber-100 p-2"
            >
              <img :src="meal.strMealThumb" :alt="meal.strMeal" class="h-14 w-14 rounded-lg object-cover" />
              <RouterLink
                :to="`/meals/${meal.idMeal}`"
                class="min-w-0 flex-1 truncate text-sm font-semibold text-neutral-800 hover:text-amber-600"
                @click="handleFavoriteClick"
              >
                {{ meal.strMeal }}
              </RouterLink>
              <button
                type="button"
                class="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                @click="removeFavoriteMeal(meal.idMeal)"
              >
                {{ t('nav.removeFavorite') }}
              </button>
            </div>
          </div>

          <p v-else class="text-sm text-neutral-500">{{ t('nav.noFavorites') }}</p>
        </div>
      </div>
    </Transition>

    <main>
      <RouterView />
    </main>

    <div class="pointer-events-none fixed right-4 top-20 z-50 flex w-full max-w-sm flex-col gap-2">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="rounded-xl border px-4 py-3 text-sm font-semibold shadow-md"
          :class="
            toast.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          "
        >
          {{ toast.message }}
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.22s ease;
}

.dialog-enter-active .dialog-content,
.dialog-leave-active .dialog-content {
  transition:
    transform 0.24s ease,
    opacity 0.24s ease;
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}

.dialog-enter-from .dialog-content,
.dialog-leave-to .dialog-content {
  opacity: 0;
  transform: translateY(-10px) scale(0.98);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.22s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}
</style>
