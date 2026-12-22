// src/lib/api.ts — pedirle datos al backend (el mismo FastAPI del CRM y la app).
// Solo se usa del lado del servidor de Astro: la dirección del backend no viaja al navegador.
const BASE = import.meta.env.BACKEND_URL as string

export async function backend<T = any>(ruta: string, opciones: RequestInit = {}, segundos = 8): Promise<T> {
  if (!BASE) throw new Error('Falta BACKEND_URL en .env')
  const control = new AbortController()
  const limite = setTimeout(() => control.abort(), segundos * 1000)
  try {
    const r = await fetch(`${BASE}${ruta}`, {
      ...opciones, signal: control.signal,
      headers: { 'Content-Type': 'application/json', ...(opciones.headers || {}) },
    })
    const datos = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error((datos as any).detail || `Error ${r.status}`)
    return datos as T
  } finally {
    clearTimeout(limite)
  }
}