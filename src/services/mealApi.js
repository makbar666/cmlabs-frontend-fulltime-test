const BASE_URL = 'https://www.themealdb.com/api/json/v1/1'

async function request(endpoint, fallbackMessage) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    throw new Error(fallbackMessage || error.message || 'Terjadi kesalahan saat mengambil data.')
  }
}

export async function getIngredients() {
  const data = await request('/list.php?i=list', 'Gagal memuat daftar ingredient.')
  return data?.meals ?? []
}

export async function getMealsByIngredient(ingredientName) {
  const params = new URLSearchParams({ i: ingredientName })
  const data = await request(`/filter.php?${params.toString()}`, 'Gagal memuat daftar meal berdasarkan ingredient.')
  return data?.meals ?? []
}

export async function getMealDetail(mealId) {
  const params = new URLSearchParams({ i: mealId })
  const data = await request(`/lookup.php?${params.toString()}`, 'Gagal memuat detail meal.')
  return data?.meals?.[0] ?? null
}

export async function searchMealsByName(keyword) {
  const params = new URLSearchParams({ s: keyword })
  const data = await request(`/search.php?${params.toString()}`, 'Gagal mencari meal.')
  return data?.meals ?? []
}
