jest.mock(
  '../src/config/db',
  () => ({
    query: jest.fn(),
  })
);

const pool =
  require('../src/config/db');

const perfilPublicoRepository =
  require(
    '../src/repositories/perfilPublicoRepository'
  );

beforeEach(() => {
  jest.clearAllMocks();
});

describe(
  'perfilPublicoRepository.listarOrganizacionesPublicas',
  () => {

    test(
      'permite filtrar por localidad y provincia combinadas',
      async () => {

        pool.query.mockResolvedValue({
          rows: [],
        });

        await perfilPublicoRepository
          .listarOrganizacionesPublicas({
            ubicacion:
              'Santa Fe, Santa Fe',
          });

        expect(
          pool.query
        ).toHaveBeenCalledTimes(1);

        const [
          query,
          valores,
        ] = pool.query.mock.calls[0];

        expect(
          query
        ).toContain(
          'CONCAT_WS'
        );

        expect(
          valores
        ).toContain(
          '%Santa Fe, Santa Fe%'
        );
      }
    );

  }
);
// ======================================================
// DISPONIBILIDAD DEL PERFIL PÚBLICO
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

describe('Actividad 4.8 - Disponibilidad pública', () => {

  test('el directorio exige organizaciones activas y verificadas', async () => {

    pool.query.mockResolvedValue({
      rows: [],
    });

    await perfilPublicoRepository
      .listarOrganizacionesPublicas();

    expect(pool.query)
      .toHaveBeenCalledTimes(1);

    const [consulta] =
      pool.query.mock.calls[0];

    const sql = consulta
      .replace(/\s+/g, ' ')
      .trim();

    expect(sql).toContain(
      "WHERE u.estado_cuenta = 'ACTIVA'"
    );

    expect(sql).toContain(
      "o.estado_verificacion = 'VERIFICADA'"
    );

  });


  test('el perfil por slug requiere publicación, verificación y cuenta activa', async () => {

    pool.query.mockResolvedValue({
      rows: [],
    });

    const resultado = await perfilPublicoRepository
      .obtenerPerfilPublicoPorSlug(
        'organizacion-prueba'
      );

    expect(resultado).toBeNull();

    expect(pool.query)
      .toHaveBeenCalledTimes(1);

    const [sql, parametros] =
      pool.query.mock.calls[0];

    expect(sql).toContain(
      "p.estado_publicacion = 'PUBLICADO'"
    );

    expect(sql).toContain(
      "o.estado_verificacion = 'VERIFICADA'"
    );

    expect(sql).toContain(
      "u.estado_cuenta = 'ACTIVA'"
    );

    expect(parametros).toEqual([
      'organizacion-prueba',
    ]);

  });

});
// ======================================================
// PRIVACIDAD Y MODERACIÓN DE PERFILES PÚBLICOS
// MEJORAS UI/UX - ACTIVIDAD 4.10
// ======================================================

describe('Actividad 4.10 - Privacidad y moderación del perfil público', () => {

  const ID_ORGANIZACION =
    '11111111-1111-4111-8111-111111111111';

  const ID_PERFIL =
    '33333333-3333-4333-8333-333333333333';

  const MOTIVO =
    'Información institucional incorrecta';

  const FECHA_OCULTAMIENTO =
    '2026-12-04T12:00:00.000Z';

  const organizacionBase = {
    razon_social: 'Organización de prueba',
    estado_verificacion: 'VERIFICADA',
    id_ubicacion: null,
  };

  const perfilBase = {
    id_perfil_publico: ID_PERFIL,
    id_organizacion: ID_ORGANIZACION,
    nombre_visible: 'Organización de prueba',
    descripcion_publica: 'Descripción institucional',
    slug: 'organizacion-prueba',
    plantilla_codigo: 'clasica',
    plantilla_nombre: 'Clásica',
    plantilla_version: 1,
  };


  // ====================================================
  // SIMULAR CONSULTA DEL PERFIL PROPIO
  // ====================================================

  const simularPerfilPropio = perfil => {

    pool.query.mockReset();

    pool.query

      .mockResolvedValueOnce({
        rows: [organizacionBase],
      })

      .mockResolvedValueOnce({
        rows: [perfil],
      })

      // Tipos de actividad
      .mockResolvedValueOnce({
        rows: [],
      })

      // Imágenes
      .mockResolvedValueOnce({
        rows: [],
      })

      // Secciones
      .mockResolvedValueOnce({
        rows: [],
      });

  };


  // ====================================================
  // CONSULTA PRIVADA DEL MOTIVO
  // ====================================================

  test('permite al propietario consultar el motivo de ocultamiento', async () => {

    simularPerfilPropio({
      ...perfilBase,
      estado_publicacion: 'OCULTO',
      motivo_ocultamiento: MOTIVO,
      ocultado_en: FECHA_OCULTAMIENTO,
    });

    const resultado =
      await perfilPublicoRepository.obtenerPerfilPropio(
        ID_ORGANIZACION
      );

    expect(resultado.perfil.estado_publicacion)
      .toBe('OCULTO');

    expect(resultado.perfil.motivo_ocultamiento)
      .toBe(MOTIVO);

    expect(resultado.perfil.ocultado_en)
      .toBe(FECHA_OCULTAMIENTO);

    expect(pool.query)
      .toHaveBeenNthCalledWith(
        2,
        expect.stringContaining(
          'p.motivo_ocultamiento'
        ),
        [ID_ORGANIZACION]
      );

  });


  test.each([
    'PUBLICADO',
    'NO_PUBLICADO',
    'BORRADOR',
  ])(
    'no devuelve datos de ocultamiento cuando el perfil está %s',
    async estado => {

      simularPerfilPropio({
        ...perfilBase,
        estado_publicacion: estado,

        // Datos residuales simulados.
        motivo_ocultamiento: MOTIVO,
        ocultado_en: FECHA_OCULTAMIENTO,
      });

      const resultado =
        await perfilPublicoRepository.obtenerPerfilPropio(
          ID_ORGANIZACION
        );

      expect(resultado.perfil.estado_publicacion)
        .toBe(estado);

      expect(resultado.perfil.motivo_ocultamiento)
        .toBeNull();

      expect(resultado.perfil.ocultado_en)
        .toBeNull();

    }
  );


  // ====================================================
  // PRIVACIDAD DEL PERFIL PÚBLICO
  // ====================================================

  test('no expone datos administrativos al consultar el perfil público', async () => {

    pool.query.mockReset();

    pool.query

      .mockResolvedValueOnce({
        rows: [
          {
            ...perfilBase,
            estado_publicacion: 'PUBLICADO',

            // Datos internos simulados.
            motivo_ocultamiento: MOTIVO,
            ocultado_en: FECHA_OCULTAMIENTO,
            ocultado_por: 'administrador-test',
            estado_publicacion_anterior: 'PUBLICADO',
          },
        ],
      })

      // Tipos de actividad, imágenes, secciones
      // y oportunidades.
      .mockResolvedValue({
        rows: [],
      });

    const resultado =
      await perfilPublicoRepository.obtenerPerfilPublicoPorSlug(
        'organizacion-prueba'
      );

    expect(resultado.nombre_visible)
      .toBe(perfilBase.nombre_visible);

    expect(resultado)
      .not.toHaveProperty('motivo_ocultamiento');

    expect(resultado)
      .not.toHaveProperty('ocultado_en');

    expect(resultado)
      .not.toHaveProperty('ocultado_por');

    expect(resultado)
      .not.toHaveProperty(
        'estado_publicacion_anterior'
      );

    const [sql] =
      pool.query.mock.calls[0];

    expect(sql)
      .not.toContain('motivo_ocultamiento');

    expect(sql)
      .not.toContain('ocultado_en');

    expect(sql)
      .not.toContain('ocultado_por');

  });


  // ====================================================
  // DIRECTORIO INSTITUCIONAL
  // ====================================================

  test('el directorio conserva organizaciones sin perfil publicado y no consulta motivos administrativos', async () => {

    pool.query.mockReset();

    const organizacion = {
      id_organizacion: ID_ORGANIZACION,
      nombre_visible: 'Organización de prueba',
      tiene_perfil_publico: false,
      slug: null,
    };

    pool.query.mockResolvedValue({
      rows: [organizacion],
    });

    const resultado =
      await perfilPublicoRepository.listarOrganizacionesPublicas();

    expect(resultado).toEqual([
      organizacion,
    ]);

    const [consulta] =
      pool.query.mock.calls[0];

    const sql = consulta
      .replace(/\s+/g, ' ')
      .trim();

    expect(sql).toMatch(
      /LEFT JOIN perfil_publico_organizacion p/
    );

    expect(sql).toContain(
      "p.estado_publicacion = 'PUBLICADO'"
    );

    expect(sql)
      .not.toContain('motivo_ocultamiento');

    expect(sql)
      .not.toContain('ocultado_en');

    expect(sql)
      .not.toContain('ocultado_por');

  });


  test('la ficha institucional no consulta información de moderación', async () => {

    pool.query.mockReset();

    pool.query

      .mockResolvedValueOnce({
        rows: [
          {
            id_organizacion: ID_ORGANIZACION,
            razon_social: 'Organización de prueba',
            tiene_perfil_publico: false,
            slug: null,
          },
        ],
      })

      .mockResolvedValueOnce({
        rows: [],
      });

    const resultado =
      await perfilPublicoRepository.obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    expect(resultado.id_organizacion)
      .toBe(ID_ORGANIZACION);

    expect(resultado.tiene_perfil_publico)
      .toBe(false);

    expect(resultado.slug)
      .toBeNull();

    expect(resultado)
      .not.toHaveProperty('motivo_ocultamiento');

    const [consulta] =
      pool.query.mock.calls[0];

    const sql = consulta
      .replace(/\s+/g, ' ')
      .trim();

    expect(sql).toMatch(
      /LEFT JOIN perfil_publico_organizacion p/
    );

    expect(sql).toContain(
      "p.estado_publicacion = 'PUBLICADO'"
    );

    expect(sql)
      .not.toContain('motivo_ocultamiento');

    expect(sql)
      .not.toContain('ocultado_por');

    expect(sql)
      .not.toContain('ocultado_en');

  });


  // ====================================================
  // EDICIÓN DE PERFILES OCULTOS
  // ====================================================

  test('permite actualizar datos institucionales sin modificar el estado OCULTO', async () => {

    pool.query.mockReset();

    const perfilActualizado = {
      ...perfilBase,
      nombre_visible: 'Nombre corregido',
      estado_publicacion: 'OCULTO',
    };

    pool.query.mockResolvedValue({
      rows: [perfilActualizado],
    });

    const resultado =
      await perfilPublicoRepository.actualizarPerfilPropio(
        ID_ORGANIZACION,
        {
          nombreVisible: 'Nombre corregido',
          descripcionPublica: 'Descripción corregida',
          emailContactoPublico: 'prueba@example.com',
          telefonoContactoPublico: null,
          sitioWebUrl: null,
          redesSociales: {},
          horarioAtencion: {},
        }
      );

    expect(resultado.nombre_visible)
      .toBe('Nombre corregido');

    expect(resultado.estado_publicacion)
      .toBe('OCULTO');

    const [consulta, parametros] =
      pool.query.mock.calls[0];

    const sql = consulta
      .replace(/\s+/g, ' ')
      .trim();

    const clausulaSet = sql
      .split('SET')[1]
      .split('WHERE')[0];

    expect(clausulaSet)
      .not.toContain('estado_publicacion');

    expect(clausulaSet)
      .not.toContain('motivo_ocultamiento');

    expect(clausulaSet)
      .not.toContain('ocultado_en');

    expect(clausulaSet)
      .not.toContain('ocultado_por');

    expect(parametros[0])
      .toBe('Nombre corregido');

    expect(parametros[7])
      .toBe(ID_ORGANIZACION);

  });


  // ====================================================
  // RESTRICCIONES DE PUBLICACIÓN
  // ====================================================

  test('la publicación propia excluye el estado OCULTO', async () => {

    pool.query.mockReset();

    pool.query.mockResolvedValue({
      rows: [],
      rowCount: 0,
    });

    const resultado =
      await perfilPublicoRepository.publicarPerfilPropio(
        ID_ORGANIZACION
      );

    expect(resultado).toBeNull();

    const [consulta, parametros] =
      pool.query.mock.calls[0];

    const sql = consulta
      .replace(/\s+/g, ' ')
      .trim();

    expect(sql).toMatch(
      /AND estado_publicacion IN\s*\(\s*'BORRADOR',\s*'NO_PUBLICADO'\s*\)/
    );

    expect(sql)
      .not.toContain("'OCULTO'");

    expect(parametros)
      .toEqual([ID_ORGANIZACION]);

  });


  test('la retirada propia tampoco permite modificar un perfil OCULTO', async () => {

    pool.query.mockReset();

    pool.query.mockResolvedValue({
      rows: [],
      rowCount: 0,
    });

    const resultado =
      await perfilPublicoRepository.retirarPerfilPropio(
        ID_ORGANIZACION
      );

    expect(resultado).toBeNull();

    const [consulta, parametros] =
      pool.query.mock.calls[0];

    const sql = consulta
      .replace(/\s+/g, ' ')
      .trim();

    expect(sql).toContain(
      "AND estado_publicacion = 'PUBLICADO'"
    );

    expect(sql)
      .not.toContain("'OCULTO'");

    expect(parametros)
      .toEqual([ID_ORGANIZACION]);

  });

});