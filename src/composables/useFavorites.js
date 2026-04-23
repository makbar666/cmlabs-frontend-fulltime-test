import { ref } from 'vue'

const STORAGE_KEY = 'meal-app-favorites'
const favoriteMeals = ref([])

function loadFavorites() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    favoriteMeals.value = saved ? JSON.parse(saved) : []
  } catch {
    favoriteMeals.value = []
  }
}

function saveFavorites() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteMeals.value))
}

function normalizeMeal(meal, fromIngredient = '') {
  return {
    idMeal: String(meal.idMeal),
    strMeal: meal.strMeal || '',
    strMealThumb: meal.strMealThumb || '',
    fromIngredient: fromIngredient || '',
  }
}

function isFavoriteMeal(mealId) {
  const id = String(mealId)
  return favoriteMeals.value.some((meal) => String(meal.idMeal) === id)
}

function addFavoriteMeal(meal, fromIngredient = '') {
  if (!meal?.idMeal || isFavoriteMeal(meal.idMeal)) {
    return false
  }

  favoriteMeals.value.unshift(normalizeMeal(meal, fromIngredient))
  saveFavorites()
  return true
}

function removeFavoriteMeal(mealId) {
  const id = String(mealId)
  const beforeLength = favoriteMeals.value.length
  favoriteMeals.value = favoriteMeals.value.filter((meal) => String(meal.idMeal) !== id)
  saveFavorites()
  return favoriteMeals.value.length !== beforeLength
}

function toggleFavoriteMeal(meal, fromIngredient = '') {
  if (!meal?.idMeal) {
    return 'none'
  }

  if (isFavoriteMeal(meal.idMeal)) {
    const removed = removeFavoriteMeal(meal.idMeal)
    return removed ? 'removed' : 'none'
  } else {
    const added = addFavoriteMeal(meal, fromIngredient)
    return added ? 'added' : 'none'
  }
}

loadFavorites()

export function useFavorites() {
  return {
    favoriteMeals,
    isFavoriteMeal,
    addFavoriteMeal,
    removeFavoriteMeal,
    toggleFavoriteMeal,
  }
}
