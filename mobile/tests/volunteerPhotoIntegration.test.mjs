import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const resolver = new Function('BACKEND_URL', read('src/utils/volunteerAvatarUtils.js').replace(/^import[^\n]*\n/, '').replace('export function','function') + '\nreturn resolverFotoVoluntario;')('https://backend.example/');
test('P6 rutas distintas de foto producen fuentes distintas y eliminación recupera iniciales', () => {
  assert.equal(resolver('/uploads/perfiles/perfil-1.png'), 'https://backend.example/uploads/perfiles/perfil-1.png');
  assert.notEqual(resolver('/uploads/perfiles/perfil-1.png'), resolver('/uploads/perfiles/perfil-2.png'));
  for (const value of [null, undefined, '', 'https://otro.example/a.png']) assert.equal(resolver(value), null);
});
test('P6 Inicio usa el nombre actualizado y acceso a Mi perfil sin fotografía', () => {
  assert.match(read('App.js'), /<InicioVoluntarioScreen[\s\S]*?voluntario=\{\s*datosVoluntario\}/);
  assert.match(read('App.js'), /<InicioVoluntarioScreen\s+onPerfil=\{accionesPestanasSwipe\.VOLUNTARIO_PERFIL\}/);
  assert.match(read('src/screens/InicioVoluntarioScreen.js'), /<VolunteerHomeHeader[\s\S]*?onPerfil=\{onPerfil\}/);
  const header = read('src/components/home/VolunteerHomeHeader.js');
  assert.match(header, /onPress=\{onPerfil\}/);
  assert.match(header, /accessibilityLabel="Mi perfil"/);
  assert.match(header, /name="person-outline"/);
  assert.doesNotMatch(header, /ProfileAvatar|foto_perfil_url/);
});
test('P6 administrador comparte avatar de lista y detalle con foto del perfil', () => {
  assert.match(read('src/components/cards/VolunteerCard.js'), /resolverFotoVoluntario\(voluntario\?\.foto_perfil_url\)/);
  assert.match(read('src/components/cards/VolunteerCard.js'), /<VolunteerAvatar\s+voluntario=\{voluntario\}/);
  assert.match(read('src/components/admin/AdminVolunteerDetailOverlay.js'), /<VolunteerAvatar\s+voluntario=\{voluntario\}/);
});
test('P6 error de imagen anterior no invalida la nueva fuente', () => {
  const s = read('src/components/profile/ProfileAvatar.js');
  assert.match(s, /failedImage !== imageKey/);
  assert.match(s, /currentImage\.current === imageKey/);
  assert.match(s, /key=\{String\(imageKey\)\}/);
});
