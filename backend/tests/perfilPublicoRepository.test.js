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

        expect(pool.query).toHaveBeenCalledTimes(1);

        const [query, valores] = pool.query.mock.calls[0];

        expect(query).toContain('CONCAT_WS');
        expect(valores).toContain('%Santa Fe, Santa Fe%');
      }
    );

    test(
      'exige todas las etiquetas seleccionadas mediante EXISTS unidos por AND',
      async () => {

        pool.query.mockResolvedValue({
          rows: [],
        });

        await perfilPublicoRepository
          .listarOrganizacionesPublicas({
            idTipoActividad: [2, 3],
          });

        const [query, valores] = pool.query.mock.calls[0];

        expect(query).toMatch(/id_tipo_actividad = \$1\s*\)\s*AND\s+EXISTS\s*\([\s\S]*?id_tipo_actividad = \$2/);
        expect(valores).toEqual([2, 3]);
        expect(query).not.toContain('ANY(');
      }
    );

    test('tres etiquetas obligatorias se combinan con nombre y ubicación sin repetir parámetros', async () => {
      pool.query.mockResolvedValue({ rows: [] });
      await perfilPublicoRepository.listarOrganizacionesPublicas({
        nombre: 'Ayuda', idTipoActividad: [2, 3, 5, 3], ubicacion: 'Santa Fe'
      });
      const [query, valores] = pool.query.mock.calls[0];
      expect(valores).toEqual(['%Ayuda%', 2, 3, 5, '%Santa Fe%']);
      expect(query).toMatch(/id_tipo_actividad = \$2\s*\)\s*AND\s+EXISTS[\s\S]*?id_tipo_actividad = \$3\s*\)\s*AND\s+EXISTS[\s\S]*?id_tipo_actividad = \$4/);
      expect(query).toContain('ub.localidad ILIKE $5');
      expect(query).toContain("perfil_moderado.estado_publicacion = 'OCULTO'");
    });

    test(
      'ordena por nombre descendente cuando se solicita Z-A',
      async () => {

        pool.query.mockResolvedValue({
          rows: [],
        });

        await perfilPublicoRepository
          .listarOrganizacionesPublicas({
            orden: 'nombre_desc',
          });

        const [query] = pool.query.mock.calls[0];
        const sql = query.replace(/\s+/g, ' ').trim();

        expect(sql).toContain(
          "LOWER(COALESCE(NULLIF(p.nombre_visible, ''), o.razon_social)) DESC"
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

// MF-04.4.1 - No permitir el fallback público de perfiles moderados.
describe('MF-04.4.1 - Restricción administrativa del portal', () => {
  const restriccion = /NOT EXISTS \( SELECT 1 FROM perfil_publico_organizacion perfil_moderado WHERE perfil_moderado\.id_organizacion = o\.id_organizacion AND perfil_moderado\.estado_publicacion = 'OCULTO' \)/;
  const normalizar = sql => sql.replace(/\s+/g, ' ').trim();

  test.each([
    [{}, []],
    [{ nombre: 'Prueba', idTipoActividad: 2, ubicacion: 'Santa Fe' }, ['%Prueba%', 2, '%Santa Fe%']],
  ])('el directorio excluye perfiles ocultos con filtros %j', async (filtros, parametros) => {
    pool.query.mockResolvedValue({ rows: [] });
    await perfilPublicoRepository.listarOrganizacionesPublicas(filtros);
    expect(pool.query).toHaveBeenCalledTimes(1);
    const [consulta, valores] = pool.query.mock.calls[0];
    const sql = normalizar(consulta);
    expect(sql.slice(sql.indexOf('WHERE u.estado_cuenta'))).toMatch(restriccion);
    expect(sql).toMatch(/LEFT JOIN perfil_publico_organizacion p .*?AND p.estado_publicacion = 'PUBLICADO'/);
    expect(valores).toEqual(parametros);
  });

  test('la ficha por ID excluye perfiles ocultos antes de consultar sus oportunidades', async () => {
    pool.query.mockResolvedValue({ rows: [] });
    const id = '11111111-1111-4111-8111-111111111111';
    expect(await perfilPublicoRepository.obtenerFichaInstitucionalPorId(id)).toBeNull();
    expect(pool.query).toHaveBeenCalledTimes(1);
    const [consulta, valores] = pool.query.mock.calls[0];
    const sql = normalizar(consulta);
    expect(sql.slice(sql.indexOf('WHERE o.id_organizacion = $1'))).toMatch(restriccion);
    expect(valores).toEqual([id]);
  });
});

test.each([false,true,null])('perfil por slug expone dirección solo con precisión exacta (%s)', async es_aproximada => {
  pool.query.mockReset();
  pool.query.mockResolvedValueOnce({rows:[{localidad:'Santa Fe',provincia:'Santa Fe',direccion:' Calle 123 ',es_aproximada}]}).mockResolvedValue({rows:[]});
  const perfil = await perfilPublicoRepository.obtenerPerfilPublicoPorSlug('organizacion-prueba');
  expect(perfil.ubicacion_institucional.direccion).toBe(es_aproximada === false ? 'Calle 123' : null);
  if (es_aproximada !== false) expect(JSON.stringify(perfil)).not.toContain('Calle 123');
  expect(pool.query.mock.calls[0][0]).toContain('CASE WHEN ub.es_aproximada IS FALSE THEN ub.direccion ELSE NULL END AS direccion');
});

describe('MF-04.4.5 organizaciones destacadas', () => {
  test('prioriza oportunidades vigentes con cupo, mantiene moderación y limita a seis', async () => {
    pool.query.mockResolvedValue({rows:[]});
    await perfilPublicoRepository.listarOrganizacionesPublicas({destacadas:true});
    const [sql,params] = pool.query.mock.calls[0];
    for (const fragment of ["u.estado_cuenta = 'ACTIVA'", "o.estado_verificacion = 'VERIFICADA'", "perfil_moderado.estado_publicacion = 'OCULTO'", "op.estado = 'PUBLICADA'", 'op.eliminado_en IS NULL', 'op.fecha_fin > NOW()', 'op.cupo_total IS NULL', "'ACEPTADA', 'COMPLETADA', 'AUSENTE'", ') DESC,', 'nombre_visible ASC, o.id_organizacion ASC', 'LIMIT 6']) expect(sql).toContain(fragment);
    expect(params).toEqual([]);
  });
  test('directorio habitual no adquiere límite ni ranking por oportunidades', async () => {
    pool.query.mockResolvedValue({rows:[]});
    await perfilPublicoRepository.listarOrganizacionesPublicas({nombre:'Ayuda'});
    const [sql,params] = pool.query.mock.calls[0];
    expect(sql).not.toContain('LIMIT 6'); expect(sql).not.toContain('FROM oportunidad op'); expect(params).toEqual(['%Ayuda%']);
  });
});


describe('MF-04.5.B ordenamiento del directorio', () => {
  test.each(['nombre_asc','nombre_desc','disponibilidad'])('orden %s sin limitar resultados', async orden => {
    pool.query.mockResolvedValue({rows:[]});
    await perfilPublicoRepository.listarOrganizacionesPublicas({orden,nombre:'Ayuda',idTipoActividad:2,ubicacion:'Santa Fe'});
    const [sql,params]=pool.query.mock.calls[0];
    expect(params).toEqual(['%Ayuda%',2,'%Santa Fe%']);
    expect(sql).not.toContain('LIMIT 6');
    expect(sql).toContain("perfil_moderado.estado_publicacion = 'OCULTO'");
    expect(sql).toContain(`LOWER(COALESCE(NULLIF(p.nombre_visible, ''), o.razon_social)) ${orden==='nombre_desc'?'DESC':'ASC'}, o.id_organizacion ASC`);
    expect(sql).toContain('ota_filtro.id_tipo_actividad = $2');
    if(orden==='disponibilidad') {
      for(const fragment of ["op.estado = 'PUBLICADA'",'op.eliminado_en IS NULL','op.fecha_fin > NOW()','op.cupo_total IS NULL',"'ACEPTADA', 'COMPLETADA', 'AUSENTE'",') DESC,']) expect(sql).toContain(fragment);
    } else expect(sql).not.toContain('FROM oportunidad op');
  });
  test('destacadas conserva su orden y límite aunque se pida descendente', async () => {
    pool.query.mockResolvedValue({rows:[]});
    await perfilPublicoRepository.listarOrganizacionesPublicas({destacadas:true,orden:'nombre_desc'});
    const [sql]=pool.query.mock.calls[0];
    expect(sql).toContain('nombre_visible ASC, o.id_organizacion ASC');
    expect(sql).toContain('LIMIT 6');
  });
});


test('MF-04.5.B conserva el filtro individual también al recibir un array unitario', async () => {
  pool.query.mockResolvedValue({rows:[]});
  await perfilPublicoRepository.listarOrganizacionesPublicas({idTipoActividad:[2]});
  const [sql,params] = pool.query.mock.calls[0];
  expect(sql).toContain('ota_filtro.id_tipo_actividad = $1');
  expect(params).toEqual([2]);
});
