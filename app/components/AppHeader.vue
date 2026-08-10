<script setup lang="ts">
const { user, signOut } = useAuth()
const route = useRoute()

const userMenuOpen = ref(false)

// Пункты меню верхнего уровня
const topItems = [
  { label: 'Группы свойств объектов', to: '/property-groups' },
  { label: 'Свойства объектов', to: '/properties' },
  { label: 'Категории', to: '/categories' },
  { label: 'Товары', to: '/products' },
]

function closeMenus() {
  userMenuOpen.value = false
}

// Закрываем меню при смене маршрута
watch(() => route.fullPath, closeMenus)

// Имя пользователя для отображения
const userDisplay = computed(() => {
  if (!user.value) return ''
  const u = user.value as Record<string, unknown>
  return [u.surname, u.name].filter(Boolean).join(' ') || (u.email as string) || ''
})
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-gray-200 bg-white shadow-sm">
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
      <!-- Логотип -->
      <NuxtLink to="/" class="flex items-center gap-2" @click="closeMenus">
        <img src="/favicon.svg" alt="Логотип" class="h-8 w-8" />
        <span class="text-lg font-semibold text-gray-800">Олюшкины игрушки</span>
      </NuxtLink>

      <!-- Меню -->
      <nav class="flex items-center gap-1">
        <!-- Пункты верхнего уровня -->
        <NuxtLink
          v-for="item in topItems"
          :key="item.to"
          :to="item.to"
          class="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          :class="{ 'bg-indigo-50 text-indigo-700': route.path === item.to }"
          @click="closeMenus"
        >
          {{ item.label }}
        </NuxtLink>

        <!-- Меню пользователя -->
        <div class="relative" @mouseleave="userMenuOpen = false">
          <button
            class="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            @click="userMenuOpen = !userMenuOpen"
            @mouseover="userMenuOpen = true"
          >
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              {{ userDisplay.charAt(0).toUpperCase() || '?' }}
            </span>
            <span class="hidden sm:inline">{{ userDisplay }}</span>
          </button>
          <Transition
            enter-active-class="transition duration-100 ease-out"
            enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100"
            leave-active-class="transition duration-75 ease-in"
            leave-from-class="opacity-100 scale-100"
            leave-to-class="opacity-0 scale-95"
          >
            <div
              v-if="userMenuOpen"
              class="absolute right-0 mt-1 w-40 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg"
            >
              <button
                class="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                @click="signOut"
              >
                Выйти
              </button>
            </div>
          </Transition>
        </div>
      </nav>
    </div>
  </header>
</template>
