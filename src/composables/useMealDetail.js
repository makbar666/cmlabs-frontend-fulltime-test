import { ref } from 'vue'
import { getMealDetail } from '../services/mealApi'

export function useMealDetail() {
  const meal = ref(null)
  const loading = ref(false)
  const error = ref('')

  async function fetchMealDetail(mealId) {
    loading.value = true
    error.value = ''

    try {
      meal.value = await getMealDetail(mealId)
    } catch (err) {
      error.value = err?.message || 'Gagal mengambil detail meal.'
      meal.value = null
    } finally {
      loading.value = false
    }
  }

  return {
    meal,
    loading,
    error,
    fetchMealDetail,
  }
}
