import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { obtenerPresentacionPopup } from '../src/components/map/mapOpportunityPresentation.js';
import { escaparHTML } from '../src/components/map/mapPopupUtils.js';
import { getMapIcon } from '../src/components/map/mapIcons.js';
import { esUbicacionAproximada } from '../src/components/map/mapLocationUtils.js';
import { colors } from '../src/theme/colors.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const ahora = new Date('2026-12-09T12:00:00Z');
const base = {
  id_oportunidad: 'op1', titulo: 'Colecta solidaria', organizacion: 'Asociación',
  tipo_actividad: 'Alimentos y donaciones', estado: 'PUBLICADA',
  fecha_inicio: '2026-12-10T12:00:00Z', fecha_fin: '2026-12-10T15:00:00Z',
  cupo_total: 10, cupos_ocupados: 5, cupos_disponibles: 5,
};
const presentar = (op = base, rol = 'VOLUNTARIO') => obtenerPresentacionPopup(op, rol, ahora);

test('M02: inscripción publicada vigente y disponibilidad informada', () => {
  const p = presentar();
  assert.equal(p.estado.label, 'Inscripciones abiertas');
  assert.equal(p.cuposTexto, '5 cupos disponibles');
  assert.ok(p.fechaTexto);
});
test('M02: oportunidad en curso mantiene su disponibilidad real de inscripción', () => {
  const op = { ...base, fecha_inicio: '2026-12-09T10:00:00Z', fecha_fin: '2026-12-09T14:00:00Z' };
  assert.equal(presentar(op).estado.label, 'En curso');
  assert.equal(presentar(op).inscripcion.label, 'Inscripciones abiertas');
  assert.equal(presentar({ ...op, cupos_disponibles: 0 }).inscripcion.label, 'Sin cupos disponibles');
});
test('M02: límites temporales y estado vencido', () => {
  const inicio = new Date(base.fecha_inicio);
  const fin = new Date(base.fecha_fin);
  assert.equal(obtenerPresentacionPopup(base, 'VOLUNTARIO', inicio).estado.label, 'En curso');
  assert.equal(obtenerPresentacionPopup(base, 'VOLUNTARIO', fin).estado.label, 'Inscripciones cerradas');
  assert.equal(obtenerPresentacionPopup(base, 'VOLUNTARIO', fin).cuposTexto, null);
});
test('M02: estados explícitos prevalecen y una cancelación no promete cupos', () => {
  for (const [estado, label] of [['BORRADOR','Borrador'],['CERRADA','Inscripciones cerradas'],['FINALIZADA','Actividad finalizada'],['CANCELADA','Actividad cancelada']]) {
    assert.equal(presentar({ ...base, estado }).estado.label, label);
    assert.equal(presentar({ ...base, estado }).cuposTexto, null);
  }
  assert.equal(presentar({ ...base, estado: 'CANCELADA' }, 'ORGANIZACION').cuposTexto, null);
});
test('M02: capacidad de organización y datos incompletos', () => {
  assert.equal(presentar(base, 'ORGANIZACION').cuposTexto, '5 de 10 cupos ocupados');
  assert.equal(presentar({ ...base, cupos_disponibles: 1 }).cuposTexto, '1 cupo disponible');
  const sinDatos = { ...base, cupos_disponibles: null, cupos_ocupados: null, cupo_total: null, fecha_inicio: null };
  assert.equal(presentar(sinDatos).cuposTexto, null);
  assert.equal(presentar(sinDatos).fechaTexto, null);
  assert.equal(presentar({ ...base, estado: 'OTRO' }).estado, null);
  assert.equal(presentar({ ...base, estado: 'constructor' }).estado, null);
});

// Ejecutar los generadores HTML reales sin el barril de temas nativos de Expo.
const getCategoryVisual = new Function('colors', read('src/theme/categoryVisuals.js').replace(/^import[^\n]*\n/m, '').replace(/export /g, '') + '\nreturn getCategoryVisual;')(colors);
const popupCode = read('src/components/map/mapPopups.js').replace(/^import\s+[\s\S]*?;\s*/gm, '').replace(/export function /g, 'function ');
const { crearPopupOportunidad, crearPopupAgrupado } = new Function('colors','getCategoryVisual','getMapIcon','esUbicacionAproximada','escaparHTML','obtenerPresentacionPopup', popupCode + '\nreturn { crearPopupOportunidad, crearPopupAgrupado };')(colors,getCategoryVisual,getMapIcon,esUbicacionAproximada,escaparHTML,obtenerPresentacionPopup);

test('M02: popup voluntario con categoría, fecha, cupos, organización y acción', () => {
  const html = crearPopupOportunidad(base, { ahora });
  for (const text of ['Colecta solidaria','Asociación','Inscripciones abiertas','5 cupos disponibles','Ver oportunidad','data-oportunidad-id="op1"']) assert.ok(html.includes(text), text);
  assert.doesNotMatch(html, />Gestionar</);
});
test('M02: popup organización y agrupaciones usan Gestionar con IDs propios', () => {
  const html = crearPopupAgrupado([base, { ...base, id_oportunidad: 'op2' }], { rol: 'ORGANIZACION', ahora });
  assert.equal((html.match(/>Gestionar</g) || []).length, 2);
  assert.match(html, /data-oportunidad-id="op1"/);
  assert.match(html, /data-oportunidad-id="op2"/);
  assert.match(html, /5 de 10 cupos ocupados/);
  assert.doesNotMatch(html, /Asociación|Ver oportunidad/);
});
test('M02: conserva escape HTML, ubicación aproximada y modo sin acción', () => {
  const html = crearPopupOportunidad({ ...base, titulo: '<script>alert(1)</script>', id_oportunidad: '"onclick="x', radio_km: 2 }, { ahora });
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /data-oportunidad-id="&quot;onclick=&quot;x"/);
  assert.match(html, /Ubicación aproximada/);
  assert.doesNotMatch(crearPopupOportunidad(base, { mostrarBotonDetalle: false, ahora }), /data-oportunidad-id|map-popup-metadata/);
});

const app = read('App.js');
function navegacion(origen = 'ORGANIZACION_INICIO') {
  const llamadas = [];
  const env = {
    pantallaAdminRef: { current: origen }, transicionSesionRef: { current: false },
    detalleOportunidadOrgRef: { current: null }, versionSesionRef: { current: 1 },
    scrollInicioOrganizacionRef: { current: 385 }, scrollYOrganizacion: 120,
    oportunidades: [base], loading: false, restauracionScrollVoluntario: { current: null },
    setCurrentScreen: p => { llamadas.push(p); env.pantallaAdminRef.current = p; },
  };
  const codigo = app.slice(app.indexOf('const abrirDetalleOportunidadOrg ='), app.indexOf('const callbacksRetroceso ='));
  const acciones = new Function(...Object.keys(env), codigo + '\nreturn { abrirDetalleOportunidadOrg, volverDetalleOportunidadOrg };')(...Object.values(env));
  return { env, llamadas, ...acciones };
}
test('M02: Gestionar abre detalle real y vuelve a Inicio con su posición', () => {
  const n = navegacion();
  n.abrirDetalleOportunidadOrg(base);
  assert.equal(n.env.detalleOportunidadOrgRef.current.origen, 'ORGANIZACION_INICIO');
  assert.equal(n.env.detalleOportunidadOrgRef.current.id, 'op1');
  n.volverDetalleOportunidadOrg();
  assert.deepEqual(n.llamadas, ['ORGANIZACION_OPORTUNIDAD_DETALLE','ORGANIZACION_INICIO']);
  assert.deepEqual(n.env.restauracionScrollVoluntario.current, { pantalla: 'ORGANIZACION_INICIO', posicion: 385 });
});
test('M02: rechaza recurso ajeno, transición de sesión y origen no permitido', () => {
  const n = navegacion();
  n.abrirDetalleOportunidadOrg({ id_oportunidad: 'op-ajena' });
  n.env.transicionSesionRef.current = true;
  n.abrirDetalleOportunidadOrg(base);
  n.env.transicionSesionRef.current = false;
  n.env.pantallaAdminRef.current = 'ORGANIZACION_PERFIL';
  n.abrirDetalleOportunidadOrg(base);
  assert.deepEqual(n.llamadas, []);
});
test('M02: mapas minimalistas sin afectar detalle integrado y contexto por sesión', () => {
  const card = read('src/components/map/OpportunityMapCard.js');
  const home = read('src/screens/InicioOrganizacionScreen.js');
  assert.match(card, /!esDetalle && styles.minimal/);
  assert.match(card, /minimal:\s*\{\s*padding: 0,\s*borderWidth: 0/);
  assert.match(home, /mapBody:\s*\{\s*width: '100%',\s*gap: spacing.sm,\s*\}/);
  assert.match(home, /rolPopup="ORGANIZACION"/);
  assert.match(home, /onVerDetalle=\{onGestionarOportunidad\}/);
  assert.match(home, /mapMemory\[filter\]/);
  assert.match(app, /contextoMapaInicioOrgRef.current = \{ filter: 'TODAS', mapOpen: false, vistas: \{\} \}/);
  assert.match(app, /memoriaMapaInicioVoluntarioRef.current = null/);
  const mapa = read('src/components/MapaLeaflet.js');
  assert.equal((mapa.match(/rol: rolPopup/g) || []).length, 3);
  assert.match(mapa, /firmaPopups,\s*reduceMotion/);
});
