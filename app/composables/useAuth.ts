import { getThumbmark } from '@thumbmarkjs/thumbmarkjs'

// Управление авторизацией пользователя

// Метаданные JWT-токена: идентификатор и срок истечения
interface TokenMeta {
  jti: string
  exp: string
}

// Токены сессии, хранимые в cookie (сам access_token — HttpOnly, недоступен из JS)
interface SessionTokens {
  access: TokenMeta | null
  refresh: TokenMeta | null
}

interface SignInResponse {
  user: Record<string, unknown>
  access_token: TokenMeta
  refresh_token: TokenMeta
}

interface TokenRefreshResponse {
  access_token: TokenMeta
  refresh_token?: TokenMeta
}

interface ConfirmationCodeResponse {
  confirmation_code_lifetime: string
  confirmation_code_next_attempt_timeout: number
}

export function useAuth() {
  const config = useRuntimeConfig()

  // Метаданные токенов (jti, exp) храним в cookie;
  // сам access_token установлен бэкендом как HttpOnly cookie.
  const session = useCookie<SessionTokens | null>('auth_session', {
    maxAge: 60 * 60 * 24,
    sameSite: 'lax',
  })

  // Данные пользователя
  const user = useState<Record<string, unknown> | null>('auth-user', () => null)

  // ID устройства: генерируем один раз и храним в cookie
  const deviceId = useCookie<string | null>('user_device_id', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })

  const isAuthenticated = computed(() => !!session.value)

  // Проверка истечения срока действия токена по полю exp
  function isTokenExpired(token: TokenMeta | null): boolean {
    if (!token?.exp) return true
    return new Date(token.exp).getTime() <= Date.now()
  }

  function isAccessTokenExpired(): boolean {
    return isTokenExpired(session.value?.access ?? null)
  }

  function isRefreshTokenExpired(): boolean {
    return isTokenExpired(session.value?.refresh ?? null)
  }

  async function getDeviceId(): Promise<string> {
    if (deviceId.value) return deviceId.value
    try {
      // ID устройства генерируем по отпечатку браузера (thumbmark)
      const { thumbmark } = await getThumbmark()
      deviceId.value = thumbmark
    } catch {
      deviceId.value =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2) + Date.now().toString(36)
    }
    return deviceId.value
  }

  function getTimeZone(): string {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Moscow'
    } catch {
      return 'Europe/Moscow'
    }
  }

  // Этап 1: запрос кода подтверждения на email
  async function requestCode(email: string): Promise<ConfirmationCodeResponse> {
    return $fetch<ConfirmationCodeResponse>(`${config.public.apiBase}/auth/sign-in-request-code`, {
      method: 'POST',
      credentials: 'include',
      body: {
        email,
        user_device_id: await getDeviceId(),
        time_zone: getTimeZone(),
      },
    })
  }

  // Этап 2: ввод кода и авторизация
  async function signIn(email: string, code: string): Promise<SignInResponse> {
    const data = await $fetch<SignInResponse>(`${config.public.apiBase}/auth/sign-in`, {
      method: 'POST',
      credentials: 'include',
      body: {
        email,
        code,
        user_device_id: await getDeviceId(),
        time_zone: getTimeZone(),
      },
    })
    // access_token установлен бэкендом как HttpOnly cookie — он отправляется
    // автоматически с каждым запросом (credentials: 'include').
    // Здесь сохраняем метаданные токенов (jti, exp) для проверки сроков.
    session.value = {
      access: data.access_token,
      refresh: data.refresh_token,
    }
    user.value = data.user
    return data
  }

  // Обновление access_token через refresh-эндпоинт
  async function refreshAccessToken(): Promise<boolean> {
    try {
      const data = await $fetch<TokenRefreshResponse>(
        `${config.public.apiBase}/auth/token-refresh`,
        {
          method: 'POST',
          credentials: 'include',
        },
      )
      session.value = {
        access: data.access_token,
        refresh: data.refresh_token ?? session.value?.refresh ?? null,
      }
      return true
    } catch {
      return false
    }
  }

  // Получение данных текущего пользователя
  async function fetchMe(): Promise<Record<string, unknown> | null> {
    try {
      const data = await $fetch<{ item: Record<string, unknown> }>(
        `${config.public.apiBase}/users/me`,
        {
          // access_token передаётся в cookie
          credentials: 'include',
        },
      )
      user.value = data.item
      return data.item
    } catch {
      return null
    }
  }

  // Выход из системы
  async function signOut(): Promise<void> {
    try {
      await $fetch(`${config.public.apiBase}/auth/sign-out`, {
        method: 'POST',
        // access_token передаётся в cookie
        credentials: 'include',
      })
    } catch {
      // игнорируем ошибки при выходе
    }
    session.value = null
    user.value = null
    await navigateTo('/login')
  }

  return {
    session,
    user,
    isAuthenticated,
    isAccessTokenExpired,
    isRefreshTokenExpired,
    getDeviceId,
    getTimeZone,
    requestCode,
    signIn,
    refreshAccessToken,
    fetchMe,
    signOut,
  }
}
