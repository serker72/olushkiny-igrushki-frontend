<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Товары' })

const { fetchStateOptions } = useFilterOptions()

// Загружаем статусы модуля для фильтра (параметр state_id из OpenAPI)
const stateOptions = await fetchStateOptions('products')

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'sku', label: 'Артикул' },
  { key: 'name', label: 'Наименование' },
  { key: 'category', label: 'Категория' },
  { key: 'author', label: 'Автор' },
  { key: 'size', label: 'Размер, см' },
  { key: 'price', label: 'Цена' },
  { key: 'price_for_sale', label: 'Цена продажи' },
  { key: 'profit', label: 'Прибыль' },
  { key: 'creation_date', label: 'Дата создания' },
  { key: 'is_permanent_toys', label: 'Постоянная' },
  { key: 'state_id', label: 'Статус' },
]

const filters = [
  { key: 'state_id', label: 'Статус', type: 'select' as const, options: stateOptions },
]
</script>

<template>
  <DataTable
    endpoint="/products/"
    title="Товары"
    :columns="columns"
    :filters="filters"
    :page-size="50"
  />
</template>
