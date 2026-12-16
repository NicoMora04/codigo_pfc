import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validarEtapaAporte, validarEtapaDisponibilidad, DONATION_STEPS, validarFormularioDonacion } from '../src/utils/donationFormValidation.js';
import { resolverDestinoPerfilWeb } from '../src/utils/organizationWebsite.js';

test('la imagen opcional se valida en el aporte y no en coordinación', () => {
  const datos = { imagenSeleccionada: { uri: 'file:///test.png', fileSize: 6 * 1024 * 1024, mimeType: 'image/png' } };
  assert.match(validarEtapaAporte(datos).imagenSeleccionada, /5 MB/);
  assert.equal(validarEtapaDisponibilidad(datos).imagenSeleccionada, undefined);
  assert.equal(validarEtapaAporte({ imagenSeleccionada: null }).imagenSeleccionada, undefined);
  assert.equal(validarEtapaAporte({ imagenSeleccionada: { uri: 'file:///test.png', mimeType: 'image/png' } }).imagenSeleccionada, undefined);
  assert.equal(validarFormularioDonacion({ datos }).primeraEtapaConError, DONATION_STEPS.APORTE);
});

test('destino externo tiene prioridad, aún sin perfil publicado; al quitarlo vuelve al portal', () => {
  const base = { webUrl: 'https://geo.example/', slug: 'organizacion', tienePerfilPublico: true };
  assert.deepEqual(resolverDestinoPerfilWeb({ ...base, sitioWebExterno: 'https://org.example/ayuda' }), { url: 'https://org.example/ayuda', externo: true });
  assert.deepEqual(resolverDestinoPerfilWeb({ ...base, tienePerfilPublico: false, sitioWebExterno: 'https://org.example' }), { url: 'https://org.example', externo: true });
  assert.deepEqual(resolverDestinoPerfilWeb({ ...base, sitioWebExterno: null }), { url: 'https://geo.example/organizaciones/organizacion', externo: false });
  assert.equal(resolverDestinoPerfilWeb({ ...base, tienePerfilPublico: false }), null);
  assert.equal(resolverDestinoPerfilWeb({ ...base, slug: '../privado' }), null);
  for (const url of ['javascript:alert(1)', 'file:///tmp/test', 'https://user:pass@example.org']) {
    assert.equal(resolverDestinoPerfilWeb({ ...base, tienePerfilPublico: false, sitioWebExterno: url }), null);
  }
});

const source = name => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8');
test('foto en el aporte, confirmación correspondiente y visor compartido sin expansión inline', () => {
  assert.match(source('components/donations/form/DonationContributionStep.js'), /<DonationImageSection/);
  assert.doesNotMatch(source('components/donations/form/DonationAvailabilityStep.js'), /FormImagePicker/);
  const review = source('components/donations/form/DonationReviewStep.js');
  assert.ok(review.indexOf('label="Imagen"') < review.indexOf('titulo="Coordinación"'));
  assert.match(source('screens/RegistrarDonacionScreen.js'), /'Coordinación'/);
  const detail = source('components/donations/DonationDetailContent.js');
  assert.match(detail, /<TabScopedModal visible={imagenExpandida}/);
  assert.match(detail, /onRequestClose={\(\) => setImagenExpandida\(false\)}/);
  assert.doesNotMatch(detail, /styles\.imagePreview/);
  for (const screen of ['DetalleOrganizacionPublicaScreen', 'DetalleOrganizacionDonacionScreen']) {
    assert.match(source('screens/' + screen + '.js'), /sitioWebExterno={organizacion\.sitio_web_externo}/);
  }
});
