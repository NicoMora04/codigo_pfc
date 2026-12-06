import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SWIPE_GROUPS, SWIPE_RULES, swipeTabForScreen, getSwipeNeighbors,
  canSwipeScreenBody, isSafeSwipeOrigin, isHorizontalSwipe, isVerticalIntent,
  swipeDestination, isSameSwipeContext,
} from '../src/utils/swipeNavigationUtils.js';

test('01: el orden de las pestañas de voluntario coincide con la barra', () => {
  assert.deepEqual(SWIPE_GROUPS[0], ['VOLUNTARIO_INICIO', 'VOLUNTARIO_HOME', 'VOLUNTARIO_DONAR', 'MIS_INSCRIPCIONES', 'VOLUNTARIO_PERFIL']);
});
test('02: el orden de organización coincide con la barra', () => {
  assert.deepEqual(SWIPE_GROUPS[1], ['ORGANIZACION_INICIO', 'ORGANIZACION_HOME', 'ORGANIZACION_DONACIONES', 'ORGANIZACION_ESTADISTICAS', 'ORGANIZACION_PERFIL']);
});
test('03: el orden del administrador coincide con la barra', () => {
  assert.deepEqual(SWIPE_GROUPS[2], ['ADMIN_HOME', 'ADMIN_ORGANIZACIONES', 'ADMIN_ESTADISTICAS']);
});
test('04: todos los destinos contiguos funcionan en ambas direcciones', () => {
  for (const group of SWIPE_GROUPS) for (let i = 0; i < group.length; i++) {
    assert.equal(swipeDestination(group[i], -100, 0), group[i + 1] || null);
    assert.equal(swipeDestination(group[i], 100, 0), group[i - 1] || null);
  }
});
test('05: los límites no son circulares ni cruzan roles', () => {
  for (const group of SWIPE_GROUPS) {
    assert.equal(swipeDestination(group[0], 150, 0), null);
    assert.equal(swipeDestination(group.at(-1), -150, 0), null);
  }
});
test('06: la subvista de voluntarios cuenta como Comunidad', () => {
  assert.equal(swipeTabForScreen('ADMIN_VOLUNTARIOS'), 'ADMIN_ORGANIZACIONES');
  assert.deepEqual(getSwipeNeighbors('ADMIN_VOLUNTARIOS'), { available: true, previous: 'ADMIN_HOME', next: 'ADMIN_ESTADISTICAS' });
});
test('07: autenticación, formularios y detalles no tienen swipe', () => {
  for (const screen of ['A01','A02','A04','A05','A06','OPORTUNIDAD_FORM','OPORTUNIDAD_DETALLE','GESTION_INSCRIPCIONES','ORGANIZACION_PUBLICA_DETALLE','REGISTRAR_DONACION','MIS_DONACIONES','ORGANIZACION_REPUTACION','VOLUNTARIO_NOTIFICACIONES','ORGANIZACION_NOTIFICACIONES','DESCONOCIDA',null]) {
    assert.equal(getSwipeNeighbors(screen).available, false);
    assert.equal(swipeDestination(screen,-120,0),null);
  }
});
test('08: activación mínima de 10 dp y confirmación mínima de 55 dp', () => {
  assert.equal(isHorizontalSwipe(9,0),false);
  assert.equal(isHorizontalSwipe(10,0),true);
  assert.equal(swipeDestination('VOLUNTARIO_INICIO',-54,0),null);
  assert.equal(swipeDestination('VOLUNTARIO_INICIO',-55,0),'VOLUNTARIO_HOME');
  assert.equal(swipeDestination('VOLUNTARIO_INICIO',-10,0,SWIPE_RULES.activation),'VOLUNTARIO_HOME');
});
test('09: rechaza desplazamientos verticales y diagonales ambiguos', () => {
  assert.equal(isHorizontalSwipe(100,100),false);
  assert.equal(swipeDestination('VOLUNTARIO_HOME',-90,67),null);
  assert.equal(swipeDestination('VOLUNTARIO_HOME',-90,66),'VOLUNTARIO_DONAR');
  assert.equal(swipeDestination('VOLUNTARIO_HOME',0,180),null);
});
test('10: intención vertical temprana no se trata como navegación', () => {
  assert.equal(isVerticalIntent(5,10),true);
  assert.equal(isVerticalIntent(20,5),false);
  assert.equal(isVerticalIntent(0,9),false);
});
test('11: protección de bordes de 30 dp', () => {
  for (const x of [0,10,30,330,350,360]) assert.equal(isSafeSwipeOrigin(x,360),false);
  for (const x of [31,180,329]) assert.equal(isSafeSwipeOrigin(x,360),true);
});
test('12: entradas numéricas no válidas se rechazan', () => {
  assert.equal(isSafeSwipeOrigin(NaN,360),false);
  assert.equal(isSafeSwipeOrigin(180,NaN),false);
  assert.equal(isSafeSwipeOrigin(30,60),false);
  assert.equal(isHorizontalSwipe(Infinity,0),false);
  assert.equal(isHorizontalSwipe('100',0),false);
  assert.equal(isHorizontalSwipe(100,NaN),false);
});
test('13: la misma pantalla no basta si cambió la sesión', () => {
  const gesture={screen:'ADMIN_HOME',version:5};
  assert.equal(isSameSwipeContext(gesture,'ADMIN_HOME',5),true);
  assert.equal(isSameSwipeContext(gesture,'ADMIN_HOME',6),false);
  assert.equal(isSameSwipeContext(gesture,'ADMIN_ESTADISTICAS',5),false);
  assert.equal(isSameSwipeContext(null,'ADMIN_HOME',5),false);
});
test('14: todas las pestañas principales habilitan el cuerpo', () => {
  for (const screen of [...SWIPE_GROUPS.flat(), 'ADMIN_VOLUNTARIOS']) {
    assert.equal(canSwipeScreenBody(screen),true);
    assert.equal(getSwipeNeighbors(screen).available,true);
  }
});
test('15: las pantallas secundarias no habilitan el cuerpo', () => {
  for (const screen of ['A01','OPORTUNIDAD_FORM','OPORTUNIDAD_DETALLE','MIS_DONACIONES','REGISTRAR_DONACION','VOLUNTARIO_NOTIFICACIONES',null]) {
    assert.equal(canSwipeScreenBody(screen),false);
  }
});
