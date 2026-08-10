// Загрузка опций для фильтров таблиц: модули, группы свойств, статусы

export interface FilterOption {
  value: string | number
  label: string
}

export function useFilterOptions() {
  const { apiFetch } = useApi()

  // GET /modules/ — список модулей
  async function fetchModuleOptions(): Promise<FilterOption[]> {
    try {
      const data = await apiFetch<any>('/modules/')
      const items = Array.isArray(data) ? data : data?.items ?? data?.data ?? []
      return items.map((m: any) => ({ value: m.id, label: m.title || m.code }))
    } catch {
      return []
    }
  }

  // GET /property-groups/ — список групп свойств
  async function fetchPropertyGroupOptions(): Promise<FilterOption[]> {
    try {
      const data = await apiFetch<any>('/property-groups/', { query: { limit: 999 } })
      const items = Array.isArray(data) ? data : data?.items ?? data?.data ?? []
      return items.map((g: any) => ({ value: g.id, label: g.name || g.code }))
    } catch {
      return []
    }
  }

  // GET /modules/{module_code}/states — статусы модуля
  // Ответ: объект с ключами-кодами статусов, значениями — объекты ModuleStateSchema { id, code, title, ... }
  async function fetchStateOptions(moduleCode: string): Promise<FilterOption[]> {
    try {
      const data = await apiFetch<any>(`/modules/${moduleCode}/states`)
      const items = Array.isArray(data)
        ? data
        : data?.items ?? data?.data ?? Object.values(data ?? {})
      return items
        .filter((s: any) => s && typeof s === 'object')
        .map((s: any) => ({ value: s.id, label: s.title || s.code }))
    } catch {
      return []
    }
  }

  // GET /categories/ — список категорий (для формы товара)
  async function fetchCategoryOptions(): Promise<FilterOption[]> {
    try {
      const data = await apiFetch<any>('/categories/', { query: { limit: 999 } })
      const items = Array.isArray(data) ? data : data?.items ?? data?.data ?? []
      return items.map((c: any) => ({ value: c.id, label: c.name }))
    } catch {
      return []
    }
  }

  // Да/Нет опции для boolean-фильтров
  const booleanOptions: FilterOption[] = [
    { value: 'true', label: 'Да' },
    { value: 'false', label: 'Нет' },
  ]

  return {
    fetchModuleOptions,
    fetchPropertyGroupOptions,
    fetchStateOptions,
    fetchCategoryOptions,
    booleanOptions,
  }
}
