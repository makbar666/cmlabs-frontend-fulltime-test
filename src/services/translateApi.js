const translationCache = new Map()
const pendingTranslations = new Map()
const queue = []
let activeWorkers = 0
const MAX_CONCURRENT_WORKERS = 2

function createCacheKey(text, sourceLang, targetLang) {
  return `${sourceLang}|${targetLang}|${text}`
}

function enqueue(task) {
  return new Promise((resolve, reject) => {
    queue.push({ task, resolve, reject })
    runQueue()
  })
}

function runQueue() {
  while (activeWorkers < MAX_CONCURRENT_WORKERS && queue.length > 0) {
    const job = queue.shift()
    activeWorkers += 1

    Promise.resolve(job.task())
      .then(job.resolve)
      .catch(job.reject)
      .finally(() => {
        activeWorkers -= 1
        runQueue()
      })
  }
}

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function splitLargeText(text, chunkSize) {
  const lines = text.split('\n')
  const chunks = []
  let buffer = ''

  function pushBuffer() {
    const clean = buffer.trim()
    if (clean) {
      chunks.push(clean)
    }
    buffer = ''
  }

  for (const line of lines) {
    const candidate = buffer ? `${buffer}\n${line}` : line

    if (candidate.length <= chunkSize) {
      buffer = candidate
      continue
    }

    pushBuffer()

    if (line.length <= chunkSize) {
      buffer = line
      continue
    }

    const sentences = line.split(/(?<=[.!?])\s+/)
    let sentenceBuffer = ''

    for (const sentence of sentences) {
      const sentenceCandidate = sentenceBuffer ? `${sentenceBuffer} ${sentence}` : sentence

      if (sentenceCandidate.length <= chunkSize) {
        sentenceBuffer = sentenceCandidate
      } else if (sentence.length <= chunkSize) {
        if (sentenceBuffer.trim()) {
          chunks.push(sentenceBuffer.trim())
        }
        sentenceBuffer = sentence
      } else {
        if (sentenceBuffer.trim()) {
          chunks.push(sentenceBuffer.trim())
        }
        sentenceBuffer = ''

        let remaining = sentence
        while (remaining.length > chunkSize) {
          chunks.push(remaining.slice(0, chunkSize).trim())
          remaining = remaining.slice(chunkSize)
        }
        if (remaining.trim()) {
          sentenceBuffer = remaining
        }
      }
    }

    if (sentenceBuffer.trim()) {
      chunks.push(sentenceBuffer.trim())
    }
  }

  pushBuffer()
  return chunks
}

async function requestTranslation(rawText, sourceLang, targetLang) {
  const params = new URLSearchParams({
    q: rawText,
    langpair: `${sourceLang}|${targetLang}`,
  })

  const response = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`)

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  const data = await response.json()
  return data?.responseData?.translatedText?.trim() || rawText
}

export async function translateText(text, { sourceLang = 'en', targetLang = 'en', maxLength = 450 } = {}) {
  const rawText = String(text || '').trim()

  if (!rawText) {
    return ''
  }

  if (sourceLang === targetLang) {
    return rawText
  }

  if (rawText.length > maxLength) {
    const parts = splitLargeText(rawText, maxLength)
    const translatedParts = []

    for (const part of parts) {
      const translatedPart = await translateText(part, { sourceLang, targetLang, maxLength })
      translatedParts.push(translatedPart)
    }

    return translatedParts.join('\n')
  }

  const cacheKey = createCacheKey(rawText, sourceLang, targetLang)
  const cached = translationCache.get(cacheKey)

  if (cached) {
    return cached
  }

  const pending = pendingTranslations.get(cacheKey)
  if (pending) {
    return pending
  }

  const translationPromise = enqueue(async () => {
    try {
      let translated = rawText

      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          translated = await requestTranslation(rawText, sourceLang, targetLang)
          break
        } catch (error) {
          if (attempt === 2) {
            throw error
          }

          await delay(250 + attempt * 250)
        }
      }

      translationCache.set(cacheKey, translated)
      return translated
    } catch {
      return rawText
    } finally {
      pendingTranslations.delete(cacheKey)
    }
  })

  pendingTranslations.set(cacheKey, translationPromise)

  try {
    return await translationPromise
  } catch {
    return rawText
  }
}
