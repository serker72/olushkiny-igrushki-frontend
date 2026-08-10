<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Категории' })

const { fetchStateOptions } = useFilterOptions()

// Загружаем статусы модуля для фильтра (параметр state_id из OpenAPI)
const stateOptions = await fetchStateOptions('categories')

const filters = [
  { key: 'state_id', label: 'Статус', type: 'select' as const, options: stateOptions },
]
</script>

<template>
  <DataTable
    endpoint="/categories/"
    title="Категории"
    :filters="filters"
    :columns="[
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Наименование' },
      { key: 'sku_prefix', label: 'Префикс артикула' },
      { key: 'toy_max_index', label: 'Макс. индекс игрушки' },
    ]"
  />
</template>
