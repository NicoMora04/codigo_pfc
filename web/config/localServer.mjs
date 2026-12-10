import { readFileSync } from 'node:fs'

// HTTPS opcional para desarrollo LAN. Las claves viven fuera del repositorio.
export function crearConfiguracionServidorLocal(env = {}, leer = readFileSync) {
  const cert = env.GEOVOLUNTEER_TLS_CERT?.trim()
  const key = env.GEOVOLUNTEER_TLS_KEY?.trim()
  if (Boolean(cert) !== Boolean(key)) {
    throw new Error('Configurar GEOVOLUNTEER_TLS_CERT y GEOVOLUNTEER_TLS_KEY juntos')
  }
  const destino = 'http://127.0.0.1:3000'
  const proxy = {
    '^/api(?:/|$)': { target: destino, changeOrigin: false },
    '^/uploads(?:/|$)': { target: destino, changeOrigin: false },
  }
  return {
    port: 5173,
    strictPort: true,
    proxy,
    ...(cert && key ? { https: { cert: leer(cert), key: leer(key) } } : {}),
  }
}
