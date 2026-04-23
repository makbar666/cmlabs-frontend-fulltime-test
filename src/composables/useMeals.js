import { ref } from 'vue'
import { getMealsByIngredient } from '../services/mealApi'

export function useMeals() {
  const meals = ref([])
  const loading = ref(false)
  const error = ref('')

  async function fetchMeals(ingredientName) {
    loading.value = true
    error.value = ''

    try {
      meals.value = await getMealsByIngredient(ingredientName)
    } catch (err) {
      error.value = err?.message || 'Gagal mengambil daftar meal.'
      meals.value = []
    } finally {
      loading.value = false
    }
  }

  return {
    meals,
    loading,
    error,
    fetchMeals,
  }
}
