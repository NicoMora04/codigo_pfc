// ======================================================
// PRUEBAS DEL SERVICIO DE ESTADÍSTICAS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

jest.mock('../src/repositories/estadisticaRepository', () => ({

  // Estadísticas globales
  obtenerResumenGlobal: jest.fn(),
  obtenerUsuariosPorRol: jest.fn(),
  obtenerOrganizacionesPorEstado: jest.fn(),
  obtenerOportunidadesGlobalesPorEstado: jest.fn(),
  obtenerInscripcionesGlobalesPorEstado: jest.fn(),
  obtenerDonacionesGlobalesPorEstado: jest.fn(),
  obtenerMetricasGlobalesParticipacion: jest.fn(),
  obtenerMetricasGlobalesDonaciones: jest.fn(),
  obtenerTopOrganizacionesPorOportunidades: jest.fn(),
  obtenerTopOrganizacionesPorParticipacion: jest.fn(),
  obtenerTopOrganizacionesPorDonaciones: jest.fn(),
  obtenerTopVoluntariosPorParticipacion: jest.fn(),
obtenerTopVoluntariosPorDonaciones: jest.fn(),
  // Nuevas distribuciones
  obtenerVoluntariosPorEstadoCuenta: jest.fn(),
  obtenerOrganizacionesPorEstadoCuenta: jest.fn(),
  obtenerOrganizacionesPorEstadoPerfilPublico: jest.fn(),
  obtenerOportunidadesGlobalesPorTipoActividad: jest.fn(),

  // Estadísticas propias de organizaciones
  obtenerResumenOrganizacion: jest.fn(),
  obtenerResumenOportunidades: jest.fn(),
  obtenerTopOportunidades: jest.fn(),
  obtenerOcupacionOportunidades: jest.fn(),
  obtenerInscripcionesPorEstado: jest.fn(),
  obtenerMetricasInscripciones: jest.fn(),
  obtenerDonacionesPorEstado: jest.fn(),
  obtenerMetricasDonaciones: jest.fn(),
  obtenerDonacionesPorCategoria: jest.fn(),

}));

const repository =
  require('../src/repositories/estadisticaRepository');

const service =
  require('../src/services/estadisticaService');


// ======================================================
// FUNCIONES AUXILIARES
// ======================================================

const sumar = distribucion =>
  Object.values(distribucion)
    .reduce((total, cantidad) => total + cantidad, 0);


// ======================================================
// CONFIGURACIÓN DE DATOS SIMULADOS
// ======================================================

beforeEach(() => {

  jest.resetAllMocks();

  repository.obtenerResumenGlobal.mockResolvedValue({

    total_usuarios: 15,
    total_organizaciones: 8,
    total_oportunidades: 62,
    total_oportunidades_activas: 7,
    total_inscripciones: 42,
    total_donaciones: 39,

  });

  repository.obtenerUsuariosPorRol.mockResolvedValue([

    { rol: 'VOLUNTARIO', cantidad: 7 },
    { rol: 'ORGANIZACION', cantidad: 8 },

  ]);

  repository.obtenerOrganizacionesPorEstado.mockResolvedValue([

    { estado: 'VERIFICADA', cantidad: 8 },

  ]);

  repository.obtenerOportunidadesGlobalesPorEstado.mockResolvedValue([

    { estado: 'PUBLICADA', cantidad: 32 },
    { estado: 'CERRADA', cantidad: 5 },
    { estado: 'FINALIZADA', cantidad: 12 },
    { estado: 'CANCELADA', cantidad: 13 },

  ]);

  repository.obtenerInscripcionesGlobalesPorEstado.mockResolvedValue([

    { estado: 'PENDIENTE', cantidad: 6 },
    { estado: 'ACEPTADA', cantidad: 8 },
    { estado: 'RECHAZADA', cantidad: 7 },
    { estado: 'CANCELADA', cantidad: 13 },
    { estado: 'COMPLETADA', cantidad: 7 },
    { estado: 'AUSENTE', cantidad: 1 },

  ]);

  repository.obtenerDonacionesGlobalesPorEstado.mockResolvedValue([

    { estado: 'PENDIENTE', cantidad: 22 },
    { estado: 'ACEPTADA', cantidad: 3 },
    { estado: 'RECHAZADA', cantidad: 5 },
    { estado: 'COORDINADA', cantidad: 5 },
    { estado: 'RECIBIDA', cantidad: 4 },

  ]);

  repository.obtenerMetricasGlobalesParticipacion.mockResolvedValue({

    total_inscripciones: 42,
    total_aceptadas: 16,
    total_completadas: 7,
    total_ausentes: 1,
    tasa_aceptacion: '69.57',
    tasa_participacion: '87.50',

  });

  repository.obtenerMetricasGlobalesDonaciones.mockResolvedValue({

    total_ofertas: 39,
    total_recibidas: 4,
    tasa_concrecion: '10.26',

  });

  repository.obtenerTopOrganizacionesPorOportunidades.mockResolvedValue([

    {
      id_organizacion: 'org-1',
      razon_social: 'Organización A',
      total_oportunidades: 48,
    },

    {
      id_organizacion: 'org-2',
      razon_social: 'Organización B',
      total_oportunidades: 1,
    },

  ]);

  repository.obtenerTopOrganizacionesPorParticipacion.mockResolvedValue([

    {
      id_organizacion: 'org-1',
      razon_social: 'Organización A',
      participaciones_completadas: 7,
    },

  ]);

  repository.obtenerTopOrganizacionesPorDonaciones.mockResolvedValue([

    {
      id_organizacion: 'org-1',
      razon_social: 'Organización A',
      donaciones_recibidas: 4,
    },

  ]);

  repository.obtenerTopVoluntariosPorParticipacion.mockResolvedValue([

    {
      id_voluntario: 'vol-1',
      nombre: 'Voluntario',
      apellido: 'Uno',
      oportunidades_completadas: 5,
    },

    {
      id_voluntario: 'vol-2',
      nombre: 'Voluntario',
      apellido: 'Dos',
      oportunidades_completadas: 2,
    },

  ]);
    repository.obtenerTopVoluntariosPorDonaciones
    .mockResolvedValue([

      {
        id_voluntario: 'vol-1',
        nombre: 'Voluntario',
        apellido: 'Uno',
        donaciones_realizadas: 4,
      },

    ]);

  // Nuevas distribuciones

  repository.obtenerVoluntariosPorEstadoCuenta.mockResolvedValue([

    { estado: 'ACTIVA', cantidad: 6 },
    { estado: 'BLOQUEADA', cantidad: 1 },

  ]);

  repository.obtenerOrganizacionesPorEstadoCuenta.mockResolvedValue([

    { estado: 'ACTIVA', cantidad: 8 },

  ]);

  repository.obtenerOrganizacionesPorEstadoPerfilPublico.mockResolvedValue([

    { estado: 'PUBLICADO', cantidad: 2 },
    { estado: 'SIN_PERFIL', cantidad: 6 },

  ]);

  repository.obtenerOportunidadesGlobalesPorTipoActividad.mockResolvedValue([

    {
      id_tipo_actividad: 6,
      nombre: 'Alimentos y donaciones',
      cantidad: 40,
    },

    {
      id_tipo_actividad: 5,
      nombre: 'Animales',
      cantidad: 5,
    },

    {
      id_tipo_actividad: 1,
      nombre: 'Asistencia social',
      cantidad: 3,
    },

    {
      id_tipo_actividad: 2,
      nombre: 'Educación',
      cantidad: 1,
    },

    {
      id_tipo_actividad: 7,
      nombre: 'Eventos solidarios',
      cantidad: 0,
    },

    {
      id_tipo_actividad: 4,
      nombre: 'Medio ambiente',
      cantidad: 0,
    },

    {
      id_tipo_actividad: 3,
      nombre: 'Salud',
      cantidad: 0,
    },

  ]);

});


// ======================================================
// PRUEBAS DE ESTADÍSTICAS GLOBALES
// ======================================================

describe('Actividad 4.11 - Servicio de estadísticas', () => {

  // ====================================================
  // EST-SER-01
  // ====================================================

  test('conserva los indicadores generales utilizados por el inicio administrativo', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(resultado.resumen).toEqual({

      totalUsuarios: 15,
      totalOrganizaciones: 8,
      totalOportunidades: 62,
      totalOportunidadesActivas: 7,
      totalInscripciones: 42,
      totalDonaciones: 39,

    });

    expect(resultado.inscripciones.tasaAceptacion)
      .toBe(69.57);

    expect(resultado.inscripciones.tasaParticipacion)
      .toBe(87.5);

    expect(resultado.donaciones.tasaConcrecion)
      .toBe(10.26);

  });


  // ====================================================
  // EST-SER-02
  // ====================================================

  test('normaliza el estado de las cuentas de voluntarios', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      resultado.usuarios.voluntariosPorEstadoCuenta
    ).toEqual({

      ACTIVA: 6,
      BLOQUEADA: 1,

    });

    expect(
      sumar(resultado.usuarios.voluntariosPorEstadoCuenta)
    ).toBe(
      resultado.usuarios.porRol.VOLUNTARIO
    );

  });


  // ====================================================
  // EST-SER-03
  // ====================================================

  test('completa con cero los estados de cuenta institucionales sin registros', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      resultado.organizaciones.porEstadoCuenta
    ).toEqual({

      ACTIVA: 8,
      BLOQUEADA: 0,

    });

  });


  // ====================================================
  // EST-SER-04
  // ====================================================

  test('normaliza todos los estados de perfiles públicos', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      resultado.organizaciones.porEstadoPerfilPublico
    ).toEqual({

      BORRADOR: 0,
      PUBLICADO: 2,
      NO_PUBLICADO: 0,
      OCULTO: 0,
      SIN_PERFIL: 6,

    });

  });


  // ====================================================
  // EST-SER-05
  // ====================================================

  test('mantiene independientes las tres dimensiones de organizaciones', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    const total =
      resultado.resumen.totalOrganizaciones;

    expect(
      sumar(resultado.organizaciones.porEstado)
    ).toBe(total);

    expect(
      sumar(resultado.organizaciones.porEstadoCuenta)
    ).toBe(total);

    expect(
      sumar(resultado.organizaciones.porEstadoPerfilPublico)
    ).toBe(total);

  });


  // ====================================================
  // EST-SER-06
  // ====================================================

  test('excluye los borradores de la distribución histórica de oportunidades', async () => {

    repository.obtenerOportunidadesGlobalesPorEstado
      .mockResolvedValue([

        { estado: 'PUBLICADA', cantidad: 32 },
        { estado: 'CERRADA', cantidad: 5 },
        { estado: 'FINALIZADA', cantidad: 12 },
        { estado: 'CANCELADA', cantidad: 13 },

        // Registro inesperado para verificar la protección
        { estado: 'BORRADOR', cantidad: 1 },

      ]);

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(resultado.oportunidades.porEstado).toEqual({

      PUBLICADA: 32,
      CERRADA: 5,
      FINALIZADA: 12,
      CANCELADA: 13,

    });

    expect(resultado.oportunidades.porEstado)
      .not.toHaveProperty('BORRADOR');

    expect(
      sumar(resultado.oportunidades.porEstado)
    ).toBe(62);

  });


  // ====================================================
  // EST-SER-07
  // ====================================================

  test('conserva las siete categorías incluyendo aquellas sin actividad', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    const categorias =
      resultado.oportunidades.porTipoActividad;

    expect(categorias).toHaveLength(7);

    expect(
      categorias.find(item => item.idTipoActividad === 3)
    ).toEqual({

      idTipoActividad: 3,
      nombre: 'Salud',
      cantidad: 0,

    });

  });


  // ====================================================
  // EST-SER-08
  // ====================================================

  test('la distribución por categoría coincide con las oportunidades consideradas válidas', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    const estados =
      resultado.oportunidades.porEstado;

    const totalCategorias =
      resultado.oportunidades.porTipoActividad.reduce(
        (total, item) => total + item.cantidad,
        0
      );

    expect(totalCategorias).toBe(

      estados.PUBLICADA +
      estados.CERRADA +
      estados.FINALIZADA

    );

    expect(totalCategorias).toBe(49);

  });


  // ====================================================
  // EST-SER-09
  // ====================================================

  test('conserva los valores y posiciones del ranking de oportunidades', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      resultado.rankings.organizacionesPorOportunidades
    ).toEqual([

      {
        posicion: 1,
        idOrganizacion: 'org-1',
        razonSocial: 'Organización A',
        totalOportunidades: 48,
      },

      {
        posicion: 2,
        idOrganizacion: 'org-2',
        razonSocial: 'Organización B',
        totalOportunidades: 1,
      },

    ]);

  });


  // ====================================================
  // EST-SER-10
  // ====================================================

  test('los rankings de participación conservan las participaciones completadas', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    const participacionesOrganizaciones =
      resultado.rankings.organizacionesPorParticipacion
        .reduce(
          (total, item) =>
            total + item.participacionesCompletadas,
          0
        );

    const participacionesVoluntarios =
      resultado.rankings.voluntariosPorParticipacion
        .reduce(
          (total, item) =>
            total + item.oportunidadesCompletadas,
          0
        );

    expect(participacionesOrganizaciones)
      .toBe(7);

    expect(participacionesVoluntarios)
      .toBe(7);

    expect(resultado.inscripciones.totalCompletadas)
      .toBe(7);

  });


  // ====================================================
  // EST-SER-11
  // ====================================================

  test('las inscripciones y donaciones mantienen distribuciones consistentes', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      sumar(resultado.inscripciones.porEstado)
    ).toBe(42);

    expect(
      sumar(resultado.donaciones.porEstado)
    ).toBe(39);

    expect(resultado.inscripciones.totalAceptadas)
      .toBe(

        resultado.inscripciones.porEstado.ACEPTADA +
        resultado.inscripciones.porEstado.COMPLETADA +
        resultado.inscripciones.porEstado.AUSENTE

      );

    expect(resultado.donaciones.totalRecibidas)
      .toBe(resultado.donaciones.porEstado.RECIBIDA);

    expect(
      resultado.rankings.organizacionesPorDonaciones[0]
        .donacionesRecibidas
    ).toBe(4);
        expect(
      resultado.rankings.voluntariosPorDonaciones[0]
        .donacionesRealizadas
    ).toBe(4);

  });


  // ====================================================
  // EST-SER-12
  // ====================================================

  test('normaliza correctamente cantidades numéricas recibidas como texto', async () => {

    repository.obtenerVoluntariosPorEstadoCuenta
      .mockResolvedValue([

        { estado: 'ACTIVA', cantidad: '6' },
        { estado: 'BLOQUEADA', cantidad: '1' },

      ]);

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      resultado.usuarios.voluntariosPorEstadoCuenta
    ).toEqual({

      ACTIVA: 6,
      BLOQUEADA: 1,

    });

  });


  // ====================================================
  // EST-SER-13
  // ====================================================

  test('normaliza distribuciones vacías y rankings sin resultados', async () => {

    repository.obtenerResumenGlobal.mockResolvedValue({

      total_usuarios: 0,
      total_organizaciones: 0,
      total_oportunidades: 0,
      total_oportunidades_activas: 0,
      total_inscripciones: 0,
      total_donaciones: 0,

    });

    repository.obtenerUsuariosPorRol.mockResolvedValue([]);
    repository.obtenerOrganizacionesPorEstado.mockResolvedValue([]);
    repository.obtenerOportunidadesGlobalesPorEstado.mockResolvedValue([]);
    repository.obtenerInscripcionesGlobalesPorEstado.mockResolvedValue([]);
    repository.obtenerDonacionesGlobalesPorEstado.mockResolvedValue([]);

    repository.obtenerVoluntariosPorEstadoCuenta
      .mockResolvedValue([]);

    repository.obtenerOrganizacionesPorEstadoCuenta
      .mockResolvedValue([]);

    repository.obtenerOrganizacionesPorEstadoPerfilPublico
      .mockResolvedValue([]);

    repository.obtenerMetricasGlobalesParticipacion
      .mockResolvedValue({});

    repository.obtenerMetricasGlobalesDonaciones
      .mockResolvedValue({});

    repository.obtenerTopOrganizacionesPorOportunidades
      .mockResolvedValue([]);

    repository.obtenerTopOrganizacionesPorParticipacion
      .mockResolvedValue([]);

    repository.obtenerTopOrganizacionesPorDonaciones
      .mockResolvedValue([]);

    repository.obtenerTopVoluntariosPorParticipacion
      .mockResolvedValue([]);
      repository.obtenerTopVoluntariosPorDonaciones
  .mockResolvedValue([]);

    repository.obtenerOportunidadesGlobalesPorTipoActividad
      .mockResolvedValue([

        {
          id_tipo_actividad: 3,
          nombre: 'Salud',
          cantidad: 0,
        },

      ]);

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      sumar(resultado.usuarios.voluntariosPorEstadoCuenta)
    ).toBe(0);

    expect(
      sumar(resultado.organizaciones.porEstadoCuenta)
    ).toBe(0);

    expect(
      sumar(resultado.organizaciones.porEstadoPerfilPublico)
    ).toBe(0);

    expect(
      sumar(resultado.oportunidades.porEstado)
    ).toBe(0);

    expect(
      sumar(resultado.inscripciones.porEstado)
    ).toBe(0);

    expect(
      sumar(resultado.donaciones.porEstado)
    ).toBe(0);

    expect(resultado.oportunidades.porTipoActividad)
      .toEqual([

        {
          idTipoActividad: 3,
          nombre: 'Salud',
          cantidad: 0,
        },

      ]);

  expect(resultado.rankings).toEqual({

  organizacionesPorOportunidades: [],
  organizacionesPorParticipacion: [],
  organizacionesPorDonaciones: [],
  voluntariosPorParticipacion: [],
  voluntariosPorDonaciones: [],

});

  });


  // ====================================================
  // EST-SER-14
  // ====================================================

  test('rechaza estados desconocidos en las nuevas distribuciones', async () => {

    repository.obtenerVoluntariosPorEstadoCuenta
      .mockResolvedValue([

        { estado: 'DESCONOCIDO', cantidad: 1 },

      ]);

    await expect(
      service.obtenerEstadisticasGlobales()
    ).rejects.toThrow(
      'Estado estadístico no reconocido'
    );

  });


  // ====================================================
  // EST-SER-15
  // ====================================================

  test('rechaza estados duplicados en una distribución', async () => {

    repository.obtenerVoluntariosPorEstadoCuenta
      .mockResolvedValue([

        { estado: 'ACTIVA', cantidad: 6 },
        { estado: 'ACTIVA', cantidad: 1 },

      ]);

    await expect(
      service.obtenerEstadisticasGlobales()
    ).rejects.toThrow(
      'Estado duplicado en la distribución'
    );

  });


  // ====================================================
  // EST-SER-16
  // ====================================================

  test('rechaza cantidades estadísticas negativas, ausentes o inválidas', async () => {

    const cantidadesInvalidas = [

      -1,
      null,
      '',
      'no numerico',
      1.5,
      Infinity,

    ];

    for (const cantidad of cantidadesInvalidas) {

      repository.obtenerVoluntariosPorEstadoCuenta
        .mockResolvedValue([

          { estado: 'ACTIVA', cantidad },

        ]);

      await expect(
        service.obtenerEstadisticasGlobales()
      ).rejects.toThrow(
        /Cantidad estadística (ausente|inválida)/
      );

    }

  });


  // ====================================================
  // EST-SER-17
  // ====================================================

  test('rechaza categorías duplicadas o con datos inválidos', async () => {

    repository.obtenerOportunidadesGlobalesPorTipoActividad
      .mockResolvedValue([

        {
          id_tipo_actividad: 3,
          nombre: 'Salud',
          cantidad: 1,
        },

        {
          id_tipo_actividad: 3,
          nombre: 'Salud',
          cantidad: 2,
        },

      ]);

    await expect(
      service.obtenerEstadisticasGlobales()
    ).rejects.toThrow(
      'Tipo de actividad duplicado'
    );

    repository.obtenerOportunidadesGlobalesPorTipoActividad
      .mockResolvedValue([

        {
          id_tipo_actividad: 3,
          nombre: 'Salud',
          cantidad: -2,
        },

      ]);

    await expect(
      service.obtenerEstadisticasGlobales()
    ).rejects.toThrow(
      'La distribución por tipo de actividad contiene datos inválidos'
    );

  });


  // ====================================================
  // EST-SER-18
  // ====================================================

  test('propaga los errores del repositorio sin devolver estadísticas parciales', async () => {

    repository.obtenerVoluntariosPorEstadoCuenta
      .mockRejectedValue(
        new Error('Error simulado del repositorio')
      );

    await expect(
      service.obtenerEstadisticasGlobales()
    ).rejects.toThrow(
      'Error simulado del repositorio'
    );

  });

});


// ======================================================
// REGRESIÓN DE ESTADÍSTICAS INSTITUCIONALES
// ======================================================

describe('Actividad 4.11 - Regresión de estadísticas de organización', () => {

  // ====================================================
  // EST-SER-19
  // ====================================================

  test('las estadísticas propias conservan su estructura y no ejecutan consultas globales', async () => {

    const idOrganizacion = 'org-1';

    repository.obtenerResumenOrganizacion
      .mockResolvedValue({

        oportunidades_activas: 3,
        inscripciones_recibidas: 10,
        participaciones_completadas: 4,
        donaciones_recibidas: 2,

      });

    repository.obtenerResumenOportunidades
      .mockResolvedValue({

        total_oportunidades: 5,
        promedio_inscripciones: '2.00',

      });

    repository.obtenerTopOportunidades
      .mockResolvedValue([]);

    repository.obtenerOcupacionOportunidades
      .mockResolvedValue([]);

    repository.obtenerInscripcionesPorEstado
      .mockResolvedValue([

        {
          estado: 'COMPLETADA',
          cantidad: 4,
        },

      ]);

    repository.obtenerMetricasInscripciones
      .mockResolvedValue({

        total_inscripciones: 10,
        total_aceptadas: 6,
        total_completadas: 4,
        total_ausentes: 1,
        tasa_aceptacion: '75.00',
        tasa_participacion: '80.00',
        tiempo_promedio_respuesta_horas: '12.50',

      });

    repository.obtenerDonacionesPorEstado
      .mockResolvedValue([

        {
          estado: 'RECIBIDA',
          cantidad: 2,
        },

      ]);

    repository.obtenerMetricasDonaciones
      .mockResolvedValue({

        total_ofertas: 5,
        total_recibidas: 2,
        tasa_concrecion: '40.00',

      });

    repository.obtenerDonacionesPorCategoria
      .mockResolvedValue([]);

    const resultado =
      await service.obtenerEstadisticasOrganizacion(
        idOrganizacion
      );

    expect(resultado.resumen).toEqual({

      oportunidadesActivas: 3,
      inscripcionesRecibidas: 10,
      participacionesCompletadas: 4,
      donacionesRecibidas: 2,

    });

    expect(resultado.oportunidades.total)
      .toBe(5);

    expect(resultado.oportunidades.promedioInscripciones)
      .toBe(2);

    expect(resultado.oportunidades.topParticipacion)
      .toEqual([]);

    expect(resultado.oportunidades.ocupacion)
      .toEqual([]);

    expect(resultado.inscripciones.tasaParticipacion)
      .toBe(80);

    expect(resultado.donaciones.tasaConcrecion)
      .toBe(40);

    expect(
      repository.obtenerResumenOrganizacion
    ).toHaveBeenCalledWith(idOrganizacion);

    expect(
      repository.obtenerVoluntariosPorEstadoCuenta
    ).not.toHaveBeenCalled();

    expect(
      repository.obtenerOrganizacionesPorEstadoCuenta
    ).not.toHaveBeenCalled();

    expect(
      repository.obtenerOrganizacionesPorEstadoPerfilPublico
    ).not.toHaveBeenCalled();

    expect(
      repository.obtenerOportunidadesGlobalesPorTipoActividad
    ).not.toHaveBeenCalled();

    expect(
      repository.obtenerResumenGlobal
    ).not.toHaveBeenCalled();

        expect(
      repository.obtenerTopVoluntariosPorDonaciones
    ).not.toHaveBeenCalled();

    expect(resultado)
      .not.toHaveProperty('rankings');

  });

});


// ======================================================
// RANKING DE VOLUNTARIOS POR DONACIONES REALIZADAS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

describe('Actividad 4.11 - Ranking de voluntarios por donaciones', () => {

  // ====================================================
  // EST-SER-20
  // ====================================================

  test('incorpora correctamente el nuevo ranking a las estadísticas globales', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      resultado.rankings.voluntariosPorDonaciones
    ).toEqual([

      {
        posicion: 1,
        idVoluntario: 'vol-1',
        nombre: 'Voluntario',
        apellido: 'Uno',
        donacionesRealizadas: 4,
      },

    ]);

    expect(
      repository.obtenerTopVoluntariosPorDonaciones
    ).toHaveBeenCalledTimes(1);

    expect(
      repository.obtenerTopVoluntariosPorDonaciones
    ).toHaveBeenCalledWith();

  });


  // ====================================================
  // EST-SER-21
  // ====================================================

  test('asigna posiciones consecutivas y convierte las cantidades a números', async () => {

    repository.obtenerTopVoluntariosPorDonaciones
      .mockResolvedValue([

        {
          id_voluntario: 'vol-1',
          nombre: 'Voluntario',
          apellido: 'Uno',
          donaciones_realizadas: '3',
        },

        {
          id_voluntario: 'vol-2',
          nombre: 'Voluntario',
          apellido: 'Dos',
          donaciones_realizadas: '1',
        },

      ]);

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      resultado.rankings.voluntariosPorDonaciones
    ).toEqual([

      {
        posicion: 1,
        idVoluntario: 'vol-1',
        nombre: 'Voluntario',
        apellido: 'Uno',
        donacionesRealizadas: 3,
      },

      {
        posicion: 2,
        idVoluntario: 'vol-2',
        nombre: 'Voluntario',
        apellido: 'Dos',
        donacionesRealizadas: 1,
      },

    ]);

  });


  // ====================================================
  // EST-SER-22
  // ====================================================

  test('conserva el orden determinado por el repositorio cuando existen empates', async () => {

    repository.obtenerTopVoluntariosPorDonaciones
      .mockResolvedValue([

        {
          id_voluntario: 'vol-2',
          nombre: 'Ana',
          apellido: 'Alvarez',
          donaciones_realizadas: 2,
        },

        {
          id_voluntario: 'vol-1',
          nombre: 'Juan',
          apellido: 'Gonzalez',
          donaciones_realizadas: 2,
        },

      ]);

    const resultado =
      await service.obtenerEstadisticasGlobales();

    const ranking =
      resultado.rankings.voluntariosPorDonaciones;

    expect(
      ranking.map(item => item.idVoluntario)
    ).toEqual([
      'vol-2',
      'vol-1',
    ]);

    expect(
      ranking.map(item => item.posicion)
    ).toEqual([1, 2]);

    expect(
      ranking.map(item => item.donacionesRealizadas)
    ).toEqual([2, 2]);

  });


  // ====================================================
  // EST-SER-23
  // ====================================================

  test('conserva los cuatro rankings anteriores al incorporar el nuevo indicador', async () => {

    const resultado =
      await service.obtenerEstadisticasGlobales();

    expect(
      Object.keys(resultado.rankings).sort()
    ).toEqual([

      'organizacionesPorOportunidades',
      'organizacionesPorParticipacion',
      'organizacionesPorDonaciones',
      'voluntariosPorParticipacion',
      'voluntariosPorDonaciones',

    ].sort());

    expect(
      resultado.rankings.organizacionesPorOportunidades
    ).toHaveLength(2);

    expect(
      resultado.rankings.organizacionesPorParticipacion
    ).toHaveLength(1);

    expect(
      resultado.rankings.organizacionesPorDonaciones
    ).toHaveLength(1);

    expect(
      resultado.rankings.voluntariosPorParticipacion
    ).toHaveLength(2);

  });


  // ====================================================
  // EST-SER-24
  // ====================================================

  test('propaga los errores del nuevo ranking sin devolver estadísticas parciales', async () => {

    repository.obtenerTopVoluntariosPorDonaciones
      .mockRejectedValue(

        new Error(
          'Error simulado del ranking de donaciones'
        )

      );

    await expect(

      service.obtenerEstadisticasGlobales()

    ).rejects.toThrow(

      'Error simulado del ranking de donaciones'

    );

  });

});