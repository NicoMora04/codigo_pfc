// ======================================================
// DISPONIBILIDAD DE ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  connect: jest.fn(),
}));

const pool = require('../src/config/db');

const oportunidadRepository =
  require('../src/repositories/oportunidadRepository');

const recomendacionRepository =
  require('../src/repositories/recomendacionRepository');


// ======================================================
// DATOS DE PRUEBA
// ======================================================

const ID_OPORTUNIDAD =
  '11111111-1111-4111-8111-111111111111';

const ID_VOLUNTARIO =
  '22222222-2222-4222-8222-222222222222';


beforeEach(() => {

  jest.resetAllMocks();

  pool.query.mockResolvedValue({
    rows: [],
  });

});


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const obtenerConsulta = () => {

  expect(pool.query).toHaveBeenCalledTimes(1);

  const [sql, parametros] =
    pool.query.mock.calls[0];

  return {
    sql: sql.replace(/\s+/g, ' ').trim(),
    parametros,
  };

};


const comprobarOrganizacionHabilitada = sql => {

  expect(sql).toContain(
    'INNER JOIN usuario usr_org'
  );

  expect(sql).toContain(
    'usr_org.id_usuario = org.id_usuario'
  );

  expect(sql).toContain(
    "usr_org.estado_cuenta = 'ACTIVA'"
  );

  expect(sql).toContain(
    "org.estado_verificacion = 'VERIFICADA'"
  );

};


// ======================================================
// BÚSQUEDA Y CONSULTA DE OPORTUNIDADES
// ======================================================

describe('Actividad 4.8 - Disponibilidad de oportunidades', () => {

  test('la búsqueda exige organizaciones activas y verificadas', async () => {

    await oportunidadRepository
      .buscarOportunidadesPublicadas(
        {},
        ID_VOLUNTARIO
      );

    const { sql, parametros } =
      obtenerConsulta();

    comprobarOrganizacionHabilitada(sql);

    expect(sql).toContain(
      "WHERE usr_org.estado_cuenta = 'ACTIVA'"
    );

    expect(parametros).toContain(
      ID_VOLUNTARIO
    );

  });


  test('la consulta pública por ID exige una organización habilitada', async () => {

    const resultado = await oportunidadRepository
      .buscarOportunidadPublicadaPorId(
        ID_OPORTUNIDAD
      );

    const { sql, parametros } =
      obtenerConsulta();

    comprobarOrganizacionHabilitada(sql);

    expect(sql).toContain(
      "WHERE o.id_oportunidad = $1 AND usr_org.estado_cuenta = 'ACTIVA'"
    );

    expect(sql).toContain(
      'o.eliminado_en IS NULL'
    );

    expect(parametros).toEqual([
      ID_OPORTUNIDAD,
    ]);

    expect(resultado).toBeNull();

  });


  test('conserva una alternativa de acceso histórico independiente del bloqueo', async () => {

    await oportunidadRepository
      .buscarDetalleOportunidadVoluntario(
        ID_OPORTUNIDAD,
        ID_VOLUNTARIO
      );

    const { sql, parametros } =
      obtenerConsulta();

    comprobarOrganizacionHabilitada(sql);

    expect(sql).toContain(
      'AS organizacion_disponible'
    );

    const inicioWhere = sql.indexOf(
      'WHERE o.id_oportunidad = $1'
    );

    expect(inicioWhere).toBeGreaterThan(-1);

    const condicionAcceso =
      sql.slice(inicioWhere);

    const indiceAlternativa =
      condicionAcceso.indexOf(') OR (');

    expect(indiceAlternativa)
      .toBeGreaterThan(-1);

    const accesoPublico =
      condicionAcceso.slice(
        0,
        indiceAlternativa
      );

    const accesoHistorico =
      condicionAcceso.slice(
        indiceAlternativa
      );

    expect(accesoPublico).toContain(
      "usr_org.estado_cuenta = 'ACTIVA'"
    );

    expect(accesoHistorico).toContain(
      'FROM inscripcion i_hist'
    );

    expect(accesoHistorico).toContain(
      'i_hist.id_voluntario = $2'
    );

    expect(accesoHistorico).not.toContain(
      'usr_org.estado_cuenta'
    );

    expect(parametros).toEqual([
      ID_OPORTUNIDAD,
      ID_VOLUNTARIO,
    ]);

  });

});


// ======================================================
// RECOMENDACIONES
// ======================================================

describe('Actividad 4.8 - Disponibilidad de recomendaciones', () => {

  test('las oportunidades candidatas requieren una organización activa', async () => {

    await recomendacionRepository
      .obtenerOportunidadesCandidatas(
        ID_VOLUNTARIO
      );

    const { sql, parametros } =
      obtenerConsulta();

    comprobarOrganizacionHabilitada(sql);

    expect(sql).toContain(
      "WHERE usr_org.estado_cuenta = 'ACTIVA'"
    );

    expect(sql).toContain(
      "o.estado = 'PUBLICADA'"
    );

    expect(parametros).toEqual([
      ID_VOLUNTARIO,
    ]);

  });

});