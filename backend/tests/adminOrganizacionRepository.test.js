// ======================================================
// MOCK DE POSTGRESQL
// ======================================================

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  connect: jest.fn(),
}));


const pool = require('../src/config/db');

const adminRepository =
  require('../src/repositories/adminRepository');


// ======================================================
// DATOS DE PRUEBA
// ======================================================

const ID_ORGANIZACION =
  '11111111-1111-4111-8111-111111111111';

const ID_USUARIO =
  '22222222-2222-4222-8222-222222222222';


const ORGANIZACION_PENDIENTE = {
  id_organizacion: ID_ORGANIZACION,
  id_usuario: ID_USUARIO,
  razon_social: 'Organización de prueba',
  estado_verificacion: 'PENDIENTE',
  email: 'organizacion@example.com',
  cuit: '30123456789',
};


const SIN_REFERENCIAS = {
  tiene_oportunidades: false,
  tiene_donaciones: false,
  tiene_perfil_publico: false,
};


// ======================================================
// CLIENTE SIMULADO
// ======================================================

const client = {
  query: jest.fn(),
  release: jest.fn(),
};


beforeEach(() => {

  jest.resetAllMocks();

  pool.connect.mockResolvedValue(client);

});


// ======================================================
// SIMULAR TRANSACCIÓN
// ======================================================

const configurarTransaccion = ({

  organizacion = ORGANIZACION_PENDIENTE,

  referencias = SIN_REFERENCIAS,

  errorEn = null,

} = {}) => {

  client.query.mockImplementation(async (sql) => {

    const consulta = sql
      .replace(/\s+/g, ' ')
      .trim();

    if (
      errorEn &&
      consulta.includes(errorEn)
    ) {
      throw new Error(
        'Error simulado durante la transacción'
      );
    }

    if (consulta.includes('FOR UPDATE')) {

      return {
        rows: organizacion
          ? [organizacion]
          : [],
      };

    }

    if (
      consulta.includes('AS tiene_oportunidades')
    ) {

      return {
        rows: [referencias],
      };

    }

    return {
      rows: [],
      rowCount: 1,
    };

  });

};


// ======================================================
// CONSULTAR SENTENCIAS EJECUTADAS
// ======================================================

const consultasEjecutadas = () =>

  client.query.mock.calls.map(([sql]) =>

    sql.replace(/\s+/g, ' ').trim()

  );


const eliminacionesEjecutadas = () =>

  consultasEjecutadas().filter(sql =>

    sql.startsWith('DELETE FROM')

  );


// ======================================================
// RECHAZO DEFINITIVO
// ======================================================

describe('adminRepository - rechazo definitivo', () => {

  test('elimina una organización pendiente y su cuenta asociada', async () => {

    configurarTransaccion();

    const resultado =
      await adminRepository.rechazarOrganizacion(
        ID_ORGANIZACION
      );

    expect(resultado.resultado).toBe('ELIMINADA');

    expect(resultado.organizacion)
      .toEqual(ORGANIZACION_PENDIENTE);

    expect(
      consultasEjecutadas()
    ).toContain('BEGIN');

    expect(
      consultasEjecutadas()
    ).toContain('COMMIT');

    expect(
      consultasEjecutadas()
    ).not.toContain('ROLLBACK');

  });


  test('bloquea el registro antes de validar su estado', async () => {

    configurarTransaccion();

    await adminRepository.rechazarOrganizacion(
      ID_ORGANIZACION
    );

    const consultas = consultasEjecutadas();

    const indiceBloqueo = consultas.findIndex(
      sql => sql.includes('FOR UPDATE')
    );

    const indiceEliminacion = consultas.findIndex(
      sql => sql.startsWith('DELETE FROM')
    );

    expect(indiceBloqueo).toBeGreaterThan(-1);

    expect(indiceEliminacion)
      .toBeGreaterThan(indiceBloqueo);

  });


  test('elimina las relaciones con tipos de actividad', async () => {

    configurarTransaccion();

    await adminRepository.rechazarOrganizacion(
      ID_ORGANIZACION
    );

    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining(
        'DELETE FROM organizacion_tipo_actividad'
      ),
      [ID_ORGANIZACION]
    );

  });


  test('elimina el registro institucional', async () => {

    configurarTransaccion();

    await adminRepository.rechazarOrganizacion(
      ID_ORGANIZACION
    );

    expect(client.query).toHaveBeenCalledWith(
      expect.stringMatching(
        /DELETE FROM organizacion\s+WHERE/
      ),
      [ID_ORGANIZACION]
    );

  });


  test('elimina los tokens de recuperación asociados al usuario', async () => {

    configurarTransaccion();

    await adminRepository.rechazarOrganizacion(
      ID_ORGANIZACION
    );

    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining(
        'DELETE FROM token_recuperacion_contrasena'
      ),
      [ID_USUARIO]
    );

  });


  test('elimina la cuenta de usuario asociada', async () => {

    configurarTransaccion();

    await adminRepository.rechazarOrganizacion(
      ID_ORGANIZACION
    );

    expect(client.query).toHaveBeenCalledWith(
      expect.stringMatching(
        /DELETE FROM usuario\s+WHERE/
      ),
      [ID_USUARIO]
    );

  });


  test('realiza las eliminaciones en el orden esperado', async () => {

    configurarTransaccion();

    await adminRepository.rechazarOrganizacion(
      ID_ORGANIZACION
    );

    expect(
      eliminacionesEjecutadas()
    ).toEqual([
      'DELETE FROM organizacion_tipo_actividad WHERE id_organizacion = $1',

      'DELETE FROM organizacion WHERE id_organizacion = $1',

      'DELETE FROM token_recuperacion_contrasena WHERE id_usuario = $1',

      'DELETE FROM usuario WHERE id_usuario = $1',
    ]);

  });


  test('libera la conexión después de una operación exitosa', async () => {

    configurarTransaccion();

    await adminRepository.rechazarOrganizacion(
      ID_ORGANIZACION
    );

    expect(client.release)
      .toHaveBeenCalledTimes(1);

  });


  test('no elimina registros cuando la organización no existe', async () => {

    configurarTransaccion({
      organizacion: null,
    });

    const resultado =
      await adminRepository.rechazarOrganizacion(
        ID_ORGANIZACION
      );

    expect(resultado.resultado)
      .toBe('NO_EXISTE');

    expect(eliminacionesEjecutadas())
      .toHaveLength(0);

    expect(consultasEjecutadas())
      .toContain('ROLLBACK');

  });


  test.each([
    'VERIFICADA',
    'RECHAZADA',
  ])(
    'impide rechazar una organización en estado %s',
    async estado => {

      configurarTransaccion({
        organizacion: {
          ...ORGANIZACION_PENDIENTE,
          estado_verificacion: estado,
        },
      });

      const resultado =
        await adminRepository.rechazarOrganizacion(
          ID_ORGANIZACION
        );

      expect(resultado.resultado)
        .toBe('ESTADO_NO_PERMITIDO');

      expect(eliminacionesEjecutadas())
        .toHaveLength(0);

      expect(consultasEjecutadas())
        .toContain('ROLLBACK');

      expect(consultasEjecutadas())
        .not.toContain('COMMIT');

    }
  );


  test.each([
    'tiene_oportunidades',
    'tiene_donaciones',
    'tiene_perfil_publico',
  ])(
    'impide eliminar organizaciones cuando %s es verdadero',
    async referencia => {

      configurarTransaccion({

        referencias: {
          ...SIN_REFERENCIAS,
          [referencia]: true,
        },

      });

      const resultado =
        await adminRepository.rechazarOrganizacion(
          ID_ORGANIZACION
        );

      expect(resultado.resultado)
        .toBe('TIENE_REFERENCIAS');

      expect(eliminacionesEjecutadas())
        .toHaveLength(0);

      expect(consultasEjecutadas())
        .toContain('ROLLBACK');

    }
  );


test.each([

  'DELETE FROM organizacion_tipo_actividad',

  'DELETE FROM organizacion WHERE',

  'DELETE FROM token_recuperacion_contrasena',

  'DELETE FROM usuario',

])(

  'ejecuta ROLLBACK cuando falla la sentencia %s',

  async sentencia => {

    configurarTransaccion({

      errorEn: sentencia,

    });

    await expect(

      adminRepository.rechazarOrganizacion(
        ID_ORGANIZACION
      )

    ).rejects.toThrow(
      'Error simulado durante la transacción'
    );

    expect(
      consultasEjecutadas()
    ).toContain('ROLLBACK');

    expect(
      consultasEjecutadas()
    ).not.toContain('COMMIT');

    expect(
      client.release
    ).toHaveBeenCalledTimes(1);

  }

);

  test('libera la conexión cuando la operación es rechazada', async () => {

    configurarTransaccion({
      organizacion: null,
    });

    await adminRepository.rechazarOrganizacion(
      ID_ORGANIZACION
    );

    expect(client.release)
      .toHaveBeenCalledTimes(1);

  });


  test('no utiliza UPDATE para establecer el estado RECHAZADA', async () => {

    configurarTransaccion();

    await adminRepository.rechazarOrganizacion(
      ID_ORGANIZACION
    );

    const actualizaciones =
      consultasEjecutadas().filter(
        sql => sql.startsWith('UPDATE')
      );

    expect(actualizaciones)
      .toHaveLength(0);

  });

});


// ======================================================
// INDEPENDENCIA DE ESTADOS ADMINISTRATIVOS
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

describe('Actividad 4.8 - Persistencia del estado de cuenta', () => {

 test('bloquea únicamente la cuenta sin modificar el perfil público', async () => {

    const usuario = {
        id_usuario: ID_USUARIO,
        estado_cuenta: 'BLOQUEADA',
        motivo_bloqueo: 'Motivo de prueba',
    };

    client.query

        // BEGIN
        .mockResolvedValueOnce({})

        // UPDATE usuario
        .mockResolvedValueOnce({
            rows: [usuario],
            rowCount: 1,
        })

        // UPDATE sesion_usuario
        .mockResolvedValueOnce({
            rows: [],
            rowCount: 0,
        })

        // UPDATE refresh_token
        .mockResolvedValueOnce({
            rowCount: 0,
        })
        // UPDATE token_dispositivo

.mockResolvedValueOnce({
    rowCount: 2
})

        // COMMIT
        .mockResolvedValueOnce({});


    const resultado = await adminRepository.bloquearUsuario(
        ID_USUARIO,
        'Motivo de prueba'
    );


    expect(resultado).toEqual(usuario);

    expect(pool.connect).toHaveBeenCalledTimes(1);

    expect(pool.query).not.toHaveBeenCalled();

    expect(client.query).toHaveBeenCalledTimes(6);

    expect(client.query.mock.calls[0][0]).toBe('BEGIN');


    const [sql, parametros] = client.query.mock.calls[1];

    expect(sql).toMatch(/UPDATE\s+usuario/i);

    expect(sql).toContain(
        "estado_cuenta = 'BLOQUEADA'"
    );

    expect(sql).toContain(
        "AND estado_cuenta = 'ACTIVA'"
    );

    expect(parametros).toEqual([
        ID_USUARIO,
        'Motivo de prueba',
    ]);


    // La revocación de sesiones no debe modificar
    // el estado de publicación del perfil público.

    const consultas = client.query.mock.calls
        .map(([consulta]) => consulta)
        .join('\n');

    expect(consultas).not.toContain(
        'perfil_publico_organizacion'
    );

    expect(consultas).not.toContain(
        'estado_publicacion'
    );


    // Revocación de sesiones.

    const [sqlSesiones, parametrosSesiones] =
        client.query.mock.calls[2];

    expect(sqlSesiones).toMatch(
        /UPDATE\s+public\.sesion_usuario/i
    );

    expect(parametrosSesiones).toEqual([
        ID_USUARIO,
        'CUENTA_BLOQUEADA',
    ]);


    // Revocación de Refresh Tokens.

    const [sqlTokens, parametrosTokens] =
        client.query.mock.calls[3];

    expect(sqlTokens).toMatch(
        /UPDATE\s+public\.refresh_token/i
    );

    expect(parametrosTokens).toEqual([
        ID_USUARIO,
    ]);

    const [
    sqlDispositivos,
    parametrosDispositivos
] = client.query.mock.calls[4];

expect(sqlDispositivos).toMatch(
    /UPDATE\s+public\.token_dispositivo/i
);

expect(sqlDispositivos).toContain(
    'activo = FALSE'
);

expect(parametrosDispositivos).toEqual([
    ID_USUARIO
]);
    expect(client.query.mock.calls[5][0]).toBe('COMMIT');

    expect(client.release).toHaveBeenCalledTimes(1);

});


  test('rehabilita únicamente la cuenta y elimina el motivo del bloqueo', async () => {

    const usuario = {
      id_usuario: ID_USUARIO,
      estado_cuenta: 'ACTIVA',
      motivo_bloqueo: null,
    };

    pool.query.mockResolvedValue({
      rows: [usuario],
    });

    const resultado = await adminRepository
      .rehabilitarUsuario(ID_USUARIO);

    expect(resultado).toEqual(usuario);

    expect(pool.query).toHaveBeenCalledTimes(1);

    const [sql, parametros] =
      pool.query.mock.calls[0];

    expect(sql).toMatch(/UPDATE\s+usuario/i);

    expect(sql).toContain(
      "estado_cuenta = 'ACTIVA'"
    );

    expect(sql).toContain(
      "AND estado_cuenta = 'BLOQUEADA'"
    );

    expect(sql).toContain(
      'motivo_bloqueo = NULL'
    );

    expect(sql).not.toContain(
      'perfil_publico_organizacion'
    );

    expect(sql).not.toContain(
      'estado_publicacion'
    );

    expect(parametros).toEqual([
      ID_USUARIO,
    ]);

  });

});
// ======================================================
// MODERACIÓN DE PERFILES PÚBLICOS
// MEJORAS UI/UX - ACTIVIDAD 4.10
// ======================================================

describe('Actividad 4.10 - Persistencia de moderación de perfiles', () => {

  const ID_PERFIL =
    '33333333-3333-4333-8333-333333333333';

  const ID_ADMIN =
    '44444444-4444-4444-8444-444444444444';

  const MOTIVO =
    'Incumplimiento de las normas de publicación';

  const perfilBase = {
    id_perfil_publico: ID_PERFIL,
    id_organizacion: ID_ORGANIZACION,
    slug: 'organizacion-prueba',
  };


  // ====================================================
  // CONFIGURACIÓN DE LA TRANSACCIÓN SIMULADA
  // ====================================================

  const simularModeracion = ({
    perfilActual,
    perfilActualizado = null,
    errorEn = null,
  }) => {

    client.query.mockImplementation(async sql => {

      const consulta = sql
        .replace(/\s+/g, ' ')
        .trim();

      if (
        errorEn &&
        consulta.includes(errorEn)
      ) {
        throw new Error('Error simulado de moderación');
      }

      if (consulta.includes('FOR UPDATE')) {

        return {
          rows: perfilActual
            ? [perfilActual]
            : [],
        };

      }

      if (
        consulta.startsWith(
          'UPDATE perfil_publico_organizacion'
        )
      ) {

        return {
          rows: perfilActualizado
            ? [perfilActualizado]
            : [],
          rowCount: perfilActualizado ? 1 : 0,
        };

      }

      return {
        rows: [],
        rowCount: 1,
      };

    });

  };


  // ====================================================
  // OCULTAMIENTO
  // ====================================================

  test.each([
    'PUBLICADO',
    'NO_PUBLICADO',
  ])(
    'oculta un perfil %s y conserva su estado anterior',
    async estado => {

      const perfilActualizado = {
        ...perfilBase,
        estado_publicacion: 'OCULTO',
        estado_publicacion_anterior: estado,
        motivo_ocultamiento: MOTIVO,
        ocultado_por: ID_ADMIN,
      };

      simularModeracion({
        perfilActual: {
          ...perfilBase,
          estado_publicacion: estado,
        },
        perfilActualizado,
      });

      const resultado =
        await adminRepository.ocultarPerfilPublico(
          ID_PERFIL,
          ID_ADMIN,
          MOTIVO
        );

      expect(resultado.perfil)
        .toEqual(perfilActualizado);

      expect(client.query).toHaveBeenCalledWith(
        expect.stringMatching(
          /UPDATE\s+perfil_publico_organizacion/
        ),
        [
          ID_PERFIL,
          estado,
          ID_ADMIN,
          MOTIVO,
        ]
      );

      expect(consultasEjecutadas())
        .toContain('COMMIT');

      expect(consultasEjecutadas())
        .not.toContain('ROLLBACK');

      expect(client.release)
        .toHaveBeenCalledTimes(1);

    }
  );


  test.each([
    'BORRADOR',
    'OCULTO',
  ])(
    'impide ocultar un perfil en estado %s',
    async estado => {

      simularModeracion({
        perfilActual: {
          ...perfilBase,
          estado_publicacion: estado,
        },
      });

      const resultado =
        await adminRepository.ocultarPerfilPublico(
          ID_PERFIL,
          ID_ADMIN,
          MOTIVO
        );

      expect(resultado).toEqual({
        estadoInvalido: true,
        estadoActual: estado,
      });

      expect(consultasEjecutadas())
        .toContain('ROLLBACK');

      expect(consultasEjecutadas())
        .not.toContain('COMMIT');

      expect(
        consultasEjecutadas().some(
          sql => sql.startsWith('UPDATE')
        )
      ).toBe(false);

    }
  );


  test('no modifica registros si el perfil a ocultar no existe', async () => {

    simularModeracion({
      perfilActual: null,
    });

    const resultado =
      await adminRepository.ocultarPerfilPublico(
        ID_PERFIL,
        ID_ADMIN,
        MOTIVO
      );

    expect(resultado).toBeNull();

    expect(consultasEjecutadas())
      .toContain('ROLLBACK');

    expect(client.release)
      .toHaveBeenCalledTimes(1);

  });


  // ====================================================
  // REHABILITACIÓN
  // ====================================================

  test.each([
    'PUBLICADO',
    'NO_PUBLICADO',
  ])(
    'rehabilita un perfil recuperando el estado %s',
    async estadoAnterior => {

      const perfilActualizado = {
        ...perfilBase,
        estado_publicacion: estadoAnterior,
        estado_publicacion_anterior: null,
        motivo_ocultamiento: null,
        ocultado_por: null,
        ocultado_en: null,
      };

      simularModeracion({
        perfilActual: {
          ...perfilBase,
          estado_publicacion: 'OCULTO',
          estado_publicacion_anterior: estadoAnterior,
        },
        perfilActualizado,
      });

      const resultado =
        await adminRepository.rehabilitarPerfilPublico(
          ID_PERFIL,
          ID_ADMIN
        );

      expect(resultado.perfil)
        .toEqual(perfilActualizado);

      expect(client.query).toHaveBeenCalledWith(
        expect.stringMatching(
          /UPDATE\s+perfil_publico_organizacion/
        ),
        [
          ID_PERFIL,
          estadoAnterior,
        ]
      );

      const actualizacion =
        consultasEjecutadas().find(
          sql => sql.startsWith(
            'UPDATE perfil_publico_organizacion'
          )
        );

      expect(actualizacion)
        .toContain('motivo_ocultamiento = NULL');

      expect(actualizacion)
        .toContain('ocultado_por = NULL');

      expect(actualizacion)
        .toContain('ocultado_en = NULL');

      expect(actualizacion)
        .toContain('estado_publicacion_anterior = NULL');

      expect(consultasEjecutadas())
        .toContain('COMMIT');

      expect(client.release)
        .toHaveBeenCalledTimes(1);

    }
  );


  test.each([
    'PUBLICADO',
    'NO_PUBLICADO',
    'BORRADOR',
  ])(
    'impide rehabilitar un perfil que se encuentra en estado %s',
    async estado => {

      simularModeracion({
        perfilActual: {
          ...perfilBase,
          estado_publicacion: estado,
        },
      });

      const resultado =
        await adminRepository.rehabilitarPerfilPublico(
          ID_PERFIL,
          ID_ADMIN
        );

      expect(resultado).toEqual({
        estadoInvalido: true,
        estadoActual: estado,
      });

      expect(consultasEjecutadas())
        .toContain('ROLLBACK');

      expect(consultasEjecutadas())
        .not.toContain('COMMIT');

    }
  );


  test.each([
    null,
    'BORRADOR',
  ])(
    'impide rehabilitar un perfil con estado anterior inválido: %s',
    async estadoAnterior => {

      simularModeracion({
        perfilActual: {
          ...perfilBase,
          estado_publicacion: 'OCULTO',
          estado_publicacion_anterior: estadoAnterior,
        },
      });

      const resultado =
        await adminRepository.rehabilitarPerfilPublico(
          ID_PERFIL,
          ID_ADMIN
        );

      expect(resultado).toEqual({
        estadoAnteriorInvalido: true,
      });

      expect(consultasEjecutadas())
        .toContain('ROLLBACK');

    }
  );


  test('no rehabilita un perfil inexistente', async () => {

    simularModeracion({
      perfilActual: null,
    });

    const resultado =
      await adminRepository.rehabilitarPerfilPublico(
        ID_PERFIL,
        ID_ADMIN
      );

    expect(resultado).toBeNull();

    expect(consultasEjecutadas())
      .toContain('ROLLBACK');

    expect(client.release)
      .toHaveBeenCalledTimes(1);

  });


  // ====================================================
  // HISTORIAL DE MODERACIÓN
  // ====================================================

  test('registra el ocultamiento en el historial de moderación', async () => {

    simularModeracion({
      perfilActual: {
        ...perfilBase,
        estado_publicacion: 'PUBLICADO',
      },
      perfilActualizado: {
        ...perfilBase,
        estado_publicacion: 'OCULTO',
      },
    });

    await adminRepository.ocultarPerfilPublico(
      ID_PERFIL,
      ID_ADMIN,
      MOTIVO
    );

    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining(
        'INSERT INTO historial_moderacion_perfil'
      ),
      [
        ID_PERFIL,
        'PUBLICADO',
        ID_ADMIN,
        MOTIVO,
      ]
    );

    const historial =
      consultasEjecutadas().find(
        sql => sql.startsWith(
          'INSERT INTO historial_moderacion_perfil'
        )
      );

    expect(historial).toContain("'OCULTAR'");
    expect(historial).toContain("'OCULTO'");

  });


  test('registra la rehabilitación en el historial de moderación', async () => {

    simularModeracion({
      perfilActual: {
        ...perfilBase,
        estado_publicacion: 'OCULTO',
        estado_publicacion_anterior: 'PUBLICADO',
      },
      perfilActualizado: {
        ...perfilBase,
        estado_publicacion: 'PUBLICADO',
      },
    });

    await adminRepository.rehabilitarPerfilPublico(
      ID_PERFIL,
      ID_ADMIN
    );

    expect(client.query).toHaveBeenCalledWith(
      expect.stringContaining(
        'INSERT INTO historial_moderacion_perfil'
      ),
      [
        ID_PERFIL,
        'PUBLICADO',
        ID_ADMIN,
      ]
    );

    const historial =
      consultasEjecutadas().find(
        sql => sql.startsWith(
          'INSERT INTO historial_moderacion_perfil'
        )
      );

    expect(historial).toContain("'REHABILITAR'");
    expect(historial).toContain("'OCULTO'");

  });


  // ====================================================
  // TRANSACCIONES Y ROLLBACK
  // ====================================================

  test.each([
    'UPDATE perfil_publico_organizacion',
    'INSERT INTO historial_moderacion_perfil',
  ])(
    'revierte el ocultamiento cuando falla %s',
    async sentencia => {

      simularModeracion({
        perfilActual: {
          ...perfilBase,
          estado_publicacion: 'PUBLICADO',
        },
        perfilActualizado: {
          ...perfilBase,
          estado_publicacion: 'OCULTO',
        },
        errorEn: sentencia,
      });

      await expect(
        adminRepository.ocultarPerfilPublico(
          ID_PERFIL,
          ID_ADMIN,
          MOTIVO
        )
      ).rejects.toThrow(
        'Error simulado de moderación'
      );

      expect(consultasEjecutadas())
        .toContain('ROLLBACK');

      expect(consultasEjecutadas())
        .not.toContain('COMMIT');

      expect(client.release)
        .toHaveBeenCalledTimes(1);

    }
  );


  test.each([
    'UPDATE perfil_publico_organizacion',
    'INSERT INTO historial_moderacion_perfil',
  ])(
    'revierte la rehabilitación cuando falla %s',
    async sentencia => {

      simularModeracion({
        perfilActual: {
          ...perfilBase,
          estado_publicacion: 'OCULTO',
          estado_publicacion_anterior: 'PUBLICADO',
        },
        perfilActualizado: {
          ...perfilBase,
          estado_publicacion: 'PUBLICADO',
        },
        errorEn: sentencia,
      });

      await expect(
        adminRepository.rehabilitarPerfilPublico(
          ID_PERFIL,
          ID_ADMIN
        )
      ).rejects.toThrow(
        'Error simulado de moderación'
      );

      expect(consultasEjecutadas())
        .toContain('ROLLBACK');

      expect(consultasEjecutadas())
        .not.toContain('COMMIT');

      expect(client.release)
        .toHaveBeenCalledTimes(1);

    }
  );


  // ====================================================
  // INDEPENDENCIA ENTRE CUENTA Y PERFIL
  // ====================================================

  test.each([
    'OCULTAR',
    'REHABILITAR',
  ])(
    'la operación %s no modifica el estado de la cuenta',
    async accion => {

      simularModeracion({
        perfilActual: {
          ...perfilBase,
          estado_publicacion:
            accion === 'OCULTAR'
              ? 'PUBLICADO'
              : 'OCULTO',
          estado_publicacion_anterior: 'PUBLICADO',
        },
        perfilActualizado: {
          ...perfilBase,
          estado_publicacion:
            accion === 'OCULTAR'
              ? 'OCULTO'
              : 'PUBLICADO',
        },
      });

      if (accion === 'OCULTAR') {

        await adminRepository.ocultarPerfilPublico(
          ID_PERFIL,
          ID_ADMIN,
          MOTIVO
        );

      } else {

        await adminRepository.rehabilitarPerfilPublico(
          ID_PERFIL,
          ID_ADMIN
        );

      }

      const actualizaciones =
        consultasEjecutadas().filter(
          sql => sql.startsWith('UPDATE')
        );

      expect(actualizaciones).toHaveLength(1);

      expect(actualizaciones[0])
        .toMatch(/^UPDATE perfil_publico_organizacion/);

      expect(actualizaciones[0])
        .not.toContain('estado_cuenta');

      expect(actualizaciones[0])
        .not.toContain('motivo_bloqueo');

      expect(actualizaciones[0])
        .not.toContain('estado_verificacion');

      expect(pool.query)
        .not.toHaveBeenCalled();

    }
  );

});

// ======================================================
// GESTIÓN ADMINISTRATIVA DE VOLUNTARIOS
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

describe('Actividad 4.7 - Repositorio de voluntarios', () => {

  const VOLUNTARIO_ACTIVO = {

    id_usuario:
      '55555555-5555-4555-8555-555555555555',

    rol: 'VOLUNTARIO',

    nombre: 'José',

    apellido: 'González',

    email: 'voluntario@example.com',

    estado_cuenta: 'ACTIVA',

    motivo_bloqueo: null,

    total_inscripciones: 12,

    inscripciones_pendientes: 2,

    inscripciones_aceptadas: 3,

    participaciones_completadas: 4,

    otras_inscripciones: 3,

    total_donaciones: 8,

    donaciones_recibidas: 5,

    reputacion_promedio: '4.5',

    reputacion_cantidad: 4,

  };


  const VOLUNTARIO_BLOQUEADO = {

    ...VOLUNTARIO_ACTIVO,

    id_usuario:
      '66666666-6666-4666-8666-666666666666',

    estado_cuenta: 'BLOQUEADA',

    motivo_bloqueo: 'Motivo de prueba',

  };


  // ====================================================
  // FUNCIONES AUXILIARES
  // ====================================================

  const consultarSQL = async () => {

    pool.query.mockResolvedValue({
      rows: [],
    });

    await adminRepository.listarVoluntarios();

    expect(pool.query)
      .toHaveBeenCalledTimes(1);

    const [sql] = pool.query.mock.calls[0];

    return sql
      .replace(/\s+/g, ' ')
      .trim();

  };


  // ====================================================
  // VOL-REP-01
  // ====================================================

  test('devuelve los voluntarios obtenidos de la base de datos', async () => {

    pool.query.mockResolvedValue({

      rows: [

        VOLUNTARIO_ACTIVO,

        VOLUNTARIO_BLOQUEADO,

      ],

    });

    const resultado =
      await adminRepository.listarVoluntarios();

    expect(resultado).toEqual([

      VOLUNTARIO_ACTIVO,

      VOLUNTARIO_BLOQUEADO,

    ]);

    expect(pool.query)
      .toHaveBeenCalledTimes(1);

  });


  // ====================================================
  // VOL-REP-02
  // ====================================================

  test('devuelve un arreglo vacío cuando no existen voluntarios', async () => {

    pool.query.mockResolvedValue({
      rows: [],
    });

    const resultado =
      await adminRepository.listarVoluntarios();

    expect(resultado).toEqual([]);

  });


  // ====================================================
  // VOL-REP-03
  // ====================================================

  test('restringe la consulta exclusivamente al rol VOLUNTARIO', async () => {

    const sql = await consultarSQL();

    expect(sql).toMatch(

      /WHERE u\.rol = 'VOLUNTARIO'/i

    );

    expect(sql).toMatch(

      /INNER JOIN perfil_voluntario pv ON pv\.id_usuario = u\.id_usuario/i

    );

  });


  // ====================================================
  // VOL-REP-04
  // ====================================================

  test('P6 consulta la foto del perfil del voluntario', async () => {
    expect(await consultarSQL()).toMatch(/pv\.foto_perfil_url/);
  });

  test('no excluye a los voluntarios bloqueados', async () => {

    const sql = await consultarSQL();

    expect(sql).not.toMatch(

      /u\.estado_cuenta\s*=/i

    );

    expect(sql).not.toMatch(

      /u\.estado_cuenta\s+IN\s*\(/i

    );

    expect(sql).toContain(
      'u.estado_cuenta'
    );

    expect(sql).toContain(
      'u.motivo_bloqueo'
    );

  });


  // ====================================================
  // VOL-REP-05
  // ====================================================

  test('calcula los indicadores de inscripción según sus estados', async () => {

    const sql = await consultarSQL();

    expect(sql).toMatch(

      /COUNT\(\*\)::integer AS total_inscripciones/i

    );

    expect(sql).toMatch(

      /COUNT\(\*\) FILTER \( WHERE i\.estado = 'PENDIENTE' \)::integer AS inscripciones_pendientes/i

    );

    expect(sql).toMatch(

      /COUNT\(\*\) FILTER \( WHERE i\.estado = 'ACEPTADA' \)::integer AS inscripciones_aceptadas/i

    );

    expect(sql).toMatch(

      /COUNT\(\*\) FILTER \( WHERE i\.estado = 'COMPLETADA' \)::integer AS participaciones_completadas/i

    );

    expect(sql).toMatch(

      /i\.estado NOT IN \( 'PENDIENTE', 'ACEPTADA', 'COMPLETADA' \)/i

    );

    expect(sql).toContain(
      'AS otras_inscripciones'
    );

    expect(sql).toContain(
      'WHERE i.id_voluntario = u.id_usuario'
    );

  });


  // ====================================================
  // VOL-REP-06
  // ====================================================

  test('calcula las donaciones totales y las donaciones recibidas', async () => {

    const sql = await consultarSQL();

    expect(sql).toMatch(

      /COUNT\(\*\)::integer AS total_donaciones/i

    );

    expect(sql).toMatch(

      /COUNT\(\*\) FILTER \( WHERE d\.estado = 'RECIBIDA' \)::integer AS donaciones_recibidas/i

    );

    expect(sql).toContain(
      'FROM donacion d'
    );

    expect(sql).toContain(
      'WHERE d.id_voluntario = u.id_usuario'
    );

  });


  // ====================================================
  // VOL-REP-07
  // ====================================================

  test('calcula la reputación exclusivamente con calificaciones de organizaciones sobre participaciones completadas', async () => {

    const sql = await consultarSQL();

    expect(sql).toMatch(

      /ROUND\( AVG\(c\.puntuacion\)::numeric, 1 \) AS promedio/i

    );

    expect(sql).toContain(
      'FROM calificacion c'
    );

    expect(sql).toContain(
      'i.id_inscripcion = c.id_inscripcion'
    );

    expect(sql).toContain(
      "c.autor_rol = 'ORGANIZACION'"
    );

    expect(sql).toContain(
      "i.estado = 'COMPLETADA'"
    );

  });


  // ====================================================
  // VOL-REP-08
  // ====================================================

  test('utiliza agregaciones independientes para evitar multiplicar registros', async () => {

    const sql = await consultarSQL();

    const subconsultas =

      sql.match(/LEFT JOIN LATERAL/gi) || [];

    expect(subconsultas)
      .toHaveLength(3);

    expect(sql).toContain(
      ') participacion ON TRUE'
    );

    expect(sql).toContain(
      ') donaciones ON TRUE'
    );

    expect(sql).toContain(
      ') reputacion ON TRUE'
    );

  });


  // ====================================================
  // VOL-REP-09
  // ====================================================

  test('establece cero en los contadores y conserva el promedio nulo cuando corresponde', async () => {

    const sql = await consultarSQL();

    const indicadores = [

      'participacion.total_inscripciones',

      'participacion.inscripciones_pendientes',

      'participacion.inscripciones_aceptadas',

      'participacion.participaciones_completadas',

      'participacion.otras_inscripciones',

      'donaciones.total_donaciones',

      'donaciones.donaciones_recibidas',

      'reputacion.cantidad',

    ];

    indicadores.forEach(indicador => {

      expect(sql).toContain(

        `COALESCE( ${indicador}, 0 )`

      );

    });

    expect(sql).toContain(
      'reputacion.promedio AS reputacion_promedio'
    );

    expect(sql).not.toMatch(

      /COALESCE\(\s*reputacion\.promedio/i

    );

  });


  // ====================================================
  // VOL-REP-10
  // ====================================================

  test('no selecciona credenciales ni información geográfica privada', async () => {

    const sql = await consultarSQL();

    expect(sql).not.toMatch(
      /SELECT\s+(?:u\.)?\*/i
    );

    expect(sql).not.toMatch(
      /u\.\*/i
    );

    expect(sql).not.toMatch(
      /pv\.\*/i
    );

    expect(sql).not.toMatch(
      /password|contrasena|password_hash/i
    );

    expect(sql).not.toMatch(
      /latitud|longitud|direccion/i
    );

  });


  // ====================================================
  // VOL-REP-11
  // ====================================================

  test('ordena los voluntarios por apellido, nombre e identificador', async () => {

    const sql = await consultarSQL();

    expect(sql).toMatch(

      /ORDER BY LOWER\(pv\.apellido\) ASC, LOWER\(pv\.nombre\) ASC, u\.id_usuario ASC/i

    );

  });


  // ====================================================
  // VOL-REP-12
  // ====================================================

  test('propaga los errores de PostgreSQL', async () => {

    pool.query.mockRejectedValue(

      new Error('Error simulado de PostgreSQL')

    );

    await expect(

      adminRepository.listarVoluntarios()

    ).rejects.toThrow(

      'Error simulado de PostgreSQL'

    );

  });

});

// ======================================================
// ACTIVIDAD 4.12 - PROTECCIÓN DE CUENTAS ADMINISTRATIVAS
// MOD-58.3
// ======================================================

describe('Actividad 4.12 - Restricciones de roles administrativos', () => {

  test('restringe el bloqueo a voluntarios y organizaciones', async () => {

    client.query

        // BEGIN
        .mockResolvedValueOnce({})

        // UPDATE usuario sin coincidencias
        .mockResolvedValueOnce({
            rows: [],
            rowCount: 0,
        })

        // COMMIT
        .mockResolvedValueOnce({});


    const resultado = await adminRepository.bloquearUsuario(
        ID_USUARIO,
        'Motivo de prueba'
    );


    expect(pool.connect).toHaveBeenCalledTimes(1);

    expect(pool.query).not.toHaveBeenCalled();

    expect(client.query).toHaveBeenCalledTimes(3);


    const [sql, parametros] = client.query.mock.calls[1];

    const consulta = sql
        .replace(/\s+/g, ' ')
        .trim();


    expect(consulta).toMatch(
        /AND rol IN \(\s*'VOLUNTARIO',\s*'ORGANIZACION'\s*\)/i
    );


    expect(parametros).toEqual([
        ID_USUARIO,
        'Motivo de prueba',
    ]);


    expect(resultado).toBeUndefined();


    // Si no se bloqueó ninguna cuenta, tampoco
    // se deben ejecutar revocaciones.

    const consultas = client.query.mock.calls
        .map(([sql]) => sql)
        .join('\n');

    expect(consultas).not.toContain(
        'sesion_usuario'
    );

    expect(consultas).not.toContain(
        'refresh_token'
    );


    expect(client.query.mock.calls[0][0]).toBe('BEGIN');

    expect(client.query.mock.calls[2][0]).toBe('COMMIT');

    expect(client.release).toHaveBeenCalledTimes(1);

});

  test('restringe la rehabilitación a voluntarios y organizaciones', async () => {

    pool.query.mockResolvedValue({
      rows: [],
      rowCount: 0,
    });

    const resultado = await adminRepository
      .rehabilitarUsuario(ID_USUARIO);

    expect(pool.query)
      .toHaveBeenCalledTimes(1);

    const [sql, parametros] =
      pool.query.mock.calls[0];

    const consulta = sql
      .replace(/\s+/g, ' ')
      .trim();

    expect(consulta).toMatch(
      /AND rol IN \('VOLUNTARIO',\s*'ORGANIZACION'\)/i
    );

    expect(parametros).toEqual([
      ID_USUARIO,
    ]);

    expect(resultado).toBeUndefined();

  });
});


// ======================================================
// ACTIVIDAD 5.10 - REVOCACION DE SESIONES POR BLOQUEO
// ======================================================

describe('Actividad 5.10 - Bloqueo y revocación transaccional', () => {

    const usuarioBloqueado = {
        id_usuario: ID_USUARIO,
        rol: 'VOLUNTARIO',
        estado_cuenta: 'BLOQUEADA',
        motivo_bloqueo: 'Motivo de prueba',
    };


    // ==================================================
    // ADM-SES-01
    // ==================================================

    test('revoca todas las sesiones dentro de la transacción de bloqueo', async () => {

        client.query
            .mockResolvedValueOnce({})

            .mockResolvedValueOnce({
                rows: [usuarioBloqueado],
                rowCount: 1,
            })

            .mockResolvedValueOnce({
                rows: [
                    { id_sesion: 'sesion-1' },
                    { id_sesion: 'sesion-2' },
                ],
                rowCount: 2,
            })

            .mockResolvedValueOnce({
                rowCount: 4,
            })
            // UPDATE token_dispositivo

.mockResolvedValueOnce({
    rowCount: 2
})

            .mockResolvedValueOnce({});


        const resultado =
            await adminRepository.bloquearUsuario(
                ID_USUARIO,
                'Motivo de prueba'
            );


        expect(resultado).toEqual(usuarioBloqueado);

       expect(client.query).toHaveBeenCalledTimes(6);

        expect(client.query.mock.calls[0][0])
            .toBe('BEGIN');

        expect(client.query.mock.calls[1][0])
            .toMatch(/UPDATE\s+usuario/i);

        expect(client.query.mock.calls[2][0])
            .toMatch(/UPDATE\s+public\.sesion_usuario/i);

        expect(client.query.mock.calls[3][0])
            .toMatch(/UPDATE\s+public\.refresh_token/i);
            const [
    sqlDispositivos,
    parametrosDispositivos
] = client.query.mock.calls[4];

expect(sqlDispositivos).toMatch(
    /UPDATE\s+public\.token_dispositivo/i
);

expect(sqlDispositivos).toContain(
    'activo = FALSE'
);

expect(parametrosDispositivos).toEqual([
    ID_USUARIO
]);

        expect(client.query.mock.calls[5][0])
            .toBe('COMMIT');

        expect(client.query)
            .not.toHaveBeenCalledWith('ROLLBACK');

        expect(client.release)
            .toHaveBeenCalledTimes(1);

    });


    // ==================================================
    // ADM-SES-02
    // ==================================================

    test('revierte el bloqueo si falla la revocación de sesiones', async () => {

        client.query

            // BEGIN
            .mockResolvedValueOnce({})

            // UPDATE usuario
            .mockResolvedValueOnce({
                rows: [usuarioBloqueado],
                rowCount: 1,
            })

            // Falla UPDATE sesion_usuario
            .mockRejectedValueOnce(
                new Error('Error al revocar sesiones')
            )

            // ROLLBACK
            .mockResolvedValueOnce({});


        await expect(
            adminRepository.bloquearUsuario(
                ID_USUARIO,
                'Motivo de prueba'
            )
        ).rejects.toThrow(
            'Error al revocar sesiones'
        );


        expect(client.query).toHaveBeenCalledTimes(4);

        expect(client.query.mock.calls[3][0])
            .toBe('ROLLBACK');

        expect(client.query)
            .not.toHaveBeenCalledWith('COMMIT');

        expect(client.release)
            .toHaveBeenCalledTimes(1);

    });


    // ==================================================
    // ADM-SES-03
    // ==================================================

    test('revierte el bloqueo si falla la revocación de Refresh Tokens', async () => {

        client.query

            // BEGIN
            .mockResolvedValueOnce({})

            // UPDATE usuario
            .mockResolvedValueOnce({
                rows: [usuarioBloqueado],
                rowCount: 1,
            })

            // UPDATE sesion_usuario
            .mockResolvedValueOnce({
                rows: [
                    { id_sesion: 'sesion-1' },
                ],
                rowCount: 1,
            })

            // Falla UPDATE refresh_token
            .mockRejectedValueOnce(
                new Error('Error al revocar Refresh Tokens')
            )

            // ROLLBACK
            .mockResolvedValueOnce({});


        await expect(
            adminRepository.bloquearUsuario(
                ID_USUARIO,
                'Motivo de prueba'
            )
        ).rejects.toThrow(
            'Error al revocar Refresh Tokens'
        );


        expect(client.query).toHaveBeenCalledTimes(5);

        expect(client.query.mock.calls[4][0])
            .toBe('ROLLBACK');

        expect(client.query)
            .not.toHaveBeenCalledWith('COMMIT');

        expect(client.release)
            .toHaveBeenCalledTimes(1);

    });

});