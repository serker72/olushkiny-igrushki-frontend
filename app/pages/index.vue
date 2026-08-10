<script setup lang="ts">
definePageMeta({
  layout: 'default',
  title: 'Главная',
})
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-10">
    <div class="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
      <h1 class="text-2xl font-bold text-gray-900">Добро пожаловать!</h1>
      <p class="mt-2 text-gray-600">
        Выберите раздел в меню, чтобы начать работу со справочниками.
      </p>

      <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NuxtLink
          v-for="card in [
            { title: 'Группы свойств объектов', desc: 'Справочник групп свойств', to: '/property-groups' },
            { title: 'Свойства объектов', desc: 'Справочник свойств', to: '/properties' },
            { title: 'Категории', desc: 'Справочник категорий', to: '/categories' },
            { title: 'Товары', desc: 'Справочник товаров', to: '/products' },
          ]"
          :key="card.to"
          :to="card.to"
          class="group rounded-lg border border-gray-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md"
        >
          <h2 class="font-semibold text-gray-900 group-hover:text-indigo-700">{{ card.title }}</h2>
          <p class="mt-1 text-sm text-gray-500">{{ card.desc }}</p>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
