import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { opportunityActions, opportunityCardManagementAction } from '../src/utils/organizationOpportunityUtils.js';

const source = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const app = source('App.js').replace(/\r\n/g, '\n');
const list = source('src/screens/MisOportunidadesScreen.js').replace(/\r\n/g, '\n');
const sheet = source('src/components/opportunities/OrganizationOpportunityActionsSheet.js');

function evaluateSection(start, end, env, result) {
  const a = app.indexOf(start);
  const b = app.indexOf(end, a + start.length);
  assert.ok(a >= 0 && b > a, `No se encontró la sección ${start}`);
  return new Function(
    ...Object.keys(env),
    app.slice(a, b) + `\nreturn ${result};`
  )(...Object.values(env));
}

test('tarjeta separa el acceso al detalle del botón contextual Gestionar', () => {
  assert.match(list, /onPress=\{\(\) => onOpen\(oportunidad\)\}/);
  assert.match(list, /onPress=\{\(\) => onManage\(oportunidad\)\}/);
  assert.match(list, /<OrganizationOpportunityActionsSheet/);
  assert.match(list, /onManage=\{setOportunidadAcciones\}/);
});

test('el menú ofrece una segunda acción contextual para todos los estados del ciclo', () => {
  assert.match(sheet, /label="Ver detalle"/);
  assert.match(sheet, /opportunityCardManagementAction\(oportunidad\?\.estado\)/);
  assert.match(sheet, /onManageOpportunity\?\.\(pending\.oportunidad\)/);
  assert.deepEqual(opportunityCardManagementAction('BORRADOR'), {
    action: 'OPORTUNIDAD', label: 'Gestionar oportunidad', icon: 'settings-outline',
    description: 'Editar, publicar o eliminar el borrador.',
  });
  assert.equal(opportunityCardManagementAction('PUBLICADA').label, 'Gestionar inscripciones');
  assert.equal(opportunityCardManagementAction('CERRADA').label, 'Gestionar inscripciones');
  assert.equal(opportunityCardManagementAction('FINALIZADA').label, 'Gestionar participación');
  assert.equal(opportunityCardManagementAction('CANCELADA').label, 'Gestionar oportunidad');
  assert.equal(opportunityCardManagementAction('DESCONOCIDA'), null);
  assert.deepEqual(opportunityActions('BORRADOR'), ['EDITAR', 'PUBLICAR', 'ELIMINAR']);
  assert.equal(opportunityActions('PUBLICADA').includes('INSCRIPCIONES'), true);
  assert.equal(opportunityActions('CERRADA').includes('INSCRIPCIONES'), true);
  assert.equal(opportunityActions('FINALIZADA').includes('INSCRIPCIONES'), true);
  assert.deepEqual(opportunityActions('CANCELADA'), ['ELIMINAR']);
});

test('Gestionar oportunidad abre la pestaña Gestión y conserva el origen del listado', () => {
  const opportunity = { id_oportunidad: 'op-02' };
  const detailRef = { current: null };
  const env = {
    pantallaAdminRef: { current: 'ORGANIZACION_HOME' },
    transicionSesionRef: { current: false },
    loading: false,
    oportunidades: [opportunity],
    detalleOportunidadOrgRef: detailRef,
    versionSesionRef: { current: 9 },
    scrollYOrganizacion: 380,
    scrollInicioOrganizacionRef: { current: 120 },
    restauracionScrollVoluntario: { current: null },
    setCurrentScreen: screen => { env.screen = screen; },
  };

  const openDetail = evaluateSection(
    'const abrirDetalleOportunidadOrg =',
    '  const volverDetalleOportunidadOrg =',
    env,
    'abrirDetalleOportunidadOrg'
  );

  openDetail(opportunity, 'GESTION');
  assert.deepEqual(detailRef.current, {
    id: 'op-02',
    session: 9,
    origen: 'ORGANIZACION_HOME',
    posicion: 380,
    tab: 'GESTION',
  });
  assert.equal(env.screen, 'ORGANIZACION_OPORTUNIDAD_DETALLE');
});

test('el acceso directo desde Mis oportunidades prepara el retorno al detalle en Participación', async () => {
  const opportunity = { id_oportunidad: 'op-01' };
  const calls = [];
  const detailRef = { current: null };
  const env = {
    pantallaAdminRef: { current: 'ORGANIZACION_HOME' },
    capturarContextoSesion: () => ({ token: 'session' }),
    contextoSesionVigente: () => true,
    oportunidades: [opportunity],
    detalleOportunidadOrgRef: detailRef,
    versionSesionRef: { current: 7 },
    scrollYOrganizacion: 245,
    abrirGestionInscripciones: async (...args) => {
      calls.push(args);
      return true;
    },
  };

  const openDirect = evaluateSection(
    'const abrirGestionInscripcionesDesdeListado =',
    '// ======================================================\n  // CONSULTAR PERFIL DE VOLUNTARIO DESDE UNA INSCRIPCIÓN',
    env,
    'abrirGestionInscripcionesDesdeListado'
  );

  assert.equal(await openDirect(opportunity), true);
  assert.deepEqual(detailRef.current, {
    id: 'op-01',
    session: 7,
    origen: 'ORGANIZACION_HOME',
    posicion: 245,
    tab: 'PARTICIPACION',
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], opportunity);
  assert.deepEqual(calls[0][2], { origen: 'ORGANIZACION_OPORTUNIDAD_DETALLE' });
});

test('el retorno desde Gestión de inscripciones conserva el paso por Participación', () => {
  assert.match(app, /contexto\?\.origen === 'ORGANIZACION_OPORTUNIDAD_DETALLE'[\s\S]*?tab: 'PARTICIPACION'/);
  assert.match(app, /const destino = detalleVigente\s*\? 'ORGANIZACION_OPORTUNIDAD_DETALLE'\s*:\s*'ORGANIZACION_HOME'/);
  assert.match(app, /const destino = vigente && contexto\.origen === 'ORGANIZACION_INICIO' \? 'ORGANIZACION_INICIO' : 'ORGANIZACION_HOME'/);
  assert.match(app, /const pantallaOrigen = pantallaAdminRef\.current;\s*const origen = opciones\.origen \|\| pantallaOrigen;/);
  assert.match(app, /pantallaAdminRef\.current !== pantallaOrigen/);
});
