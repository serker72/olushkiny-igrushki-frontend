<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Группы свойств объектов' })

const { fetchModuleOptions } = useFilterOptions()

// Загружаем модули для фильтра (параметр module_id из OpenAPI)
const moduleOptions = await fetchModuleOptions()

const filters = [
  { key: 'module_id', label: 'Модуль', type: 'select' as const, options: moduleOptions },
]
</script>

<template>
  <DataTable
    endpoint="/property-groups/"
    title="Группы свойств объектов"
    :filters="filters"
    :columns="[
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Наименование' },
      { key: 'code', label: 'Код' },
    ]"
  />
</template>
