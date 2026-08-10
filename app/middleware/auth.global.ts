// Глобальный middleware: проверка авторизации для защищённых маршрутов
export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated } = useAuth()

  if (to.name !== 'login' && !isAuthenticated.value) {
    return navigateTo({ name: 'login', query: { redirect: to.fullPath } })
  }

  if (to.name === 'login' && isAuthenticated.value) {
    return navigateTo('/')
  }
})
