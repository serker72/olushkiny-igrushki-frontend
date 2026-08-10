<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Новый товар' })

const { apiFetch } = useApi()
const { fetchCategoryOptions } = useFilterOptions()

// Загружаем категории и список свойств товара
const [categoryOptions, propertiesData] = await Promise.all([
  fetchCategoryOptions(),
  apiFetch<any>('/products/properties'),
])

const properties = propertiesData?.items ?? propertiesData?.data ?? (Array.isArray(propertiesData) ? propertiesData : [])

// ProductCreateRequestSchema: category_id, sku, name, is_permanent_toys, creation_date,
//   size, cost_of_work, cost_of_materials, price_for_sale (required),
//   author, price, profit, hook_number, spoke_number (optional)
const fields = [
  { key: 'category_id', label: 'Категория', type: 'select' as const, required: true, options: categoryOptions },
  { key: 'sku', label: 'Артикул', type: 'text' as const, required: true, placeholder: 'Введите артикул' },
  { key: 'name', label: 'Наименование', type: 'text' as const, required: true, placeholder: 'Введите наименование' },
  { key: 'creation_date', label: 'Дата создания', type: 'date' as const, required: true },
  { key: 'size', label: 'Размер, см', type: 'number' as const, required: true, placeholder: '0' },
  { key: 'cost_of_work', label: 'Стоимость работы', type: 'number' as const, required: true, placeholder: '0.00' },
  { key: 'cost_of_materials', label: 'Стоимость материалов', type: 'number' as const, required: true, placeholder: '0.00' },
  { key: 'price_for_sale', label: 'Цена продажи', type: 'number' as const, required: true, placeholder: '0.00' },
  { key: 'price', label: 'Цена', type: 'number' as const, placeholder: '0.00' },
  { key: 'author', label: 'Автор', type: 'text' as const, placeholder: 'Введите автора' },
  { key: 'is_permanent_toys', label: 'Постоянная', type: 'boolean' as const, required: true },
  { key: 'hook_number', label: 'Номер крючка', type: 'number' as const, placeholder: '0' },
  { key: 'spoke_number', label: 'Номер спицы', type: 'number' as const, placeholder: '0' },
]

// Состояние блока свойств
const propsComp = ref<{ validate: () => boolean } | null>(null)
const propertiesPayload = ref<any[]>([])

function validateProperties() {
  return propsComp.value?.validate() ?? true
}
</script>

<template>
  <DataForm
    endpoint="/products/"
    title="Новый товар"
    :fields="fields"
    :extra-payload="{ properties: propertiesPayload }"
    :extra-validate="validateProperties"
    back-route="/products"
    submit-label="Создать"
  >
    <template #extra>
      <ProductProperties
        ref="propsComp"
        :properties="properties"
        @update:payload="propertiesPayload = $event"
      />
    </template>
  </DataForm>
</template>
