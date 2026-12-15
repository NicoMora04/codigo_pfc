import test from 'node:test'
import assert from 'node:assert/strict'
import { tieneCaracteresControl } from '../../src/components/perfiles/modular/caracteresControl.js'
import { enlaceHttps, enlaceCorreo, enlaceTelefono } from '../../src/components/perfiles/modular/enlaces.js'
import { normalizarRed, normalizarWhatsApp } from '../../src/components/perfiles/modular/redesSociales.js'

test('rechaza todos los caracteres de control ASCII y DEL', () => {
  for (const codigo of [...Array.from({ length: 32 }, (_, i) => i), 127]) {
    const control = String.fromCharCode(codigo)
    assert.equal(tieneCaracteresControl(control), true)
    assert.equal(enlaceHttps(`https://ejemplo.org/a${control}b`), null)
    assert.equal(enlaceCorreo(`a${control}b@ejemplo.org`), null)
    assert.equal(enlaceTelefono(`1234${control}5678`), null)
    assert.equal(normalizarRed('instagram', `https://instagram.com/a${control}b`), null)
    assert.equal(normalizarWhatsApp(`https://wa.me/5493421234567?text=a${encodeURIComponent(control)}b`), null)
  }
})

test('conserva destinos legítimos y restricciones originales', () => {
  assert.equal(tieneCaracteresControl('áéíóú 123'), false)
  assert.equal(enlaceHttps('https://ejemplo.org/a'), 'https://ejemplo.org/a')
  assert.equal(enlaceHttps('https://ejemplo.org/a\\b'), null)
  assert.equal(enlaceHttps('http://ejemplo.org'), null)
  assert.equal(enlaceCorreo('a@ejemplo.org'), 'mailto:a@ejemplo.org')
  assert.equal(enlaceTelefono('+54 342 1234567'), 'tel:+543421234567')
  assert.equal(normalizarRed('instagram', '@ejemplo'), 'https://www.instagram.com/ejemplo')
  assert.equal(normalizarWhatsApp('+54 9 342 1234567'), 'https://wa.me/5493421234567')
})
