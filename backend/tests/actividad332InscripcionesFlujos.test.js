// ACTIVIDAD 3.3.2 - Inscripciones
// Pruebas de orquestación transaccional

jest.mock('../src/config/db', () => ({
  connect: jest.fn(),
  query: jest.fn()
}));

jest.mock('../src/repositories/notificacionRepository', () => ({
  crearPorInscripcionAceptada: jest.fn(),
  crearPorCancelacionInscripcionAceptada: jest.fn()
}));

jest.mock('../src/repositories/envioPushRepository', () => ({
  crearPendientesPorNotificacion: jest.fn()
}));

const pool = require('../src/config/db');

const inscripciones =
  require('../src/repositories/inscripcionRepository');

const notificaciones =
  require('../src/repositories/notificacionRepository');

const push =
  require('../src/repositories/envioPushRepository');

const ID_INS =
  '11111111-1111-4111-8111-111111111111';

const ID_OP =
  '22222222-2222-4222-8222-222222222222';

const ID_VOL =
  '33333333-3333-4333-8333-333333333333';

const ID_NOT =
  '44444444-4444-4444-8444-444444444444';


// ======================================================
// CLIENTE SQL SIMULADO
// ======================================================

function clienteSimulado({
  estado = 'PENDIENTE',
  cupoTotal = 3,
  aceptadas = 0,
  estadoOportunidad = 'PUBLICADA',
  antesDelFin = true,
  eliminada = false,
  existe = true,
  actualiza = true
} = {}) {

  const client = {

    release: jest.fn(),

    query: jest.fn(async (sql, parametros = []) => {

      const s = sql.trim().replace(/\s+/g, ' ');

      if (
        ['BEGIN', 'COMMIT', 'ROLLBACK'].includes(s)
      ) {
        return { rows: [] };
      }

      // Buscar inscripción para aceptación.

      if (s.startsWith('SELECT') && s.includes('FOR UPDATE OF o')) {

        return {
        rows: existe ? [{
          id_inscripcion: ID_INS,
          id_oportunidad: ID_OP,
          estado,
          cupo_total: cupoTotal,
          oportunidad_estado: estadoOportunidad,
          antes_del_fin: antesDelFin,
          eliminado_en: eliminada ? new Date() : null
        }] : []
      };
      }

      // Controlar cupos disponibles.
if (
  s.includes('COUNT(*)::int AS cupos_ocupados')
) {

  return {
    rows: [{
      cupos_ocupados: aceptadas
    }]
  };
}

      // Buscar inscripción para cancelación.

      if (
        s.startsWith('SELECT estado,') &&
        s.includes('FOR UPDATE')
      ) {

        return {
          rows: existe ? [{ estado }] : []
        };
      }

      // Aceptar inscripción.

      if (
        s.startsWith('UPDATE inscripcion') &&
        s.includes("SET estado = 'ACEPTADA'")
      ) {

        return {
          rows: actualiza ? [{
            id_inscripcion: parametros[0],
            estado: 'ACEPTADA',
            id_voluntario: ID_VOL
          }] : []
        };
      }

      // Cancelar inscripción.

      if (
        s.startsWith('UPDATE inscripcion') &&
        s.includes("SET estado = 'CANCELADA'")
      ) {

        return {
          rows: actualiza ? [{
            id_inscripcion: parametros[0],
            id_voluntario: parametros[1],
            estado: 'CANCELADA'
          }] : []
        };
      }

      throw new Error(
        `SQL no contemplado por el test: ${s}`
      );

    })
  };

  pool.connect.mockResolvedValue(client);

  return client;
}


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function huboSQL(client, sql) {

  return client.query.mock.calls.some(
    ([sentencia]) => sentencia.trim() === sql
  );

}


// ======================================================
// CONFIGURACIÓN
// ======================================================

beforeEach(() => {

  jest.resetAllMocks();

  notificaciones
    .crearPorInscripcionAceptada
    .mockResolvedValue([]);

  notificaciones
    .crearPorCancelacionInscripcionAceptada
    .mockResolvedValue([]);

  push.crearPendientesPorNotificacion
    .mockResolvedValue([]);

});


// ======================================================
// ACEPTACIÓN DE INSCRIPCIONES
// ======================================================

describe(
  'Actividad 3.3.2 - Aceptar inscripción',
  () => {

    // ======================================================
// PRUEBA 1: OPORTUNIDAD FINALIZADA
// ======================================================

test(
  'rechaza aceptar inscripciones en una oportunidad finalizada',
  async () => {

    const client = clienteSimulado({
      estadoOportunidad: 'FINALIZADA'
    });

    await expect(
      inscripciones.aceptarConControlCupo(ID_INS)
    ).rejects.toMatchObject({
      status: 409
    });

    expect(huboSQL(client, 'ROLLBACK'))
      .toBe(true);

    expect(
      notificaciones.crearPorInscripcionAceptada
    ).not.toHaveBeenCalled();

  }
);


// ======================================================
// PRUEBA 2: ACTIVIDAD VENCIDA
// ======================================================

test(
  'rechaza aceptar inscripciones cuando la actividad alcanzó su fecha de fin',
  async () => {

    const client = clienteSimulado({
      estadoOportunidad: 'PUBLICADA',
      antesDelFin: false
    });

    await expect(
      inscripciones.aceptarConControlCupo(ID_INS)
    ).rejects.toMatchObject({
      status: 409
    });

    expect(huboSQL(client, 'ROLLBACK'))
      .toBe(true);

  }
);


// ======================================================
// PRUEBA 3: CUPO OCUPADO POR PARTICIPACIONES HISTÓRICAS
// ======================================================

test(
  'impide superar el cupo considerando participaciones completadas y ausentes',
  async () => {

    const client = clienteSimulado({
      cupoTotal: 1,
      aceptadas: 1
    });

    await expect(
      inscripciones.aceptarConControlCupo(ID_INS)
    ).rejects.toMatchObject({
      status: 409
    });

    const consultaCupos =
      client.query.mock.calls.find(
        ([sql]) =>
          sql.includes(
            'AS cupos_ocupados'
          )
      );

    expect(consultaCupos).toBeDefined();

    expect(consultaCupos[0])
      .toContain("'COMPLETADA'");

    expect(consultaCupos[0])
      .toContain("'AUSENTE'");

    expect(huboSQL(client, 'ROLLBACK'))
      .toBe(true);

  }
);

    test(
      'acepta, notifica y programa el push usando la misma transacción',
      async () => {

        const client = clienteSimulado();

        notificaciones
          .crearPorInscripcionAceptada
          .mockResolvedValue([
            { id_notificacion: ID_NOT }
          ]);

        const resultado =
          await inscripciones
            .aceptarConControlCupo(ID_INS);

        expect(resultado.estado)
          .toBe('ACEPTADA');

        expect(
          notificaciones.crearPorInscripcionAceptada
        ).toHaveBeenCalledWith(
          ID_INS,
          client
        );

        expect(
          push.crearPendientesPorNotificacion
        ).toHaveBeenCalledWith(
          ID_NOT,
          client
        );

        expect(huboSQL(client, 'BEGIN'))
          .toBe(true);

        expect(huboSQL(client, 'COMMIT'))
          .toBe(true);

        expect(huboSQL(client, 'ROLLBACK'))
          .toBe(false);

        expect(client.release)
          .toHaveBeenCalledTimes(1);

      }
    );


    test(
      'acepta sin envíos cuando no se generan notificaciones',
      async () => {

        const client = clienteSimulado();

        const resultado =
          await inscripciones
            .aceptarConControlCupo(ID_INS);

        expect(resultado.estado)
          .toBe('ACEPTADA');

        expect(
          push.crearPendientesPorNotificacion
        ).not.toHaveBeenCalled();

        expect(huboSQL(client, 'COMMIT'))
          .toBe(true);

      }
    );


    test(
      'revierte la aceptación si falla la generación de notificaciones',
      async () => {

        const client = clienteSimulado();

        notificaciones
          .crearPorInscripcionAceptada
          .mockRejectedValue(
            new Error('Falla notificación')
          );

        await expect(
          inscripciones.aceptarConControlCupo(ID_INS)
        ).rejects.toThrow(
          'Falla notificación'
        );

        expect(huboSQL(client, 'ROLLBACK'))
          .toBe(true);

        expect(huboSQL(client, 'COMMIT'))
          .toBe(false);

        expect(client.release)
          .toHaveBeenCalledTimes(1);

      }
    );


    test(
      'revierte la aceptación si falla el encolado push',
      async () => {

        const client = clienteSimulado();

        notificaciones
          .crearPorInscripcionAceptada
          .mockResolvedValue([
            { id_notificacion: ID_NOT }
          ]);

        push.crearPendientesPorNotificacion
          .mockRejectedValue(
            new Error('Falla push')
          );

        await expect(
          inscripciones.aceptarConControlCupo(ID_INS)
        ).rejects.toThrow(
          'Falla push'
        );

        expect(huboSQL(client, 'ROLLBACK'))
          .toBe(true);

        expect(huboSQL(client, 'COMMIT'))
          .toBe(false);

      }
    );


    test(
      'rechaza aceptar sin cupo y no genera notificaciones',
      async () => {

        const client = clienteSimulado({
          cupoTotal: 2,
          aceptadas: 2
        });

        await expect(
          inscripciones.aceptarConControlCupo(ID_INS)
        ).rejects.toMatchObject({
          status: 409
        });

        expect(
          notificaciones.crearPorInscripcionAceptada
        ).not.toHaveBeenCalled();

        expect(huboSQL(client, 'ROLLBACK'))
          .toBe(true);

      }
    );


    test(
      'rechaza una inscripción que ya no está pendiente',
      async () => {

        const client = clienteSimulado({
          actualiza: false
        });

        await expect(
          inscripciones.aceptarConControlCupo(ID_INS)
        ).rejects.toMatchObject({
          status: 409
        });

        expect(
          notificaciones.crearPorInscripcionAceptada
        ).not.toHaveBeenCalled();

        expect(huboSQL(client, 'ROLLBACK'))
          .toBe(true);

      }
    );

  }
);


// ======================================================
// CANCELACIÓN DE INSCRIPCIONES
// ======================================================

describe(
  'Actividad 3.3.2 - Cancelar inscripción',
  () => {

    test(
      'si estaba ACEPTADA, notifica a la organización y encola push',
      async () => {

        const client = clienteSimulado({
          estado: 'ACEPTADA'
        });

        notificaciones
          .crearPorCancelacionInscripcionAceptada
          .mockResolvedValue([
            { id_notificacion: ID_NOT }
          ]);

        const resultado =
          await inscripciones.cancelarPorVoluntario(
            ID_INS,
            ID_VOL
          );

        expect(resultado.estado)
          .toBe('CANCELADA');

        expect(
          notificaciones
            .crearPorCancelacionInscripcionAceptada
        ).toHaveBeenCalledWith(
          ID_INS,
          client
        );

        expect(
          push.crearPendientesPorNotificacion
        ).toHaveBeenCalledWith(
          ID_NOT,
          client
        );

        expect(huboSQL(client, 'COMMIT'))
          .toBe(true);

        expect(client.release)
          .toHaveBeenCalledTimes(1);

      }
    );


    test(
      'si estaba PENDIENTE, cancela sin notificar',
      async () => {

        const client = clienteSimulado({
          estado: 'PENDIENTE'
        });

        const resultado =
          await inscripciones.cancelarPorVoluntario(
            ID_INS,
            ID_VOL
          );

        expect(resultado.estado)
          .toBe('CANCELADA');

        expect(
          notificaciones
            .crearPorCancelacionInscripcionAceptada
        ).not.toHaveBeenCalled();

        expect(
          push.crearPendientesPorNotificacion
        ).not.toHaveBeenCalled();

        expect(huboSQL(client, 'COMMIT'))
          .toBe(true);

      }
    );


    test(
      'si falla la notificación, ejecuta rollback',
      async () => {

        const client = clienteSimulado({
          estado: 'ACEPTADA'
        });

        notificaciones
          .crearPorCancelacionInscripcionAceptada
          .mockRejectedValue(
            new Error('Falla notificación')
          );

        await expect(
          inscripciones.cancelarPorVoluntario(
            ID_INS,
            ID_VOL
          )
        ).rejects.toThrow(
          'Falla notificación'
        );

        expect(huboSQL(client, 'ROLLBACK'))
          .toBe(true);

        expect(huboSQL(client, 'COMMIT'))
          .toBe(false);

      }
    );


    test(
      'si falla el push, ejecuta rollback',
      async () => {

        const client = clienteSimulado({
          estado: 'ACEPTADA'
        });

        notificaciones
          .crearPorCancelacionInscripcionAceptada
          .mockResolvedValue([
            { id_notificacion: ID_NOT }
          ]);

        push.crearPendientesPorNotificacion
          .mockRejectedValue(
            new Error('Falla push')
          );

        await expect(
          inscripciones.cancelarPorVoluntario(
            ID_INS,
            ID_VOL
          )
        ).rejects.toThrow(
          'Falla push'
        );

        expect(huboSQL(client, 'ROLLBACK'))
          .toBe(true);

        expect(huboSQL(client, 'COMMIT'))
          .toBe(false);

      }
    );


    test(
      'no cancela una inscripción ajena o inexistente',
      async () => {

        const client = clienteSimulado({
          existe: false
        });

        const resultado =
          await inscripciones.cancelarPorVoluntario(
            ID_INS,
            ID_VOL
          );

        expect(resultado)
          .toBeNull();

        expect(
          notificaciones
            .crearPorCancelacionInscripcionAceptada
        ).not.toHaveBeenCalled();

        expect(huboSQL(client, 'ROLLBACK'))
          .toBe(true);

        expect(huboSQL(client, 'COMMIT'))
          .toBe(false);

        expect(client.release)
          .toHaveBeenCalledTimes(1);

      }
    );

  }
);

// ======================================================
// CREACIÓN DE INSCRIPCIONES
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

describe('Actividad 4.8 - Creación de inscripciones', () => {

  test(
    'crea una inscripción después de revalidar la disponibilidad',
    async () => {

      const inscripcionCreada = {
        id_inscripcion: ID_INS,
        id_oportunidad: ID_OP,
        id_voluntario: ID_VOL,
        estado: 'PENDIENTE',
      };

      const client = {
        release: jest.fn(),

        query: jest.fn()
          .mockResolvedValueOnce({
            rows: [],
          })
          .mockResolvedValueOnce({
            rows: [{
              id_oportunidad: ID_OP,
              cupo_total: 3,
            }],
          })
          .mockResolvedValueOnce({
            rows: [{ cantidad: 0 }],
          })
          .mockResolvedValueOnce({
            rows: [inscripcionCreada],
          })
          .mockResolvedValueOnce({
            rows: [],
          }),
      };

      pool.connect.mockResolvedValue(client);

      const resultado = await inscripciones.crear(
        ID_OP,
        ID_VOL
      );

      expect(resultado).toEqual(inscripcionCreada);

      expect(client.query).toHaveBeenNthCalledWith(
        1,
        'BEGIN'
      );

      const [consultaDisponibilidad, parametros] =
        client.query.mock.calls[1];

      expect(consultaDisponibilidad).toContain(
        "usr_org.estado_cuenta = 'ACTIVA'"
      );

      expect(consultaDisponibilidad).toContain(
        "org.estado_verificacion = 'VERIFICADA'"
      );

      expect(consultaDisponibilidad).toContain(
        'FOR UPDATE'
      );

      expect(parametros).toEqual([ID_OP]);

      expect(client.query).toHaveBeenNthCalledWith(
        3,
        expect.stringContaining('AS cantidad'),
        [ID_OP]
      );

      expect(client.query).toHaveBeenNthCalledWith(
        4,
        expect.stringContaining('INSERT INTO inscripcion'),
        [ID_OP, ID_VOL]
      );

      expect(huboSQL(client, 'COMMIT')).toBe(true);

      expect(huboSQL(client, 'ROLLBACK')).toBe(false);

      expect(client.release).toHaveBeenCalledTimes(1);

    }
  );


  test(
    'impide crear una inscripción cuando la organización o la oportunidad no está disponible',
    async () => {

      const client = {
        release: jest.fn(),

        query: jest.fn()
          .mockResolvedValueOnce({
            rows: [],
          })
          .mockResolvedValueOnce({
            rows: [],
          })
          .mockResolvedValueOnce({
            rows: [],
          }),
      };

      pool.connect.mockResolvedValue(client);

      await expect(
        inscripciones.crear(ID_OP, ID_VOL)
      ).rejects.toMatchObject({
        status: 409,
      });

      const consultas = client.query.mock.calls.map(
        ([sql]) => sql
      );

      expect(
        consultas.some(sql =>
          sql.includes('INSERT INTO inscripcion')
        )
      ).toBe(false);

      expect(huboSQL(client, 'BEGIN')).toBe(true);

      expect(huboSQL(client, 'ROLLBACK')).toBe(true);

      expect(huboSQL(client, 'COMMIT')).toBe(false);

      expect(client.release).toHaveBeenCalledTimes(1);

    }
  );

});