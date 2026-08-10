<script setup lang="ts">
// Универсальная форма создания / редактирования объекта

type FieldType = 'text' | 'number' | 'boolean' | 'select' | 'textarea' | 'date'

interface FormField {
  key: string
  label: string
  type?: FieldType
  required?: boolean
  placeholder?: string
  options?: { value: string | number, label: string }[]
}

const props = defineProps<{
  endpoint: string
  title: string
  fields: FormField[]
  backRoute?: string
  submitLabel?: string
  method?: 'POST' | 'PUT' | 'PATCH'
  entityId?: number | string
  initialData?: Record<string, any>
  extraPayload?: Record<string, any>
  extraValidate?: () => boolean
}>()

const { apiFetch } = useApi()

const form = ref<Record<string, any>>({})
const loading = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string, string>>({})

// Инициализация значений: из initialData (редактирование) или по умолчанию (создание)
for (const field of props.fields) {
  const initialVal = props.initialData?.[field.key]
  if (initialVal !== undefined && initialVal !== null) {
    form.value[field.key] = initialVal
  } else if (field.type === 'boolean') {
    form.value[field.key] = false
  } else if (field.type === 'number') {
    form.value[field.key] = null
  } else {
    form.value[field.key] = ''
  }
}

const basePath = computed(() => `/${props.endpoint.replace(/^\/+|\/+$/g, '')}`)

function buildPayload(): Record<string, any> {
  const payload: Record<string, any> = {}
  for (const field of props.fields) {
    const value = form.value[field.key]
    if (field.type === 'number') {
      payload[field.key] = value === '' || value === null ? null : Number(value)
    } else if (field.type === 'boolean') {
      payload[field.key] = !!value
    } else if (value === '') {
      payload[field.key] = null
    } else {
      payload[field.key] = value
    }
  }
  if (props.extraPayload) {
    Object.assign(payload, props.extraPayload)
  }
  return payload
}

function extractError(err: any): string {
  fieldErrors.value = {}
  if (err?.data?.detail) {
    const detail = err.data.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      const messages: string[] = []
      for (const d of detail) {
        if (d.loc && d.msg) {
          const fieldName = String(d.loc[d.loc.length - 1])
          fieldErrors.value[fieldName] = d.msg
          messages.push(`${d.loc.join('.')}: ${d.msg}`)
        }
      }
      if (messages.length) return messages.join('; ')
    }
  }
  if (err?.data?.message) return err.data.message
  return 'Произошла ошибка. Попробуйте ещё раз.'
}

async function submit() {
  error.value = ''
  fieldErrors.value = {}
  if (props.extraValidate && !props.extraValidate()) return
  loading.value = true
  try {
    // При редактировании (PUT/PATCH) добавляем ID к URL
    const base = props.endpoint.replace(/\/+$/, '')
    const url = props.entityId ? `${base}/${props.entityId}` : props.endpoint
    await apiFetch(url, {
      method: props.method ?? 'POST',
      body: buildPayload(),
    })
    await navigateTo(props.backRoute ?? basePath.value)
  } catch (err: any) {
    error.value = extractError(err)
  } finally {
    loading.value = false
  }
}

async function cancel() {
  await navigateTo(props.backRoute ?? basePath.value)
}
</script>

<template>
  <div class="mx-auto max-w-2xl px-4 py-8">
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">{{ title }}</h1>
    </div>

    <div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <form class="space-y-5" @submit.prevent="submit">
        <div v-for="field in fields" :key="field.key">
          <label class="mb-1 block text-sm font-medium text-gray-700">
            {{ field.label }}
            <span v-if="field.required" class="text-red-500">*</span>
          </label>

          <!-- Текстовое поле -->
          <input
            v-if="!field.type || field.type === 'text'"
            v-model="form[field.key]"
            type="text"
            :placeholder="field.placeholder ?? ''"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />

          <!-- Числовое поле -->
          <input
            v-else-if="field.type === 'number'"
            v-model.number="form[field.key]"
            type="number"
            :placeholder="field.placeholder ?? ''"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />

          <!-- Дата -->
          <input
            v-else-if="field.type === 'date'"
            v-model="form[field.key]"
            type="date"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />

          <!-- Многострочный текст -->
          <textarea
            v-else-if="field.type === 'textarea'"
            v-model="form[field.key]"
            :placeholder="field.placeholder ?? ''"
            rows="3"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />

          <!-- Выпадающий список -->
          <select
            v-else-if="field.type === 'select'"
            v-model="form[field.key]"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">Не выбрано</option>
            <option v-for="opt in field.options" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>

          <!-- Флажок -->
          <div v-else-if="field.type === 'boolean'" class="flex items-center">
            <input
              v-model="form[field.key]"
              type="checkbox"
              class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span class="ml-2 text-sm text-gray-600">Да</span>
          </div>

          <!-- Ошибка поля -->
          <p v-if="fieldErrors[field.key]" class="mt-1 text-sm text-red-600">
            {{ fieldErrors[field.key] }}
          </p>
        </div>

        <!-- Дополнительный контент (например, блоки свойств) -->
        <slot name="extra" />

        <!-- Общая ошибка -->
        <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

        <!-- Кнопки -->
        <div class="flex gap-3 pt-4">
          <button
            type="submit"
            :disabled="loading"
            class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {{ loading ? 'Сохранение...' : (submitLabel ?? 'Сохранить') }}
          </button>
          <button
            type="button"
            class="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            @click="cancel"
          >
            Отмена
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
