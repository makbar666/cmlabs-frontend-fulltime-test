import { ref } from 'vue'
import { getIngredients } from '../services/mealApi'

export function useIngredients() {
  const ingredients = ref([])
  const loading = ref(false)
  const error = ref('')

  async function fetchIngredients() {
    loading.value = true
    error.value = ''

    try {
      ingredients.value = await getIngredients()
    } catch (err) {
      error.value = err?.message || 'Gagal mengambil data ingredient.'
      ingredients.value = []
    } finally {
      loading.value = false
    }
  }

  return {
    ingredients,
    loading,
    error,
    fetchIngredients,
  }
}
