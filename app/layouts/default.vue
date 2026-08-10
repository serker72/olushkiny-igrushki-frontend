<template>
  <div class="min-h-screen flex flex-col bg-gray-50">
    <AppHeader />
    <main class="flex-1">
      <slot />
    </main>
    <footer class="border-t border-gray-200 bg-white py-4 text-center text-sm text-gray-500">
      Олюшкины игрушки
    </footer>
  </div>
</template>
