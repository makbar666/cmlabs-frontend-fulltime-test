<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import BaseContainer from '../components/base/BaseContainer.vue'
import BaseButton from '../components/base/BaseButton.vue'
import Breadcrumb from '../components/common/Breadcrumb.vue'
import MealHero from '../components/meal/MealHero.vue'
import IngredientRecipeList from '../components/meal/IngredientRecipeList.vue'
import InstructionSection from '../components/meal/InstructionSection.vue'
import YoutubeEmbed from '../components/meal/YoutubeEmbed.vue'
import { useMealDetail } from '../composables/useMealDetail'
import { useMeals } from '../composables/useMeals'
import BaseHeading from '../components/base/BaseHeading.vue'
import MealGrid from '../components/meal/MealGrid.vue'
import { useLocale } from '../composables/useLocale'
import { useToast } from '../composables/useToast'
import { extractRecipeItems, toYoutubeEmbedUrl } from '../utils/helpers'

const route = useRoute()
const { meal, loading, error, fetchMealDetail } = useMealDetail()
const {
  meals: relatedMealsRaw,
  loading: relatedMealsLoading,
  fetchMeals: fetchRelatedMeals,
} = useMeals()
const { t } = useLocale()
const { showToast } = useToast()
const activeDownloadType = ref('')

const recipeItems = computed(() => extractRecipeItems(meal.value || {}))
const youtubeEmbedUrl = computed(() => toYoutubeEmbedUrl(meal.value?.strYoutube || ''))
const ingredientQuery = computed(() => String(route.query.ingredient || ''))
const primaryIngredient = computed(() => recipeItems.value[0]?.ingredient || '')
const relatedMeals = computed(() =>
  relatedMealsRaw.value.filter((item) => item.idMeal !== meal.value?.idMeal).slice(0, 8)
)
const isDownloading = computed(() => Boolean(activeDownloadType.value))

watch(
  () => route.params.mealId,
  (value) => {
    if (value) {
      fetchMealDetail(value)
    }
  },
  { immediate: true }
)

watch(primaryIngredient, (value) => {
  if (value) {
    fetchRelatedMeals(value)
  }
})

const breadcrumbItems = computed(() => {
  const items = [{ label: t('ingredientDetail.breadcrumbIngredients'), to: '/ingredients' }]

  if (ingredientQuery.value) {
    items.push({
      label: t('meal.mealList'),
      to: `/ingredients/${encodeURIComponent(ingredientQuery.value)}`,
    })
  }

  return items
})

function getDownloadFileName(extension) {
  const baseName = String(meal.value?.strMeal || 'meal-recipe')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  return `${baseName || 'meal-recipe'}.${extension}`
}

function createExportContainer(includeVideoLink = false) {
  const container = document.createElement('div')
  container.style.position = 'fixed'
  container.style.left = '-10000px'
  container.style.top = '0'
  container.style.width = '900px'
  container.style.padding = '28px'
  container.style.background = '#ffffff'
  container.style.color = '#111827'
  container.style.fontFamily = 'Arial, sans-serif'
  container.style.lineHeight = '1.55'
  container.style.border = '1px solid #e5e7eb'

  const title = document.createElement('h1')
  title.textContent = meal.value?.strMeal || 'Meal Recipe'
  title.style.fontSize = '34px'
  title.style.margin = '0 0 10px 0'
  container.appendChild(title)

  const meta = document.createElement('p')
  meta.textContent = `${meal.value?.strCategory || '-'} • ${meal.value?.strArea || '-'}`
  meta.style.margin = '0 0 22px 0'
  meta.style.fontSize = '16px'
  meta.style.color = '#374151'
  container.appendChild(meta)

  const ingredientsHeading = document.createElement('h2')
  ingredientsHeading.textContent = t('meal.ingredientsAndMeasures')
  ingredientsHeading.style.margin = '0 0 10px 0'
  ingredientsHeading.style.fontSize = '24px'
  container.appendChild(ingredientsHeading)

  const ingredientsList = document.createElement('ul')
  ingredientsList.style.margin = '0 0 22px 20px'
  ingredientsList.style.padding = '0'
  recipeItems.value.forEach((item) => {
    const li = document.createElement('li')
    li.textContent = `${item.ingredient}: ${item.measure}`
    li.style.marginBottom = '4px'
    ingredientsList.appendChild(li)
  })
  container.appendChild(ingredientsList)

  const instructionHeading = document.createElement('h2')
  instructionHeading.textContent = t('meal.instructions')
  instructionHeading.style.margin = '0 0 10px 0'
  instructionHeading.style.fontSize = '24px'
  container.appendChild(instructionHeading)

  const instructionText = document.createElement('p')
  instructionText.textContent = meal.value?.strInstructions || t('meal.noInstructions')
  instructionText.style.margin = '0'
  instructionText.style.whiteSpace = 'pre-wrap'
  container.appendChild(instructionText)

  if (includeVideoLink && meal.value?.strYoutube) {
    const videoHeading = document.createElement('h2')
    videoHeading.textContent = t('meal.videoTutorial')
    videoHeading.style.margin = '24px 0 8px 0'
    videoHeading.style.fontSize = '22px'
    container.appendChild(videoHeading)

    const videoText = document.createElement('p')
    videoText.textContent = meal.value.strYoutube
    videoText.style.color = '#1d4ed8'
    container.appendChild(videoText)
  }

  document.body.appendChild(container)
  return container
}

function removeExportContainer(container) {
  if (container?.parentNode) {
    container.parentNode.removeChild(container)
  }
}

async function downloadRecipeAsImage() {
  if (isDownloading.value) return
  activeDownloadType.value = 'image'

  try {
    const container = createExportContainer(false)
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: false,
      backgroundColor: '#ffffff',
      logging: false,
    })
    removeExportContainer(container)

    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = getDownloadFileName('png')
    link.click()
    showToast(t('meal.downloadImageSuccess'))
  } catch {
    showToast(t('meal.downloadError'), { type: 'error' })
  } finally {
    activeDownloadType.value = ''
  }
}

async function downloadRecipeAsPdf() {
  if (isDownloading.value) return
  activeDownloadType.value = 'pdf'

  try {
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = 14
    const maxWidth = pageWidth - margin * 2
    let y = margin

    function ensurePage(linesNeeded = 1, lineHeight = 6) {
      if (y + linesNeeded * lineHeight > pageHeight - margin) {
        pdf.addPage()
        y = margin
      }
    }

    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(18)
    const title = meal.value?.strMeal || 'Meal Recipe'
    const titleLines = pdf.splitTextToSize(title, maxWidth)
    ensurePage(titleLines.length, 8)
    pdf.text(titleLines, margin, y)
    y += titleLines.length * 8

    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(11)
    const meta = `${meal.value?.strCategory || '-'} • ${meal.value?.strArea || '-'}`
    ensurePage(1, 6)
    pdf.text(meta, margin, y)
    y += 9

    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(14)
    ensurePage(1, 8)
    pdf.text(t('meal.ingredientsAndMeasures'), margin, y)
    y += 7

    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(11)
    for (const item of recipeItems.value) {
      const line = `- ${item.ingredient}: ${item.measure}`
      const lines = pdf.splitTextToSize(line, maxWidth)
      ensurePage(lines.length, 6)
      pdf.text(lines, margin, y)
      y += lines.length * 6
    }

    y += 4
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(14)
    ensurePage(1, 8)
    pdf.text(t('meal.instructions'), margin, y)
    y += 7

    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(11)
    const instructions = meal.value?.strInstructions || t('meal.noInstructions')
    const instructionLines = pdf.splitTextToSize(instructions, maxWidth)
    for (const line of instructionLines) {
      ensurePage(1, 6)
      pdf.text(line, margin, y)
      y += 6
    }

    if (meal.value?.strYoutube) {
      y += 4
      pdf.setFont('helvetica', 'bold')
      pdf.setFontSize(13)
      ensurePage(1, 8)
      pdf.text(t('meal.videoTutorial'), margin, y)
      y += 7

      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(11)
      ensurePage(1, 6)
      pdf.textWithLink(meal.value.strYoutube, margin, y, { url: meal.value.strYoutube })
    }

    pdf.save(getDownloadFileName('pdf'))
    showToast(t('meal.downloadPdfSuccess'))
  } catch {
    showToast(t('meal.downloadError'), { type: 'error' })
  } finally {
    activeDownloadType.value = ''
  }
}
</script>

<template>
  <BaseContainer>
    <section class="space-y-8 py-10 md:py-14">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <Breadcrumb :items="breadcrumbItems" :current="meal?.strMeal || t('meal.detailFallback')" />
        <div v-if="meal && !loading && !error" class="flex flex-wrap gap-2">
          <BaseButton
            variant="secondary"
            :disabled="isDownloading"
            :class="isDownloading ? 'cursor-not-allowed opacity-70' : ''"
            @click="downloadRecipeAsImage"
          >
            {{ activeDownloadType === 'image' ? t('meal.downloading') : t('meal.downloadImage') }}
          </BaseButton>
          <BaseButton
            variant="secondary"
            :disabled="isDownloading"
            :class="isDownloading ? 'cursor-not-allowed opacity-70' : ''"
            @click="downloadRecipeAsPdf"
          >
            {{ activeDownloadType === 'pdf' ? t('meal.downloading') : t('meal.downloadPdf') }}
          </BaseButton>
        </div>
      </div>

      <div v-if="loading" class="space-y-5">
        <div class="h-80 animate-pulse rounded-3xl bg-white/80" />
        <div class="h-60 animate-pulse rounded-3xl bg-white/80" />
      </div>

      <div v-else-if="error" class="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
        <p class="mb-3">{{ error }}</p>
        <BaseButton @click="fetchMealDetail(route.params.mealId)">{{ t('meal.retry') }}</BaseButton>
      </div>

      <div v-else-if="!meal" class="rounded-2xl border border-neutral-200 bg-white p-5 text-neutral-600">
        {{ t('meal.detailNotFound') }}
      </div>

      <div v-else class="space-y-8">
        <MealHero :meal="meal" />

        <div class="grid grid-cols-1 gap-5 lg:grid-cols-[1.1fr_1fr]">
          <InstructionSection :instructions="meal.strInstructions" />
          <IngredientRecipeList :items="recipeItems" />
        </div>

        <YoutubeEmbed :embed-url="youtubeEmbedUrl" />

        <section class="space-y-5 rounded-3xl border border-amber-100 bg-white p-6 shadow-sm md:p-7">
          <BaseHeading
            :title="t('meal.relatedTitle')"
            :subtitle="t('meal.relatedSubtitle', { ingredient: primaryIngredient || '-' })"
          />

          <div v-if="relatedMealsLoading" class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div v-for="index in 4" :key="index" class="h-64 animate-pulse rounded-2xl bg-amber-50" />
          </div>

          <div v-else-if="relatedMeals.length">
            <MealGrid :meals="relatedMeals" :from-ingredient="primaryIngredient" />
          </div>

          <p v-else class="text-sm text-neutral-600">{{ t('meal.relatedEmpty') }}</p>
        </section>
      </div>
    </section>
  </BaseContainer>
</template>
