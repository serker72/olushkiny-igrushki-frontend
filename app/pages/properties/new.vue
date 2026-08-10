<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Новое свойство' })

const { fetchModuleOptions, fetchPropertyGroupOptions } = useFilterOptions()

// Загружаем модули и группы свойств для выбора
const [moduleOptions, groupOptions] = await Promise.all([
  fetchModuleOptions(),
  fetchPropertyGroupOptions(),
])

// PropertyCreateRequestSchema: module_id (required), name (required), is_required (required), group_id (optional)
const fields = [
  { key: 'module_id', label: 'Модуль', type: 'select' as const, required: true, options: moduleOptions },
  { key: 'group_id', label: 'Группа', type: 'select' as const, options: groupOptions },
  { key: 'name', label: 'Наименование', type: 'text' as const, required: true, placeholder: 'Введите наименование' },
  { key: 'is_required', label: 'Обязательное', type: 'boolean' as const, required: true },
  { key: 'is_value_as_time_interval', label: 'Интервал времени', type: 'boolean' as const, required: true },
]
</script>

<template>
  <DataForm
    endpoint="/properties/"
    title="Новое свойство"
    :fields="fields"
    back-route="/properties"
    submit-label="Создать"
  />
</template>
