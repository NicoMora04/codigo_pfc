// F3.E.2–E.4: ejecutar la lógica real con PostgreSQL y FS simulados.
jest.mock('../src/config/db', () => ({ query: jest.fn(), connect: jest.fn() }));
jest.mock('fs/promises', () => ({ unlink: jest.fn() }));
const pool = require('../src/config/db');
const fs = require('fs/promises');
const repo = require('../src/repositories/organizacionIdentidadRepository');
const servicio = require('../src/services/organizacionIdentidadService');
const idUsuario = '11111111-1111-4111-8111-111111111111';
const idOrganizacion = '22222222-2222-4222-8222-222222222222';
const prefijo = '/uploads/perfiles/';
const nuevo = 'institucional-12345678-1234-4234-8234-123456789abc.png';
const previo = 'institucional-87654321-4321-4321-8321-cba987654321.png';
const archivo = { filename: nuevo, mimetype: 'image/png', size: 68 };
const resultado = rows => ({ rows });

function prepararTransaccion(campo, anterior, valor) {
  const cliente = { query: jest.fn(), release: jest.fn() };
  pool.connect.mockResolvedValue(cliente);
  cliente.query.mockResolvedValueOnce(resultado([]))
    .mockResolvedValueOnce(resultado([{ [campo]: anterior }]))
    .mockResolvedValueOnce(resultado([{ id_organizacion: idOrganizacion, [campo]: valor }]))
    .mockResolvedValueOnce(resultado([]));
  return cliente;
}

beforeEach(() => { jest.resetAllMocks(); fs.unlink.mockResolvedValue(); });

test('E2 normaliza el celular obligatorio y modifica únicamente el propio teléfono', async () => {
  pool.query.mockResolvedValue(resultado([{ id_organizacion: idOrganizacion, telefono: '+5493425551234' }]));
  expect(await servicio.actualizarTelefono(idUsuario, '+54 9 (342) 5551234')).toEqual({ id_organizacion: idOrganizacion, telefono: '+5493425551234' });
  const [sql, params] = pool.query.mock.calls[0];
  expect(sql).toMatch(/UPDATE organizacion SET telefono = \$2/);
  expect(sql).toMatch(/WHERE id_usuario = \$1/);
  expect(sql).not.toMatch(/estado_verificacion|perfil_publico|portada_url|foto_perfil_url/);
  expect(params).toEqual([idUsuario, '+5493425551234']);
});

test.each([null, '', '3425551234', '+543425551234', '+549123', '+123456789', 123])('E2 rechaza teléfono inválido %p antes de modificar', async telefono => {
  await expect(servicio.actualizarTelefono(idUsuario, telefono)).rejects.toMatchObject({ status: 400 });
  expect(pool.query).not.toHaveBeenCalled();
});

test('E2 no permite editar una organización inexistente', async () => {
  pool.query.mockResolvedValue(resultado([]));
  await expect(servicio.actualizarTelefono(idUsuario, '+5493425551234')).rejects.toMatchObject({ status: 404 });
});

test.each([['logo', 'foto_perfil_url'], ['portada', 'portada_url']])('E3/E4 guarda %s con bloqueo y sin modificar el otro campo ni perfil web', async (tipo, campo) => {
  const cliente = prepararTransaccion(campo, prefijo + previo, prefijo + nuevo);
  const respuesta = await servicio.guardarImagen(idUsuario, tipo, archivo);
  expect(respuesta).toEqual({ id_organizacion: idOrganizacion, [campo]: prefijo + nuevo });
  const llamadas = cliente.query.mock.calls;
  expect(llamadas[0][0]).toBe('BEGIN');
  expect(llamadas[1][0]).toMatch(new RegExp(`SELECT ${campo} FROM organizacion WHERE id_usuario = \\$1 FOR UPDATE`));
  expect(llamadas[1][1]).toEqual([idUsuario]);
  expect(llamadas[2][0]).toMatch(new RegExp(`UPDATE organizacion SET ${campo} = \\$2`));
  expect(llamadas[2][0]).not.toMatch(/estado_verificacion|perfil_publico/);
  expect(llamadas[2][0]).not.toContain(tipo === 'logo' ? 'portada_url' : 'foto_perfil_url');
  expect(llamadas[2][1]).toEqual([idUsuario, prefijo + nuevo]);
  expect(llamadas[3][0]).toBe('COMMIT');
  expect(fs.unlink).toHaveBeenCalledTimes(1);
  expect(fs.unlink.mock.calls[0][0]).toContain(previo);
  expect(cliente.query.mock.invocationCallOrder[3]).toBeLessThan(fs.unlink.mock.invocationCallOrder[0]);
  expect(cliente.release).toHaveBeenCalledWith(false);
});

test.each([['logo','foto_perfil_url'], ['portada','portada_url']])('E3/E4 elimina %s sin modificar los demás atributos', async (tipo, campo) => {
  const cliente = prepararTransaccion(campo, prefijo + previo, null);
  expect(await servicio.eliminarImagen(idUsuario, tipo)).toEqual({ id_organizacion: idOrganizacion, [campo]: null });
  expect(cliente.query.mock.calls[2][1]).toEqual([idUsuario, null]);
  expect(fs.unlink).toHaveBeenCalledTimes(1);
});

test.each(['/uploads/perfiles/perfil-123-456.jpg', '/uploads/perfiles/../../secret.png', 'https://ejemplo.org/imagen.png'])('E3/E4 nunca borra imágenes ajenas o heredadas: %s', async anterior => {
  prepararTransaccion('foto_perfil_url', anterior, prefijo + nuevo);
  await servicio.guardarImagen(idUsuario, 'logo', archivo);
  expect(fs.unlink).not.toHaveBeenCalled();
});

test.each(['galeria', '__proto__', 'toString', 'logo; DROP TABLE organizacion'])('E3/E4 rechaza columna no autorizada %s', async tipo => {
  await expect(repo.actualizarImagen(idUsuario, tipo, null)).rejects.toMatchObject({ status: 400 });
  expect(pool.connect).not.toHaveBeenCalled();
});

test('E3/E4 rechaza formato y tamaño inválidos antes de persistir', async () => {
  await expect(servicio.guardarImagen(idUsuario, 'logo', { ...archivo, mimetype: 'image/gif' })).rejects.toMatchObject({ status: 400 });
  await expect(servicio.guardarImagen(idUsuario, 'portada', { ...archivo, size: 5 * 1024 * 1024 + 1 })).rejects.toMatchObject({ status: 413 });
  expect(pool.connect).not.toHaveBeenCalled();
  expect(fs.unlink).toHaveBeenCalledTimes(2);
});

test('E3/E4 revierte un error previo a COMMIT, conserva la foto anterior y retira la nueva', async () => {
  const cliente = { query: jest.fn(), release: jest.fn() };
  pool.connect.mockResolvedValue(cliente);
  cliente.query.mockResolvedValueOnce(resultado([])).mockResolvedValueOnce(resultado([{ foto_perfil_url: prefijo + previo }]))
    .mockRejectedValueOnce(new Error('Fallo de actualización')).mockResolvedValueOnce(resultado([]));
  await expect(servicio.guardarImagen(idUsuario, 'logo', archivo)).rejects.toThrow('Fallo de actualización');
  expect(cliente.query.mock.calls[3][0]).toBe('ROLLBACK');
  expect(fs.unlink).toHaveBeenCalledTimes(1);
  expect(fs.unlink.mock.calls[0][0]).toContain(nuevo);
});

test('E3/E4 conserva ambos archivos si el resultado de COMMIT es incierto', async () => {
  const cliente = { query: jest.fn(), release: jest.fn() };
  pool.connect.mockResolvedValue(cliente);
  cliente.query.mockResolvedValueOnce(resultado([])).mockResolvedValueOnce(resultado([{ foto_perfil_url: prefijo + previo }]))
    .mockResolvedValueOnce(resultado([{ id_organizacion: idOrganizacion, foto_perfil_url: prefijo + nuevo }]))
    .mockRejectedValueOnce(new Error('Conexión interrumpida durante COMMIT')).mockResolvedValueOnce(resultado([]));
  await expect(servicio.guardarImagen(idUsuario, 'logo', archivo)).rejects.toThrow('Conexión interrumpida');
  expect(fs.unlink).not.toHaveBeenCalled();
});
