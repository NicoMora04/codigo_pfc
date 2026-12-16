// ======================================================
// MEJORAS UI/UX - ACTIVIDAD 5.4
// PRUEBAS DEL REPOSITORIO INSTITUCIONAL
// ======================================================

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
}));


const pool =
  require('../src/config/db');

const repository =
  require(
    '../src/repositories/organizacionInstitucionalRepository'
  );


// ======================================================
// DATOS BASE
// ======================================================

const ID_ORGANIZACION =
  '44444444-4444-4444-8444-444444444444';

const ID_OPORTUNIDAD =
  '55555555-5555-4555-8555-555555555555';


const organizacionBase = {

  id_organizacion:
    ID_ORGANIZACION,

  razon_social:
    'Organización de prueba',

  estado_verificacion:
    'VERIFICADA',

  foto_perfil_url:
    null,

  portada_url:
    null,

  email_institucional:
    null,

  telefono_institucional:
    null,

  tiene_perfil_publico:
    false,

  slug:
    null,

};


const oportunidadBase = {

  id_oportunidad:
    ID_OPORTUNIDAD,

  titulo:
    'Actividad solidaria',

};


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const obtenerSQL = (indice = 0) =>

  pool.query.mock.calls[indice][0]
    .replace(/\s+/g, ' ')
    .trim();


const obtenerParametros = (indice = 0) =>

  pool.query.mock.calls[indice][1];


const simularDetalle = () => {

  pool.query

    .mockResolvedValueOnce({
      rows: [organizacionBase],
    })

    .mockResolvedValueOnce({
      rows: [oportunidadBase],
    });

};


// ======================================================
// CONFIGURACIÓN
// ======================================================

beforeEach(() => {

  jest.resetAllMocks();

  pool.query.mockResolvedValue({
    rows: [],
  });

});


// ======================================================
// 1. DISPONIBILIDAD DE ORGANIZACIONES
// ======================================================

describe('Repositorio institucional - disponibilidad', () => {

  test('PI-30: el listado exige organizaciones verificadas', async () => {

    await repository
      .listarOrganizacionesInstitucionales();

    const sql = obtenerSQL();

    expect(sql).toContain(
      "o.estado_verificacion = 'VERIFICADA'"
    );

  });


  test('PI-31: el listado exige cuentas activas', async () => {

    await repository
      .listarOrganizacionesInstitucionales();

    const sql = obtenerSQL();

    expect(sql).toContain(
      "u.estado_cuenta = 'ACTIVA'"
    );

  });


  test('PI-30.B: el detalle exige cuenta activa y organización verificada', async () => {

    await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    const sql = obtenerSQL();

    expect(sql).toContain(
      'WHERE o.id_organizacion = $1'
    );

    expect(sql).toContain(
      "u.estado_cuenta = 'ACTIVA'"
    );

    expect(sql).toContain(
      "o.estado_verificacion = 'VERIFICADA'"
    );

    expect(obtenerParametros())
      .toEqual([ID_ORGANIZACION]);

  });


  test('devuelve null si la organización no está disponible', async () => {

    const resultado = await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    expect(resultado).toBeNull();

    expect(pool.query)
      .toHaveBeenCalledTimes(1);

  });


  test('permite listar organizaciones sin perfil web publicado', async () => {

    pool.query.mockResolvedValueOnce({
      rows: [organizacionBase],
    });

    const resultado = await repository
      .listarOrganizacionesInstitucionales();

    const sql = obtenerSQL();

    expect(sql).toContain(
      'LEFT JOIN perfil_publico_organizacion p'
    );

    expect(sql).toContain(
      "p.estado_publicacion = 'PUBLICADO'"
    );

    expect(resultado)
      .toEqual([organizacionBase]);

  });

});


// ======================================================
// 2. PRIVACIDAD DE CONTACTOS
// ======================================================

describe('Repositorio institucional - privacidad', () => {

  test('el destino externo no se expone en caso de perfil oculto por moderación', async () => {
    await repository.obtenerFichaInstitucionalPorId(ID_ORGANIZACION);
    expect(obtenerSQL()).toMatch(/CASE WHEN NOT EXISTS \( SELECT 1 FROM perfil_publico_organizacion moderado WHERE moderado.id_organizacion = o.id_organizacion AND moderado.estado_publicacion = 'OCULTO' \) THEN o.sitio_web_externo ELSE NULL END AS sitio_web_externo/);
  });

  test('PI-32.A: protege el correo mediante autorización de visibilidad', async () => {

    await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    const sql = obtenerSQL();

    expect(sql).toMatch(

      /CASE WHEN o\.contacto_institucional_visible IS TRUE THEN u\.email ELSE NULL END AS email_institucional/

    );

  });


  test('PI-32.B: protege el teléfono mediante autorización de visibilidad', async () => {

    await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    const sql = obtenerSQL();

    expect(sql).toMatch(

      /CASE WHEN o\.contacto_institucional_visible IS TRUE THEN o\.telefono ELSE NULL END AS telefono_institucional/

    );

  });


  test('no consulta contactos ni coordenadas en el listado institucional', async () => {

    await repository
      .listarOrganizacionesInstitucionales();

    const sql = obtenerSQL();

    expect(sql)
      .not.toContain('u.email');

    expect(sql)
      .not.toContain('o.telefono');

    expect(sql)
      .not.toContain('email_institucional');

    expect(sql)
      .not.toContain('telefono_institucional');

    expect(sql)
      .not.toContain('ub.direccion');

    expect(sql)
      .not.toContain('ub.latitud');

    expect(sql)
      .not.toContain('ub.longitud');

  });


  test('no utiliza datos de contacto ni identidad del perfil público', async () => {

    await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    const sql = obtenerSQL();

    expect(sql)
      .not.toContain('p.email_contacto_publico');

    expect(sql)
      .not.toContain('p.telefono_contacto_publico');

    expect(sql)
      .not.toContain('p.descripcion_publica');

    expect(sql)
      .not.toContain('p.nombre_visible');

    expect(sql)
      .not.toContain('imagen_perfil_organizacion');

  });


  test('utiliza exclusivamente imágenes institucionales', async () => {

    await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    const sql = obtenerSQL();

    expect(sql)
      .toContain('o.foto_perfil_url');

    expect(sql)
      .toContain('o.portada_url');

    expect(sql)
      .toContain(
        'o.descripcion AS descripcion_institucional'
      );

  });

});


// ======================================================
// 3. FILTROS DEL DIRECTORIO
// ======================================================

describe('Repositorio institucional - filtros', () => {

  test('PI-33: busca por razón social institucional', async () => {

    await repository
      .listarOrganizacionesInstitucionales({

        nombre: 'Actitud',

      });

    const sql = obtenerSQL();

    expect(sql)
      .toContain('o.razon_social ILIKE $1');

    expect(sql)
      .not.toContain('p.nombre_visible');

    expect(obtenerParametros())
      .toEqual(['%Actitud%']);

  });


  test('PI-34: filtra por tipo de actividad', async () => {

    await repository
      .listarOrganizacionesInstitucionales({

        idTipoActividad: 3,

      });

    const sql = obtenerSQL();

    expect(sql)
      .toContain('EXISTS');

    expect(sql)
      .toContain(
        'ota.id_tipo_actividad = $1'
      );

    expect(obtenerParametros())
      .toEqual([3]);

  });


  test('PI-35: filtra por localidad y provincia', async () => {

    await repository
      .listarOrganizacionesInstitucionales({

        ubicacion: 'Santa Fe, Santa Fe',

      });

    const sql = obtenerSQL();

    expect(sql)
      .toContain('ub.localidad ILIKE $1');

    expect(sql)
      .toContain('ub.provincia ILIKE $1');

    expect(sql)
      .toMatch(/CONCAT_WS.*ILIKE \$1/);

    expect(obtenerParametros())
      .toEqual(['%Santa Fe, Santa Fe%']);

  });


  test('PI-36.A: combina correctamente todos los filtros', async () => {

    await repository
      .listarOrganizacionesInstitucionales({

        nombre: 'Fundación',

        idTipoActividad: 2,

        ubicacion: 'Santa Fe',

      });

    const sql = obtenerSQL();

    expect(sql)
      .toContain('o.razon_social ILIKE $1');

    expect(sql)
      .toContain(
        'ota.id_tipo_actividad = $2'
      );

    expect(sql)
      .toContain(
        'ub.localidad ILIKE $3'
      );

    expect(obtenerParametros())
      .toEqual([

        '%Fundación%',

        2,

        '%Santa Fe%',

      ]);

  });


  test('PI-36.B: utiliza parámetros SQL y no concatena entradas externas', async () => {

    const entrada =
      "' OR 1=1 --";

    await repository
      .listarOrganizacionesInstitucionales({

        nombre: entrada,

      });

    const sql = obtenerSQL();

    expect(sql)
      .not.toContain(entrada);

    expect(obtenerParametros())
      .toEqual([`%${entrada}%`]);

  });

});


// ======================================================
// 4. OPORTUNIDADES DISPONIBLES
// ======================================================

describe('Repositorio institucional - oportunidades', () => {

  test('PI-37: consulta oportunidades publicadas y no eliminadas', async () => {

    simularDetalle();

    await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    expect(pool.query)
      .toHaveBeenCalledTimes(2);

    const sql = obtenerSQL(1);

    expect(sql).toContain(
      "op.estado = 'PUBLICADA'"
    );

    expect(sql).toContain(
      'op.eliminado_en IS NULL'
    );

    expect(sql).toContain(
      'op.id_organizacion = $1'
    );

    expect(obtenerParametros(1))
      .toEqual([ID_ORGANIZACION]);

  });


  test('PI-38: incluye oportunidades con cupo completo', async () => {

    simularDetalle();

    await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    const sql = obtenerSQL(1);

    // El conteo calcula cupos en SELECT; no debe filtrar filas.
    expect(sql).toContain('COUNT(*)::int');
    expect(sql).toContain('(op.cupo_total IS NULL) AS cupo_ilimitado');
    expect(sql).toContain('CASE WHEN op.cupo_total IS NULL THEN NULL');
    expect(sql).toContain('END AS cupos_disponibles');
    expect(sql).toContain("i.estado IN ('ACEPTADA', 'COMPLETADA', 'AUSENTE')");

    // Inspeccionar el WHERE exterior sin comentarios ni el SELECT interno.
    const consulta = pool.query.mock.calls[1][0]
      .replace(/--[^\r\n]*/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const filtro = consulta.match(
      /FROM oportunidad op WHERE (.*?) ORDER BY /i
    );

    expect(filtro).not.toBeNull();
    expect(filtro[1]).toBe(
      "op.id_organizacion = $1 AND op.estado = 'PUBLICADA' AND op.eliminado_en IS NULL AND op.fecha_fin > NOW()"
    );

  });


  test('PI-39: incluye oportunidades en curso y excluye las vencidas', async () => {

    simularDetalle();

    await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    const sql = obtenerSQL(1);

    expect(sql)
      .not.toMatch(/op\.fecha_inicio\s*>=?\s*NOW\(\)/i);

    expect(sql)
      .toContain('op.fecha_fin > NOW()');

  });


  test('incorpora las oportunidades obtenidas a la ficha institucional', async () => {

    simularDetalle();

    const resultado = await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    expect(resultado).toEqual({

      ...organizacionBase,

      oportunidades: [
        oportunidadBase,
      ],

    });

  });

});


// ======================================================
// 5. REPUTACIÓN INSTITUCIONAL
// ======================================================

describe('Repositorio institucional - reputación', () => {

  test('considera calificaciones de voluntarios con participación completada', async () => {

    await repository
      .obtenerFichaInstitucionalPorId(
        ID_ORGANIZACION
      );

    const sql = obtenerSQL();

    expect(sql).toContain(
      "i.estado = 'COMPLETADA'"
    );

    expect(sql).toContain(
      "c.autor_rol = 'VOLUNTARIO'"
    );

    expect(sql).toContain(
      'AVG(c.puntuacion)'
    );

    expect(sql).toContain(
      'op.id_organizacion = o.id_organizacion'
    );

  });

});
