<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Редактирование категории' })

const route = useRoute()
const id = route.params.id as string
const { apiFetch } = useApi()
const { fetchStateOptions } = useFilterOptions()

const [itemData, stateOptions] = await Promise.all([
  apiFetch<any>(`/categories/${id}`),
  fetchStateOptions('categories'),
])

const item = itemData?.item ?? itemData

// CategoryCreateRequestSchema: name (required), sku_prefix (required)
const fields = [
  { key: 'name', label: 'Наименование', type: 'text' as const, required: true, placeholder: 'Введите наименование' },
  { key: 'sku_prefix', label: 'Префикс артикула', type: 'text' as const, required: true, placeholder: 'Введите префикс' },
  { key: 'state_id', label: 'Статус', type: 'select' as const, required: false, options: stateOptions },
]
</script>

<template>
  <DataForm
    endpoint="/categories/"
    title="Редактирование категории"
    :fields="fields"
    :entity-id="id"
    :initial-data="item"
    method="PUT"
    back-route="/categories"
    submit-label="Сохранить"
  />
</template>
