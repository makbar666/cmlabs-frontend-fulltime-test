<script setup>
import { computed } from 'vue'
import { useLocale } from '../../composables/useLocale'
import { useTranslatedText } from '../../composables/useTranslatedText'

const props = defineProps({
  instructions: {
    type: String,
    default: '',
  },
})

const { t } = useLocale()
const instructionSource = computed(() => props.instructions || t('meal.noInstructions'))
const { translatedText: translatedInstructions, isTranslating } = useTranslatedText(instructionSource, { maxLength: 350 })
</script>

<template>
  <section class="rounded-3xl border border-amber-100 bg-white p-6 shadow-sm md:p-7">
    <h2 class="mb-4 text-xl font-bold text-neutral-900">{{ t('meal.instructions') }}</h2>
    <div v-if="isTranslating" class="space-y-2">
      <div class="h-4 w-full animate-pulse rounded bg-amber-50" />
      <div class="h-4 w-11/12 animate-pulse rounded bg-amber-50" />
      <div class="h-4 w-10/12 animate-pulse rounded bg-amber-50" />
      <div class="h-4 w-9/12 animate-pulse rounded bg-amber-50" />
      <div class="h-4 w-8/12 animate-pulse rounded bg-amber-50" />
    </div>
    <p v-else class="whitespace-pre-line text-sm leading-relaxed text-neutral-700 md:text-base">{{ translatedInstructions }}</p>
  </section>
</template>
