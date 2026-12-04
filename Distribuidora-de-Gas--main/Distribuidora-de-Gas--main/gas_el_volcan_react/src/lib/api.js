const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
export async function api(path, opciones = {}) {
  const token = sessionStorage.getItem('gas-token')
  const res = await fetch(`${BASE}${path}`, { ...opciones, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...opciones.headers } })
  if (!res.ok) {
    const datos = await res.json().catch(() => ({}))
    throw new Error(datos.message || datos.error || `Error HTTP ${res.status}`)
  }
  return res.status === 204 ? null : res.json()
}
