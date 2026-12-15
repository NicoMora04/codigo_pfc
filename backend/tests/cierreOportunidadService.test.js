jest.mock('../src/config/db', () => ({
  connect: jest.fn(),
}));

jest.mock('../src/repositories/oportunidadRepository', () => ({
  cerrarOportunidad: jest.fn(),
  finalizarOportunidadVencida: jest.fn(),
}));

jest.mock('../src/repositories/inscripcionRepository', () => ({
  rechazarPendientesPorCierre: jest.fn(),
}));

jest.mock('../src/repositories/notificacionRepository', () => ({
  crearPorRechazoAutomaticoInscripcion: jest.fn(),
  crearPorFinalizacionAutomaticaOportunidad: jest.fn(),
}));

jest.mock('../src/repositories/envioPushRepository', () => ({
  crearPendientesPorNotificacion: jest.fn(),
}));

const pool = require('../src/config/db');
const oportunidadRepository = require('../src/repositories/oportunidadRepository');
const inscripcionRepository = require('../src/repositories/inscripcionRepository');
const notificacionRepository = require('../src/repositories/notificacionRepository');
const envioPushRepository = require('../src/repositories/envioPushRepository');
const service = require('../src/services/cierreOportunidadService');

const crearClient = () => ({
  query: jest.fn().mockResolvedValue({ rows: [] }),
  release: jest.fn(),
});

describe('cierreOportunidadService - finalización automática', () => {
  let client;

  beforeEach(() => {
    jest.clearAllMocks();
    client = crearClient();
    pool.connect.mockResolvedValue(client);
  });

  test('finaliza, rechaza pendientes, notifica y confirma en una transacción', async () => {
    const oportunidad = { id_oportunidad: 'op-1', estado: 'FINALIZADA' };
    oportunidadRepository.finalizarOportunidadVencida.mockResolvedValue(oportunidad);
    inscripcionRepository.rechazarPendientesPorCierre.mockResolvedValue([
      { id_inscripcion: 'ins-1' },
      { id_inscripcion: 'ins-2' },
    ]);
    notificacionRepository.crearPorRechazoAutomaticoInscripcion
      .mockResolvedValueOnce([{ id_notificacion: 'n-1' }])
      .mockResolvedValueOnce([]);
    notificacionRepository.crearPorFinalizacionAutomaticaOportunidad
      .mockResolvedValue([{ id_notificacion: 'n-org' }]);

    await expect(service.finalizarAutomaticamente('op-1', 'org-1'))
      .resolves.toBe(oportunidad);

    expect(client.query).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(oportunidadRepository.finalizarOportunidadVencida)
      .toHaveBeenCalledWith('op-1', 'org-1', client);
    expect(inscripcionRepository.rechazarPendientesPorCierre)
      .toHaveBeenCalledWith('op-1', client);
    expect(notificacionRepository.crearPorRechazoAutomaticoInscripcion)
      .toHaveBeenCalledTimes(2);
    expect(notificacionRepository.crearPorFinalizacionAutomaticaOportunidad)
      .toHaveBeenCalledWith('op-1', client);
    expect(envioPushRepository.crearPendientesPorNotificacion)
      .toHaveBeenCalledTimes(2);
    expect(client.query).toHaveBeenLastCalledWith('COMMIT');
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  test('omite una oportunidad que otra ejecución ya finalizó', async () => {
    oportunidadRepository.finalizarOportunidadVencida.mockResolvedValue(null);

    await expect(service.finalizarAutomaticamente('op-1', 'org-1'))
      .resolves.toBeNull();

    expect(client.query).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(client.query).toHaveBeenLastCalledWith('ROLLBACK');
    expect(inscripcionRepository.rechazarPendientesPorCierre).not.toHaveBeenCalled();
    expect(notificacionRepository.crearPorFinalizacionAutomaticaOportunidad).not.toHaveBeenCalled();
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  test('revierte la transición si falla la generación de notificaciones', async () => {
    oportunidadRepository.finalizarOportunidadVencida.mockResolvedValue({
      id_oportunidad: 'op-1', estado: 'FINALIZADA',
    });
    inscripcionRepository.rechazarPendientesPorCierre.mockResolvedValue([]);
    notificacionRepository.crearPorFinalizacionAutomaticaOportunidad
      .mockRejectedValue(new Error('fallo de notificación'));

    await expect(service.finalizarAutomaticamente('op-1', 'org-1'))
      .rejects.toThrow('fallo de notificación');

    expect(client.query).toHaveBeenLastCalledWith('ROLLBACK');
    expect(client.release).toHaveBeenCalledTimes(1);
  });
});
