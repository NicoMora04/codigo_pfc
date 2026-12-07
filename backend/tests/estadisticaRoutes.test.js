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
// MOCK DEL SERVICIO DE ESTADÍSTICAS
// ======================================================

jest.mock('../src/services/estadisticaService', () => ({

  obtenerEstadisticasGlobales: jest.fn(),

  obtenerEstadisticasOrganizacion: jest.fn(),

}));

const pool = require('../src/config/db');

const service =
  require('../src/services/estadisticaService');

const app = require('../src/index');


// ======================================================
// DATOS DE PRUEBA
// ======================================================

const ID_USUARIO =
  '11111111-1111-4111-8111-111111111111';

const ID_ORGANIZACION =
  '22222222-2222-4222-8222-222222222222';


const generarToken = (rol) => {

    return generarTokenPrueba({

        id: ID_USUARIO,

        rol

    });

};

const tokenAdmin =
  generarToken('ADMIN');

const tokenVoluntario =
  generarToken('VOLUNTARIO');

const tokenOrganizacion =
  generarToken('ORGANIZACION');


// ======================================================
// ESTADÍSTICAS GLOBALES SIMULADAS
// ======================================================

const ESTADISTICAS_GLOBALES = {

  resumen: {

    totalUsuarios: 15,
    totalOrganizaciones: 8,
    totalOportunidades: 62,
    totalOportunidadesActivas: 7,
    totalInscripciones: 42,
    totalDonaciones: 39,

  },

  usuarios: {

    porRol: {

      VOLUNTARIO: 7,
      ORGANIZACION: 8,

    },

    voluntariosPorEstadoCuenta: {

      ACTIVA: 6,
      BLOQUEADA: 1,

    },

  },

  organizaciones: {

    porEstado: {

      PENDIENTE: 0,
      VERIFICADA: 8,

    },

    porEstadoCuenta: {

      ACTIVA: 8,
      BLOQUEADA: 0,

    },

    porEstadoPerfilPublico: {

      BORRADOR: 0,
      PUBLICADO: 2,
      NO_PUBLICADO: 0,
      OCULTO: 0,
      SIN_PERFIL: 6,

    },

  },

  oportunidades: {

    porEstado: {

      PUBLICADA: 32,
      CERRADA: 5,
      FINALIZADA: 12,
      CANCELADA: 13,

    },

    porTipoActividad: [

      {
        idTipoActividad: 6,
        nombre: 'Alimentos y donaciones',
        cantidad: 40,
      },

      {
        idTipoActividad: 5,
        nombre: 'Animales',
        cantidad: 5,
      },

      {
        idTipoActividad: 1,
        nombre: 'Asistencia social',
        cantidad: 3,
      },

      {
        idTipoActividad: 2,
        nombre: 'Educación',
        cantidad: 1,
      },

      {
        idTipoActividad: 7,
        nombre: 'Eventos solidarios',
        cantidad: 0,
      },

      {
        idTipoActividad: 4,
        nombre: 'Medio ambiente',
        cantidad: 0,
      },

      {
        idTipoActividad: 3,
        nombre: 'Salud',
        cantidad: 0,
      },

    ],

  },

  inscripciones: {

    total: 42,
    totalAceptadas: 16,
    totalCompletadas: 7,
    totalAusentes: 1,
    tasaAceptacion: 69.57,
    tasaParticipacion: 87.5,

    porEstado: {

      PENDIENTE: 6,
      ACEPTADA: 8,
      RECHAZADA: 7,
      CANCELADA: 13,
      COMPLETADA: 7,
      AUSENTE: 1,

    },

  },

  donaciones: {

    totalOfertas: 39,
    totalRecibidas: 4,
    tasaConcrecion: 10.26,

    porEstado: {

      PENDIENTE: 22,
      ACEPTADA: 3,
      RECHAZADA: 5,
      COORDINADA: 5,
      RECIBIDA: 4,

    },

  },
rankings: {

  organizacionesPorOportunidades: [],

  organizacionesPorParticipacion: [],

  organizacionesPorDonaciones: [],

  voluntariosPorParticipacion: [],

  voluntariosPorDonaciones: [

    {
      posicion: 1,
      idVoluntario:
        '33333333-3333-4333-8333-333333333333',
      nombre: 'Voluntario',
      apellido: 'Prueba',
      donacionesRealizadas: 4,
    },

  ],

},
};


// ======================================================
// ESTADÍSTICAS INSTITUCIONALES SIMULADAS
// ======================================================

const ESTADISTICAS_ORGANIZACION = {

  resumen: {

    oportunidadesActivas: 3,
    inscripcionesRecibidas: 10,
    participacionesCompletadas: 4,
    donacionesRecibidas: 2,

  },

  oportunidades: {

    total: 5,
    promedioInscripciones: 2,
    topParticipacion: [],
    ocupacion: [],

  },

  inscripciones: {

    total: 10,
    totalAceptadas: 6,
    totalCompletadas: 4,
    totalAusentes: 1,
    tasaAceptacion: 75,
    tasaParticipacion: 80,
    tiempoPromedioRespuestaHoras: 12.5,

    porEstado: {

      PENDIENTE: 1,
      ACEPTADA: 1,
      RECHAZADA: 2,
      CANCELADA: 1,
      COMPLETADA: 4,
      AUSENTE: 1,

    },

  },

  donaciones: {

    totalOfertas: 5,
    totalRecibidas: 2,
    tasaConcrecion: 40,

    porEstado: {

      PENDIENTE: 1,
      ACEPTADA: 1,
      RECHAZADA: 0,
      COORDINADA: 1,
      RECIBIDA: 2,

    },

    porCategoria: [],

  },

};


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
        id_organizacion: ID_ORGANIZACION,
      },

    ],

  });

  service.obtenerEstadisticasGlobales
    .mockResolvedValue(
      ESTADISTICAS_GLOBALES
    );

  service.obtenerEstadisticasOrganizacion
    .mockResolvedValue(
      ESTADISTICAS_ORGANIZACION
    );

});


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const consultarGlobales = token => {

  const peticion = request(app)
    .get('/api/estadisticas/globales');

  if (token) {

    peticion.set(
      'Authorization',
      `Bearer ${token}`
    );

  }

  return peticion;

};


const consultarOrganizacion = token => {

  const peticion = request(app)
    .get('/api/estadisticas/organizacion');

  if (token) {

    peticion.set(
      'Authorization',
      `Bearer ${token}`
    );

  }

  return peticion;

};


// ======================================================
// ESTADÍSTICAS GLOBALES
// ======================================================

describe('GET /api/estadisticas/globales', () => {

  // EST-RUT-01

  test('permite al administrador consultar las estadísticas globales', async () => {

    const response =
      await consultarGlobales(tokenAdmin);

    expect(response.status).toBe(200);

    expect(response.body).toEqual({

      estadisticas:
        ESTADISTICAS_GLOBALES,

    });

    expect(
      service.obtenerEstadisticasGlobales
    ).toHaveBeenCalledTimes(1);

    expect(
      service.obtenerEstadisticasOrganizacion
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-02

  test('rechaza solicitudes sin autenticación', async () => {

    const response =
      await consultarGlobales();

    expect(response.status).toBe(401);

    expect(
      service.obtenerEstadisticasGlobales
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-03

  test('rechaza tokens inválidos', async () => {

    const response =
      await consultarGlobales(
        'token-invalido'
      );

    expect(response.status).toBe(401);

    expect(
      service.obtenerEstadisticasGlobales
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-04

  test('impide el acceso a los voluntarios', async () => {

    const response =
      await consultarGlobales(
        tokenVoluntario
      );

    expect(response.status).toBe(403);

    expect(
      service.obtenerEstadisticasGlobales
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-05

  test('impide el acceso a las organizaciones', async () => {

    const response =
      await consultarGlobales(
        tokenOrganizacion
      );

    expect(response.status).toBe(403);

    expect(
      service.obtenerEstadisticasGlobales
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-06

  test('impide el acceso si la cuenta administrativa está bloqueada', async () => {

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

    const response =
      await consultarGlobales(tokenAdmin);

    expect(response.status).toBe(403);

    expect(
      service.obtenerEstadisticasGlobales
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-07

  test('devuelve un error controlado si falla el servicio', async () => {

    service.obtenerEstadisticasGlobales
      .mockRejectedValue(
        new Error('Error interno simulado')
      );

    const response =
      await consultarGlobales(tokenAdmin);

    expect(response.status).toBe(500);

    expect(response.body).toEqual({

      error:
        'No se pudieron obtener las estadísticas globales',

    });

  });

});


// ======================================================
// REGRESIÓN DE ESTADÍSTICAS INSTITUCIONALES
// ======================================================

describe('GET /api/estadisticas/organizacion', () => {

  // EST-RUT-08

  test('permite consultar las estadísticas propias de una organización verificada', async () => {

    const response =
      await consultarOrganizacion(
        tokenOrganizacion
      );

    expect(response.status).toBe(200);

    expect(response.body).toEqual({

      estadisticas:
        ESTADISTICAS_ORGANIZACION,

    });

    expect(
      service.obtenerEstadisticasOrganizacion
    ).toHaveBeenCalledWith(
      ID_ORGANIZACION
    );

    expect(
      service.obtenerEstadisticasGlobales
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-09

  test('impide consultar estadísticas institucionales sin autenticación', async () => {

    const response =
      await consultarOrganizacion();

    expect(response.status).toBe(401);

    expect(
      service.obtenerEstadisticasOrganizacion
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-10

  test('impide a los voluntarios consultar estadísticas institucionales', async () => {

    const response =
      await consultarOrganizacion(
        tokenVoluntario
      );

    expect(response.status).toBe(403);

    expect(
      service.obtenerEstadisticasOrganizacion
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-11

  test('impide a los administradores utilizar el endpoint de estadísticas propias', async () => {

    const response =
      await consultarOrganizacion(
        tokenAdmin
      );

    expect(response.status).toBe(403);

    expect(
      service.obtenerEstadisticasOrganizacion
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-12

  test('impide el acceso a organizaciones pendientes de verificación', async () => {

    pool.query
      .mockResolvedValueOnce({

        rows: [

          {
            estado_cuenta: 'ACTIVA',
          },

        ],

      })
      .mockResolvedValueOnce({

        rows: [

          {
            id_organizacion: ID_ORGANIZACION,
            estado_verificacion: 'PENDIENTE',
          },

        ],

      });

    const response =
      await consultarOrganizacion(
        tokenOrganizacion
      );

    expect(response.status).toBe(403);

    expect(
      service.obtenerEstadisticasOrganizacion
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-13

  test('impide el acceso a organizaciones bloqueadas', async () => {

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

    const response =
      await consultarOrganizacion(
        tokenOrganizacion
      );

    expect(response.status).toBe(403);

    expect(
      service.obtenerEstadisticasOrganizacion
    ).not.toHaveBeenCalled();

  });


  // EST-RUT-14

  test('utiliza la organización autenticada e ignora identificadores externos', async () => {

    const response = await request(app)

      .get('/api/estadisticas/organizacion')

      .query({

        idOrganizacion: 'otra-organizacion',

      })

      .set(

        'Authorization',

        `Bearer ${tokenOrganizacion}`

      );

    expect(response.status).toBe(200);

    expect(
      service.obtenerEstadisticasOrganizacion
    ).toHaveBeenCalledTimes(1);

    expect(
      service.obtenerEstadisticasOrganizacion
    ).toHaveBeenCalledWith(
      ID_ORGANIZACION
    );

  });


  // EST-RUT-15

  test('devuelve un error controlado si falla el servicio institucional', async () => {

    service.obtenerEstadisticasOrganizacion
      .mockRejectedValue(
        new Error('Error interno simulado')
      );

    const response =
      await consultarOrganizacion(
        tokenOrganizacion
      );

    expect(response.status).toBe(500);

    expect(response.body).toEqual({

      error:
        'No se pudieron obtener las estadísticas',

    });

  });

});

// ======================================================
// NUEVO RANKING DE VOLUNTARIOS POR DONACIONES
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

describe('GET /api/estadisticas/globales - Ranking de donaciones', () => {

  // ====================================================
  // EST-RUT-16
  // ====================================================

  test('devuelve el ranking de voluntarios por donaciones realizadas', async () => {

    const response =
      await consultarGlobales(tokenAdmin);

    expect(response.status).toBe(200);

    expect(
      response.body.estadisticas
        .rankings.voluntariosPorDonaciones
    ).toEqual([

      {
        posicion: 1,
        idVoluntario:
          '33333333-3333-4333-8333-333333333333',
        nombre: 'Voluntario',
        apellido: 'Prueba',
        donacionesRealizadas: 4,
      },

    ]);

    expect(
      response.body.estadisticas.rankings
    ).toHaveProperty(
      'voluntariosPorParticipacion'
    );

    expect(
      response.body.estadisticas.rankings
    ).toHaveProperty(
      'organizacionesPorDonaciones'
    );

  });


  // ====================================================
  // EST-RUT-17
  // ====================================================

  test('devuelve un ranking vacío cuando no existen donaciones realizadas', async () => {

    service.obtenerEstadisticasGlobales
      .mockResolvedValue({

        ...ESTADISTICAS_GLOBALES,

        rankings: {

          ...ESTADISTICAS_GLOBALES.rankings,

          voluntariosPorDonaciones: [],

        },

      });

    const response =
      await consultarGlobales(tokenAdmin);

    expect(response.status).toBe(200);

    expect(
      response.body.estadisticas
        .rankings.voluntariosPorDonaciones
    ).toEqual([]);

  });

});