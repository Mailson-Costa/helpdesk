export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333'

const TOKEN_KEY = '@helpdesk:token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

// Pequeno cliente HTTP que envia o token JWT em todas as chamadas
export async function api<T = unknown>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const isForm = options.body instanceof FormData
  const headers: Record<string, string> = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (options.body && !isForm) headers['Content-Type'] = 'application/json'

  const res = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? (isForm ? (options.body as FormData) : JSON.stringify(options.body)) : undefined,
  })

  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (res.status === 401 && token && path !== '/profile/password') {
      setToken(null)
      window.location.href = '/login'
    }
    throw new ApiError(data.message ?? 'Erro inesperado', res.status)
  }
  return data as T
}

export function avatarUrl(avatar?: string | null) {
  return avatar ? `${API_URL}/uploads/${avatar}` : null
}
