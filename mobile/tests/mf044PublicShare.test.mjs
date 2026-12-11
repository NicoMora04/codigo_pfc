import test from 'node:test';
import assert from 'node:assert/strict';
import { construirEnlacePerfilPublico } from '../src/utils/publicShare.js';
test('enlace de perfil respeta HTTPS local y dominio de despliegue',()=>{
  assert.equal(construirEnlacePerfilPublico('https://192.168.1.8:5173/','asociacion'),'https://192.168.1.8:5173/organizaciones/asociacion');
  assert.equal(construirEnlacePerfilPublico('https://example.org','fundación'),'https://example.org/organizaciones/fundaci%C3%B3n');
});
test('rechaza rutas privadas y fragmentos',()=>{
  for(const slug of ['..','a/b','a?token=x','a#x','%2e','a b']) assert.equal(construirEnlacePerfilPublico('https://example.org',slug),null);
  for(const base of ['https://u:p@example.org','https://example.org/mi-perfil','https://example.org/?token=x','javascript:alert(1)']) assert.equal(construirEnlacePerfilPublico(base,'a'),null);
});
