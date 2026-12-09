import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const app = read('App.js');
const volunteer = read('src/screens/DetalleOportunidadScreen.js');
const organization = read('src/screens/GestionOportunidadScreen.js');
const hero = read('src/components/detail/OpportunityDetailHero.js');
const location = read('src/components/detail/OpportunityLocation.js');
const map = read('src/components/map/OpportunityMapCard.js');
const summary = read('src/components/detail/OpportunityQuickSummary.js');
const recipient = read('src/components/donations/form/DonationRecipientCard.js');

// Ejecutar los manejadores reales de App.js con estados y servicios simulados.
function navigation(overrides = {}) {
  const calls = [];
  const env = {
    currentScreen: 'OPORTUNIDAD_DETALLE',
    transicionSesionRef: { current: false },
    loadingDetalle: false,
    loadingInscripcion: false,
    inscripcionEnCurso: { current: false },
    aperturaOrganizacionEnCurso: { current: null },
    oportunidadSeleccionada: { id_oportunidad: 'op-1', id_organizacion: 'org-1' },
    retornoPerfilDesdeOportunidadRef: { current: [] },
    versionSesionRef: { current: 1 },
    origenDetalleVoluntario: 'INICIO',
    idOrganizacionPublicaSolicitada: 'org-1',
    inscripcionesParaOportunidades: [],
    limpiarConsultaDetalleVoluntario: () => calls.push(['limpiarDetalle']),
    estadoInscripcionDetalle: 'PENDIENTE',
    cargarDetalleOrganizacionPublica: id => { calls.push(['perfil', id]); return true; },
    invalidarAperturaOrganizacionPublica: () => calls.push(['invalidar']),
    setOrigenDetalleVoluntario: origen => calls.push(['origen', origen]),
    setEstadoInscripcionDetalle: estado => calls.push(['inscripcion', estado]),
    cargarDetalleOportunidadVoluntario: (id, pos) => calls.push(['oportunidad', id, pos]),
    setModoBusquedaVoluntario: modo => calls.push(['modo', modo]),
    restauracionScrollVoluntario: { current: null },
    scrollYOrganizacionesPublicas: 73,
    setCurrentScreen: screen => calls.push(['pantalla', screen]),
    ...overrides,
  };
  const code = app.slice(
    app.indexOf('const abrirPerfilOrganizacionDesdeOportunidad ='),
    app.indexOf('const abrirDetalleOportunidadOrg =')
  );
  const handlers = new Function(...Object.keys(env), `${code}\nreturn { abrirPerfilOrganizacionDesdeOportunidad, volverNativo_ORGANIZACION_PUBLICA_DETALLE, volverNativo_OPORTUNIDAD_DETALLE, abrirOportunidadDesdePerfil };`)(...Object.values(env));
  return { ...handlers, env, calls };
}

test('F3D cierre: la foto existente ocupa toda la tarjeta de destinatario', () => {
  assert.match(recipient, /resizeMode="cover"/);
  assert.match(recipient, /logo:\s*\{\s*width: '100%',\s*height: '100%'/);
  assert.match(recipient, /overflow: 'hidden'/);
});

test('F3D cierre: dirección completa compartida por ambos roles', () => {
  assert.match(summary, /oportunidad\.direccion,\s*oportunidad\.localidad,\s*oportunidad\.provincia,/);
  assert.match(volunteer, /<OpportunityQuickSummary/);
  assert.match(organization, /<OpportunityQuickSummary/);
});

test('F3D cierre: solo el detalle voluntario recibe una acción de perfil', () => {
  assert.match(volunteer, /<OpportunityDetailHero[\s\S]*?onVerOrganizacion=/);
  assert.doesNotMatch(organization, /onVerOrganizacion=/);
  assert.match(hero, /puedeVerOrganizacion \? Pressable : View/);
  assert.match(hero, /oportunidad\.organizacion_disponible !== false/);
  assert.match(hero, /puedeVerOrganizacion && \([\s\S]*?chevron-forward-outline/);
});

test('F3D cierre: retorno recupera oportunidad, origen, inscripción y posición', () => {
  for (const origen of ['INICIO', 'BUSQUEDA', 'MIS_INSCRIPCIONES', 'NOTIFICACIONES', null]) {
    const n = navigation({ origenDetalleVoluntario: origen });
    assert.equal(n.abrirPerfilOrganizacionDesdeOportunidad(48), true);
    n.volverNativo_ORGANIZACION_PUBLICA_DETALLE();
    assert.deepEqual(n.calls, [
      ['perfil', 'org-1'], ['invalidar'], ['origen', origen],
      ['inscripcion', 'PENDIENTE'], ['oportunidad', 'op-1', 48],
    ]);
    assert.equal(n.env.retornoPerfilDesdeOportunidadRef.current.length, 0);
  }
});

test('A06: otra oportunidad del mismo perfil vuelve sin duplicar el historial', async () => {
  const n = navigation();
  n.abrirPerfilOrganizacionDesdeOportunidad(12);
  const nested = navigation({
    retornoPerfilDesdeOportunidadRef: n.env.retornoPerfilDesdeOportunidadRef,
    oportunidadSeleccionada: { id_oportunidad: 'op-2', id_organizacion: 'org-1' },
    origenDetalleVoluntario: 'ORGANIZACION_PUBLICA',
  });
  await nested.abrirPerfilOrganizacionDesdeOportunidad(34);
  assert.deepEqual(nested.calls, [['limpiarDetalle'], ['pantalla', 'ORGANIZACION_PUBLICA_DETALLE']]);
  assert.equal(nested.env.retornoPerfilDesdeOportunidadRef.current.length, 1);
  nested.volverNativo_ORGANIZACION_PUBLICA_DETALLE();
  assert.deepEqual(nested.calls.filter(c => c[0] === 'oportunidad'), [['oportunidad', 'op-1', 12]]);
  assert.equal(nested.env.retornoPerfilDesdeOportunidadRef.current.length, 0);
});

test('A06: seleccionar la oportunidad original desde la ficha restaura su contexto', async () => {
  const n = navigation({ origenDetalleVoluntario: 'BUSQUEDA' });
  n.abrirPerfilOrganizacionDesdeOportunidad(48);
  const profile = navigation({
    currentScreen: 'ORGANIZACION_PUBLICA_DETALLE',
    retornoPerfilDesdeOportunidadRef: n.env.retornoPerfilDesdeOportunidadRef,
  });
  await profile.abrirOportunidadDesdePerfil('op-1');
  assert.deepEqual(profile.calls, [['invalidar'], ['origen', 'BUSQUEDA'], ['inscripcion', 'PENDIENTE'], ['oportunidad', 'op-1', 48]]);
  assert.equal(profile.env.retornoPerfilDesdeOportunidadRef.current.length, 0);
});

test('A06: desde la ficha se puede abrir otra oportunidad conservando su inscripción', async () => {
  const historial = [{ session: 1, id: 'op-1', origen: 'INICIO', posicion: 12 }];
  const n = navigation({
    currentScreen: 'ORGANIZACION_PUBLICA_DETALLE',
    retornoPerfilDesdeOportunidadRef: { current: historial },
    inscripcionesParaOportunidades: [{ id_oportunidad: 'op-2', estado: 'ACEPTADA' }],
  });
  await n.abrirOportunidadDesdePerfil('op-2');
  assert.deepEqual(n.calls, [['origen', 'ORGANIZACION_PUBLICA'], ['inscripcion', 'ACEPTADA'], ['oportunidad', 'op-2', undefined]]);
  assert.equal(historial.length, 1);
});

test('A06: perfil abierto desde búsqueda no agrega retornos al consultar su oportunidad', async () => {
  const n = navigation({ origenDetalleVoluntario: 'ORGANIZACION_PUBLICA' });
  await n.abrirPerfilOrganizacionDesdeOportunidad();
  assert.deepEqual(n.calls, [['limpiarDetalle'], ['pantalla', 'ORGANIZACION_PUBLICA_DETALLE']]);
  assert.equal(n.env.retornoPerfilDesdeOportunidadRef.current.length, 0);
  n.volverNativo_ORGANIZACION_PUBLICA_DETALLE();
  assert.deepEqual(n.calls.slice(-3), [['invalidar'], ['modo', 'ORGANIZACIONES'], ['pantalla', 'VOLUNTARIO_HOME']]);
});

test('A06: no recupera un retorno de una sesión anterior al seleccionar una oportunidad', async () => {
  const n = navigation({
    currentScreen: 'ORGANIZACION_PUBLICA_DETALLE',
    retornoPerfilDesdeOportunidadRef: { current: [{ session: 0, id: 'op-1', origen: 'INICIO', posicion: 48 }] },
  });
  await n.abrirOportunidadDesdePerfil('op-1');
  assert.deepEqual(n.calls, [['origen', 'ORGANIZACION_PUBLICA'], ['inscripcion', null], ['oportunidad', 'op-1', undefined]]);
});

test('A06: bloquea selección durante transición de sesión o inscripción', async () => {
  for (const override of [{ transicionSesionRef: { current: true } }, { loadingInscripcion: true }, { inscripcionEnCurso: { current: true } }, { currentScreen: 'VOLUNTARIO_HOME' }]) {
    const n = navigation({ currentScreen: 'ORGANIZACION_PUBLICA_DETALLE', ...override });
    await n.abrirOportunidadDesdePerfil('op-1');
    assert.deepEqual(n.calls, []);
  }
});

test('F3D cierre: entrada normal de búsqueda vuelve al listado y conserva posición', () => {
  const n = navigation();
  n.volverNativo_ORGANIZACION_PUBLICA_DETALLE();
  assert.deepEqual(n.calls, [['invalidar'], ['modo', 'ORGANIZACIONES'], ['pantalla', 'VOLUNTARIO_HOME']]);
  assert.deepEqual(n.env.restauracionScrollVoluntario.current, { pantalla: 'VOLUNTARIO_HOME', posicion: 73 });
});

test('F3D cierre: retorno de una sesión anterior no recupera la oportunidad', () => {
  const n = navigation();
  n.abrirPerfilOrganizacionDesdeOportunidad();
  n.env.versionSesionRef.current++;
  n.volverNativo_ORGANIZACION_PUBLICA_DETALLE();
  assert.equal(n.calls.some(c => c[0] === 'oportunidad'), false);
});

test('F3D cierre: bloquea apertura durante inscripción, sesión, otra consulta o falta de acceso', () => {
  for (const overrides of [
    { currentScreen: 'VOLUNTARIO_HOME' },
    { transicionSesionRef: { current: true } },
    { loadingDetalle: true }, { loadingInscripcion: true },
    { inscripcionEnCurso: { current: true } },
    { aperturaOrganizacionEnCurso: { current: 1 } },
    { oportunidadSeleccionada: null },
    { oportunidadSeleccionada: { id_oportunidad: 'op-1' } },
    { oportunidadSeleccionada: { id_oportunidad: 'op-1', id_organizacion: 'org-1', organizacion_disponible: false } },
  ]) {
    const n = navigation(overrides);
    n.abrirPerfilOrganizacionDesdeOportunidad();
    assert.deepEqual(n.calls, []);
    assert.deepEqual(n.env.retornoPerfilDesdeOportunidadRef.current, []);
  }
});

test('F3D cierre: mapa integrado en la tarjeta de dirección y sin coordenadas se informa', () => {
  assert.match(location, /\{children\}\s*<\/DetailSection>/);
  for (const screen of [volunteer, organization]) {
    assert.match(screen, /<OpportunityLocation oportunidad=\{oportunidad\}>[\s\S]*?<OpportunityMapCard[\s\S]*?integrado[\s\S]*?No hay coordenadas disponibles para mostrar el mapa\.[\s\S]*?<\/OpportunityLocation>/);
  }
  assert.match(map, /integrado = false/);
  assert.match(map, /!esVistaPrevia && !integrado && mostrarEncabezado/);
  assert.match(map, /integrated:\s*\{\s*padding: 0,\s*borderWidth: 0,/);
  assert.match(map, /<MapLegend/);
  assert.match(volunteer, /rutaCoordenadas=\{rutaCoordenadasMapa\}/);
  assert.match(volunteer, /<OpportunityDistanceCard/);
  assert.match(volunteer, /<OpportunityRoute/);
});

test('F3D cierre: el desplazamiento se restaura tras el layout y el origen queda conectado', () => {
  assert.match(app, /onVerOrganizacion=\{abrirPerfilOrganizacionDesdeOportunidad\}/);
  assert.match(app, /posicionInicial=\{posicionInicialDetalleVoluntario\}/);
  assert.match(volunteer, /onContentSizeChange=\{\(_width, height\) => \{[\s\S]*?restaurarPosicionInicial\(\)/);
  assert.match(volunteer, /onScrollBeginDrag=\{\(\) => \{ posicionPendienteRef\.current = null; \}\}/);
});
