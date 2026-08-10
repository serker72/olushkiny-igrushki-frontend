<script setup lang="ts">
definePageMeta({ layout: 'default', title: 'Редактирование товара' })

const route = useRoute()
const id = route.params.id as string
const { apiFetch } = useApi()
const { fetchCategoryOptions, fetchStateOptions } = useFilterOptions()

const [itemData, categoryOptions, stateOptions, propertiesData] = await Promise.all([
  apiFetch<any>(`/products/${id}`),
  fetchCategoryOptions(),
  fetchStateOptions('products'),
  apiFetch<any>('/products/properties', { query: { entity_id: id } }),
])

const item = itemData?.item ?? itemData
const properties = propertiesData?.items ?? propertiesData?.data ?? (Array.isArray(propertiesData) ? propertiesData : [])

// ProductCreateRequestSchema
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
  { key: 'state_id', label: 'Статус', type: 'select' as const, required: false, options: stateOptions },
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
    title="Редактирование товара"
    :fields="fields"
    :entity-id="id"
    :initial-data="item"
    :extra-payload="{ properties: propertiesPayload }"
    :extra-validate="validateProperties"
    method="PUT"
    back-route="/products"
    submit-label="Сохранить"
  >
    <template #extra>
      <ProductProperties
        ref="propsComp"
        :properties="properties"
        :initial-values="properties"
        @update:payload="propertiesPayload = $event"
      />
    </template>
  </DataForm>
</template>
