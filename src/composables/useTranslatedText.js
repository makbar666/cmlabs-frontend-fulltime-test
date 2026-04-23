import { ref, unref, watch } from 'vue'
import { useLocale } from './useLocale'
import { translateText } from '../services/translateApi'

export function useTranslatedText(sourceText, options = {}) {
  const translatedText = ref('')
  const isTranslating = ref(false)
  const { currentLang } = useLocale()
  let requestId = 0

  async function updateTranslation() {
    const textValue = String(unref(sourceText) || '').trim()
    const lang = currentLang.value

    if (!textValue) {
      translatedText.value = ''
      return
    }

    if (lang === 'en') {
      translatedText.value = textValue
      return
    }

    const currentRequest = ++requestId
    isTranslating.value = true

    const result = await translateText(textValue, {
      sourceLang: 'en',
      targetLang: lang,
      ...options,
    })

    if (currentRequest === requestId) {
      translatedText.value = result
      isTranslating.value = false
    }
  }

  watch([() => unref(sourceText), currentLang], updateTranslation, { immediate: true })

  return {
    translatedText,
    isTranslating,
  }
}
