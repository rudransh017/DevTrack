const BASE = 'http://localhost:8080/api'
export function token() { return localStorage.getItem('devtrack_token') }
export async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token()) headers.Authorization = `Bearer ${token()}`
  const response = await fetch(`${BASE}${path}`, { ...options, headers })
  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(typeof data === 'string' ? data : (data?.message || 'Request failed'))
  return data
}
