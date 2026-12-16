process.env.JWT_SECRET =
  'test-secret';

const request =
  require('supertest');

const jwt =
  require('jsonwebtoken');

const {

    configurarAutenticacionPruebas,

    generarTokenPrueba,

    crearEstadoAutenticacionPrueba,

    consultarSesionPrueba,

    configurarRepositorioSesionPruebas

} = require('./helpers/sessionTestHelper');

configurarAutenticacionPruebas();
// ======================================================
// MOCK BASE DE DATOS
// ======================================================

jest.mock(
  '../src/config/db',
  () => ({
    query:
      jest.fn(),
  })
);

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
// MOCK REPOSITORIO DE ORGANIZACIONES
// ======================================================

jest.mock(
  '../src/repositories/organizacionRepository',
  () => ({

    listarDisponiblesParaDonacion:
      jest.fn(),

  })
);

// ======================================================
// MOCK DEL REPOSITORIO INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

jest.mock(

  '../src/repositories/organizacionInstitucionalRepository',

  () => ({

    listarOrganizacionesInstitucionales:
      jest.fn(),

    obtenerFichaInstitucionalPorId:
      jest.fn(),

  })

);

const organizacionInstitucionalRepository =
  require(
    '../src/repositories/organizacionInstitucionalRepository'
  );

const pool =
  require(
    '../src/config/db'
  );

const organizacionRepository =
  require(
    '../src/repositories/organizacionRepository'
  );

const app =
  require(
    '../src/index'
  );


// ======================================================
// DATOS DE PRUEBA
// ======================================================

const idVoluntario =
  '11111111-1111-4111-8111-111111111111';

const idOrganizacion =
  '44444444-4444-4444-8444-444444444444';


const tokenVoluntario =
    generarTokenPrueba({

        id: idVoluntario,

        rol: 'VOLUNTARIO'

    });


const tokenOrganizacion =
    generarTokenPrueba({

        id: '22222222-2222-4222-8222-222222222222',

        rol: 'ORGANIZACION'

    });
const organizacionDisponible = {

  id_organizacion:
    idOrganizacion,

  razon_social:
    'Actitud Solidaria',

  estado_verificacion:
    'VERIFICADA',

  latitud:
    -31.6333,

  longitud:
    -60.7,

  localidad:
    'Santa Fe',

  provincia:
    'Santa Fe',

  es_aproximada:
    true,

  tipos_actividad: [
    {
      id_tipo_actividad:
        1,

      nombre:
        'Asistencia social',
    },
  ],

};


const detalleOrganizacion = {

  ...organizacionDisponible,

  descripcion_institucional:
    'Organización social de prueba',

  foto_perfil_url:
    '/uploads/institucional/foto-test.jpg',

  portada_url:
    '/uploads/institucional/portada-test.jpg',

  email_institucional:
    'contacto@ejemplo.org',

  telefono_institucional:
    '+5493425551234',

  tiene_perfil_publico:
    true,

  slug:
    'actitud-solidaria-test',

  direccion:
    'Dirección privada de prueba',

  reputacion_promedio:
    null,

  reputacion_cantidad:
    0,

  reputacion_calificaciones:
    [],

  oportunidades: [

    {

      id_oportunidad:
        '55555555-5555-4555-8555-555555555555',

      titulo:
        'Actividad solidaria de prueba',

    },

  ],

};

// ======================================================
// CONFIGURACIÓN GENERAL
// ======================================================

beforeEach(() => {

  jest.clearAllMocks();

configurarRepositorioSesionPruebas(

    sessionRepository

);
  // Usuario autenticado activo.

  pool.query
    .mockResolvedValue({
      rows: [
        {
          estado_cuenta:
            'ACTIVA',
        },
      ],
    });


  organizacionRepository
    .listarDisponiblesParaDonacion
    .mockResolvedValue([
      organizacionDisponible,
    ]);


organizacionInstitucionalRepository
  .obtenerFichaInstitucionalPorId
  .mockReset();

organizacionInstitucionalRepository
  .obtenerFichaInstitucionalPorId
  .mockResolvedValue(
    detalleOrganizacion
  );

organizacionInstitucionalRepository
  .listarOrganizacionesInstitucionales
  .mockReset();

organizacionInstitucionalRepository
  .listarOrganizacionesInstitucionales
  .mockResolvedValue([
    detalleOrganizacion,
  ]);
});


// ======================================================
// GET /api/organizaciones/disponibles-donacion
// ======================================================

describe(
  'GET /api/organizaciones/disponibles-donacion',
  () => {

    test(
      'rechaza una solicitud sin JWT',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/organizaciones/disponibles-donacion'
            );


        expect(
          response.status
        ).toBe(401);


        expect(
          organizacionRepository
            .listarDisponiblesParaDonacion
        ).not.toHaveBeenCalled();

      }
    );


    test(
      'rechaza el acceso con rol ORGANIZACION',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/organizaciones/disponibles-donacion'
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            );


        expect(
          response.status
        ).toBe(403);


        expect(
          organizacionRepository
            .listarDisponiblesParaDonacion
        ).not.toHaveBeenCalled();

      }
    );


    test(
      'permite al voluntario consultar organizaciones disponibles',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/organizaciones/disponibles-donacion'
            )
            .set(
              'Authorization',
              `Bearer ${tokenVoluntario}`
            );


        expect(
          response.status
        ).toBe(200);


        expect(
          response.body.organizaciones
        ).toHaveLength(1);


        expect(
          organizacionRepository
            .listarDisponiblesParaDonacion
        ).toHaveBeenCalledWith({

          nombre:
            null,

          idTipoActividad:
            null,

          latitud:
            null,

          longitud:
            null,

          radioBusquedaKm:
            null,

        });

      }
    );


    test(
      'normaliza los filtros enviados por el voluntario',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/organizaciones/disponibles-donacion'
            )
            .query({

              nombre:
                '  Actitud  ',

              id_tipo_actividad:
                '2',

              latitud:
                '-31.6333',

              longitud:
                '-60.7',

              radio_km:
                '10',

            })
            .set(
              'Authorization',
              `Bearer ${tokenVoluntario}`
            );


        expect(
          response.status
        ).toBe(200);


        expect(
          organizacionRepository
            .listarDisponiblesParaDonacion
        ).toHaveBeenCalledWith({

          nombre:
            'Actitud',

          idTipoActividad:
            2,

          latitud:
            -31.6333,

          longitud:
            -60.7,

          radioBusquedaKm:
            10,

        });

      }
    );


    test(
      'rechaza un tipo de actividad inválido',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/organizaciones/disponibles-donacion'
            )
            .query({
              id_tipo_actividad:
                'abc',
            })
            .set(
              'Authorization',
              `Bearer ${tokenVoluntario}`
            );


        expect(
          response.status
        ).toBe(400);


        expect(
          organizacionRepository
            .listarDisponiblesParaDonacion
        ).not.toHaveBeenCalled();

      }
    );


    test(
      'rechaza un filtro de cercanía incompleto',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/organizaciones/disponibles-donacion'
            )
            .query({
              latitud:
                '-31.6333',
            })
            .set(
              'Authorization',
              `Bearer ${tokenVoluntario}`
            );


        expect(
          response.status
        ).toBe(400);


        expect(
          organizacionRepository
            .listarDisponiblesParaDonacion
        ).not.toHaveBeenCalled();

      }
    );
    // ======================================================
// PRIVACIDAD DE UBICACIONES EN EL LISTADO
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

test.each([

  true,

  null,

])(

  'oculta coordenadas cuando es_aproximada es %s',

  async esAproximada => {

    organizacionRepository
      .listarDisponiblesParaDonacion
      .mockResolvedValueOnce([

        {

          ...organizacionDisponible,

          es_aproximada: esAproximada,

          latitud: -31.6333,

          longitud: -60.7,

        },

      ]);


    const response = await request(app)

      .get('/api/organizaciones/disponibles-donacion')

      .set(

        'Authorization',

        `Bearer ${tokenVoluntario}`

      );


    expect(response.status).toBe(200);


    const organizacion =
      response.body.organizaciones[0];


    expect(organizacion.latitud)
      .toBeNull();

    expect(organizacion.longitud)
      .toBeNull();

    expect(organizacion.es_aproximada)
      .toBe(esAproximada);

    expect(organizacion.localidad)
      .toBe('Santa Fe');

    expect(organizacion.provincia)
      .toBe('Santa Fe');

  }

);


test(

  'conserva las coordenadas de una ubicación exacta',

  async () => {

    organizacionRepository
      .listarDisponiblesParaDonacion
      .mockResolvedValueOnce([

        {

          ...organizacionDisponible,

          es_aproximada: false,

          latitud: -31.6333,

          longitud: -60.7,

        },

      ]);


    const response = await request(app)

      .get('/api/organizaciones/disponibles-donacion')

      .set(

        'Authorization',

        `Bearer ${tokenVoluntario}`

      );


    expect(response.status).toBe(200);


    const organizacion =
      response.body.organizaciones[0];


    expect(organizacion.latitud)
      .toBe(-31.6333);

    expect(organizacion.longitud)
      .toBe(-60.7);

    expect(organizacion.es_aproximada)
      .toBe(false);

  }

);


test(

  'conserva la distancia calculada sin exponer coordenadas aproximadas',

  async () => {

    organizacionRepository
      .listarDisponiblesParaDonacion
      .mockResolvedValueOnce([

        {

          ...organizacionDisponible,

          es_aproximada: true,

          latitud: -31.6333,

          longitud: -60.7,

          distancia_km: '2.35',

        },

      ]);


    const response = await request(app)

      .get('/api/organizaciones/disponibles-donacion')

      .query({

        latitud: '-31.62',

        longitud: '-60.69',

        radio_km: '10',

      })

      .set(

        'Authorization',

        `Bearer ${tokenVoluntario}`

      );


    expect(response.status).toBe(200);


    const organizacion =
      response.body.organizaciones[0];


    expect(organizacion.latitud)
      .toBeNull();

    expect(organizacion.longitud)
      .toBeNull();

    expect(organizacion.distancia_km)
      .toBe(2.35);


    expect(

      organizacionRepository
        .listarDisponiblesParaDonacion

    ).toHaveBeenCalledWith({

      nombre: null,

      idTipoActividad: null,

      latitud: -31.62,

      longitud: -60.69,

      radioBusquedaKm: 10,

    });

  }

);

  }

);


// ======================================================
// GET /api/organizaciones/:id/detalle-donacion
// ======================================================

describe(
  'GET /api/organizaciones/:id/detalle-donacion',
  () => {

    test('conserva el sitio web externo de la ficha institucional', async () => {
      organizacionInstitucionalRepository.obtenerFichaInstitucionalPorId.mockResolvedValueOnce({
        ...detalleOrganizacion, sitio_web_externo: 'https://ejemplo.org/ayuda',
      });
      const response = await request(app)
        .get(`/api/organizaciones/${idOrganizacion}/detalle-donacion`)
        .set('Authorization', `Bearer ${tokenVoluntario}`);
      expect(response.status).toBe(200);
      expect(response.body.organizacion.sitio_web_externo).toBe('https://ejemplo.org/ayuda');
    });

    test(
      'rechaza consultar el detalle sin JWT',
      async () => {

        const response =
          await request(app)
            .get(
              `/api/organizaciones/${idOrganizacion}/detalle-donacion`
            );


        expect(
          response.status
        ).toBe(401);


       expect(

  organizacionInstitucionalRepository
    .obtenerFichaInstitucionalPorId

).not.toHaveBeenCalled();

      }
    );


    test(
      'rechaza un identificador de organización inválido',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/organizaciones/id-invalido/detalle-donacion'
            )
            .set(
              'Authorization',
              `Bearer ${tokenVoluntario}`
            );


        expect(
          response.status
        ).toBe(400);


     expect(

  organizacionInstitucionalRepository
    .obtenerFichaInstitucionalPorId

).not.toHaveBeenCalled();

      }
    );

    test(

  'no expone coordenadas ni dirección cuando la ubicación es aproximada',

  async () => {

    const response =

      await request(app)

        .get(

          `/api/organizaciones/${idOrganizacion}/detalle-donacion`

        )

        .set(

          'Authorization',

          `Bearer ${tokenVoluntario}`

        );


    expect(response.status).toBe(200);


    const organizacion =
      response.body.organizacion;


    expect(

      organizacion.es_aproximada

    ).toBe(true);


    expect(

      organizacion.latitud

    ).toBeNull();


    expect(

      organizacion.longitud

    ).toBeNull();


    expect(

      organizacion.direccion

    ).toBeNull();
    expect(
  organizacion.ubicacion_institucional
).toEqual(

  expect.objectContaining({

    localidad: 'Santa Fe',

    provincia: 'Santa Fe',

    es_aproximada: true,

    direccion: null,

    latitud: null,

    longitud: null,

    mapa_disponible: false,

  })

);

  }


);

test(

  'devuelve 404 si la organización no está disponible',

  async () => {

    organizacionInstitucionalRepository
  .obtenerFichaInstitucionalPorId
  .mockResolvedValueOnce(null);

    const response =

      await request(app)

        .get(

          `/api/organizaciones/${idOrganizacion}/detalle-donacion`

        )

        .set(

          'Authorization',

          `Bearer ${tokenVoluntario}`

        );


    expect(response.status).toBe(404);
expect(
  response.body.error
).toBe(
  'La organización no está disponible para recibir donaciones'
);

    expect(

      organizacionInstitucionalRepository
        .obtenerFichaInstitucionalPorId

    ).toHaveBeenCalledWith(

      idOrganizacion

    );

  }

);

   test(

  'permite consultar el detalle de una organización disponible',

  async () => {

    const response =

      await request(app)

        .get(

          `/api/organizaciones/${idOrganizacion}/detalle-donacion`

        )

        .set(

          'Authorization',

          `Bearer ${tokenVoluntario}`

        );

     const organizacion =
  response.body.organizacion;


expect(organizacion.razon_social)
  .toBe('Actitud Solidaria');

expect(organizacion.nombre_visible)
  .toBe('Actitud Solidaria');

expect(organizacion.descripcion_institucional)
  .toBe('Organización social de prueba');


expect(organizacion.foto_perfil_url)
  .toBe('/uploads/institucional/foto-test.jpg');

expect(organizacion.portada_url)
  .toBe('/uploads/institucional/portada-test.jpg');


expect(organizacion.email_institucional)
  .toBe('contacto@ejemplo.org');

expect(organizacion.telefono_institucional)
  .toBe('+5493425551234');


expect(organizacion.tiene_perfil_publico)
  .toBe(true);

expect(organizacion.slug)
  .toBe('actitud-solidaria-test');


// No devolver información personalizada
// del perfil público web.

expect(organizacion.descripcion_publica)
  .toBeUndefined();

expect(organizacion.email_contacto_publico)
  .toBeUndefined();

expect(organizacion.telefono_contacto_publico)
  .toBeUndefined();


    expect(response.status).toBe(200);


    expect(

      response.body.organizacion.id_organizacion

    ).toBe(

      idOrganizacion

    );


    expect(

      response.body.organizacion.estado_verificacion

    ).toBe(

      'VERIFICADA'

    );


    expect(

      organizacionInstitucionalRepository
        .obtenerFichaInstitucionalPorId

    ).toHaveBeenCalledWith(

      idOrganizacion

    );


    expect(

      response.body.organizacion.oportunidades

    ).toBeUndefined();

  }

);
  }
);
