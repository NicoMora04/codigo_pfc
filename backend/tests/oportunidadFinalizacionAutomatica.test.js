jest.mock('../src/config/db', () => ({
  query: jest.fn(),
}));

const pool = require('../src/config/db');
const oportunidadRepository = require('../src/repositories/oportunidadRepository');

describe('oportunidadRepository - finalización automática', () => {
  beforeEach(() => jest.clearAllMocks());

  test('busca oportunidades PUBLICADAS o CERRADAS con fecha_fin alcanzada y no eliminadas', async () => {
    pool.query.mockResolvedValue({ rows: [{ id_oportunidad: 'op-1' }] });

    const rows = await oportunidadRepository.buscarOportunidadesVencidasParaFinalizar(30);

    expect(rows).toEqual([{ id_oportunidad: 'op-1' }]);
    expect(pool.query).toHaveBeenCalledWith(
      expect.stringContaining("estado IN ('PUBLICADA', 'CERRADA')"),
      [30]
    );
    const sql = pool.query.mock.calls[0][0];
    expect(sql).toContain('eliminado_en IS NULL');
    expect(sql).toContain('fecha_fin <= clock_timestamp()');
  });

  test('finaliza solamente si sigue PUBLICADA/CERRADA, vencida y no eliminada', async () => {
    const db = { query: jest.fn().mockResolvedValue({ rows: [{ id_oportunidad: 'op-1', estado: 'FINALIZADA' }] }) };

    const result = await oportunidadRepository.finalizarOportunidadVencida('op-1', 'org-1', db);

    expect(result).toEqual({ id_oportunidad: 'op-1', estado: 'FINALIZADA' });
    expect(db.query).toHaveBeenCalledWith(
      expect.stringContaining("estado IN ('PUBLICADA', 'CERRADA')"),
      ['op-1', 'org-1']
    );
    const sql = db.query.mock.calls[0][0];
    expect(sql).toContain("estado = 'FINALIZADA'");
    expect(sql).toContain('cerrado_en = COALESCE(cerrado_en, clock_timestamp())');
    expect(sql).toContain('finalizado_en = clock_timestamp()');
    expect(sql).toContain('fecha_fin <= clock_timestamp()');
    expect(sql).toContain('eliminado_en IS NULL');
  });
});
