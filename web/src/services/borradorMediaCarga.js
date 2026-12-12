// Reintentar únicamente lecturas privadas ante fallos transitorios.
export function esperarMedia(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(signal.reason); return }
    const cancelar = () => { clearTimeout(timer); reject(signal.reason) }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancelar)
      resolve()
    }, ms)
    signal?.addEventListener('abort', cancelar, { once: true })
  })
}
export async function cargarMediaConReintentos(ruta, signal, obtener, esperar = esperarMedia) {
  const pausas = [250, 600, 1200, 2400]
  for (let intento = 0; ; intento++) {
    signal?.throwIfAborted()
    try {
      const blob = await obtener(ruta, signal)
      signal?.throwIfAborted()
      return blob
    } catch (error) {
      signal?.throwIfAborted()
      const transitorio = [429, 502, 503, 504].includes(error?.status) || error instanceof TypeError
      if (!transitorio || intento >= pausas.length) throw error
      await esperar(pausas[intento], signal)
    }
  }
}
