// ======================================================
// PRUEBAS DEL REPOSITORIO DE ORGANIZACIONES PARA DONACIÓN
// MEJORAS UI/UX - ACTIVIDAD 5.4
// ======================================================

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
}));


const pool =
  require('../src/config/db');

const organizacionRepository =
  require('../src/repositories/organizacionRepository');


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const obtenerSQL = () =>

  pool.query.mock.calls[0][0]
    .replace(/\s+/g, ' ')
    .trim();


const obtenerParametros = () =>

  pool.query.mock.calls[0][1];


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
// DISPONIBILIDAD Y PRIVACIDAD
// ======================================================

describe('Repositorio de organizaciones para donación', () => {


  // ====================================================
  // LD-01 - DISPONIBILIDAD
  // ====================================================

  test(
    'lista solamente organizaciones con usuario ACTIVO y estado VERIFICADA',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion();

      expect(pool.query)
        .toHaveBeenCalledTimes(1);

      const sql = obtenerSQL();

      expect(sql).toContain(
        "usr.estado_cuenta = 'ACTIVA'"
      );

      expect(sql).toContain(
        "o.estado_verificacion = 'VERIFICADA'"
      );

    }
  );


  // ====================================================
  // LD-02 - PRIVACIDAD
  // ====================================================

  test(
    'el listado no consulta datos sensibles ni contactos institucionales o públicos',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion();

      const sql = obtenerSQL();

      expect(sql)
        .not.toMatch(/\bcuit\b/i);

      expect(sql)
        .not.toContain('motivo_rechazo');

      expect(sql)
        .not.toContain('usr.email');

      expect(sql)
        .not.toContain('o.telefono');

      expect(sql)
        .not.toContain('email_institucional');

      expect(sql)
        .not.toContain('telefono_institucional');

      expect(sql)
        .not.toContain('email_contacto_publico');

      expect(sql)
        .not.toContain('telefono_contacto_publico');

      expect(sql)
        .not.toContain('password_hash');

      expect(sql)
        .not.toContain('motivo_ocultamiento');

    }
  );


  // ====================================================
  // LD-03 - IDENTIDAD INSTITUCIONAL
  // ====================================================

  test(
    'utiliza exclusivamente la razón social institucional',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion();

      const sql = obtenerSQL();

      expect(sql)
        .toContain('o.razon_social');

      expect(sql)
        .toContain(
          'o.razon_social AS nombre_visible'
        );

      expect(sql)
        .not.toContain('p.nombre_visible');

      expect(sql)
        .not.toContain('p.descripcion_publica');

    }
  );


  // ====================================================
  // LD-04 - IMÁGENES INSTITUCIONALES
  // ====================================================

  test(
    'utiliza las imágenes institucionales sin consultar imágenes públicas',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion();

      const sql = obtenerSQL();

      expect(sql)
        .toContain('o.foto_perfil_url');

      expect(sql)
        .toContain('o.portada_url');

      expect(sql)
        .toContain(
          'o.foto_perfil_url AS logo_url'
        );

      expect(sql)
        .not.toContain(
          'imagen_perfil_organizacion'
        );

    }
  );


  // ====================================================
  // LD-05 - ENLACE AL PERFIL PÚBLICO
  // ====================================================

  test(
    'el perfil público solo aporta disponibilidad y slug',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion();

      const sql = obtenerSQL();

      expect(sql)
        .toContain(
          'LEFT JOIN perfil_publico_organizacion p'
        );

      expect(sql)
        .toContain(
          "p.estado_publicacion = 'PUBLICADO'"
        );

      expect(sql)
        .toContain(
          'p.id_perfil_publico IS NOT NULL'
        );

      expect(sql)
        .toContain('p.slug');

      expect(sql)
        .not.toContain('p.nombre_visible');

      expect(sql)
        .not.toContain('p.descripcion_publica');

      expect(sql)
        .not.toContain('p.email_contacto_publico');

      expect(sql)
        .not.toContain('p.telefono_contacto_publico');

      expect(sql)
        .not.toContain('p.sitio_web_url');

    }
  );


  // ====================================================
  // LD-06 - BÚSQUEDA POR NOMBRE
  // ====================================================

  test(
    'filtra por razón social y no por nombre público',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion({

          nombre: 'Fundación',

        });

      const sql = obtenerSQL();

      expect(sql)
        .toContain(
          'o.razon_social ILIKE $1'
        );

      expect(sql)
        .not.toContain('p.nombre_visible');

      expect(obtenerParametros())
        .toEqual(['%Fundación%']);

    }
  );


  // ====================================================
  // LD-07 - TIPO DE ACTIVIDAD
  // ====================================================

  test(
    'filtra organizaciones por tipo de actividad',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion({

          idTipoActividad: 6,

        });

      const sql = obtenerSQL();

      expect(sql)
        .toContain('EXISTS');

      expect(sql)
        .toContain(
          'ota_filtro.id_tipo_actividad = $1'
        );

      expect(obtenerParametros())
        .toEqual([6]);

    }
  );


  // ====================================================
  // LD-08 - FILTRO GEOGRÁFICO
  // ====================================================

  test(
    'aplica el filtro geográfico y ordena por distancia',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion({

          latitud: -31.62,

          longitud: -60.69,

          radioBusquedaKm: 10,

        });

      const sql = obtenerSQL();

      expect(sql)
        .toContain('6371 * 2 * ASIN');

      expect(sql)
        .toContain('AS distancia_km');

      expect(sql)
        .toContain('ub.latitud IS NOT NULL');

      expect(sql)
        .toContain('ub.longitud IS NOT NULL');

      expect(sql)
        .toContain('<= $3');

      expect(sql)
        .toMatch(
          /ORDER BY\s+\(\s*6371 \* 2 \* ASIN/
        );

      expect(obtenerParametros())
        .toEqual([

          -31.62,

          -60.69,

          10,

        ]);

    }
  );


  // ====================================================
  // LD-09 - FILTROS COMBINADOS
  // ====================================================

  test(
    'combina nombre, actividad y cercanía con parámetros independientes',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion({

          nombre: 'Fundación',

          idTipoActividad: 6,

          latitud: -31.62,

          longitud: -60.69,

          radioBusquedaKm: 10,

        });

      const sql = obtenerSQL();

      expect(sql)
        .toContain(
          'o.razon_social ILIKE $1'
        );

      expect(sql)
        .toContain(
          'ota_filtro.id_tipo_actividad = $2'
        );

      expect(sql)
        .toMatch(
          /ub\.latitud\s*-\s*\$3/
        );

      expect(sql)
        .toMatch(
          /ub\.longitud\s*-\s*\$4/
        );

      expect(sql)
        .toContain('<= $5');

      expect(obtenerParametros())
        .toEqual([

          '%Fundación%',

          6,

          -31.62,

          -60.69,

          10,

        ]);

    }
  );


  // ====================================================
  // LD-10 - PARAMETRIZACIÓN SQL
  // ====================================================

  test(
    'mantiene las entradas externas como parámetros SQL',

    async () => {

      const entrada =
        "' OR 1=1 --";

      await organizacionRepository
        .listarDisponiblesParaDonacion({

          nombre: entrada,

        });

      const sql = obtenerSQL();

      expect(sql)
        .not.toContain(entrada);

      expect(obtenerParametros())
        .toEqual([`%${entrada}%`]);

    }
  );


  // ====================================================
  // LD-11 - BÚSQUEDA SIN UBICACIÓN
  // ====================================================

  test(
    'no calcula distancia cuando no se solicita búsqueda geográfica',

    async () => {

      await organizacionRepository
        .listarDisponiblesParaDonacion();

      const sql = obtenerSQL();

      expect(sql)
        .not.toContain('AS distancia_km');

      expect(sql)
        .not.toContain('6371 * 2 * ASIN');

      expect(obtenerParametros())
        .toEqual([]);

    }
  );


  // ====================================================
  // LD-12 - RESULTADOS DEL REPOSITORIO
  // ====================================================

  test(
    'devuelve los registros obtenidos de PostgreSQL',

    async () => {

      const organizaciones = [

        {

          id_organizacion:
            '44444444-4444-4444-8444-444444444444',

          razon_social:
            'Organización de prueba',

          estado_verificacion:
            'VERIFICADA',

          foto_perfil_url:
            '/uploads/institucional/foto.jpg',

          portada_url:
            null,

          tiene_perfil_publico:
            false,

          distancia_km:
            '2.35',

        },

      ];

      pool.query.mockResolvedValueOnce({

        rows: organizaciones,

      });

      const resultado =
        await organizacionRepository
          .listarDisponiblesParaDonacion({

            latitud: -31.62,

            longitud: -60.69,

            radioBusquedaKm: 10,

          });

      expect(resultado)
        .toEqual(organizaciones);

    }
  );

});