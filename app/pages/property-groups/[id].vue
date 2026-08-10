<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Редактирование группы свойств' })

const route = useRoute()
const id = route.params.id as string
const { apiFetch } = useApi()
const { fetchModuleOptions } = useFilterOptions()

// Загружаем данные объекта и опции для select
const [itemData, moduleOptions] = await Promise.all([
  apiFetch<any>(`/property-groups/${id}`),
  fetchModuleOptions(),
])

// Ответ может быть { item: {...} } или прямой объект
const item = itemData?.item ?? itemData

// PropertyGroupCreateRequestSchema: module_id (required), code (required), name (required)
const fields = [
  { key: 'module_id', label: 'Модуль', type: 'select' as const, required: true, options: moduleOptions },
  { key: 'name', label: 'Наименование', type: 'text' as const, required: true, placeholder: 'Введите наименование' },
  { key: 'code', label: 'Код', type: 'text' as const, required: true, placeholder: 'Введите код' },
]
</script>

<template>
  <DataForm
    endpoint="/property-groups/"
    title="Редактирование группы свойств"
    :fields="fields"
    :entity-id="id"
    :initial-data="item"
    method="PUT"
    back-route="/property-groups"
    submit-label="Сохранить"
  />
</template>
