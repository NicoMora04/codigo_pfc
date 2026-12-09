// F3.D - Regresión sin dependencias externas ni conexión a una BD.
// Ejecuta el servicio y los repositorios reales con un cliente SQL simulado.
// No sustituye las pruebas de integración con PostgreSQL.
const test = require('node:test');
const assert = require('node:assert/strict');

const ID_DONACION = '11111111-1111-4111-8111-111111111111';
const ID_ORG = '22222222-2222-4222-8222-222222222222';
const ID_VOL = '33333333-3333-4333-8333-333333333333';
const ID_KEY = '44444444-4444-4444-8444-444444444444';
const TELEFONO = '+5493425551234';

// Sustituir únicamente el adaptador de conexión, antes de cargar los módulos.
const pool = {};
const dbPath = require.resolve('../src/config/db');
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: pool };

const servicio = require('../src/services/donacionService');
const repo = require('../src/repositories/donacionRepository');

const acciones = {
  aceptar: () => servicio.aceptarDonacion(ID_DONACION, ID_ORG, 'Entrega nueva', TELEFONO),
  rechazar: () => servicio.rechazarDonacion(ID_DONACION, ID_ORG, 'Sin espacio'),
  coordinar: () => servicio.coordinarDonacion(ID_DONACION, ID_ORG, 'Entrega nueva', TELEFONO),
  recibir: () => servicio.marcarDonacionRecibida(ID_DONACION, ID_ORG),
};

const reglas = {
  aceptar: ['PENDIENTE', 'ACEPTADA', 'DONACION_COORDINADA'],
  rechazar: ['PENDIENTE', 'RECHAZADA', 'DONACION_RECHAZADA'],
  coordinar: ['ACEPTADA', 'ACEPTADA', 'DONACION_COORDINACION_ACTUALIZADA'],
  recibir: ['ACEPTADA', 'RECIBIDA', 'DONACION_RECIBIDA'],
};

function simularCliente(estado, opciones = {}) {
  const llamadas = [];
  const eventos = [];
  let liberaciones = 0;
  let actual = {
    id_donacion: ID_DONACION,
    estado,
    detalle_coordinacion: opciones.detalle || 'Entrega anterior',
    telefono_contacto: TELEFONO,
  };

  const cliente = {
    async query(sql, params = []) {
      const sentencia = sql.trim().replace(/\s+/g, ' ');
      llamadas.push(sentencia);

      if (['BEGIN', 'COMMIT', 'ROLLBACK'].includes(sentencia)) {
        return { rows: [] };
      }

      if (sentencia.includes('FOR UPDATE OF d')) {
        assert.match(sentencia, /o\.id_usuario = \$2/);
        assert.deepEqual(params, [ID_DONACION, ID_ORG]);
        return { rows: opciones.ajena ? [] : [actual] };
      }

      if (sentencia.startsWith('UPDATE donacion')) {
        actual = { ...actual, estado: params[0] };
        if (params[0] === 'ACEPTADA') {
          actual.detalle_coordinacion = params[2];
          actual.telefono_contacto = params[3];
        }
        return { rows: [actual] };
      }

      if (sentencia.startsWith('INSERT INTO historial_estado_donacion')) {
        assert.equal(params[2], actual.estado);
        if (opciones.falla === 'historial') throw new Error('Falla simulada');
        return { rows: [] };
      }

      if (sentencia.startsWith('INSERT INTO notificacion')) {
        assert.match(sentencia, /d\.id_voluntario/);
        assert.match(sentencia, /u\.estado_cuenta = 'ACTIVA'/);
        const tipo = params.length === 1 ? 'DONACION_COORDINADA' : params[3];
        if (params.length > 1) assert.equal(params[4], actual.estado);
        eventos.push(tipo);
        if (opciones.falla === 'notificacion') throw new Error('Falla simulada');
        return { rows: [{ id_notificacion: ID_KEY }] };
      }

      if (sentencia.startsWith('INSERT INTO envio_push')) {
        assert.deepEqual(params, [ID_KEY]);
        assert.match(sentencia, /td\.activo = TRUE/);
        assert.match(sentencia, /su\.revocado_en IS NULL/);
        if (opciones.falla === 'push') throw new Error('Falla simulada');
        return { rows: [] };
      }

      throw new Error('SQL inesperado: ' + sentencia);
    },
    release() { liberaciones++; },
  };

  pool.connect = async () => cliente;
  return { llamadas, eventos, liberaciones: () => liberaciones };
}

for (const estado of ['PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'RECIBIDA']) {
  for (const [accion, ejecutar] of Object.entries(acciones)) {
    test(`${estado}: ${accion} respeta la transición permitida`, async () => {
      const sim = simularCliente(estado);
      const [origen, destino, evento] = reglas[accion];

      if (estado === origen) {
        const donacion = await ejecutar();
        assert.equal(donacion.estado, destino);
        assert.deepEqual(sim.eventos, [evento]);
        assert.equal(sim.llamadas.at(-1), 'COMMIT');
        assert.equal(sim.llamadas.filter(sql => sql.startsWith('INSERT INTO historial')).length, 1);
        assert.equal(sim.llamadas.filter(sql => sql.startsWith('INSERT INTO envio_push')).length, 1);
      } else {
        await assert.rejects(ejecutar, { status: 409 });
        assert.equal(sim.llamadas.at(-1), 'ROLLBACK');
        assert.ok(!sim.llamadas.some(sql => sql.startsWith('UPDATE donacion')));
        assert.deepEqual(sim.eventos, []);
      }
      assert.equal(sim.liberaciones(), 1);
    });
  }
}

for (const [accion, ejecutar] of Object.entries(acciones)) {
  test(`Propiedad: ${accion} no modifica una donación ajena`, async () => {
    const sim = simularCliente(reglas[accion][0], { ajena: true });
    await assert.rejects(ejecutar, { status: 404 });
    assert.equal(sim.llamadas.at(-1), 'ROLLBACK');
    assert.ok(!sim.llamadas.some(sql => sql.startsWith('UPDATE donacion')));
  });
}

test('Edición sin cambios no escribe historial ni notificación', async () => {
  const sim = simularCliente('ACEPTADA', { detalle: 'Entrega nueva' });
  await acciones.coordinar();
  assert.equal(sim.llamadas.length, 3); // BEGIN, bloqueo, COMMIT.
  assert.deepEqual(sim.eventos, []);
  assert.equal(sim.llamadas.at(-1), 'COMMIT');
});

for (const falla of ['historial', 'notificacion', 'push']) {
  test(`Falla de ${falla}: solicita rollback en lugar de confirmar`, async () => {
    const sim = simularCliente('PENDIENTE', { falla });
    await assert.rejects(acciones.aceptar, /Falla simulada/);
    assert.equal(sim.llamadas.at(-1), 'ROLLBACK');
    assert.ok(!sim.llamadas.includes('COMMIT'));
    assert.equal(sim.liberaciones(), 1);
  });
}

const datosValidos = {
  id_organizacion: ID_ORG,
  id_categoria_donacion: 1,
  id_ubicacion: null,
  descripcion: 'Aporte de prueba',
  cantidad: 5,
  unidad: 'kg',
  condicion_bien: 'Nuevo',
  disponible_desde: '2099-01-01',
};

const invalidos = [
  ['cantidad', 0.001], ['cantidad', 1.234], ['cantidad', true], ['cantidad', [1]],
  ['cantidad', { toString: null, valueOf: null }], ['cantidad', 100000000],
  ['id_categoria_donacion', 32768], ['id_categoria_donacion', true],
  ['id_categoria_donacion', { toString: null, valueOf: null }],
  ['descripcion', {}], ['unidad', ['kg']], ['condicion_bien', true],
  ['id_organizacion', [ID_ORG]], ['id_ubicacion', false],
  ['disponible_desde', ['2099-01-01']],
];

for (const [campo, valor] of invalidos) {
  test(`Alta: rechaza ${campo}=${JSON.stringify(valor)} antes de persistir`, async t => {
    const spy = t.mock.method(repo, 'crearDonacionTransaccional', async () => {
      throw new Error('No debería llegar a persistencia');
    });
    await assert.rejects(servicio.crearDonacion(
      ID_VOL, { ...datosValidos, [campo]: valor }, ID_KEY
    ), { status: 400 });
    assert.equal(spy.mock.callCount(), 0);
  });
}

for (const cantidad of [0.01, 1.25, '1.2300', 99999999.99]) {
  test(`Alta: admite cantidad válida ${cantidad}`, async t => {
    const spy = t.mock.method(repo, 'crearDonacionTransaccional', async datos => datos);
    const resultado = await servicio.crearDonacion(ID_VOL, { ...datosValidos, cantidad }, ID_KEY);
    assert.equal(resultado.cantidad, Number(cantidad));
    assert.equal(spy.mock.callCount(), 1);
  });
}

test('Alta: cuerpo ausente responde error de validación', async () => {
  await assert.rejects(servicio.crearDonacion(ID_VOL, undefined, ID_KEY), { status: 400 });
});
