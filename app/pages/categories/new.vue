<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Новая категория' })

// CategoryCreateRequestSchema: name (required), sku_prefix (required)
const fields = [
  { key: 'name', label: 'Наименование', type: 'text' as const, required: true, placeholder: 'Введите наименование' },
  { key: 'sku_prefix', label: 'Префикс артикула', type: 'text' as const, required: true, placeholder: 'Введите префикс' },
]
</script>

<template>
  <DataForm
    endpoint="/categories/"
    title="Новая категория"
    :fields="fields"
    back-route="/categories"
    submit-label="Создать"
  />
</template>
