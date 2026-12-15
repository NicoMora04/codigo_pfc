jest.mock('../src/repositories/oportunidadRepository', () => ({
  buscarOportunidadesVencidasParaFinalizar: jest.fn(),
}));

jest.mock('../src/services/cierreOportunidadService', () => ({
  finalizarAutomaticamente: jest.fn(),
}));

const oportunidadRepository = require('../src/repositories/oportunidadRepository');
const cierreOportunidadService = require('../src/services/cierreOportunidadService');
const worker = require('../src/services/cierreOportunidadWorker');

describe('cierreOportunidadWorker - finalización automática', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('procesa oportunidades publicadas/cerradas vencidas y contabiliza resultados', async () => {
    oportunidadRepository.buscarOportunidadesVencidasParaFinalizar.mockResolvedValue([
      { id_oportunidad: 'op-1', id_organizacion: 'org-1', estado: 'PUBLICADA' },
      { id_oportunidad: 'op-2', id_organizacion: 'org-2', estado: 'CERRADA' },
      { id_oportunidad: 'op-3', id_organizacion: 'org-3', estado: 'PUBLICADA' },
    ]);
    cierreOportunidadService.finalizarAutomaticamente
      .mockResolvedValueOnce({ id_oportunidad: 'op-1', estado: 'FINALIZADA' })
      .mockResolvedValueOnce(null)
      .mockRejectedValueOnce(new Error('fallo de prueba'));

    const resultado = await worker.procesarLote(25);

    expect(oportunidadRepository.buscarOportunidadesVencidasParaFinalizar)
      .toHaveBeenCalledWith(25);
    expect(cierreOportunidadService.finalizarAutomaticamente)
      .toHaveBeenNthCalledWith(1, 'op-1', 'org-1');
    expect(cierreOportunidadService.finalizarAutomaticamente)
      .toHaveBeenNthCalledWith(2, 'op-2', 'org-2');
    expect(cierreOportunidadService.finalizarAutomaticamente)
      .toHaveBeenNthCalledWith(3, 'op-3', 'org-3');
    expect(resultado).toEqual({
      total: 3,
      finalizadas: 1,
      omitidas: 1,
      errores: 1,
    });
  });

  test('devuelve lote vacío sin intentar transiciones', async () => {
    oportunidadRepository.buscarOportunidadesVencidasParaFinalizar.mockResolvedValue([]);

    await expect(worker.procesarLote()).resolves.toEqual({
      total: 0,
      finalizadas: 0,
      omitidas: 0,
      errores: 0,
    });
    expect(cierreOportunidadService.finalizarAutomaticamente).not.toHaveBeenCalled();
  });
});
