const request = require('supertest');
const fs = require('fs/promises');
const path = require('path');
const { configurarAutenticacionPruebas, generarTokenPrueba, configurarRepositorioSesionPruebas } = require('./helpers/sessionTestHelper');
configurarAutenticacionPruebas();
jest.mock('../src/config/db', () => ({ query: jest.fn(), connect: jest.fn() }));
jest.mock('../src/repositories/sessionRepository', () => ({ consultarEstadoAutenticacion: jest.fn() }));
const pool = require('../src/config/db');
const sesiones = require('../src/repositories/sessionRepository');
const app = require('../src/index');
const idUsuario = '11111111-1111-4111-8111-111111111111';
const idOrganizacion = '22222222-2222-4222-8222-222222222222';
const token = generarTokenPrueba({ id: idUsuario, rol: 'ORGANIZACION' });
const tokenVoluntario = generarTokenPrueba({ rol: 'VOLUNTARIO' });
const tokenAdmin = generarTokenPrueba({ rol: 'ADMIN' });
const base = '/api/organizaciones/mi-organizacion';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jXq8AAAAASUVORK5CYII=', 'base64');
const archivosPrueba = new Set();
let org, perfilWeb;
const autenticar = req => req.set('Authorization', `Bearer ${token}`);
const guardarArchivoPrueba = url => {
  if (typeof url === 'string' && /^\/uploads\/perfiles\/institucional-[\da-f-]+\.png$/i.test(url)) archivosPrueba.add(url);
};

beforeEach(() => {
  jest.resetAllMocks(); configurarRepositorioSesionPruebas(sesiones);
  org = { id_organizacion: idOrganizacion, id_usuario: idUsuario, telefono: '+5493425550000', estado_verificacion: 'PENDIENTE', foto_perfil_url: null, portada_url: null };
  perfilWeb = null;
  pool.query.mockImplementation(async (sql, params) => {
    if (sql.includes('UPDATE organizacion SET telefono')) {
      expect(params[0]).toBe(idUsuario);
      expect(sql).not.toMatch(/estado_verificacion|perfil_publico/);
      org.telefono = params[1];
      return { rows: [{ id_organizacion: idOrganizacion, telefono: org.telefono }] };
    }
    if (sql.includes('UPDATE organizacion SET sitio_web_externo')) {
      expect(params[0]).toBe(idUsuario);
      expect(sql).toContain('WHERE id_usuario = $1');
      expect(sql).not.toMatch(/estado_verificacion|perfil_publico/);
      org.sitio_web_externo = params[1];
      return { rows: [{ id_organizacion: idOrganizacion, sitio_web_externo: params[1] }] };
    }
    if (sql.includes('LEFT JOIN perfil_publico_organizacion p')) {
      expect(sql).toContain('o.portada_url'); expect(sql).toContain('o.telefono');
      expect(params[0]).toBe(idUsuario);
      return { rows: [{ ...org, slug: perfilWeb?.slug ?? null }] };
    }
    throw new Error('Consulta inesperada: ' + sql);
  });
  pool.connect.mockImplementation(async () => ({ release: jest.fn(), query: async (sql, params) => {
    if (['BEGIN','COMMIT','ROLLBACK'].includes(sql)) return { rows: [] };
    const campo = sql.includes('foto_perfil_url') ? 'foto_perfil_url' : 'portada_url';
    expect(params[0]).toBe(idUsuario);
    expect(sql).not.toMatch(/estado_verificacion|perfil_publico/);
    if (sql.includes('FOR UPDATE')) return { rows: [{ [campo]: org[campo] }] };
    if (sql.includes('UPDATE organizacion')) {
      org[campo] = params[1]; guardarArchivoPrueba(params[1]);
      return { rows: [{ id_organizacion: idOrganizacion, [campo]: params[1] }] };
    }
    throw new Error('Consulta inesperada: ' + sql);
  }}));
});

test('sitio externo: guardar, consultar y retirar sin modificar perfil publicado', async () => {
  perfilWeb = { slug: 'ejemplo' };
  const anterior = { ...perfilWeb };
  const guardar = await autenticar(request(app).patch(`${base}/sitio-web`))
    .send({ sitio_web_externo: ' https://ejemplo.org/ayuda ', id_usuario: 'otro' });
  expect(guardar.status).toBe(200);
  expect(guardar.body.organizacion.sitio_web_externo).toBe('https://ejemplo.org/ayuda');
  const consulta = await autenticar(request(app).get('/api/auth/mi-organizacion'));
  expect(consulta.body.organizacion.sitio_web_externo).toBe('https://ejemplo.org/ayuda');
  const quitar = await autenticar(request(app).patch(`${base}/sitio-web`)).send({ sitio_web_externo: null });
  expect(quitar.status).toBe(200);
  expect(quitar.body.organizacion.sitio_web_externo).toBeNull();
  expect(perfilWeb).toEqual(anterior);
});

test.each(['javascript:alert(1)', 'file:///tmp/test', 'https://usuario:clave@ejemplo.org', 'www.ejemplo.org', 12, undefined])
('sitio externo: rechaza enlace inválido %p', async sitio_web_externo => {
  const r = await autenticar(request(app).patch(`${base}/sitio-web`)).send({ sitio_web_externo });
  expect(r.status).toBe(400);
  expect(pool.query).not.toHaveBeenCalled();
});

test('sitio externo: exige sesión y rol organización', async () => {
  const payload = { sitio_web_externo: 'https://ejemplo.org' };
  expect((await request(app).patch(`${base}/sitio-web`).send(payload)).status).toBe(401);
  for (const tok of [tokenVoluntario, tokenAdmin]) {
    expect((await request(app).patch(`${base}/sitio-web`).set('Authorization', `Bearer ${tok}`).send(payload)).status).toBe(403);
  }
  expect(pool.query).not.toHaveBeenCalled();
});

afterEach(async () => {
  for (const url of archivosPrueba) {
    await fs.unlink(path.join(__dirname, '..', url.slice(1))).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
  archivosPrueba.clear();
});

test.each(['PENDIENTE','VERIFICADA'])('E2/E3/E4 permite gestionar identidad %s sin perfil web', async estado => {
  org.estado_verificacion = estado;
  const tel = await autenticar(request(app).patch(`${base}/telefono`)).send({ telefono: '+5493425551234', id_usuario: 'otro' });
  expect(tel.status).toBe(200); expect(tel.body.organizacion.telefono).toBe('+5493425551234');
  const logo = await autenticar(request(app).patch(`${base}/imagenes/logo`)).attach('imagen', png, { filename: 'logo.png', contentType: 'image/png' });
  expect(logo.status).toBe(200); expect(logo.body.organizacion.foto_perfil_url).toMatch(/^\/uploads\/perfiles\/institucional-.*\.png$/);
  const portada = await autenticar(request(app).patch(`${base}/imagenes/portada`)).attach('imagen', png, { filename: 'portada.png', contentType: 'image/png' });
  expect(portada.status).toBe(200); expect(portada.body.organizacion.portada_url).not.toBe(logo.body.organizacion.foto_perfil_url);
  const consulta = await autenticar(request(app).get('/api/auth/mi-organizacion'));
  expect(consulta.status).toBe(200);
  expect(consulta.body.organizacion).toMatchObject({ telefono: '+5493425551234', foto_perfil_url: logo.body.organizacion.foto_perfil_url, portada_url: portada.body.organizacion.portada_url, slug: null });
  const eliminado = await autenticar(request(app).delete(`${base}/imagenes/logo`));
  expect(eliminado.status).toBe(200); expect(org.foto_perfil_url).toBeNull();
  expect(org.portada_url).toBe(portada.body.organizacion.portada_url);
});

test('E3/E4 un reemplazo y una eliminación institucional no cambian las imágenes web', async () => {
  org.estado_verificacion = 'VERIFICADA';
  perfilWeb = { slug: 'ejemplo', logo: '/uploads/perfiles/perfil-1-1.png', portada: '/uploads/perfiles/perfil-2-2.png' };
  const anteriorWeb = { ...perfilWeb };
  const primera = await autenticar(request(app).patch(`${base}/imagenes/portada`)).attach('imagen', png, 'primera.png');
  expect(primera.status).toBe(200);
  const segunda = await autenticar(request(app).patch(`${base}/imagenes/portada`)).attach('imagen', png, 'segunda.png');
  expect(segunda.status).toBe(200);
  expect(segunda.body.organizacion.portada_url).not.toBe(primera.body.organizacion.portada_url);
  await expect(fs.stat(path.join(__dirname, '..', primera.body.organizacion.portada_url.slice(1)))).rejects.toMatchObject({ code: 'ENOENT' });
  const eliminado = await autenticar(request(app).delete(`${base}/imagenes/portada`));
  expect(eliminado.status).toBe(200); expect(org.portada_url).toBeNull();
  expect(perfilWeb).toEqual(anteriorWeb);
});

test.each([tokenVoluntario, tokenAdmin])('E2/E3/E4 rechaza roles ajenos a organización', async otroToken => {
  const header = `Bearer ${otroToken}`;
  expect((await request(app).patch(`${base}/telefono`).set('Authorization', header).send({ telefono: '+5493425551234' })).status).toBe(403);
  expect((await request(app).patch(`${base}/imagenes/logo`).set('Authorization', header).attach('imagen', png, 'logo.png')).status).toBe(403);
  expect((await request(app).delete(`${base}/imagenes/portada`).set('Authorization', header)).status).toBe(403);
  expect(pool.query).not.toHaveBeenCalled(); expect(pool.connect).not.toHaveBeenCalled();
});

test('E2/E3/E4 exige sesión y no permite imágenes falsas ni tipo no autorizado', async () => {
  expect((await request(app).patch(`${base}/telefono`).send({ telefono: '+5493425551234' })).status).toBe(401);
  expect((await autenticar(request(app).patch(`${base}/imagenes/logo`)).attach('imagen', Buffer.from('no es png'), { filename: 'falsa.png', contentType: 'image/png' })).status).toBe(400);
  expect((await autenticar(request(app).patch(`${base}/imagenes/galeria`)).attach('imagen', png, 'logo.png')).status).toBe(400);
  expect((await autenticar(request(app).delete(`${base}/imagenes/galeria`))).status).toBe(400);
  expect((await autenticar(request(app).patch(`${base}/imagenes/logo`))).status).toBe(400);
  expect(pool.connect).not.toHaveBeenCalled();
});
