// Esta suite verifica el contrato legado con repositorios simulados.
// La integracion versionada se valida por separado contra PostgreSQL real.
process.env.MF046A_INTEGRACION = 'false';
process.env.MF046A_ACTIVAR_BASE_LOCAL = 'false';

const {
  configurarAutenticacionPruebas,
  generarTokenPrueba,
  consultarSesionPrueba,
  configurarRepositorioSesionPruebas
} = require('./helpers/sessionTestHelper');

configurarAutenticacionPruebas();

const request = require('supertest');
//===============
// MOCK DE BASE DE DATOS
// ======================================================

jest.mock(
  '../src/config/db',
  () => ({
    query: jest.fn(),
  })
);
jest.mock(
  '../src/repositories/sessionRepository',
  () => ({
    consultarEstadoAutenticacion: jest.fn(),
  })
);

const sessionRepository =
  require('../src/repositories/sessionRepository');

// ======================================================
// MOCK DE REPOSITORIO DE PERFILES
// ======================================================

jest.mock(
  '../src/repositories/perfilPublicoRepository',
  () => ({

    listarOrganizacionesPublicas:
      jest.fn(),

    obtenerPerfilPropio:
      jest.fn(),

    obtenerPerfilPublicoPorSlug:
      jest.fn(),

    obtenerFichaInstitucionalPorId:
      jest.fn(),

    publicarPerfilPropio:
      jest.fn(),

    retirarPerfilPropio:
      jest.fn(),

    actualizarPerfilPropio:
      jest.fn(),

  })
);

const pool =
  require('../src/config/db');

const perfilPublicoRepository =
  require('../src/repositories/perfilPublicoRepository');

const app =
  require('../src/index');


// ======================================================
// TOKENS DE PRUEBA
// ======================================================

const ID_USUARIO_ORGANIZACION =
  '11111111-1111-4111-8111-111111111111';

const ID_USUARIO_VOLUNTARIO =
  '22222222-2222-4222-8222-222222222222';


const tokenOrganizacion =
  generarTokenPrueba({
    id: ID_USUARIO_ORGANIZACION,
    rol: 'ORGANIZACION',
  });


const tokenVoluntario =
  generarTokenPrueba({
    id: ID_USUARIO_VOLUNTARIO,
    rol: 'VOLUNTARIO',
  });

// ======================================================
// CONFIGURACIÓN GENERAL
// ======================================================

beforeEach(() => {

  jest.resetAllMocks();
  configurarRepositorioSesionPruebas(
  sessionRepository
);

});
// ======================================================
// GET /api/public/organizaciones
// ======================================================

describe(
  'GET /api/public/organizaciones',
  () => {

    test(
      'permite consultar el directorio sin JWT y expone solo datos públicos',
      async () => {

        perfilPublicoRepository
          .listarOrganizacionesPublicas
          .mockResolvedValue([
            {
              nombre_visible:
                'Fundación Prueba',

              slug:
                'fundacion-prueba',

              descripcion_publica:
                'Descripción pública',

              localidad:
                'Santa Fe',

              provincia:
                'Santa Fe',

              tipos_actividad:
                [
                  'Asistencia social'
                ],

              imagen_url:
                null,

              imagen_texto_alternativo:
                null,

              // Dato interno simulado.
              // No debe aparecer en la API.
              // Identificador público utilizado para consultar
// la ficha institucional de la organización.
id_organizacion:
  '11111111-1111-4111-8111-111111111111'
            }
          ]);


        const response =
          await request(app)
            .get(
              '/api/public/organizaciones'
            );


        expect(
          response.status
        ).toBe(200);


        expect(
          response.body.organizaciones
        ).toHaveLength(1);


        expect(
          response.body.organizaciones[0]
            .nombre_visible
        ).toBe(
          'Fundación Prueba'
        );


      expect(
  response.body.organizaciones[0]
    .id_organizacion
).toBe(
  '11111111-1111-4111-8111-111111111111'
);

      }
    );


    test(
      'rechaza un tipo de actividad con formato inválido',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/public/organizaciones?id_tipo_actividad=abc'
            );


        expect(
          response.status
        ).toBe(400);


        expect(
          perfilPublicoRepository
            .listarOrganizacionesPublicas
        ).not.toHaveBeenCalled();

      }
    );

  }
);


// ======================================================
// GET /api/organizaciones/mi-perfil
// ======================================================

describe(
  'GET /api/organizaciones/mi-perfil',
  () => {

    test(
      'rechaza la consulta sin JWT',
      async () => {

        const response =
          await request(app)
            .get(
              '/api/organizaciones/mi-perfil'
            );


        expect(
          response.status
        ).toBe(401);


        expect(
          perfilPublicoRepository
            .obtenerPerfilPropio
        ).not.toHaveBeenCalled();

      }
    );


    test(
      'rechaza a un usuario VOLUNTARIO',
      async () => {

    


        const response =
          await request(app)
            .get(
              '/api/organizaciones/mi-perfil'
            )
            .set(
              'Authorization',
              `Bearer ${tokenVoluntario}`
            );


        expect(
          response.status
        ).toBe(403);


        expect(
          perfilPublicoRepository
            .obtenerPerfilPropio
        ).not.toHaveBeenCalled();

      }
    );


    test(
      'obtiene el perfil usando la organización asociada al JWT',
      async () => {

      pool.query.mockResolvedValueOnce({
  rows: [
    {
      id_organizacion: 'organizacion-test',
      estado_verificacion: 'VERIFICADA',
    },
  ],
});


        perfilPublicoRepository
          .obtenerPerfilPropio
          .mockResolvedValue({
            organizacion: {
              razon_social:
                'Asociación',

              estado_verificacion:
                'VERIFICADA'
            },

            perfil:
              null
          });


        const response =
          await request(app)
            .get(
              '/api/organizaciones/mi-perfil'
            )
            .set(
              'Authorization',
              `Bearer ${tokenOrganizacion}`
            );


        expect(
          response.status
        ).toBe(200);


        expect(
          perfilPublicoRepository
            .obtenerPerfilPropio
        ).toHaveBeenCalledWith(
          'organizacion-test'
        );


        expect(
          response.body.perfil
        ).toBeNull();

      }
    );

  }
);

// ======================================================
// MODERACIÓN DESDE LA PERSPECTIVA DEL PROPIETARIO
// MEJORAS UI/UX - ACTIVIDAD 4.10
// ======================================================

describe('Actividad 4.10 - Consulta privada de perfiles moderados', () => {

  const ID_ORGANIZACION =
    '11111111-1111-4111-8111-111111111111';

  const ID_PERFIL =
    '33333333-3333-4333-8333-333333333333';

  const MOTIVO =
    'Información institucional incorrecta';

  const FECHA_OCULTAMIENTO =
    '2026-12-04T12:00:00.000Z';

  const perfilOculto = {
    id_perfil_publico: ID_PERFIL,
    nombre_visible: 'Organización de prueba',
    slug: 'organizacion-prueba',
    estado_publicacion: 'OCULTO',
    motivo_ocultamiento: MOTIVO,
    ocultado_en: FECHA_OCULTAMIENTO,
  };


const simularOrganizacionAutenticada = () => {

  pool.query.mockResolvedValueOnce({
    rows: [
      {
        id_organizacion: ID_ORGANIZACION,
        estado_verificacion: 'VERIFICADA',
      },
    ],
  });

};


  const simularPerfil = perfil => {

    perfilPublicoRepository.obtenerPerfilPropio
      .mockResolvedValue({

        organizacion: {
          razon_social: 'Organización de prueba',
          estado_verificacion: 'VERIFICADA',
        },

        perfil,

      });

  };


  const consultarPerfilPropio = () =>

    request(app)

      .get('/api/organizaciones/mi-perfil')

      .set(
        'Authorization',
        `Bearer ${tokenOrganizacion}`
      );


  // ====================================================
  // CONSULTAR MOTIVO DE OCULTAMIENTO
  // ====================================================

  test('devuelve el motivo de ocultamiento al propietario autenticado', async () => {

    simularOrganizacionAutenticada();

    simularPerfil(perfilOculto);

    const response =
      await consultarPerfilPropio();

    expect(response.status).toBe(200);

    expect(response.body.perfil)
      .toMatchObject({
        id_perfil_publico: ID_PERFIL,
        estado_publicacion: 'OCULTO',
        motivo_ocultamiento: MOTIVO,
        ocultado_en: FECHA_OCULTAMIENTO,
      });

    expect(
      perfilPublicoRepository.obtenerPerfilPropio
    ).toHaveBeenCalledWith(
      ID_ORGANIZACION
    );

  });


  test.each([
    'PUBLICADO',
    'NO_PUBLICADO',
  ])(
    'devuelve el perfil rehabilitado en estado %s sin motivo activo',
    async estado => {

      simularOrganizacionAutenticada();

      simularPerfil({
        ...perfilOculto,
        estado_publicacion: estado,
        motivo_ocultamiento: null,
        ocultado_en: null,
      });

      const response =
        await consultarPerfilPropio();

      expect(response.status).toBe(200);

      expect(
        response.body.perfil.estado_publicacion
      ).toBe(estado);

      expect(
        response.body.perfil.motivo_ocultamiento
      ).toBeNull();

      expect(
        response.body.perfil.ocultado_en
      ).toBeNull();

    }
  );


  // ====================================================
  // SEGURIDAD DE LA CONSULTA PRIVADA
  // ====================================================

  test('no permite consultar motivos privados sin autenticación', async () => {

    const response = await request(app)

      .get('/api/organizaciones/mi-perfil');

    expect(response.status).toBe(401);

    expect(
      response.body.perfil
    ).toBeUndefined();

    expect(
      perfilPublicoRepository.obtenerPerfilPropio
    ).not.toHaveBeenCalled();

  });


  test('una cuenta bloqueada no puede consultar su perfil privado', async () => {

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
        estado_cuenta: 'BLOQUEADA',
      };

    }
  );
    const response =
      await consultarPerfilPropio();

    expect(response.status).toBe(403);

    expect(
      perfilPublicoRepository.obtenerPerfilPropio
    ).not.toHaveBeenCalled();

  });


  test('utiliza la organización autenticada e ignora identificadores externos', async () => {

    simularOrganizacionAutenticada();

    simularPerfil(perfilOculto);

    const response = await request(app)

      .get(
        '/api/organizaciones/mi-perfil?id_organizacion=otra-organizacion'
      )

      .set(
        'Authorization',
        `Bearer ${tokenOrganizacion}`
      );

    expect(response.status).toBe(200);

    expect(
      perfilPublicoRepository.obtenerPerfilPropio
    ).toHaveBeenCalledWith(
      ID_ORGANIZACION
    );

  });

});
// ======================================================
// RESTRICCIONES HTTP DE PERFILES MODERADOS
// MEJORAS UI/UX - ACTIVIDAD 4.10
// ======================================================

describe('Actividad 4.10 - Restricciones HTTP de perfiles moderados', () => {

  const ID_ORGANIZACION =
    '11111111-1111-4111-8111-111111111111';

  const ID_PERFIL =
    '33333333-3333-4333-8333-333333333333';

  const SLUG =
    'organizacion-prueba';

  const MOTIVO =
    'Información institucional incorrecta';

  const perfilOculto = {
    id_perfil_publico: ID_PERFIL,
    nombre_visible: 'Organización de prueba',
    descripcion_publica: 'Descripción institucional',
    slug: SLUG,
    estado_publicacion: 'OCULTO',
    motivo_ocultamiento: MOTIVO,
    ocultado_en: '2026-12-04T12:00:00.000Z',
  };


  // ====================================================
  // SIMULAR ORGANIZACIÓN AUTENTICADA
  // ====================================================

const simularOrganizacionAutenticada = () => {

  pool.query.mockResolvedValueOnce({
    rows: [
      {
        id_organizacion: ID_ORGANIZACION,
        estado_verificacion: 'VERIFICADA',
      },
    ],
  });

};


  // ====================================================
  // SIMULAR PERFIL OCULTO
  // ====================================================

  const simularPerfilOculto = () => {

    perfilPublicoRepository.obtenerPerfilPropio
      .mockResolvedValue({

        organizacion: {
          razon_social: 'Organización de prueba',
          estado_verificacion: 'VERIFICADA',
        },

        perfil: perfilOculto,

      });

  };


  // ====================================================
  // HTTP-01
  // IMPEDIR LA AUTOPUBLICACIÓN
  // ====================================================

  test('HTTP-01 - impide publicar un perfil ocultado administrativamente', async () => {

    simularOrganizacionAutenticada();

    simularPerfilOculto();

    const response = await request(app)

      .patch(
        '/api/organizaciones/mi-perfil/publicar'
      )

      .set(
        'Authorization',
        `Bearer ${tokenOrganizacion}`
      )

      .send({});

    expect(response.status).toBe(409);

    expect(response.body.error)
      .toBeDefined();

    expect(
      perfilPublicoRepository.obtenerPerfilPropio
    ).toHaveBeenCalledWith(
      ID_ORGANIZACION
    );

    expect(
      perfilPublicoRepository.publicarPerfilPropio
    ).not.toHaveBeenCalled();

  });


  // ====================================================
  // HTTP-02
  // IMPEDIR LA RETIRADA DE UN PERFIL OCULTO
  // ====================================================

  test('HTTP-02 - impide retirar un perfil ocultado administrativamente', async () => {

    simularOrganizacionAutenticada();

    simularPerfilOculto();

    const response = await request(app)

      .patch(
        '/api/organizaciones/mi-perfil/retirar'
      )

      .set(
        'Authorization',
        `Bearer ${tokenOrganizacion}`
      )

      .send({});

    expect(response.status).toBe(409);

    expect(response.body.error)
      .toBeDefined();

    expect(
      perfilPublicoRepository.retirarPerfilPropio
    ).not.toHaveBeenCalled();

  });


  // ====================================================
  // HTTP-03
  // PERMITIR LA EDICIÓN DEL PERFIL OCULTO
  // ====================================================

  test('HTTP-03 - permite editar un perfil oculto sin cambiar su estado', async () => {

    simularOrganizacionAutenticada();

    simularPerfilOculto();

    const perfilActualizado = {

      ...perfilOculto,

      nombre_visible:
        'Organización corregida',

      descripcion_publica:
        'Descripción institucional corregida',

    };

    perfilPublicoRepository.actualizarPerfilPropio
      .mockResolvedValue(
        perfilActualizado
      );

    const response = await request(app)

      .patch(
        '/api/organizaciones/mi-perfil'
      )

      .set(
        'Authorization',
        `Bearer ${tokenOrganizacion}`
      )

      .send({

        nombreVisible:
          'Organización corregida',

        descripcionPublica:
          'Descripción institucional corregida',

        emailContactoPublico:
          'organizacion@example.com',

        telefonoContactoPublico:
          '',

        sitioWebUrl:
          '',

        redesSociales: {},

        horarioAtencion: {},

      });

    expect(response.status).toBe(200);

    expect(response.body.perfil)
      .toMatchObject({

        id_perfil_publico: ID_PERFIL,

        nombre_visible:
          'Organización corregida',

        estado_publicacion:
          'OCULTO',

      });

    expect(
      perfilPublicoRepository.actualizarPerfilPropio
    ).toHaveBeenCalledWith(

      ID_ORGANIZACION,

      expect.objectContaining({

        nombreVisible:
          'Organización corregida',

        descripcionPublica:
          'Descripción institucional corregida',

      })

    );

    expect(
      perfilPublicoRepository.publicarPerfilPropio
    ).not.toHaveBeenCalled();

    expect(
      perfilPublicoRepository.retirarPerfilPropio
    ).not.toHaveBeenCalled();

  });


  // ====================================================
  // HTTP-04
  // IMPEDIR EL ACCESO PÚBLICO A UN PERFIL OCULTO
  // ====================================================

  test('HTTP-04 - devuelve 404 al consultar un perfil oculto mediante su slug', async () => {

    // El repositorio público no devuelve perfiles
    // cuyo estado sea diferente de PUBLICADO.

    perfilPublicoRepository.obtenerPerfilPublicoPorSlug
      .mockResolvedValue(null);

    const response = await request(app)

      .get(
        `/api/public/organizaciones/${SLUG}`
      );

    expect(response.status).toBe(404);

    expect(
      perfilPublicoRepository.obtenerPerfilPublicoPorSlug
    ).toHaveBeenCalledWith(SLUG);

    expect(
      JSON.stringify(response.body)
    ).not.toContain(MOTIVO);

    expect(response.body)
      .not.toHaveProperty('motivo_ocultamiento');

    expect(response.body)
      .not.toHaveProperty('ocultado_en');

  });


  // ====================================================
  // HTTP-05
  // CONSERVAR EL ACCESO A PERFILES PUBLICADOS
  // ====================================================

  test('HTTP-05 - permite consultar un perfil publicado sin exponer datos administrativos', async () => {

    const perfilPublicado = {

      nombre_visible:
        'Organización de prueba',

      descripcion_publica:
        'Descripción institucional',

      slug: SLUG,

      email_contacto_publico:
        'organizacion@example.com',

      telefono_contacto_publico:
        null,

      sitio_web_url:
        null,

      redes_sociales: {},

      horario_atencion: {},

      ubicacion_aproximada:
        null,

      plantilla: {
        codigo: 'clasica',
        nombre: 'Clásica',
        version: 1,
      },

      tipos_actividad: [],

      imagenes: [],

      secciones: [],

      oportunidades: [],

      publicado_en:
        '2026-12-01T12:00:00.000Z',

    };

    perfilPublicoRepository.obtenerPerfilPublicoPorSlug
      .mockResolvedValue(
        perfilPublicado
      );

    const response = await request(app)

      .get(
        `/api/public/organizaciones/${SLUG}`
      );

    expect(response.status).toBe(200);

    expect(
      perfilPublicoRepository.obtenerPerfilPublicoPorSlug
    ).toHaveBeenCalledWith(SLUG);

    expect(
      JSON.stringify(response.body)
    ).toContain(SLUG);

    const contenido =
      JSON.stringify(response.body);

    expect(contenido)
      .not.toContain('motivo_ocultamiento');

    expect(contenido)
      .not.toContain('ocultado_en');

    expect(contenido)
      .not.toContain('ocultado_por');

    expect(contenido)
      .not.toContain('estado_publicacion_anterior');

    expect(contenido)
      .not.toContain(MOTIVO);

  });

});

// MF-04.4.1 - Respuesta indistinguible de una organización no disponible.
test('MF044-M04 - ficha pública no disponible devuelve 404 sin datos administrativos', async () => {
  const id = '11111111-1111-4111-8111-111111111111';
  perfilPublicoRepository.obtenerFichaInstitucionalPorId.mockResolvedValue(null);
  const respuesta = await request(app).get(`/api/public/organizaciones/id/${id}`);
  expect(respuesta.status).toBe(404);
  expect(respuesta.body).toEqual({ error: 'Organización no encontrada o no disponible' });
  expect(perfilPublicoRepository.obtenerFichaInstitucionalPorId).toHaveBeenCalledWith(id);
  expect(perfilPublicoRepository.obtenerPerfilPublicoPorSlug).not.toHaveBeenCalled();
});

test.each([false,true,null])('ficha por ID protege dirección institucional aproximada (%s)', async es_aproximada => {
  const id = '11111111-1111-4111-8111-111111111111';
  perfilPublicoRepository.obtenerFichaInstitucionalPorId.mockResolvedValue({id_organizacion:id, nombre_visible:'Organización prueba', tiene_perfil_publico:false, direccion:' Calle 123 ', localidad:'Santa Fe', provincia:'Santa Fe', latitud:-31.6, longitud:-60.7, es_aproximada});
  const res = await request(app).get(`/api/public/organizaciones/id/${id}`);
  expect(res.status).toBe(200);
  const loc = res.body.organizacion.ubicacion_institucional;
  expect(loc.direccion).toBe(es_aproximada === false ? 'Calle 123' : null);
  expect(loc.mapa_disponible).toBe(es_aproximada === false);
  if (es_aproximada !== false) expect(JSON.stringify(res.body)).not.toContain('Calle 123');
});

test('MF045 directorio destacado propaga el modo sin cambiar contrato público', async () => {
  perfilPublicoRepository.listarOrganizacionesPublicas.mockResolvedValueOnce([{id_organizacion:'24562fb1-604c-4294-95a4-38211c5007ce',nombre_visible:'Cruz azul',tiene_perfil_publico:false,slug:null}]);
  const response = await request(app).get('/api/public/organizaciones?destacadas=true');
  expect(response.status).toBe(200);
  expect(perfilPublicoRepository.listarOrganizacionesPublicas).toHaveBeenLastCalledWith(expect.objectContaining({destacadas:true}));
  expect(response.body.organizaciones[0]).toMatchObject({nombre_visible:'Cruz azul',tiene_perfil_publico:false,slug:null});
});


test.each(['nombre_desc','disponibilidad'])('MF045B acepta orden %s con los filtros existentes', async orden => {
  perfilPublicoRepository.listarOrganizacionesPublicas.mockResolvedValueOnce([]);
  const res=await request(app).get(`/api/public/organizaciones?nombre=Ayuda&id_tipo_actividad=2&id_tipo_actividad=3&ubicacion=Santa+Fe&orden=${orden}`);
  expect(res.status).toBe(200);
  expect(perfilPublicoRepository.listarOrganizacionesPublicas).toHaveBeenLastCalledWith({nombre:'Ayuda',idTipoActividad:[2,3],ubicacion:'Santa Fe',orden});
});
test.each(['arbitrario','nombre_desc;DROP TABLE organizacion'])('MF045B rechaza orden inválido %s', async orden => {
  perfilPublicoRepository.listarOrganizacionesPublicas.mockClear();
  const res=await request(app).get('/api/public/organizaciones?orden='+encodeURIComponent(orden));
  expect(res.status).toBe(400);
  expect(perfilPublicoRepository.listarOrganizacionesPublicas).not.toHaveBeenCalled();
});
