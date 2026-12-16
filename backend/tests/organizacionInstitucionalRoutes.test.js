// ======================================================
// MEJORAS UI/UX - ACTIVIDAD 5.4
// PRUEBAS DEL DIRECTORIO INSTITUCIONAL
// ======================================================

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
// MOCKS
// ======================================================

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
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

jest.mock(
  '../src/repositories/organizacionInstitucionalRepository',
  () => ({

    listarOrganizacionesInstitucionales:
      jest.fn(),

    obtenerFichaInstitucionalPorId:
      jest.fn(),

  })
);

const pool =
  require('../src/config/db');

const repository =
  require(
    '../src/repositories/organizacionInstitucionalRepository'
  );

const app =
  require('../src/index');


// ======================================================
// DATOS BASE
// ======================================================

const ID_VOLUNTARIO =
  '11111111-1111-4111-8111-111111111111';

const ID_USUARIO_ORG =
  '22222222-2222-4222-8222-222222222222';

const ID_ADMIN =
  '33333333-3333-4333-8333-333333333333';

const ID_ORGANIZACION =
  '44444444-4444-4444-8444-444444444444';

const ID_OPORTUNIDAD =
  '55555555-5555-4555-8555-555555555555';


const URL_LISTADO =
  '/api/organizaciones/institucionales';

const URL_DETALLE =
  `${URL_LISTADO}/${ID_ORGANIZACION}`;


const crearToken = (id, rol) =>

    generarTokenPrueba({

        id,

        rol

    });
const tokenVoluntario =
  crearToken(ID_VOLUNTARIO, 'VOLUNTARIO');

const tokenOrganizacion =
  crearToken(ID_USUARIO_ORG, 'ORGANIZACION');

const tokenAdmin =
  crearToken(ID_ADMIN, 'ADMIN');


// ======================================================
// ORGANIZACIÓN SIMULADA
// ======================================================

const organizacionBase = {

  id_organizacion:
    ID_ORGANIZACION,

  razon_social:
    'Organización Institucional Test',

  descripcion_institucional:
    'Descripción institucional de prueba',

  estado_verificacion:
    'VERIFICADA',

  foto_perfil_url:
    '/uploads/institucional/foto.jpg',

  portada_url:
    '/uploads/institucional/portada.jpg',

  email_institucional:
    'institucional@example.org',

  telefono_institucional:
    '+5493425551234',

  tiene_perfil_publico:
    true,

  slug:
    'organizacion-test',

  localidad:
    'Santa Fe',

  provincia:
    'Santa Fe',

  direccion:
    'Dirección institucional de prueba',

  latitud:
    '-31.6333',

  longitud:
    '-60.7000',

  es_aproximada:
    true,

  tipos_actividad: [
    {
      id_tipo_actividad: 1,
      nombre: 'Asistencia social',
    },
  ],

  reputacion_promedio:
    '4.5',

  reputacion_cantidad:
    2,

  reputacion_calificaciones: [
    {
      id_calificacion: 1,
      puntuacion: '5',
      comentario: 'Excelente experiencia',
      oportunidad_titulo: 'Actividad solidaria',
      creada_en: '2026-11-20T12:00:00Z',
    },
  ],

  oportunidades: [
    {
      id_oportunidad: ID_OPORTUNIDAD,
      titulo: 'Actividad solidaria',
    },
  ],

};


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const consultarListado = (token = tokenVoluntario) =>

  request(app)
    .get(URL_LISTADO)
    .set('Authorization', `Bearer ${token}`);


const consultarDetalle = (token = tokenVoluntario) =>

  request(app)
    .get(URL_DETALLE)
    .set('Authorization', `Bearer ${token}`);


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

  repository
    .listarOrganizacionesInstitucionales
    .mockResolvedValue([
      organizacionBase,
    ]);

  repository
    .obtenerFichaInstitucionalPorId
    .mockResolvedValue({
      ...organizacionBase,
    });

});


// ======================================================
// 1. LISTADO INSTITUCIONAL
// ======================================================

describe('Directorio institucional - listado', () => {

  test('PI-01: rechaza solicitudes sin autenticación', async () => {

    const response = await request(app)
      .get(URL_LISTADO);

    expect(response.status).toBe(401);

    expect(
      repository.listarOrganizacionesInstitucionales
    ).not.toHaveBeenCalled();

  });


  test('PI-02: rechaza el rol ORGANIZACION', async () => {

    const response =
      await consultarListado(tokenOrganizacion);

    expect(response.status).toBe(403);

    expect(
      repository.listarOrganizacionesInstitucionales
    ).not.toHaveBeenCalled();

  });


  test('PI-03: rechaza el rol ADMIN', async () => {

    const response =
      await consultarListado(tokenAdmin);

    expect(response.status).toBe(403);

    expect(
      repository.listarOrganizacionesInstitucionales
    ).not.toHaveBeenCalled();

  });


  test('PI-04: permite consultar el listado como voluntario', async () => {

    const response = await consultarListado();

    expect(response.status).toBe(200);

    expect(response.body.organizaciones)
      .toHaveLength(1);

    expect(
      response.body.organizaciones[0].id_organizacion
    ).toBe(ID_ORGANIZACION);

    expect(
      repository.listarOrganizacionesInstitucionales
    ).toHaveBeenCalledWith({

      nombre: null,
      ubicacion: null,
      idTipoActividad: null,

    });

  });


  test('PI-05: normaliza el filtro por razón social', async () => {

    const response = await consultarListado()
      .query({
        nombre: '  Organización Test  ',
      });

    expect(response.status).toBe(200);

    expect(
      repository.listarOrganizacionesInstitucionales
    ).toHaveBeenCalledWith({

      nombre: 'Organización Test',
      ubicacion: null,
      idTipoActividad: null,

    });

  });


  test('PI-06: normaliza el filtro por tipo de actividad', async () => {

    const response = await consultarListado()
      .query({
        id_tipo_actividad: '3',
      });

    expect(response.status).toBe(200);

    expect(
      repository.listarOrganizacionesInstitucionales
    ).toHaveBeenCalledWith({

      nombre: null,
      ubicacion: null,
      idTipoActividad: 3,

    });

  });


  test('PI-07: normaliza el filtro por ubicación', async () => {

    const response = await consultarListado()
      .query({
        ubicacion: '  Santa Fe, Santa Fe  ',
      });

    expect(response.status).toBe(200);

    expect(
      repository.listarOrganizacionesInstitucionales
    ).toHaveBeenCalledWith({

      nombre: null,
      ubicacion: 'Santa Fe, Santa Fe',
      idTipoActividad: null,

    });

  });


  test.each([

    'abc',
    '0',
    '-1',
    '1.5',

  ])(

    'PI-08: rechaza el tipo de actividad inválido %s',

    async idTipo => {

      const response = await consultarListado()
        .query({
          id_tipo_actividad: idTipo,
        });

      expect(response.status).toBe(400);

      expect(
        repository.listarOrganizacionesInstitucionales
      ).not.toHaveBeenCalled();

    }

  );


  test('PI-09: devuelve un listado vacío correctamente', async () => {

    repository
      .listarOrganizacionesInstitucionales
      .mockResolvedValueOnce([]);

    const response = await consultarListado();

    expect(response.status).toBe(200);

    expect(response.body.organizaciones)
      .toEqual([]);

  });


  test('PI-10: no expone contactos en el listado', async () => {

    const response = await consultarListado();

    expect(response.status).toBe(200);

    const organizacion =
      response.body.organizaciones[0];

    expect(organizacion)
      .not.toHaveProperty('email_institucional');

    expect(organizacion)
      .not.toHaveProperty('telefono_institucional');

    expect(organizacion)
      .not.toHaveProperty('email_contacto_publico');

    expect(organizacion)
      .not.toHaveProperty('telefono_contacto_publico');

    expect(organizacion)
      .not.toHaveProperty('direccion');

    expect(organizacion)
      .not.toHaveProperty('latitud');

    expect(organizacion)
      .not.toHaveProperty('longitud');

  });

});


// ======================================================
// 2. ACCESO AL DETALLE INSTITUCIONAL
// ======================================================

describe('Directorio institucional - acceso al detalle', () => {

  test('devuelve sitio externo autorizado independientemente de la publicación web', async () => {
    repository.obtenerFichaInstitucionalPorId.mockResolvedValueOnce({
      ...organizacionBase, sitio_web_externo: 'https://ejemplo.org/', tiene_perfil_publico: false, slug: null,
    });
    const response = await consultarDetalle();
    expect(response.status).toBe(200);
    expect(response.body.organizacion).toMatchObject({
      sitio_web_externo: 'https://ejemplo.org/', tiene_perfil_publico: false, slug: null,
    });
  });

  test('PI-11: rechaza detalle sin autenticación', async () => {

    const response = await request(app)
      .get(URL_DETALLE);

    expect(response.status).toBe(401);

    expect(
      repository.obtenerFichaInstitucionalPorId
    ).not.toHaveBeenCalled();

  });


  test('PI-12: rechaza detalle desde ORGANIZACION', async () => {

    const response =
      await consultarDetalle(tokenOrganizacion);

    expect(response.status).toBe(403);

    expect(
      repository.obtenerFichaInstitucionalPorId
    ).not.toHaveBeenCalled();

  });


  test('PI-13: rechaza detalle desde ADMIN', async () => {

    const response =
      await consultarDetalle(tokenAdmin);

    expect(response.status).toBe(403);

    expect(
      repository.obtenerFichaInstitucionalPorId
    ).not.toHaveBeenCalled();

  });


  test('PI-14: rechaza identificadores inválidos', async () => {

    const response = await request(app)

      .get(`${URL_LISTADO}/id-invalido`)

      .set(
        'Authorization',
        `Bearer ${tokenVoluntario}`
      );

    expect(response.status).toBe(400);

    expect(
      repository.obtenerFichaInstitucionalPorId
    ).not.toHaveBeenCalled();

  });


  test('PI-15: devuelve 404 si la organización no está disponible', async () => {

    repository
      .obtenerFichaInstitucionalPorId
      .mockResolvedValueOnce(null);

    const response = await consultarDetalle();

    expect(response.status).toBe(404);

    expect(response.body.error).toBe(
      'Organización no encontrada o no disponible'
    );

  });


  test('PI-16: consulta una ficha institucional correctamente', async () => {

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    expect(
      response.body.organizacion.id_organizacion
    ).toBe(ID_ORGANIZACION);

    expect(
      response.body.organizacion.estado_verificacion
    ).toBe('VERIFICADA');

    expect(
      repository.obtenerFichaInstitucionalPorId
    ).toHaveBeenCalledWith(ID_ORGANIZACION);

  });

});


// ======================================================
// 3. IDENTIDAD INSTITUCIONAL
// ======================================================

describe('Directorio institucional - identidad', () => {

  test('PI-17: prioriza la razón social institucional', async () => {

    repository
      .obtenerFichaInstitucionalPorId
      .mockResolvedValueOnce({

        ...organizacionBase,

        nombre_visible:
          'Nombre personalizado de la web',

      });

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const organizacion =
      response.body.organizacion;

    expect(organizacion.razon_social)
      .toBe(organizacionBase.razon_social);

    expect(organizacion.nombre_visible)
      .toBe(organizacionBase.razon_social);

  });


  test('PI-18: utiliza la descripción institucional', async () => {

    repository
      .obtenerFichaInstitucionalPorId
      .mockResolvedValueOnce({

        ...organizacionBase,

        descripcion_publica:
          'Descripción exclusiva de la web',

      });

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const organizacion =
      response.body.organizacion;

    expect(organizacion.descripcion_institucional)
      .toBe(organizacionBase.descripcion_institucional);

    expect(organizacion)
      .not.toHaveProperty('descripcion_publica');

  });


  test('PI-19: utiliza foto y portada institucionales', async () => {

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const organizacion =
      response.body.organizacion;

    expect(organizacion.foto_perfil_url)
      .toBe(organizacionBase.foto_perfil_url);

    expect(organizacion.portada_url)
      .toBe(organizacionBase.portada_url);

    expect(organizacion.logo.url)
      .toBe(organizacionBase.foto_perfil_url);

    expect(organizacion.portada.url)
      .toBe(organizacionBase.portada_url);

    expect(organizacion.imagenes).toEqual(

      expect.arrayContaining([

        expect.objectContaining({

          tipo: 'LOGO',
          url: organizacionBase.foto_perfil_url,

        }),

        expect.objectContaining({

          tipo: 'PORTADA',
          url: organizacionBase.portada_url,

        }),

      ])

    );

  });


  test('PI-20: no utiliza imágenes públicas como reemplazo', async () => {

    repository
      .obtenerFichaInstitucionalPorId
      .mockResolvedValueOnce({

        ...organizacionBase,

        foto_perfil_url: null,

        portada_url: null,

        logo_url: '/uploads/publico/logo.jpg',

        logo: {
          url: '/uploads/publico/logo.jpg',
        },

        portada: {
          url: '/uploads/publico/portada.jpg',
        },

        imagenes: [
          {
            tipo: 'LOGO',
            url: '/uploads/publico/logo.jpg',
          },
        ],

      });

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const organizacion =
      response.body.organizacion;

    expect(organizacion.foto_perfil_url)
      .toBeNull();

    expect(organizacion.portada_url)
      .toBeNull();

    expect(organizacion.logo)
      .toBeNull();

    expect(organizacion.portada)
      .toBeNull();

    expect(organizacion.imagenes)
      .toEqual([]);

  });

});


// ======================================================
// 4. CONTACTOS INSTITUCIONALES
// ======================================================

describe('Directorio institucional - contactos', () => {

  test('PI-21: devuelve contactos autorizados por el repositorio', async () => {

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const organizacion =
      response.body.organizacion;

    expect(organizacion.email_institucional)
      .toBe(organizacionBase.email_institucional);

    expect(organizacion.telefono_institucional)
      .toBe(organizacionBase.telefono_institucional);

  });


  test('PI-22: conserva contactos no autorizados como nulos', async () => {

    repository
      .obtenerFichaInstitucionalPorId
      .mockResolvedValueOnce({

        ...organizacionBase,

        email_institucional: null,

        telefono_institucional: null,

      });

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const organizacion =
      response.body.organizacion;

    expect(organizacion.email_institucional)
      .toBeNull();

    expect(organizacion.telefono_institucional)
      .toBeNull();

  });


  test('PI-23: no utiliza contactos públicos como reemplazo', async () => {

    repository
      .obtenerFichaInstitucionalPorId
      .mockResolvedValueOnce({

        ...organizacionBase,

        email_institucional: null,

        telefono_institucional: null,

        email_contacto_publico:
          'publico@example.org',

        telefono_contacto_publico:
          '+5493425555678',

      });

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const organizacion =
      response.body.organizacion;

    expect(organizacion.email_institucional)
      .toBeNull();

    expect(organizacion.telefono_institucional)
      .toBeNull();

    expect(organizacion)
      .not.toHaveProperty('email_contacto_publico');

    expect(organizacion)
      .not.toHaveProperty('telefono_contacto_publico');

  });

});


// ======================================================
// 5. PRIVACIDAD DE UBICACIONES
// ======================================================

describe('Directorio institucional - ubicaciones', () => {

  test('PI-24: protege las ubicaciones aproximadas', async () => {

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    expect(
      response.body.organizacion.ubicacion_institucional
    ).toEqual({

      localidad: 'Santa Fe',

      provincia: 'Santa Fe',

      direccion: null,

      es_aproximada: true,

      latitud: null,

      longitud: null,

      mapa_disponible: false,

    });

  });


  test('PI-25: muestra la ubicación exacta autorizada', async () => {

    repository
      .obtenerFichaInstitucionalPorId
      .mockResolvedValueOnce({

        ...organizacionBase,

        es_aproximada: false,

      });

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    expect(
      response.body.organizacion.ubicacion_institucional
    ).toEqual({

      localidad: 'Santa Fe',

      provincia: 'Santa Fe',

      direccion:
        organizacionBase.direccion,

      es_aproximada: false,

      latitud: -31.6333,

      longitud: -60.7,

      mapa_disponible: true,

    });

  });


  test('PI-25.B: protege la ubicación cuando la precisión es desconocida', async () => {

    repository
      .obtenerFichaInstitucionalPorId
      .mockResolvedValueOnce({

        ...organizacionBase,

        es_aproximada: null,

      });

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const ubicacion =
      response.body.organizacion.ubicacion_institucional;

    expect(ubicacion.direccion).toBeNull();

    expect(ubicacion.latitud).toBeNull();

    expect(ubicacion.longitud).toBeNull();

    expect(ubicacion.mapa_disponible).toBe(false);

  });

});


// ======================================================
// 6. PERFIL WEB, REPUTACIÓN Y OPORTUNIDADES
// ======================================================

describe('Directorio institucional - información complementaria', () => {

  test('PI-26: conserva el enlace al perfil público publicado', async () => {

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const organizacion =
      response.body.organizacion;

    expect(organizacion.tiene_perfil_publico)
      .toBe(true);

    expect(organizacion.slug)
      .toBe(organizacionBase.slug);

  });


  test('PI-27: permite consultar organizaciones sin perfil web', async () => {

    repository
      .obtenerFichaInstitucionalPorId
      .mockResolvedValueOnce({

        ...organizacionBase,

        tiene_perfil_publico: false,

        slug: null,

      });

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    expect(
      response.body.organizacion.tiene_perfil_publico
    ).toBe(false);

    expect(
      response.body.organizacion.slug
    ).toBeNull();

  });


  test('PI-28: devuelve la reputación institucional normalizada', async () => {

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    const reputacion =
      response.body.organizacion.reputacion;

    expect(reputacion.promedio)
      .toBe(4.5);

    expect(reputacion.cantidad)
      .toBe(2);

    expect(reputacion.calificaciones[0].puntuacion)
      .toBe(5);

    expect(reputacion.calificaciones[0].comentario)
      .toBe('Excelente experiencia');

  });


  test('PI-29: devuelve las oportunidades seleccionadas por el repositorio', async () => {

    const response = await consultarDetalle();

    expect(response.status).toBe(200);

    expect(
      response.body.organizacion.oportunidades
    ).toEqual(
      organizacionBase.oportunidades
    );

  });

});
