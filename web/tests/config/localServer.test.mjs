import test from 'node:test'
import assert from 'node:assert/strict'
import { crearConfiguracionServidorLocal } from '../../config/localServer.mjs'

test('MF04: API y archivos se redirigen sin alterar el origen', () => {
  const config = crearConfiguracionServidorLocal()
  assert.equal(config.port, 5173)
  assert.equal(config.strictPort, true)
  assert.equal(config.https, undefined)
  for (const ruta of ['^/api(?:/|$)', '^/uploads(?:/|$)']) {
    assert.deepEqual(config.proxy[ruta], { target: 'http://127.0.0.1:3000', changeOrigin: false })
  }
  assert.equal(new RegExp(Object.keys(config.proxy)[0]).test('/api-extra'), false)
})

test('MF04: carga ambos archivos TLS al configurar HTTPS', () => {
  const config = crearConfiguracionServidorLocal({ GEOVOLUNTEER_TLS_CERT: 'cert.pem', GEOVOLUNTEER_TLS_KEY: 'key.pem' }, archivo => Buffer.from(archivo))
  assert.deepEqual(config.https, { cert: Buffer.from('cert.pem'), key: Buffer.from('key.pem') })
})

test('MF04: rechaza configuraciones TLS incompletas', () => {
  assert.throws(() => crearConfiguracionServidorLocal({ GEOVOLUNTEER_TLS_CERT: 'cert.pem' }), /juntos/)
  assert.throws(() => crearConfiguracionServidorLocal({ GEOVOLUNTEER_TLS_KEY: 'key.pem' }), /juntos/)
})

test('MF04: no degrada silenciosamente a HTTP si falta un archivo TLS', () => {
  assert.throws(() => crearConfiguracionServidorLocal({ GEOVOLUNTEER_TLS_CERT: 'cert.pem', GEOVOLUNTEER_TLS_KEY: 'key.pem' }, () => { throw new Error('archivo ausente') }), /archivo ausente/)
})
