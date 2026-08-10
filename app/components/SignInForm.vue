<script setup lang="ts">
const { requestCode, signIn } = useAuth()
const route = useRoute()

// Шаг 1: email. Шаг 2: код подтверждения
const step = ref<'email' | 'code'>('email')
const email = ref('')
const code = ref('')
const loading = ref(false)
const errorMessage = ref('')
const codeLifetime = ref<string | null>(null)
const codeResendTimeout = ref(0)
const resendTimer = ref<ReturnType<typeof setInterval> | null>(null)

// Сообщение об ошибке из ответа API
function extractError(error: any): string {
  if (error?.data?.detail) {
    const detail = error.data.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail
        .map((d: any) => (d.msg ? `${d.loc?.join('.') || ''}: ${d.msg}` : JSON.stringify(d)))
        .join('; ')
    }
  }
  if (error?.data?.message) return error.data.message
  return 'Произошла ошибка. Попробуйте ещё раз.'
}

// Этап 1: отправка кода на email
async function submitEmail() {
  errorMessage.value = ''
  if (!email.value || !/^\S+@\S+\.\S+$/.test(email.value)) {
    errorMessage.value = 'Введите корректный адрес электронной почты'
    return
  }
  loading.value = true
  try {
    const data = await requestCode(email.value)
    codeLifetime.value = data.confirmation_code_lifetime
    codeResendTimeout.value = data.confirmation_code_next_attempt_timeout
    startResendTimer()
    step.value = 'code'
  } catch (error: any) {
    errorMessage.value = extractError(error)
  } finally {
    loading.value = false
  }
}

// Этап 2: подтверждение кода
async function submitCode() {
  errorMessage.value = ''
  if (!code.value || code.value.length < 4) {
    errorMessage.value = 'Введите код из письма'
    return
  }
  loading.value = true
  try {
    await signIn(email.value, code.value.trim())
    await navigateTo((route.query.redirect as string) || '/')
  } catch (error: any) {
    errorMessage.value = extractError(error)
  } finally {
    loading.value = false
  }
}

// Обратный отсчёт для повторной отправки кода
function startResendTimer() {
  stopResendTimer()
  resendTimer.value = setInterval(() => {
    codeResendTimeout.value = Math.max(0, codeResendTimeout.value - 1)
    if (codeResendTimeout.value === 0) stopResendTimer()
  }, 1000)
}

function stopResendTimer() {
  if (resendTimer.value) {
    clearInterval(resendTimer.value)
    resendTimer.value = null
  }
}

function formatLifetime(value: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

function backToEmail() {
  step.value = 'email'
  errorMessage.value = ''
}

onBeforeUnmount(() => stopResendTimer())
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50 px-4">
    <div class="w-full max-w-md">
      <div class="mb-6 flex flex-col items-center">
        <img src="/favicon.svg" alt="Логотип" class="h-14 w-14" />
        <h1 class="mt-4 text-2xl font-bold text-gray-900">Олюшкины игрушки</h1>
        <p class="mt-1 text-sm text-gray-500">
          {{ step === 'email' ? 'Войдите с помощью электронной почты' : `Введите код, отправленный на ${email}` }}
        </p>
      </div>

      <div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <form v-if="step === 'email'" class="space-y-4" @submit.prevent="submitEmail">
          <label class="block">
            <span class="mb-1 block text-sm font-medium text-gray-700">Электронная почта</span>
            <input
              v-model="email"
              type="email"
              required
              autocomplete="email"
              placeholder="you@example.com"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </label>

          <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>

          <button
            type="submit"
            :disabled="loading"
            class="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {{ loading ? 'Отправка...' : 'Получить код' }}
          </button>
        </form>

        <form v-else class="space-y-4" @submit.prevent="submitCode">
          <label class="block">
            <span class="mb-1 block text-sm font-medium text-gray-700">Код подтверждения</span>
            <input
              v-model="code"
              type="text"
              required
              inputmode="numeric"
              autocomplete="one-time-code"
              maxlength="6"
              placeholder="••••••"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-center text-lg tracking-[0.5em] focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </label>

          <p v-if="codeLifetime" class="text-sm text-gray-500">
            Код действителен до {{ formatLifetime(codeLifetime) }}
          </p>
          <p v-if="errorMessage" class="text-sm text-red-600">{{ errorMessage }}</p>

          <button
            type="submit"
            :disabled="loading"
            class="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {{ loading ? 'Проверка...' : 'Войти' }}
          </button>

          <div class="flex items-center justify-between text-sm">
            <button type="button" class="text-gray-500 hover:text-gray-700" @click="backToEmail">
              ← Изменить email
            </button>
            <button
              type="button"
              class="text-indigo-600 hover:text-indigo-700 disabled:text-gray-400"
              :disabled="codeResendTimeout > 0"
              @click="submitEmail"
            >
              {{
                codeResendTimeout > 0
                  ? `Отправить повторно через ${codeResendTimeout} с`
                  : 'Отправить повторно'
              }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
