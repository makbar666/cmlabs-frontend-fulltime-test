<script setup>
import { useLocale } from '../../composables/useLocale'

defineProps({
  embedUrl: {
    type: String,
    default: '',
  },
})

const { t } = useLocale()
</script>

<template>
  <section v-if="embedUrl" class="rounded-3xl border border-amber-100 bg-white p-6 shadow-sm md:p-7">
    <h2 class="mb-4 text-xl font-bold text-neutral-900">{{ t('meal.videoTutorial') }}</h2>
    <div class="aspect-video overflow-hidden rounded-2xl">
      <iframe
        :src="embedUrl"
        title="Meal tutorial"
        class="h-full w-full"
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
      />
    </div>
  </section>
</template>
