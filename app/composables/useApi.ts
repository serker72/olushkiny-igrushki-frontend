// Обертка над $fetch (access_token передаётся в cookie) с обработкой 401
export function useApi() {
  const config = useRuntimeConfig()
  const {
    session,
    isAccessTokenExpired,
    isRefreshTokenExpired,
    refreshAccessToken,
    signOut,
  } = useAuth()

  interface ApiFetchOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    body?: unknown
    query?: Record<string, unknown>
    headers?: Record<string, string>
  }

  async function apiFetch<T = unknown>(path: string, options: ApiFetchOptions = {}): Promise<T> {
    const headers: Record<string, string> = { ...options.headers }

    const doRequest = (): Promise<T> =>
      $fetch<T>(`${config.public.apiBase}${path}`, {
        method: options.method ?? 'GET',
        body: options.body,
        query: options.query,
        headers,
        credentials: 'include',
      })

    try {
      return await doRequest()
    } catch (error: any) {
      // Неавторизован — проверяем сроки действия токенов
      if (error?.response?.status === 401 && session.value) {
        if (isAccessTokenExpired()) {
          // access_token истёк — проверяем refresh_token
          if (isRefreshTokenExpired()) {
            // refresh_token тоже истёк — завершаем сеанс
            await signOut()
          } else {
            // refresh_token действителен — обновляем access_token
            if (await refreshAccessToken()) {
              return await doRequest()
            }
            await signOut()
          }
        } else {
          // access_token ещё действителен, но 401 — токен недействителен.
          // Пробуем обновить через refresh_token как fallback.
          if (!isRefreshTokenExpired() && (await refreshAccessToken())) {
            return await doRequest()
          }
          await signOut()
        }
      }
      throw error
    }
  }

  return { apiFetch }
}
