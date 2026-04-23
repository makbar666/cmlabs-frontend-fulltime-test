function normalize(value = '') {
  return String(value).trim().toLowerCase()
}

export function getFilteredIngredients(list = [], keyword = '') {
  const normalizedKeyword = normalize(keyword)

  if (!normalizedKeyword) {
    return list
  }

  return list.filter((item) => normalize(item?.strIngredient).includes(normalizedKeyword))
}

export function getFilteredMeals(list = [], keyword = '') {
  const normalizedKeyword = normalize(keyword)

  if (!normalizedKeyword) {
    return list
  }

  return list.filter((item) => normalize(item?.strMeal).includes(normalizedKeyword))
}

export function toYoutubeEmbedUrl(url = '') {
  if (!url) return ''

  try {
    const parsed = new URL(url)

    if (parsed.hostname.includes('youtu.be')) {
      return `https://www.youtube.com/embed/${parsed.pathname.replace('/', '')}`
    }

    const videoId = parsed.searchParams.get('v')
    return videoId ? `https://www.youtube.com/embed/${videoId}` : ''
  } catch {
    return ''
  }
}

export function extractRecipeItems(meal = {}) {
  const recipeItems = []

  for (let i = 1; i <= 20; i += 1) {
    const ingredient = meal[`strIngredient${i}`]?.trim()
    const measure = meal[`strMeasure${i}`]?.trim()

    if (ingredient) {
      recipeItems.push({
        ingredient,
        measure: measure || '-',
      })
    }
  }

  return recipeItems
}

export function getShortDescription(description = '', maxLength = 120, fallbackText = 'No description available.') {
  const text = description.trim()

  if (!text) {
    return fallbackText
  }

  if (text.length <= maxLength) {
    return text
  }

  return `${text.slice(0, maxLength).trim()}...`
}

export function getIngredientImageUrl(ingredientName = '') {
  const name = String(ingredientName).trim()

  if (!name) {
    return ''
  }

  return `https://www.themealdb.com/images/ingredients/${encodeURIComponent(name)}.png`
}
