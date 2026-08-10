<script setup lang="ts">
type Row = Record<string, any>

type ColumnType = 'text' | 'icon-boolean'

interface Column {
  key: string
  label: string
  format?: (value: any, row: Row) => string
  type?: ColumnType
}

interface FilterField {
  key: string
  label: string
  type?: 'text' | 'select'
  options?: { value: string | number, label: string }[]
  placeholder?: string
}

const props = defineProps<{
  endpoint: string
  columns: Column[]
  title: string
  pageSize?: number
  filters?: FilterField[]
  itemRoute?: (row: Row) => string
  addRoute?: string
}>()

const { apiFetch } = useApi()

const items = ref<Row[]>([])
const loading = ref(false)
const error = ref('')
const page = ref(1)
const limit = ref(props.pageSize ?? 20)
const total = ref(0)
const pagesCount = ref(0)

// Значения фильтров
const filterValues = ref<Record<string, string>>({})

// Базовый путь для переходов к объекту и кнопке «Добавить»
const basePath = computed(() => `/${props.endpoint.replace(/^\/+|\/+$/g, '')}`)

const hasFilters = computed(() => !!props.filters && props.filters.length > 0)

// Динамические колонки: «Статус» при наличии state_id, иначе «Активность» при наличии is_active
const dynamicColumns = computed<Column[]>(() => {
  if (items.value.length === 0) return []
  const sample = items.value[0]
  if ('state_id' in sample) {
    return [{ key: 'state', label: 'Статус' }]
  }
  if ('is_active' in sample) {
    return [{ key: 'is_active', label: 'Активность', type: 'icon-boolean' as const }]
  }
  return []
})

const displayColumns = computed<Column[]>(() => [...props.columns, ...dynamicColumns.value])

// Извлекаем элементы из ответа: поддерживаем { items: [...] } и прямой массив
function extract(data: any): { items: Row[]; total?: number; pages?: number; page?: number; limit?: number } {
  if (Array.isArray(data)) {
    return { items: data, total: data.length, pages: 1 }
  }
  if (data?.items) {
    return {
      items: data.items,
      total: data.total,
      pages: data.pages,
      page: data.page,
      limit: data.limit,
    }
  }
  if (data?.data && Array.isArray(data.data)) {
    return { items: data.data, total: data.data.length, pages: 1 }
  }
  return { items: [], total: 0, pages: 1 }
}

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    const query: Record<string, unknown> = { page: page.value, limit: limit.value }
    // Добавляем активные фильтры в запрос
    if (hasFilters.value) {
      for (const field of props.filters!) {
        const val = filterValues.value[field.key]
        if (val !== undefined && val !== '') {
          query[field.key] = val
        }
      }
    }
    const data = await apiFetch<any>(props.endpoint, { query })
    const result = extract(data)
    items.value = result.items
    total.value = result.total ?? result.items.length
    pagesCount.value = result.pages ?? (Math.ceil(total.value / limit.value) || 1)
    if (result.page) page.value = result.page
    if (result.limit) limit.value = result.limit
  } catch (err: any) {
    error.value = err?.data?.message || err?.data?.detail || 'Не удалось загрузить данные'
    items.value = []
  } finally {
    loading.value = false
  }
}

function goPage(p: number) {
  if (p < 1 || p > pagesCount.value) return
  page.value = p
  loadData()
}

function applyFilters() {
  page.value = 1
  loadData()
}

function resetFilters() {
  filterValues.value = {}
  page.value = 1
  loadData()
}

async function onRowClick(row: Row) {
  const route = props.itemRoute ? props.itemRoute(row) : `${basePath.value}/${row.id}`
  await navigateTo(route)
}

async function onAdd() {
  await navigateTo(props.addRoute ?? `${basePath.value}/new`)
}

function formatCell(col: Column, row: Row): string {
  const value = row[col.key]
  if (col.format) return col.format(value, row)
  if (value === null || value === undefined) return '—'
  if (typeof value === 'boolean') return value ? 'Да' : 'Нет'
  if (typeof value === 'object') {
    // вложенные объекты: показываем name/title
    return value.name || value.title || value.code || JSON.stringify(value)
  }
  return String(value)
}

await loadData()
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8">
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">{{ title }}</h1>
      <div class="flex items-center gap-4">
        <span class="text-sm text-gray-500">Всего записей: {{ total }}</span>
        <button
          class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          @click="onAdd"
        >
          Добавить
        </button>
      </div>
    </div>

    <!-- Блок фильтров -->
    <div
      v-if="hasFilters"
      class="mb-4 flex flex-wrap items-end gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
    >
      <div v-for="field in filters" :key="field.key" class="flex flex-col gap-1">
        <label class="text-xs font-medium text-gray-600">{{ field.label }}</label>
        <select
          v-if="field.type === 'select'"
          v-model="filterValues[field.key]"
          class="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="">Все</option>
          <option v-for="opt in field.options" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
        <input
          v-else
          v-model="filterValues[field.key]"
          type="text"
          :placeholder="field.placeholder ?? ''"
          class="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          @keydown.enter="applyFilters"
        />
      </div>
      <div class="flex gap-2">
        <button
          class="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
          @click="applyFilters"
        >
          Применить
        </button>
        <button
          class="rounded-md border border-gray-300 px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
          @click="resetFilters"
        >
          Сбросить
        </button>
      </div>
    </div>

    <div class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <!-- Состояние загрузки -->
      <div v-if="loading" class="flex justify-center py-16">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-indigo-600" />
      </div>

      <!-- Ошибка -->
      <div v-else-if="error" class="p-8 text-center">
        <p class="text-red-600">{{ error }}</p>
        <button
          class="mt-3 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          @click="loadData"
        >
          Повторить
        </button>
      </div>

      <!-- Пустой список -->
      <div v-else-if="items.length === 0" class="p-12 text-center text-gray-500">
        Нет данных для отображения
      </div>

      <!-- Таблица -->
      <table v-else class="w-full text-left text-sm">
        <thead class="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th
              v-for="col in displayColumns"
              :key="col.key"
              class="px-4 py-3 font-semibold"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr
            v-for="(row, index) in items"
            :key="index"
            class="cursor-pointer hover:bg-gray-50"
            @click="onRowClick(row)"
          >
            <td v-for="col in displayColumns" :key="col.key" class="px-4 py-3 text-gray-700">
              <!-- Иконка для boolean-колонки «Активность» -->
              <template v-if="col.type === 'icon-boolean'">
                <svg
                  v-if="row[col.key]"
                  class="h-5 w-5 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                <svg
                  v-else
                  class="h-5 w-5 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </template>
              <!-- Обычное текстовое содержимое -->
              <template v-else>
                {{ formatCell(col, row) }}
              </template>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Пагинация -->
      <div
        v-if="!loading && !error && pagesCount > 1"
        class="flex items-center justify-between border-t border-gray-200 px-4 py-3"
      >
        <p class="text-sm text-gray-500">
          Страница {{ page }} из {{ pagesCount }}
        </p>
        <div class="flex gap-1">
          <button
            class="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-40"
            :disabled="page <= 1"
            @click="goPage(page - 1)"
          >
            Назад
          </button>
          <button
            class="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-40"
            :disabled="page >= pagesCount"
            @click="goPage(page + 1)"
          >
            Вперёд
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
