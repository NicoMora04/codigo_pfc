process.env.JWT_SECRET = 'test-secret';

const request = require('supertest');
const jwt = require('jsonwebtoken');

const {

    configurarAutenticacionPruebas,

    generarTokenPrueba,

    crearEstadoAutenticacionPrueba,

    consultarSesionPrueba,

    configurarRepositorioSesionPruebas

} = require('./helpers/sessionTestHelper');

configurarAutenticacionPruebas();
// ======================================================
// MOCK DE BASE DE DATOS
// ======================================================

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  connect: jest.fn(),
}));
jest.mock(

    '../src/repositories/sessionRepository',

    () => ({

        consultarEstadoAutenticacion:
            jest.fn()

    })

);

const sessionRepository =
    require('../src/repositories/sessionRepository');

// ======================================================
// MOCK DEL REPOSITORIO ADMINISTRATIVO
// ======================================================

jest.mock('../src/repositories/adminRepository', () => ({
  listarOrganizaciones: jest.fn(),
  aprobarOrganizacion: jest.fn(),
  rechazarOrganizacion: jest.fn(),
  listarVoluntarios: jest.fn(),
  bloquearUsuario: jest.fn(),
  rehabilitarUsuario: jest.fn(),
  ocultarPerfilPublico: jest.fn(),
  rehabilitarPerfilPublico: jest.fn(),
}));


const pool = require('../src/config/db');

const adminRepository =
  require('../src/repositories/adminRepository');

const app = require('../src/index');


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
  cuit: '30123456789',
  email: 'organizacion@example.com',
  estado_verificacion: 'PENDIENTE',
};

const generarToken = rol =>

    generarTokenPrueba({

        id: ID_USUARIO,

        rol

    });


const tokenAdmin = generarToken('ADMIN');

const tokenVoluntario =
  generarToken('VOLUNTARIO');

const tokenOrganizacion =
  generarToken('ORGANIZACION');


// ======================================================
// CONFIGURACIÓN GENERAL
// ======================================================

beforeEach(() => {

  jest.resetAllMocks();
  configurarRepositorioSesionPruebas(

    sessionRepository

);

  pool.query.mockResolvedValue({
    rows: [
      {
        estado_cuenta: 'ACTIVA',
        estado_verificacion: 'VERIFICADA',
      },
    ],
  });

});


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const rechazar = (
  id = ID_ORGANIZACION,
  token = tokenAdmin
) => {

  const peticion = request(app)
    .patch(
      `/api/admin/organizaciones/${id}/rechazar`
    );

  if (token) {
    peticion.set(
      'Authorization',
      `Bearer ${token}`
    );
  }

  return peticion;

};


const simularRechazoExitoso = () => {

  adminRepository.rechazarOrganizacion
    .mockResolvedValue({
      resultado: 'ELIMINADA',
      organizacion: ORGANIZACION_PENDIENTE,
    });

};


// ======================================================
// RECHAZO DEFINITIVO
// ACTIVIDADES 4.5 Y 4.6
// ======================================================

describe('PATCH /api/admin/organizaciones/:id/rechazar', () => {

  test('rechaza una organización pendiente sin motivo', async () => {

    simularRechazoExitoso();

    const response = await rechazar();

    expect(response.status).toBe(200);

    expect(response.body).toMatchObject({
      registro_eliminado: true,
      correo_liberado: true,
      cuit_liberado: true,
    });

    expect(
      adminRepository.rechazarOrganizacion
    ).toHaveBeenCalledTimes(1);

    expect(
      adminRepository.rechazarOrganizacion
    ).toHaveBeenCalledWith(ID_ORGANIZACION);

  });


  test('mantiene compatibilidad con solicitudes que envían un motivo', async () => {

    simularRechazoExitoso();

    const response = await rechazar()
      .send({
        motivo: 'Registro inválido',
      });

    expect(response.status).toBe(200);

    expect(
      response.body.registro_eliminado
    ).toBe(true);

  });


  test('devuelve 404 si la organización no existe', async () => {

    adminRepository.rechazarOrganizacion
      .mockResolvedValue({
        resultado: 'NO_EXISTE',
      });

    const response = await rechazar();

    expect(response.status).toBe(404);

  });


  test('impide rechazar una organización verificada', async () => {

    adminRepository.rechazarOrganizacion
      .mockResolvedValue({
        resultado: 'ESTADO_NO_PERMITIDO',
        organizacion: {
          ...ORGANIZACION_PENDIENTE,
          estado_verificacion: 'VERIFICADA',
        },
      });

    const response = await rechazar();

    expect(response.status).toBe(409);

    expect(
      response.body.registro_eliminado
    ).toBeUndefined();

  });


  test('impide rechazar una organización previamente rechazada', async () => {

    adminRepository.rechazarOrganizacion
      .mockResolvedValue({
        resultado: 'ESTADO_NO_PERMITIDO',
        organizacion: {
          ...ORGANIZACION_PENDIENTE,
          estado_verificacion: 'RECHAZADA',
        },
      });

    const response = await rechazar();

    expect(response.status).toBe(409);

  });


  test('impide eliminar organizaciones con referencias asociadas', async () => {

    adminRepository.rechazarOrganizacion
      .mockResolvedValue({
        resultado: 'TIENE_REFERENCIAS',
      });

    const response = await rechazar();

    expect(response.status).toBe(409);

  });


  test('rechaza identificadores inválidos', async () => {

    const response = await rechazar(
      'identificador-invalido'
    );

    expect(response.status).toBe(400);

    expect(
      adminRepository.rechazarOrganizacion
    ).not.toHaveBeenCalled();

  });


  test('requiere autenticación', async () => {

    const response = await rechazar(
      ID_ORGANIZACION,
      null
    );

    expect(response.status).toBe(401);

    expect(
      adminRepository.rechazarOrganizacion
    ).not.toHaveBeenCalled();

  });


  test('impide que un voluntario rechace organizaciones', async () => {

    const response = await rechazar(
      ID_ORGANIZACION,
      tokenVoluntario
    );

    expect(response.status).toBe(403);

    expect(
      adminRepository.rechazarOrganizacion
    ).not.toHaveBeenCalled();

  });


  test('impide que una organización rechace otras organizaciones', async () => {

    const response = await rechazar(
      ID_ORGANIZACION,
      tokenOrganizacion
    );

    expect(response.status).toBe(403);

    expect(
      adminRepository.rechazarOrganizacion
    ).not.toHaveBeenCalled();

  });


  test('devuelve 500 ante errores inesperados del repositorio', async () => {

    adminRepository.rechazarOrganizacion
      .mockRejectedValue(
        new Error('Error simulado de PostgreSQL')
      );

    const response = await rechazar();

    expect(response.status).toBe(500);

  });


  test('no informa una eliminación exitosa ante un resultado inesperado', async () => {

    adminRepository.rechazarOrganizacion
      .mockResolvedValue({
        resultado: 'DESCONOCIDO',
      });

    const response = await rechazar();

    expect(response.status).toBe(500);

    expect(
      response.body.registro_eliminado
    ).toBeUndefined();

  });

});


// ======================================================
// APROBACIÓN - PRUEBAS DE REGRESIÓN
// ======================================================

describe('PATCH /api/admin/organizaciones/:id/aprobar', () => {

  test('permite aprobar una organización pendiente', async () => {

    adminRepository.aprobarOrganizacion
      .mockResolvedValue({
        ...ORGANIZACION_PENDIENTE,
        estado_verificacion: 'VERIFICADA',
      });

    const response = await request(app)
      .patch(
        `/api/admin/organizaciones/${ID_ORGANIZACION}/aprobar`
      )
      .set(
        'Authorization',
        `Bearer ${tokenAdmin}`
      );

    expect(response.status).toBe(200);

    expect(
      response.body.organizacion.estado_verificacion
    ).toBe('VERIFICADA');

  });


  test('no permite aprobar una organización inexistente o ya procesada', async () => {

    adminRepository.aprobarOrganizacion
      .mockResolvedValue(null);

    const response = await request(app)
      .patch(
        `/api/admin/organizaciones/${ID_ORGANIZACION}/aprobar`
      )
      .set(
        'Authorization',
        `Bearer ${tokenAdmin}`
      );

    expect(response.status).toBe(404);

  });

});

// ======================================================
// ENDPOINTS RETIRADOS
// MEJORAS UI/UX - ACTIVIDAD 4.6
// ======================================================

describe('Endpoints obsoletos de verificación institucional', () => {

  test('el endpoint anterior de anulación ya no está disponible', async () => {

    const response = await request(app)

      .delete(
        `/api/admin/organizaciones/${ID_ORGANIZACION}/anular`
      )

      .set(
        'Authorization',
        `Bearer ${tokenAdmin}`
      )

      .send({
        motivo: 'Registro inválido',
      });

    expect(response.status).toBe(404);

    expect(
      adminRepository.rechazarOrganizacion
    ).not.toHaveBeenCalled();

  });


  test('el endpoint para solicitar una nueva verificación ya no está disponible', async () => {

    const response = await request(app)

      .patch(
        '/api/organizaciones/solicitar-verificacion'
      )

      .set(
        'Authorization',
        `Bearer ${tokenOrganizacion}`
      );

    expect(response.status).toBe(404);

  });

});

// ======================================================
// BLOQUEO Y REHABILITACIÓN DE CUENTAS
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

describe('Actividad 4.8 - Gestión administrativa de cuentas', () => {

  const usuarioBloqueado = {
    id_usuario: ID_USUARIO,
    email: 'organizacion@example.com',
    rol: 'ORGANIZACION',
    estado_cuenta: 'BLOQUEADA',
    motivo_bloqueo: 'Incumplimiento de normas',
  };

  const bloquear = (motivo, token = tokenAdmin) =>
    request(app)
      .patch(`/api/admin/usuarios/${ID_USUARIO}/bloquear`)
      .set('Authorization', `Bearer ${token}`)
      .send({ motivo });


  test('permite al administrador bloquear una cuenta activa', async () => {

    adminRepository.bloquearUsuario
      .mockResolvedValue(usuarioBloqueado);

    const response = await bloquear(
      '  Incumplimiento de normas  '
    );

    expect(response.status).toBe(200);

    expect(response.body.usuario).toEqual(
      usuarioBloqueado
    );

    expect(
      adminRepository.bloquearUsuario
    ).toHaveBeenCalledWith(
      ID_USUARIO,
      'Incumplimiento de normas'
    );

  });


  test.each([
    ['vacío', ''],
    ['con espacios', '   '],
  ])(
    'rechaza un motivo de bloqueo %s',
    async (_, motivo) => {

      const response = await bloquear(motivo);

      expect(response.status).toBe(400);

      expect(response.body.error).toBe(
        'El motivo del bloqueo es obligatorio'
      );

      expect(
        adminRepository.bloquearUsuario
      ).not.toHaveBeenCalled();

    }
  );


  test('permite rehabilitar una cuenta bloqueada', async () => {

    adminRepository.rehabilitarUsuario
      .mockResolvedValue({
        ...usuarioBloqueado,
        estado_cuenta: 'ACTIVA',
        motivo_bloqueo: null,
      });

    const response = await request(app)
      .patch(
        `/api/admin/usuarios/${ID_USUARIO}/rehabilitar`
      )
      .set(
        'Authorization',
        `Bearer ${tokenAdmin}`
      );

    expect(response.status).toBe(200);

    expect(response.body.usuario.estado_cuenta)
      .toBe('ACTIVA');

    expect(response.body.usuario.motivo_bloqueo)
      .toBeNull();

    expect(
      adminRepository.rehabilitarUsuario
    ).toHaveBeenCalledWith(ID_USUARIO);

  });


  test('impide que un voluntario bloquee otras cuentas', async () => {

    const response = await bloquear(
      'Motivo de prueba',
      tokenVoluntario
    );

    expect(response.status).toBe(403);

    expect(
      adminRepository.bloquearUsuario
    ).not.toHaveBeenCalled();

  });

});

// ======================================================
// MODERACIÓN DE PERFILES PÚBLICOS
// MEJORAS UI/UX - ACTIVIDAD 4.10
// ======================================================

describe('Actividad 4.10 - Endpoints de moderación', () => {

  const ID_PERFIL =
    '33333333-3333-4333-8333-333333333333';

  const MOTIVO =
    'Contenido institucional incorrecto';

  const perfilBase = {
    id_perfil_publico: ID_PERFIL,
    id_organizacion: ID_ORGANIZACION,
    slug: 'organizacion-prueba',
  };


  // ====================================================
  // FUNCIONES AUXILIARES
  // ====================================================

  const moderar = (
    accion,
    token = tokenAdmin,
    id = ID_PERFIL
  ) => {

    const peticion = request(app)
      .patch(`/api/admin/perfiles/${id}/${accion}`);

    if (token) {

      peticion.set(
        'Authorization',
        `Bearer ${token}`
      );

    }

    return peticion;

  };


  const ocultar = (
    motivo = MOTIVO,
    token = tokenAdmin
  ) => {

    return moderar('ocultar', token)
      .send({ motivo });

  };


  // ====================================================
  // OCULTAMIENTO
  // ====================================================

  test.each([
    'PUBLICADO',
    'NO_PUBLICADO',
  ])(
    'permite ocultar un perfil en estado %s',
    async estadoAnterior => {

      const perfil = {
        ...perfilBase,
        estado_publicacion: 'OCULTO',
        estado_publicacion_anterior: estadoAnterior,
        motivo_ocultamiento: MOTIVO,
      };

      adminRepository.ocultarPerfilPublico
        .mockResolvedValue({ perfil });

      const response = await ocultar(
        `  ${MOTIVO}  `
      );

      expect(response.status).toBe(200);

      expect(response.body.perfil)
        .toEqual(perfil);

      expect(
        adminRepository.ocultarPerfilPublico
      ).toHaveBeenCalledWith(
        ID_PERFIL,
        ID_USUARIO,
        MOTIVO
      );

    }
  );


  test.each([
    '',
    '   ',
    null,
  ])(
    'rechaza un motivo de ocultamiento inválido: %s',
    async motivo => {

      const response = await ocultar(motivo);

      expect(response.status).toBe(400);

      expect(response.body.error).toBe(
        'El motivo de ocultamiento es obligatorio'
      );

      expect(
        adminRepository.ocultarPerfilPublico
      ).not.toHaveBeenCalled();

    }
  );


  test('rechaza una solicitud sin motivo', async () => {

    const response = await moderar('ocultar')
      .send({});

    expect(response.status).toBe(400);

    expect(
      adminRepository.ocultarPerfilPublico
    ).not.toHaveBeenCalled();

  });


  test('devuelve 404 al intentar ocultar un perfil inexistente', async () => {

    adminRepository.ocultarPerfilPublico
      .mockResolvedValue(null);

    const response = await ocultar();

    expect(response.status).toBe(404);

  });


  test.each([
    'BORRADOR',
    'OCULTO',
  ])(
    'devuelve 409 al intentar ocultar un perfil %s',
    async estado => {

      adminRepository.ocultarPerfilPublico
        .mockResolvedValue({
          estadoInvalido: true,
          estadoActual: estado,
        });

      const response = await ocultar();

      expect(response.status).toBe(409);

    }
  );


  // ====================================================
  // REHABILITACIÓN
  // ====================================================

  test.each([
    'PUBLICADO',
    'NO_PUBLICADO',
  ])(
    'permite rehabilitar recuperando el estado %s',
    async estado => {

      const perfil = {
        ...perfilBase,
        estado_publicacion: estado,
        estado_publicacion_anterior: null,
        motivo_ocultamiento: null,
        ocultado_en: null,
      };

      adminRepository.rehabilitarPerfilPublico
        .mockResolvedValue({ perfil });

      const response =
        await moderar('rehabilitar');

      expect(response.status).toBe(200);

      expect(response.body.perfil)
        .toEqual(perfil);

      expect(
        adminRepository.rehabilitarPerfilPublico
      ).toHaveBeenCalledWith(
        ID_PERFIL,
        ID_USUARIO
      );

    }
  );


  test('devuelve 404 al rehabilitar un perfil inexistente', async () => {

    adminRepository.rehabilitarPerfilPublico
      .mockResolvedValue(null);

    const response =
      await moderar('rehabilitar');

    expect(response.status).toBe(404);

  });


  test.each([
    'PUBLICADO',
    'NO_PUBLICADO',
    'BORRADOR',
  ])(
    'devuelve 409 al rehabilitar un perfil %s',
    async estado => {

      adminRepository.rehabilitarPerfilPublico
        .mockResolvedValue({
          estadoInvalido: true,
          estadoActual: estado,
        });

      const response =
        await moderar('rehabilitar');

      expect(response.status).toBe(409);

    }
  );


  test('rechaza la rehabilitación sin estado anterior válido', async () => {

    adminRepository.rehabilitarPerfilPublico
      .mockResolvedValue({
        estadoAnteriorInvalido: true,
      });

    const response =
      await moderar('rehabilitar');

    expect(response.status).toBe(409);

  });


  // ====================================================
  // AUTENTICACIÓN Y AUTORIZACIÓN
  // ====================================================

  test.each([
    ['ocultar', tokenVoluntario],
    ['ocultar', tokenOrganizacion],
    ['rehabilitar', tokenVoluntario],
    ['rehabilitar', tokenOrganizacion],
  ])(
    'impide ejecutar %s a usuarios sin permisos administrativos',
    async (accion, token) => {

      const response =
        await moderar(accion, token)
          .send({ motivo: MOTIVO });

      expect(response.status).toBe(403);

      expect(
        adminRepository.ocultarPerfilPublico
      ).not.toHaveBeenCalled();

      expect(
        adminRepository.rehabilitarPerfilPublico
      ).not.toHaveBeenCalled();

    }
  );


  test.each([
    'ocultar',
    'rehabilitar',
  ])(
    'requiere autenticación para ejecutar %s',
    async accion => {

      const response =
        await moderar(accion, null)
          .send({ motivo: MOTIVO });

      expect(response.status).toBe(401);

      expect(
        adminRepository.ocultarPerfilPublico
      ).not.toHaveBeenCalled();

      expect(
        adminRepository.rehabilitarPerfilPublico
      ).not.toHaveBeenCalled();

    }
  );


  // ====================================================
  // MANEJO DE ERRORES
  // ====================================================

  test.each([
    ['ocultar', 'ocultarPerfilPublico'],
    ['rehabilitar', 'rehabilitarPerfilPublico'],
  ])(
    'devuelve 500 si falla el repositorio durante %s',
    async (accion, metodo) => {

      adminRepository[metodo]
        .mockRejectedValue(
          new Error('Error simulado de PostgreSQL')
        );

      const response =
        await moderar(accion)
          .send({ motivo: MOTIVO });

      expect(response.status).toBe(500);

    }
  );

});

// ======================================================
// LISTADO ADMINISTRATIVO DE VOLUNTARIOS
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

describe('Actividad 4.7 - GET /api/admin/voluntarios', () => {

  const ID_VOLUNTARIO =

    '55555555-5555-4555-8555-555555555555';


  const ID_VOLUNTARIO_BLOQUEADO =

    '66666666-6666-4666-8666-666666666666';


  // ====================================================
  // DATOS DE PRUEBA
  // ====================================================

  const VOLUNTARIO_BASE = {

    id_usuario: ID_VOLUNTARIO,

    email: 'voluntario@example.com',

    rol: 'VOLUNTARIO',

    estado_cuenta: 'ACTIVA',

    motivo_bloqueo: null,

    nombre: '  José  ',

    apellido: '  González  ',

    telefono: ' 3425551234 ',

    creado_en: '2026-09-01T12:00:00.000Z',

    actualizado_en: '2026-11-01T12:00:00.000Z',

    total_inscripciones: '12',

    inscripciones_pendientes: '2',

    inscripciones_aceptadas: '3',

    participaciones_completadas: '4',

    otras_inscripciones: '3',

    total_donaciones: '8',

    donaciones_recibidas: '5',

    reputacion_promedio: '4.5',

    reputacion_cantidad: '4',

  };


  const listar = (
    token = tokenAdmin
  ) => {

    const peticion = request(app)
      .get('/api/admin/voluntarios');

    if (token) {

      peticion.set(

        'Authorization',

        `Bearer ${token}`

      );

    }

    return peticion;

  };


  // ====================================================
  // VOL-HTTP-01
  // ====================================================

  test('permite al administrador consultar los voluntarios', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([
        VOLUNTARIO_BASE,
      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    expect(response.body.voluntarios)
      .toHaveLength(1);

    expect(

      response.body.voluntarios[0].id_usuario

    ).toBe(ID_VOLUNTARIO);

    expect(

      adminRepository.listarVoluntarios

    ).toHaveBeenCalledTimes(1);

  });


  // ====================================================
  // VOL-HTTP-02
  // ====================================================

  test('requiere autenticación para consultar los voluntarios', async () => {

    const response = await listar(null);

    expect(response.status).toBe(401);

    expect(

      adminRepository.listarVoluntarios

    ).not.toHaveBeenCalled();

  });


  // ====================================================
  // VOL-HTTP-03
  // ====================================================

  test('rechaza tokens inválidos', async () => {

    const response =

      await listar('token-invalido');

    expect(response.status).toBe(401);

    expect(

      adminRepository.listarVoluntarios

    ).not.toHaveBeenCalled();

  });


  // ====================================================
  // VOL-HTTP-04
  // ====================================================

  test('impide que un voluntario consulte el listado administrativo', async () => {

    const response =

      await listar(tokenVoluntario);

    expect(response.status).toBe(403);

    expect(

      adminRepository.listarVoluntarios

    ).not.toHaveBeenCalled();

  });


  // ====================================================
  // VOL-HTTP-05
  // ====================================================

  test('impide que una organización consulte el listado administrativo', async () => {

    const response =

      await listar(tokenOrganizacion);

    expect(response.status).toBe(403);

    expect(

      adminRepository.listarVoluntarios

    ).not.toHaveBeenCalled();

  });


  // ====================================================
  // VOL-HTTP-06
  // ====================================================

  test('devuelve conjuntamente voluntarios activos y bloqueados', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([

        VOLUNTARIO_BASE,

        {

          ...VOLUNTARIO_BASE,

          id_usuario:
            ID_VOLUNTARIO_BLOQUEADO,

          estado_cuenta: 'BLOQUEADA',

          motivo_bloqueo:
            'Incumplimiento de normas',

        },

      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    expect(response.body.voluntarios)
      .toHaveLength(2);

    expect(

      response.body.voluntarios.map(
        voluntario => voluntario.estado_cuenta
      )

    ).toEqual([

      'ACTIVA',

      'BLOQUEADA',

    ]);

  });


  // ====================================================
  // VOL-HTTP-07
  // ====================================================

  test('P6 expone la foto solo en el listado administrativo autorizado y admite ausencia', async () => {
    adminRepository.listarVoluntarios.mockResolvedValue([
      { ...VOLUNTARIO_BASE, foto_perfil_url: '/uploads/perfiles/perfil-prueba.png' },
      { ...VOLUNTARIO_BASE, foto_perfil_url: null },
    ]);
    const response = await listar();
    expect(response.status).toBe(200);
    expect(response.body.voluntarios.map(v => v.foto_perfil_url)).toEqual(['/uploads/perfiles/perfil-prueba.png', null]);
  });

  test('normaliza los nombres y genera correctamente las iniciales', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([
        VOLUNTARIO_BASE,
      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    expect(

      response.body.voluntarios[0]

    ).toMatchObject({

      nombre: 'José',

      apellido: 'González',

      nombre_completo: 'José González',

      iniciales: 'JG',

      telefono: '3425551234',

    });

  });


  // ====================================================
  // VOL-HTTP-08
  // ====================================================

  test('maneja correctamente la ausencia de datos personales opcionales', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([

        {

          ...VOLUNTARIO_BASE,

          nombre: null,

          apellido: null,

          telefono: '   ',

        },

      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    expect(

      response.body.voluntarios[0]

    ).toMatchObject({

      nombre: '',

      apellido: '',

      nombre_completo: '',

      iniciales: null,

      telefono: null,

    });

  });


  // ====================================================
  // VOL-HTTP-09
  // ====================================================

  test('devuelve los indicadores numéricos de participación', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([
        VOLUNTARIO_BASE,
      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    expect(

      response.body.voluntarios[0].participacion

    ).toEqual({

      total_inscripciones: 12,

      inscripciones_pendientes: 2,

      inscripciones_aceptadas: 3,

      participaciones_completadas: 4,

      otras_inscripciones: 3,

    });

  });


  // ====================================================
  // VOL-HTTP-10
  // ====================================================

  test('devuelve los indicadores numéricos de donaciones', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([
        VOLUNTARIO_BASE,
      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    expect(

      response.body.voluntarios[0].donaciones

    ).toEqual({

      total: 8,

      recibidas: 5,

    });

  });


  // ====================================================
  // VOL-HTTP-11
  // ====================================================

  test('devuelve el promedio y la cantidad de calificaciones como números', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([
        VOLUNTARIO_BASE,
      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    expect(

      response.body.voluntarios[0].reputacion

    ).toEqual({

      promedio: 4.5,

      cantidad: 4,

    });

  });


  // ====================================================
  // VOL-HTTP-12
  // ====================================================

  test('maneja voluntarios sin inscripciones, donaciones ni calificaciones', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([

        {

          id_usuario: ID_VOLUNTARIO,

          rol: 'VOLUNTARIO',

          estado_cuenta: 'ACTIVA',

          nombre: 'Ana',

          apellido: 'Pérez',

          reputacion_promedio: null,

        },

      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    const voluntario =

      response.body.voluntarios[0];

    expect(voluntario.participacion).toEqual({

      total_inscripciones: 0,

      inscripciones_pendientes: 0,

      inscripciones_aceptadas: 0,

      participaciones_completadas: 0,

      otras_inscripciones: 0,

    });

    expect(voluntario.donaciones).toEqual({

      total: 0,

      recibidas: 0,

    });

    expect(voluntario.reputacion).toEqual({

      promedio: null,

      cantidad: 0,

    });

  });


  // ====================================================
  // VOL-HTTP-13
  // ====================================================

  test('expone el motivo de bloqueo únicamente cuando la cuenta está bloqueada', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([

        {

          ...VOLUNTARIO_BASE,

          estado_cuenta: 'ACTIVA',

          motivo_bloqueo: 'Motivo anterior',

        },

        {

          ...VOLUNTARIO_BASE,

          id_usuario:
            ID_VOLUNTARIO_BLOQUEADO,

          estado_cuenta: 'BLOQUEADA',

          motivo_bloqueo: 'Motivo vigente',

        },

      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    const [activo, bloqueado] =

      response.body.voluntarios;

    expect(activo.motivo_bloqueo)

      .toBeNull();

    expect(bloqueado.motivo_bloqueo)

      .toBe('Motivo vigente');

  });


  // ====================================================
  // VOL-HTTP-14
  // ====================================================

  test('no expone credenciales ni atributos privados adicionales', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([

        {

          ...VOLUNTARIO_BASE,

          password: 'dato-sensible',

          password_hash: 'hash-de-prueba',

          contrasena: 'dato-sensible',

          token: 'token-de-prueba',

          latitud: -31.63,

          longitud: -60.70,

          direccion: 'Dirección privada',

          biografia: 'Información personal',

        },

      ]);

    const response = await listar();

    expect(response.status).toBe(200);

    const voluntario =

      response.body.voluntarios[0];

    const atributosPermitidos = [

      'id_usuario',

      'email',

      'rol',

      'estado_cuenta',

      'motivo_bloqueo',

      'creado_en',

      'actualizado_en',

      'nombre',

      'apellido',

      'nombre_completo',

      'iniciales',

      'telefono',

      'foto_perfil_url',

      'participacion',

      'donaciones',

      'reputacion',

    ];

    expect(

      Object.keys(voluntario).sort()

    ).toEqual(

      atributosPermitidos.sort()

    );

  });


  // ====================================================
  // VOL-HTTP-15
  // ====================================================

  test('devuelve un listado vacío correctamente', async () => {

    adminRepository.listarVoluntarios

      .mockResolvedValue([]);

    const response = await listar();

    expect(response.status).toBe(200);

    expect(response.body).toEqual({

      voluntarios: [],

    });

  });


  // ====================================================
  // VOL-HTTP-16
  // ====================================================

  test('devuelve un error controlado si falla el repositorio', async () => {

    adminRepository.listarVoluntarios

      .mockRejectedValue(

        new Error(
          'Error interno simulado de PostgreSQL'
        )

      );

    const response = await listar();

    expect(response.status).toBe(500);

    expect(response.body).toEqual({

      error:
        'No se pudieron obtener los voluntarios.',

    });

    expect(response.body.voluntarios)

      .toBeUndefined();

  });


  // ====================================================
  // VOL-HTTP-17
  // ====================================================

  test('impide consultar el listado desde una cuenta bloqueada', async () => {

    sessionRepository.consultarEstadoAutenticacion

    .mockImplementationOnce(

        async (idUsuario, idSesion) => {

            const estado =
                await consultarSesionPrueba(

                    idUsuario,

                    idSesion

                );

            return {

                ...estado,

                estado_cuenta: 'BLOQUEADA'

            };

        }

    );

    const response = await listar();

    expect(response.status).toBe(403);

    expect(

      adminRepository.listarVoluntarios

    ).not.toHaveBeenCalled();

  });

});

// ======================================================
// ACTIVIDAD 4.12 - SEGURIDAD Y VALIDACIONES ADMINISTRATIVAS
// MOD-58.3
// ======================================================

describe('Actividad 4.12 - Validaciones administrativas', () => {

  const ID_PERFIL =
    '33333333-3333-4333-8333-333333333333';

  const ID_INVALIDO = 'identificador-invalido';

  const MOTIVO_VALIDO = 'Motivo de prueba';

  const peticionAdmin = ruta =>
    request(app)
      .patch(`/api/admin/${ruta}`)
      .set('Authorization', `Bearer ${tokenAdmin}`);


  // ====================================================
  // 1. VALIDACIÓN DE IDENTIFICADORES
  // ====================================================

  test.each([
    [
      `organizaciones/${ID_INVALIDO}/aprobar`,
      'aprobarOrganizacion',
    ],
    [
      `organizaciones/${ID_INVALIDO}/rechazar`,
      'rechazarOrganizacion',
    ],
    [
      `usuarios/${ID_INVALIDO}/bloquear`,
      'bloquearUsuario',
    ],
    [
      `usuarios/${ID_INVALIDO}/rehabilitar`,
      'rehabilitarUsuario',
    ],
    [
      `perfiles/${ID_INVALIDO}/ocultar`,
      'ocultarPerfilPublico',
    ],
    [
      `perfiles/${ID_INVALIDO}/rehabilitar`,
      'rehabilitarPerfilPublico',
    ],
  ])(
    'rechaza un identificador inválido en %s',
    async (ruta, metodoRepositorio) => {

      const response = await peticionAdmin(ruta)
        .send({ motivo: MOTIVO_VALIDO });

      expect(response.status).toBe(400);

      expect(response.body.error)
        .toMatch(/identificador/i);

      expect(
        adminRepository[metodoRepositorio]
      ).not.toHaveBeenCalled();

    }
  );


  // ====================================================
  // 2. TIPOS DE DATOS INVÁLIDOS - BLOQUEO
  // ====================================================

  test.each([
    ['numérico', 123],
    ['booleano', true],
    ['objeto', { texto: 'Motivo' }],
    ['arreglo', ['Motivo']],
    ['nulo', null],
  ])(
    'rechaza un motivo de bloqueo %s',
    async (_, motivo) => {

      const response = await peticionAdmin(
        `usuarios/${ID_USUARIO}/bloquear`
      ).send({ motivo });

      expect(response.status).toBe(400);

      expect(response.body.error)
        .toBe('El motivo del bloqueo es obligatorio');

      expect(
        adminRepository.bloquearUsuario
      ).not.toHaveBeenCalled();

    }
  );


  // ====================================================
  // 3. TIPOS DE DATOS INVÁLIDOS - OCULTAMIENTO
  // ====================================================

  test.each([
    ['numérico', 123],
    ['booleano', true],
    ['objeto', { texto: 'Motivo' }],
    ['arreglo', ['Motivo']],
  ])(
    'rechaza un motivo de ocultamiento %s',
    async (_, motivo) => {

      const response = await peticionAdmin(
        `perfiles/${ID_PERFIL}/ocultar`
      ).send({ motivo });

      expect(response.status).toBe(400);

      expect(response.body.error)
        .toBe('El motivo de ocultamiento es obligatorio');

      expect(
        adminRepository.ocultarPerfilPublico
      ).not.toHaveBeenCalled();

    }
  );


  // ====================================================
  // 4. SOLICITUDES SIN CUERPO
  // ====================================================

  test.each([
    [
      `usuarios/${ID_USUARIO}/bloquear`,
      'bloquearUsuario',
    ],
    [
      `perfiles/${ID_PERFIL}/ocultar`,
      'ocultarPerfilPublico',
    ],
  ])(
    'devuelve 400 cuando la solicitud no tiene cuerpo: %s',
    async (ruta, metodoRepositorio) => {

      const response = await peticionAdmin(ruta);

      expect(response.status).toBe(400);

      expect(
        adminRepository[metodoRepositorio]
      ).not.toHaveBeenCalled();

    }
  );


  // ====================================================
  // 5. CUENTAS NO SUSCEPTIBLES DE MODERACIÓN
  // ====================================================

  test.each([
    ['bloquear', 'bloquearUsuario'],
    ['rehabilitar', 'rehabilitarUsuario'],
  ])(
    'devuelve 404 cuando no puede %s la cuenta',
    async (accion, metodoRepositorio) => {

      adminRepository[metodoRepositorio]
        .mockResolvedValue(undefined);

      const response = await peticionAdmin(
        `usuarios/${ID_USUARIO}/${accion}`
      ).send({ motivo: MOTIVO_VALIDO });

      expect(response.status).toBe(404);

      expect(
        adminRepository[metodoRepositorio]
      ).toHaveBeenCalledTimes(1);

    }
  );


  // ====================================================
  // 6. PROTECCIÓN DE ENDPOINTS ADMINISTRATIVOS
  // ====================================================

  test.each([
    [`usuarios/${ID_USUARIO}/bloquear`, 'bloquearUsuario'],
    [`usuarios/${ID_USUARIO}/rehabilitar`, 'rehabilitarUsuario'],
  ])(
    'impide que una organización utilice %s',
    async (ruta, metodoRepositorio) => {

      const response = await request(app)
        .patch(`/api/admin/${ruta}`)
        .set(
          'Authorization',
          `Bearer ${tokenOrganizacion}`
        )
        .send({ motivo: MOTIVO_VALIDO });

      expect(response.status).toBe(403);

      expect(
        adminRepository[metodoRepositorio]
      ).not.toHaveBeenCalled();

    }
  );

});

// ======================================================
// ACTIVIDAD 4.12 - LIMPIEZA DE ENDPOINTS OBSOLETOS
// MOD-55.6
// ======================================================

describe('Actividad 4.12 - Endpoints administrativos eliminados', () => {

  test.each([
    '/api/admin/usuarios',
    '/api/admin/organizaciones/pendientes',
    '/api/admin/perfiles-publicos',
  ])(
    'devuelve 404 para el endpoint obsoleto %s',
    async ruta => {

      const response = await request(app)
        .get(ruta)
        .set(
          'Authorization',
          `Bearer ${tokenAdmin}`
        );

      expect(response.status).toBe(404);

    }
  );

});