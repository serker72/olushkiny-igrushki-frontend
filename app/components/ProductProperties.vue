<script setup lang="ts">
// Блок свойств товара: для каждого свойства — поля price, quantity, cost

interface Property {
  id: number
  name: string
  is_required: boolean
  is_value_as_time_interval: boolean
}

interface PropertyValue {
  id: number
  price: number | null
  quantity: number | null
  cost: number | null
}

const props = defineProps<{
  properties: Property[]
  initialValues?: PropertyValue[]
}>()

const emit = defineEmits<{
  'update:payload': [PropertyValue[]]
}>()

// Внутреннее состояние: для каждого свойства по id
interface PropState {
  price: string
  quantity: string // для обычных свойств
  days: string     // для time interval
  hours: string
  minutes: string
}

const states = ref<Record<number, PropState>>({})
const errors = ref<Record<number, string>>({})

// Инициализация состояния
for (const p of props.properties) {
  const init = props.initialValues?.find(v => v.id === p.id)
  if (p.is_value_as_time_interval) {
    const seconds = init?.quantity ?? 0
    states.value[p.id] = {
      price: init?.price != null ? String(init.price) : '',
      quantity: '',
      days: String(Math.floor(seconds / 86400)),
      hours: String(Math.floor((seconds % 86400) / 3600)),
      minutes: String(Math.floor((seconds % 3600) / 60)),
    }
  } else {
    states.value[p.id] = {
      price: init?.price != null ? String(init.price) : '',
      quantity: init?.quantity != null ? String(init.quantity) : '',
      days: '',
      hours: '',
      minutes: '',
    }
  }
}

// Авто-заполнение quantity=1 при вводе price (только для обычных свойств)
function onPriceInput(prop: Property) {
  if (!prop.is_value_as_time_interval) {
    const s = states.value[prop.id]
    if (s && s.price !== '' && s.quantity === '') {
      s.quantity = '1'
    }
  }
}

// Получить quantity в нужной единице (секунды для time interval)
function getQuantity(prop: Property): number | null {
  const s = states.value[prop.id]
  if (!s) return null
  if (prop.is_value_as_time_interval) {
    const d = parseInt(s.days) || 0
    const h = parseInt(s.hours) || 0
    const m = parseInt(s.minutes) || 0
    const seconds = d * 86400 + h * 3600 + m * 60
    return seconds || null
  }
  return s.quantity === '' ? null : Number(s.quantity)
}

function getPrice(prop: Property): number | null {
  const s = states.value[prop.id]
  if (!s || s.price === '') return null
  return Number(s.price)
}

// Безопасный доступ к состоянию свойства (гарантированно инициализировано)
function getState(propId: number): PropState {
  return states.value[propId]!
}

// cost = price * quantity (для time interval: price * quantity / 60, где quantity в секундах)
function getCost(prop: Property): number | null {
  const price = getPrice(prop)
  const quantity = getQuantity(prop)
  if (price === null || quantity === null) return null
  if (prop.is_value_as_time_interval) {
    return (price * quantity) / 60
  }
  return price * quantity
}

// Проверка: оба заполнены или оба пустые
function isFilled(prop: Property): boolean {
  return getPrice(prop) !== null && getQuantity(prop) !== null
}

function isEmpty(prop: Property): boolean {
  return getPrice(prop) === null && getQuantity(prop) === null
}

// Computed payload — только заполненные свойства
const payload = computed<PropertyValue[]>(() => {
  const result: PropertyValue[] = []
  for (const prop of props.properties) {
    if (isFilled(prop)) {
      result.push({
        id: prop.id,
        price: getPrice(prop),
        quantity: getQuantity(prop),
        cost: getCost(prop),
      })
    }
  }
  return result
})

watch(payload, (val) => emit('update:payload', val), { immediate: true })

// Валидация: is_required → оба поля обязательны; иначе — оба заполнены или оба пустые
function validate(): boolean {
  errors.value = {}
  let valid = true
  for (const prop of props.properties) {
    if (prop.is_required) {
      if (!isFilled(prop)) {
        errors.value[prop.id] = 'Поля обязательны для заполнения'
        valid = false
      }
    } else {
      if (!isFilled(prop) && !isEmpty(prop)) {
        errors.value[prop.id] = 'Оба поля должны быть заполнены или оба пусты'
        valid = false
      }
    }
  }
  return valid
}

defineExpose({ validate })
</script>

<template>
  <div v-if="properties.length" class="space-y-6 border-t border-gray-200 pt-6">
    <h2 class="text-lg font-semibold text-gray-800">Свойства товара</h2>

    <div
      v-for="prop in properties"
      :key="prop.id"
      class="rounded-lg border border-gray-200 p-4"
    >
      <div class="mb-3 flex items-center justify-between">
        <span class="text-sm font-medium text-gray-700">
          {{ prop.name }}
          <span v-if="prop.is_required" class="text-red-500">*</span>
        </span>
        <span v-if="prop.is_value_as_time_interval" class="text-xs text-gray-400">
          интервал времени
        </span>
      </div>

      <div class="grid grid-cols-3 gap-4">
        <!-- Цена -->
        <div>
          <label class="mb-1 block text-xs text-gray-500">Цена</label>
          <input
            v-model="getState(prop.id).price"
            type="number"
            step="0.01"
            placeholder="0.00"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            @input="onPriceInput(prop)"
          />
        </div>

        <!-- Количество -->
        <div>
          <label class="mb-1 block text-xs text-gray-500">Количество</label>
          <template v-if="prop.is_value_as_time_interval">
            <div class="flex items-center gap-1">
              <input
                v-model="getState(prop.id).days"
                type="number"
                min="0"
                placeholder="дд"
                class="w-full rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <span class="text-gray-400">:</span>
              <input
                v-model="getState(prop.id).hours"
                type="number"
                min="0"
                max="23"
                placeholder="чч"
                class="w-full rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <span class="text-gray-400">:</span>
              <input
                v-model="getState(prop.id).minutes"
                type="number"
                min="0"
                max="59"
                placeholder="мм"
                class="w-full rounded-md border border-gray-300 px-2 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </template>
          <template v-else>
            <input
              v-model="getState(prop.id).quantity"
              type="number"
              step="0.01"
              placeholder="0"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </template>
        </div>

        <!-- Стоимость (readonly) -->
        <div>
          <label class="mb-1 block text-xs text-gray-500">Стоимость</label>
          <input
            :value="getCost(prop) !== null ? getCost(prop)!.toFixed(2) : ''"
            type="text"
            readonly
            placeholder="0.00"
            class="w-full cursor-not-allowed rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500"
          />
        </div>
      </div>

      <p v-if="errors[prop.id]" class="mt-2 text-sm text-red-600">
        {{ errors[prop.id] }}
      </p>
    </div>
  </div>
</template>
