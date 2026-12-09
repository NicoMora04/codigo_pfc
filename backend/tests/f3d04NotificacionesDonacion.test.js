jest.mock('../src/config/db', () => ({ query: jest.fn() }));

const repo = require('../src/repositories/notificacionRepository');
const id = '11111111-1111-4111-8111-111111111111';

const eventos = [
  ['DONACION_RECHAZADA', 'RECHAZADA'],
  ['DONACION_RECIBIDA', 'RECIBIDA'],
  ['DONACION_COORDINACION_ACTUALIZADA', 'ACEPTADA'],
];

describe('F3.D - notificaciones de gestión', () => {
  test.each(eventos)('%s utiliza el estado y destinatario correctos', async (tipo, estado) => {
    const rows = [{ id_notificacion: id, tipo }];
    const db = { query: jest.fn().mockResolvedValue({ rows }) };

    await expect(repo.crearPorGestionDonacion(id, tipo, db)).resolves.toEqual(rows);

    const [sql, parametros] = db.query.mock.calls[0];
    expect(sql).toContain('d.id_voluntario');
    expect(sql).toContain("u.estado_cuenta = 'ACTIVA'");
    expect(sql).toContain("WHERE tipo <> 'DONACION_COORDINACION_ACTUALIZADA'");
    expect(parametros).toEqual([id, expect.any(String), expect.any(String), tipo, estado]);
  });

  test('rechaza tipos desconocidos antes de acceder a PostgreSQL', async () => {
    const db = { query: jest.fn() };
    await expect(repo.crearPorGestionDonacion(id, 'INVALIDO', db)).rejects.toThrow();
    expect(db.query).not.toHaveBeenCalled();
  });
});
