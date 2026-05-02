const rawBase =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? '' : 'http://127.0.0.1:8001')

/** In dev, use Vite proxy `/api` → backend when VITE_API_URL is unset */
export function apiUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`
  if (import.meta.env.VITE_API_URL) {
    return `${rawBase.replace(/\/$/, '')}${p}`
  }
  if (import.meta.env.DEV) {
    return `/api${p}`
  }
  return `${rawBase.replace(/\/$/, '')}${p}`
}

export async function apiFetch(
  path: string,
  init?: RequestInit & { token?: string | null },
): Promise<Response> {
  const { token, headers: h, ...rest } = init ?? {}
  const headers = new Headers(h)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  return fetch(apiUrl(path), { ...rest, headers })
}
