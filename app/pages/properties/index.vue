<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Свойства объектов' })

const { fetchModuleOptions, fetchPropertyGroupOptions, booleanOptions } = useFilterOptions()

// Загружаем модули и группы свойств для фильтров (параметры из OpenAPI)
const [moduleOptions, groupOptions] = await Promise.all([
  fetchModuleOptions(),
  fetchPropertyGroupOptions(),
])

const filters = [
  { key: 'module_id', label: 'Модуль', type: 'select' as const, options: moduleOptions },
  { key: 'group_id', label: 'Группа', type: 'select' as const, options: groupOptions },
  { key: 'is_required', label: 'Обязательное', type: 'select' as const, options: booleanOptions },
  { key: 'is_value_as_time_interval', label: 'Интервал времени', type: 'select' as const, options: booleanOptions },
  { key: 'is_active', label: 'Активность', type: 'select' as const, options: booleanOptions },
]
</script>

<template>
  <DataTable
    endpoint="/properties/"
    title="Свойства объектов"
    :filters="filters"
    :columns="[
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Наименование' },
      { key: 'group_id', label: 'Группа' },
      { key: 'is_required', label: 'Обязательное' },
      { key: 'is_value_as_time_interval', label: 'Интервал времени' },
    ]"
  />
</template>
