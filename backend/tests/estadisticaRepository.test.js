// ======================================================
// PRUEBAS DEL REPOSITORIO DE ESTADÍSTICAS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
}));

const pool = require('../src/config/db');

const repository =
  require('../src/repositories/estadisticaRepository');


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

function obtenerSQL() {

  return pool.query.mock.calls[0][0]
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();

}

beforeEach(() => {

  jest.resetAllMocks();

  pool.query.mockResolvedValue({
    rows: [],
  });

});


// ======================================================
// ACTIVIDAD 4.11
// ======================================================

describe('Actividad 4.11 - Repositorio de estadísticas', () => {

  // ====================================================
  // EST-REP-01
  // ====================================================

  test('el resumen histórico excluye los borradores', async () => {

    pool.query.mockResolvedValue({
      rows: [{
        total_oportunidades: 62,
      }],
    });

    const resultado =
      await repository.obtenerResumenGlobal();

    const sql = obtenerSQL();

    expect(sql).toMatch(
      /WHERE ESTADO IN \( 'PUBLICADA', 'CERRADA', 'FINALIZADA', 'CANCELADA' \) \) AS TOTAL_OPORTUNIDADES/
    );

    expect(resultado.total_oportunidades)
      .toBe(62);

  });


  // ====================================================
  // EST-REP-02
  // ====================================================

  test('las oportunidades vigentes deben estar publicadas, no vencidas y no eliminadas', async () => {

    await repository.obtenerResumenGlobal();

    const sql = obtenerSQL();

    expect(sql).toMatch(
      /WHERE ESTADO = 'PUBLICADA' AND FECHA_FIN >= NOW\(\) AND ELIMINADO_EN IS NULL/
    );

  });


  // ====================================================
  // EST-REP-03
  // ====================================================

  test('la distribución histórica incluye canceladas y excluye borradores', async () => {

    await repository
      .obtenerOportunidadesGlobalesPorEstado();

    const sql = obtenerSQL();

    expect(sql).toMatch(
      /WHERE ESTADO IN \( 'PUBLICADA', 'CERRADA', 'FINALIZADA', 'CANCELADA' \)/
    );

    expect(sql).not.toContain("'BORRADOR'");

    expect(sql).toContain('GROUP BY ESTADO');

  });


  // ====================================================
  // EST-REP-04
  // ====================================================

  test('la distribución histórica no excluye canceladas eliminadas lógicamente', async () => {

    await repository
      .obtenerOportunidadesGlobalesPorEstado();

    const sql = obtenerSQL();

    expect(sql).not.toContain('ELIMINADO_EN');

  });


  // ====================================================
  // EST-REP-05
  // ====================================================

  test('el ranking de oportunidades excluye borradores, canceladas y eliminadas', async () => {

    await repository
      .obtenerTopOrganizacionesPorOportunidades();

    const sql = obtenerSQL();

    expect(sql).toContain(
      'OP.ELIMINADO_EN IS NULL'
    );

    expect(sql).toMatch(
      /OP\.ESTADO IN \( 'PUBLICADA', 'CERRADA', 'FINALIZADA' \)/
    );

    expect(sql).not.toContain("'BORRADOR'");

    expect(sql).not.toContain("'CANCELADA'");

    expect(sql).toContain(
      'COUNT(OP.ID_OPORTUNIDAD)'
    );

  });


  // ====================================================
  // EST-REP-06
  // ====================================================

  test('el ranking de oportunidades limita y ordena los resultados', async () => {

    await repository
      .obtenerTopOrganizacionesPorOportunidades();

    const sql = obtenerSQL();

    expect(sql).toContain(
      'ORDER BY TOTAL_OPORTUNIDADES DESC, ORG.RAZON_SOCIAL ASC, ORG.ID_ORGANIZACION ASC'
    );

    expect(sql).toContain('LIMIT $1');

    expect(pool.query.mock.calls[0][1])
      .toEqual([5]);

  });


  // ====================================================
  // EST-REP-07
  // ====================================================

  test('el ranking institucional cuenta solamente participaciones completadas', async () => {

    await repository
      .obtenerTopOrganizacionesPorParticipacion();

    const sql = obtenerSQL();

    expect(sql).toContain(
      "WHERE I.ESTADO = 'COMPLETADA'"
    );

    expect(sql).toContain(
      'COUNT(I.ID_INSCRIPCION)'
    );

    expect(sql).not.toContain('ELIMINADO_EN');

  });


  // ====================================================
  // EST-REP-08
  // ====================================================

  test('el ranking de voluntarios conserva las participaciones históricas', async () => {

    await repository
      .obtenerTopVoluntariosPorParticipacion();

    const sql = obtenerSQL();

    expect(sql).toContain(
      "WHERE I.ESTADO = 'COMPLETADA'"
    );

    expect(sql).toContain(
      'COUNT(I.ID_INSCRIPCION)'
    );

    expect(sql).not.toContain('ELIMINADO_EN');

    expect(sql).not.toContain(
      'JOIN OPORTUNIDAD'
    );

    expect(sql).toContain(
      'PV.ID_USUARIO ASC'
    );

  });


  // ====================================================
  // EST-REP-09
  // ====================================================

  test('el ranking de donaciones cuenta solamente las recibidas', async () => {

    await repository
      .obtenerTopOrganizacionesPorDonaciones();

    const sql = obtenerSQL();

    expect(sql).toContain(
      "WHERE D.ESTADO = 'RECIBIDA'"
    );

    expect(sql).toContain(
      'COUNT(D.ID_DONACION)'
    );

    expect(sql).toContain(
      'ORG.ID_ORGANIZACION ASC'
    );

  });


  // ====================================================
  // EST-REP-10
  // ====================================================

  test('la distribución de voluntarios excluye los demás roles', async () => {

    const filas = [
      {
        estado: 'ACTIVA',
        cantidad: 6,
      },
      {
        estado: 'BLOQUEADA',
        cantidad: 1,
      },
    ];

    pool.query.mockResolvedValue({
      rows: filas,
    });

    const resultado =
      await repository
        .obtenerVoluntariosPorEstadoCuenta();

    const sql = obtenerSQL();

    expect(sql).toContain(
      "WHERE U.ROL = 'VOLUNTARIO'"
    );

    expect(sql).toContain(
      'GROUP BY U.ESTADO_CUENTA'
    );

    expect(resultado).toEqual(filas);

  });


  // ====================================================
  // EST-REP-11
  // ====================================================

  test('el estado de cuenta institucional es independiente de la verificación', async () => {

    await repository
      .obtenerOrganizacionesPorEstadoCuenta();

    const sql = obtenerSQL();

    expect(sql).toContain(
      'FROM ORGANIZACION ORG'
    );

    expect(sql).toContain(
      'INNER JOIN USUARIO U'
    );

    expect(sql).toContain(
      'U.ID_USUARIO = ORG.ID_USUARIO'
    );

    expect(sql).toContain(
      "WHERE U.ROL = 'ORGANIZACION'"
    );

    expect(sql).toContain(
      'GROUP BY U.ESTADO_CUENTA'
    );

    expect(sql).not.toContain(
      'ESTADO_VERIFICACION'
    );

  });


  // ====================================================
  // EST-REP-12
  // ====================================================

  test('la distribución de perfiles incluye organizaciones sin perfil público', async () => {

    const filas = [
      {
        estado: 'PUBLICADO',
        cantidad: 2,
      },
      {
        estado: 'SIN_PERFIL',
        cantidad: 6,
      },
    ];

    pool.query.mockResolvedValue({
      rows: filas,
    });

    const resultado =
      await repository
        .obtenerOrganizacionesPorEstadoPerfilPublico();

    const sql = obtenerSQL();

    expect(sql).toContain(
      'LEFT JOIN PERFIL_PUBLICO_ORGANIZACION PPO'
    );

    expect(sql).toContain(
      'PPO.ID_ORGANIZACION = ORG.ID_ORGANIZACION'
    );

    expect(sql).toMatch(
      /COALESCE\( PPO\.ESTADO_PUBLICACION, 'SIN_PERFIL' \)/
    );

    expect(resultado).toEqual(filas);

  });


  // ====================================================
  // EST-REP-13
  // ====================================================

  test('la distribución por categoría incluye categorías vacías y excluye oportunidades no válidas', async () => {

    const filas = [
      {
        id_tipo_actividad: 6,
        nombre: 'Alimentos y donaciones',
        cantidad: 40,
      },
      {
        id_tipo_actividad: 3,
        nombre: 'Salud',
        cantidad: 0,
      },
    ];

    pool.query.mockResolvedValue({
      rows: filas,
    });

    const resultado =
      await repository
        .obtenerOportunidadesGlobalesPorTipoActividad();

    const sql = obtenerSQL();

    expect(sql).toContain(
      'FROM TIPO_ACTIVIDAD TA'
    );

    expect(sql).toContain(
      'LEFT JOIN OPORTUNIDAD OP'
    );

    expect(sql).toContain(
      'COUNT(OP.ID_OPORTUNIDAD)'
    );

    expect(sql).not.toContain('COUNT(*)');

    expect(sql).toMatch(
      /ON OP\.ID_TIPO_ACTIVIDAD = TA\.ID_TIPO_ACTIVIDAD AND OP\.ELIMINADO_EN IS NULL AND OP\.ESTADO IN \( 'PUBLICADA', 'CERRADA', 'FINALIZADA' \)/
    );

    expect(sql).not.toContain('WHERE');

    expect(resultado).toEqual(filas);

  });


  // ====================================================
  // EST-REP-14
  // ====================================================

  test('propaga correctamente los errores de PostgreSQL', async () => {

    pool.query.mockRejectedValue(
      new Error('Error simulado de PostgreSQL')
    );

    await expect(

      repository
        .obtenerOportunidadesGlobalesPorTipoActividad()

    ).rejects.toThrow(
      'Error simulado de PostgreSQL'
    );

  });
    // ====================================================
  // EST-REP-15
  // ====================================================

  test('el ranking de voluntarios contabiliza exclusivamente donaciones recibidas', async () => {

    await repository
      .obtenerTopVoluntariosPorDonaciones();

    const sql = obtenerSQL();

    expect(sql).toContain(
      "WHERE D.ESTADO = 'RECIBIDA'"
    );

    expect(sql).toContain(
      'COUNT(D.ID_DONACION)::INT AS DONACIONES_REALIZADAS'
    );

    expect(sql).not.toContain("'PENDIENTE'");

    expect(sql).not.toContain("'ACEPTADA'");

    expect(sql).not.toContain("'COORDINADA'");

    expect(sql).not.toContain("'RECHAZADA'");

  });


  // ====================================================
  // EST-REP-16
  // ====================================================

  test('agrupa las donaciones por voluntario y excluye participantes sin donaciones recibidas', async () => {

    await repository
      .obtenerTopVoluntariosPorDonaciones();

    const sql = obtenerSQL();

    expect(sql).toContain(
      'FROM PERFIL_VOLUNTARIO PV'
    );

    expect(sql).toContain(
      'INNER JOIN DONACION D'
    );

    expect(sql).toContain(
      'ON D.ID_VOLUNTARIO = PV.ID_USUARIO'
    );

    expect(sql).toContain(
      'PV.ID_USUARIO AS ID_VOLUNTARIO'
    );

    expect(sql).toContain(
      'GROUP BY PV.ID_USUARIO, PV.NOMBRE, PV.APELLIDO'
    );

    expect(sql).toContain(
      'HAVING COUNT(D.ID_DONACION) > 0'
    );

  });


  // ====================================================
  // EST-REP-17
  // ====================================================

  test('ordena el ranking de donaciones de forma descendente y determinista', async () => {

    await repository
      .obtenerTopVoluntariosPorDonaciones();

    const sql = obtenerSQL();

    expect(sql).toContain(
      'ORDER BY DONACIONES_REALIZADAS DESC, PV.APELLIDO ASC, PV.NOMBRE ASC, PV.ID_USUARIO ASC'
    );

  });


  // ====================================================
  // EST-REP-18
  // ====================================================

  test('utiliza un límite de cinco resultados por defecto', async () => {

    await repository
      .obtenerTopVoluntariosPorDonaciones();

    const sql = obtenerSQL();

    expect(sql).toContain('LIMIT $1');

    expect(pool.query.mock.calls[0][1])
      .toEqual([5]);

    expect(pool.query)
      .toHaveBeenCalledTimes(1);

  });


  // ====================================================
  // EST-REP-19
  // ====================================================

  test('permite utilizar un límite diferente cuando se solicita explícitamente', async () => {

    await repository
      .obtenerTopVoluntariosPorDonaciones(3);

    expect(obtenerSQL())
      .toContain('LIMIT $1');

    expect(pool.query.mock.calls[0][1])
      .toEqual([3]);

  });


  // ====================================================
  // EST-REP-20
  // ====================================================

  test('conserva el historial de donaciones independientemente del estado de cuenta', async () => {

    await repository
      .obtenerTopVoluntariosPorDonaciones();

    const sql = obtenerSQL();

    expect(sql).not.toContain('ESTADO_CUENTA');

    expect(sql).not.toContain(
      'ESTADO_VERIFICACION'
    );

    expect(sql).not.toContain('ELIMINADO_EN');

    expect(sql).not.toContain("'ACTIVA'");

    expect(sql).not.toContain("'BLOQUEADA'");

  });


  // ====================================================
  // EST-REP-21
  // ====================================================

  test('devuelve los resultados del ranking y permite una distribución vacía', async () => {

    const filas = [

      {
        id_voluntario: 'vol-1',
        nombre: 'Voluntario',
        apellido: 'Uno',
        donaciones_realizadas: 4,
      },

      {
        id_voluntario: 'vol-2',
        nombre: 'Voluntario',
        apellido: 'Dos',
        donaciones_realizadas: 2,
      },

    ];

    pool.query.mockResolvedValueOnce({
      rows: filas,
    });

    pool.query.mockResolvedValueOnce({
      rows: [],
    });

    const resultado =
      await repository
        .obtenerTopVoluntariosPorDonaciones();

    expect(resultado).toEqual(filas);

    const resultadoVacio =
      await repository
        .obtenerTopVoluntariosPorDonaciones();

    expect(resultadoVacio).toEqual([]);

  });

});