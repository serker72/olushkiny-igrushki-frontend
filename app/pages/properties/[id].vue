<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Редактирование свойства' })

const route = useRoute()
const id = route.params.id as string
const { apiFetch } = useApi()
const { fetchModuleOptions, fetchPropertyGroupOptions } = useFilterOptions()

const [itemData, moduleOptions, groupOptions] = await Promise.all([
  apiFetch<any>(`/properties/${id}`),
  fetchModuleOptions(),
  fetchPropertyGroupOptions(),
])

const item = itemData?.item ?? itemData

// PropertyCreateRequestSchema: module_id (required), name (required), is_required (required), group_id (optional)
const fields = [
  { key: 'module_id', label: 'Модуль', type: 'select' as const, required: true, options: moduleOptions },
  { key: 'group_id', label: 'Группа', type: 'select' as const, options: groupOptions },
  { key: 'name', label: 'Наименование', type: 'text' as const, required: true, placeholder: 'Введите наименование' },
  { key: 'is_required', label: 'Обязательное', type: 'boolean' as const, required: true },
  { key: 'is_value_as_time_interval', label: 'Интервал времени', type: 'boolean' as const, required: true },
  { key: 'is_active', label: 'Активность', type: 'boolean' as const, required: true },
]
</script>

<template>
  <DataForm
    endpoint="/properties/"
    title="Редактирование свойства"
    :fields="fields"
    :entity-id="id"
    :initial-data="item"
    method="PUT"
    back-route="/properties"
    submit-label="Сохранить"
  />
</template>
