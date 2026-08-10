<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Новая группа свойств' })

const { fetchModuleOptions } = useFilterOptions()

// Загружаем модули для выбора (module_id — обязательное поле по схеме)
const moduleOptions = await fetchModuleOptions()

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
    title="Новая группа свойств"
    :fields="fields"
    back-route="/property-groups"
    submit-label="Создать"
  />
</template>
