import { ref } from 'vue'

const toasts = ref([])
let toastId = 0

export function showToast(message, { type = 'success', duration = 2200 } = {}) {
  const id = ++toastId
  toasts.value.push({ id, message, type })

  setTimeout(() => {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }, duration)
}

export function useToast() {
  return {
    toasts,
    showToast,
  }
}
