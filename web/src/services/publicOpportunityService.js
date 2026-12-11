import { apiFetch } from './apiClient.js'
async function get(path, signal) {
  const response = await apiFetch(path, { signal, cache: 'no-store' })
  if (!response.ok) {
    const error = new Error('No se pudo consultar la oportunidad')
    error.status = response.status
    throw error
  }
  return response.json()
}
export async function listarDestacadas({ signal } = {}) {
  const data = await get('/public/oportunidades/destacadas', signal)
  if (!Array.isArray(data.oportunidades)) throw new Error('Respuesta inválida')
  return data.oportunidades
}
export async function obtenerOportunidad(id, { signal } = {}) {
  const data = await get(`/public/oportunidades/${encodeURIComponent(id)}`, signal)
  if (!data.oportunidad) throw new Error('Respuesta inválida')
  return data.oportunidad
}
