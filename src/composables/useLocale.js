import { ref } from 'vue'

const supportedLanguages = ['en', 'id']
const savedLanguage = localStorage.getItem('meal-app-lang')
const currentLang = ref(supportedLanguages.includes(savedLanguage) ? savedLanguage : 'en')

const messages = {
  en: {
    nav: {
      openSearch: 'Open search',
      toggleDarkMode: 'Toggle dark mode',
      openFavorites: 'Open favorites',
      browseIngredients: 'Browse Ingredients',
      close: 'Close',
      searchPlaceholder: 'Search ingredient or meal...',
      ingredients: 'Ingredients',
      meals: 'Meals',
      searchingMeals: 'Searching meals...',
      noIngredientMatch: 'No matching ingredients found.',
      noMealMatch: 'No matching meals found.',
      mealHint: 'Type at least 2 characters to search meals.',
      searchSpotlight: 'Search',
      favorites: 'Favorites',
      noFavorites: 'No favorite meals yet.',
      removeFavorite: 'Remove',
      addedToFavorites: '{meal} added to favorites.',
      removedFromFavorites: '{meal} removed from favorites.',
    },
    ingredient: {
      highlightTitle: 'Ingredient Spotlight',
      seeMeals: 'View meals for this ingredient',
      prev: 'Prev',
      next: 'Next',
      seeMeal: 'View meals',
      noDescription: 'No description available.',
      loadMore: 'Show more',
      pageTitle: 'Explore Ingredients',
      pageSubtitle: 'Find your favorite ingredients and browse available meals from TheMealDB.',
      searchPlaceholder: 'Search ingredients by name...',
      retry: 'Try again',
      apiEmpty: 'No ingredients returned from API.',
      searchEmpty: 'No ingredients found for "{keyword}".',
    },
    ingredientDetail: {
      breadcrumbIngredients: 'Ingredients',
      title: 'Meals with {ingredient}',
      subtitle: 'Search meals by name to explore faster.',
      searchPlaceholder: 'Search meals by name...',
      retry: 'Try again',
      mealEmpty: 'No meals found for "{ingredient}".',
      searchEmpty: 'No meals match "{keyword}".',
    },
    meal: {
      detailFallback: 'Meal Detail',
      mealList: 'Meal List',
      detailNotFound: 'Meal detail not found.',
      retry: 'Try again',
      ingredientsAndMeasures: 'Ingredients & Measures',
      instructions: 'Instructions',
      noInstructions: 'No instructions available.',
      videoTutorial: 'Video Tutorial',
      unknownCategory: 'Unknown Category',
      seeDetail: 'View detail',
      relatedTitle: 'Other Highlighted Menus',
      relatedSubtitle: 'You might also like these meals using {ingredient}.',
      relatedEmpty: 'No other highlighted menus found yet.',
      downloadImage: 'Download Image',
      downloadPdf: 'Download PDF',
      downloading: 'Preparing...',
      downloadImageSuccess: 'Recipe image downloaded.',
      downloadPdfSuccess: 'Recipe PDF downloaded.',
      downloadError: 'Failed to download recipe.',
    },
  },
  id: {
    nav: {
      openSearch: 'Buka pencarian',
      toggleDarkMode: 'Ubah dark mode',
      openFavorites: 'Buka favorit',
      browseIngredients: 'Jelajahi Bahan',
      close: 'Tutup',
      searchPlaceholder: 'Cari bahan atau meal...',
      ingredients: 'Bahan',
      meals: 'Meal',
      searchingMeals: 'Mencari meal...',
      noIngredientMatch: 'Tidak ada bahan yang cocok.',
      noMealMatch: 'Tidak ada meal yang cocok.',
      mealHint: 'Ketik minimal 2 karakter untuk mencari meal.',
      searchSpotlight: 'Cari',
      favorites: 'Favorit',
      noFavorites: 'Belum ada meal favorit.',
      removeFavorite: 'Hapus',
      addedToFavorites: '{meal} ditambahkan ke favorit.',
      removedFromFavorites: '{meal} dihapus dari favorit.',
    },
    ingredient: {
      highlightTitle: 'Sorotan Bahan',
      seeMeals: 'Lihat meal dari bahan ini',
      prev: 'Sebelumnya',
      next: 'Berikutnya',
      seeMeal: 'Lihat meal',
      noDescription: 'Deskripsi tidak tersedia.',
      loadMore: 'Munculkan lebih banyak',
      pageTitle: 'Jelajahi Bahan',
      pageSubtitle: 'Temukan bahan favoritmu lalu lihat daftar meal dari TheMealDB.',
      searchPlaceholder: 'Cari bahan berdasarkan nama...',
      retry: 'Coba lagi',
      apiEmpty: 'Bahan tidak ditemukan dari API.',
      searchEmpty: 'Tidak ada bahan yang cocok dengan "{keyword}".',
    },
    ingredientDetail: {
      breadcrumbIngredients: 'Bahan',
      title: 'Meal dengan {ingredient}',
      subtitle: 'Cari meal berdasarkan nama agar lebih cepat.',
      searchPlaceholder: 'Cari meal berdasarkan nama...',
      retry: 'Coba lagi',
      mealEmpty: 'Meal tidak ditemukan untuk "{ingredient}".',
      searchEmpty: 'Tidak ada meal yang cocok dengan "{keyword}".',
    },
    meal: {
      detailFallback: 'Detail Meal',
      mealList: 'Daftar Meal',
      detailNotFound: 'Detail meal tidak ditemukan.',
      retry: 'Coba lagi',
      ingredientsAndMeasures: 'Bahan & Takaran',
      instructions: 'Instruksi',
      noInstructions: 'Instruksi tidak tersedia.',
      videoTutorial: 'Video Tutorial',
      unknownCategory: 'Kategori Tidak Diketahui',
      seeDetail: 'Lihat detail',
      relatedTitle: 'Highlight Menu Lain',
      relatedSubtitle: 'Kamu juga mungkin suka menu lain dengan bahan {ingredient}.',
      relatedEmpty: 'Belum ada menu highlight lain yang ditemukan.',
      downloadImage: 'Unduh Gambar',
      downloadPdf: 'Unduh PDF',
      downloading: 'Menyiapkan...',
      downloadImageSuccess: 'Gambar resep berhasil diunduh.',
      downloadPdfSuccess: 'PDF resep berhasil diunduh.',
      downloadError: 'Gagal mengunduh resep.',
    },
  },
}

function resolveMessage(key, lang) {
  return key.split('.').reduce((accumulator, segment) => accumulator?.[segment], messages[lang])
}

function formatMessage(message, params = {}) {
  return String(message).replace(/\{(\w+)\}/g, (_, token) => params[token] ?? '')
}

function setLanguage(lang) {
  if (!supportedLanguages.includes(lang)) {
    return
  }

  currentLang.value = lang
  localStorage.setItem('meal-app-lang', lang)
}

function t(key, params = {}) {
  const message = resolveMessage(key, currentLang.value) ?? resolveMessage(key, 'en') ?? key
  return formatMessage(message, params)
}

export function useLocale() {
  return {
    currentLang,
    setLanguage,
    t,
  }
}
