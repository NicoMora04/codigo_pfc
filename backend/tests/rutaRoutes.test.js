const {
    configurarAutenticacionPruebas,
    generarTokenPrueba,
    generarTokenExpiradoPrueba,
    crearEstadoAutenticacionPrueba
} = require('./helpers/sessionTestHelper');

configurarAutenticacionPruebas();
process.env.ORS_API_KEY = 'test-key-not-real';
process.env.ORS_LIMIT_USER_MINUTE = '3';
process.env.ORS_LIMIT_GLOBAL_MINUTE = '100';
process.env.ORS_LIMIT_GLOBAL_DAY = '1000';
const request = require('supertest');
const jwt = require('jsonwebtoken');
jest.mock('../src/config/db', () => ({ query: jest.fn(), connect: jest.fn() }));
jest.mock('../src/repositories/sessionRepository', () => ({

    consultarEstadoAutenticacion: jest.fn()

}));

const sessionRepository =
    require('../src/repositories/sessionRepository');
const pool = require('../src/config/db');
const app = require('../src/index');
const { randomUUID } = require('crypto');
const originalFetch = global.fetch;
const body = { origen: { latitud: -31.63, longitud: -60.7 }, destino: { latitud: -31.64, longitud: -60.71 }, perfil: 'driving-car' };
const coords = [[-60.7,-31.63],[-60.71,-31.64]];
const rolesPorSesion = new Map();

const token = (

    rol = 'VOLUNTARIO',

    id = randomUUID(),

    expiresIn = '1h'

) => {

    const idSesion = randomUUID();

    rolesPorSesion.set(idSesion, rol);

    const datos = {

        id,

        rol,

        idSesion

    };

    if (

        expiresIn === '-1h' ||

        expiresIn === '-1s' ||

        (
            typeof expiresIn === 'number' &&
            expiresIn <= 0
        )

    ) {

        return generarTokenExpiradoPrueba(datos);

    }

    return generarTokenPrueba(datos);

};
function post(t, b = body) { const r = request(app).post('/api/rutas').send(b); return t ? r.set('Authorization', `Bearer ${t}`) : r; }
beforeEach(() => {
  rolesPorSesion.clear();

sessionRepository.consultarEstadoAutenticacion

    .mockReset()

    .mockImplementation(async (idUsuario, idSesion) => {

        return crearEstadoAutenticacionPrueba({

            idUsuario,

            idSesion,

            rol:
                rolesPorSesion.get(idSesion) ||
                'VOLUNTARIO'

        });

    });
  pool.query.mockReset().mockResolvedValue({ rows: [{ estado_cuenta: 'ACTIVA' }] });
  global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ features: [{ geometry: { type: 'LineString', coordinates: coords }, properties: { summary: { distance: 2000, duration: 600 } } }] }) });
});
afterAll(() => { global.fetch = originalFetch; });
test.each(['driving-car','foot-walking','cycling-regular'])('calcula %s', async perfil => {
  const r = await post(token(), { ...body, perfil });
  expect(r.status).toBe(200); expect(r.body).toEqual({ distanciaKm: 2, duracionMin: 10, coordenadas: coords });
  expect(global.fetch.mock.calls[0][0]).toContain(`/directions/${perfil}/geojson`);
  expect(JSON.parse(global.fetch.mock.calls[0][1].body).coordinates).toEqual(coords);
});
test.each([undefined, 'invalido'])('rechaza autenticación %s', async t => { expect((await post(t)).status).toBe(401); expect(global.fetch).not.toHaveBeenCalled(); });
test('rechaza JWT expirado', async () => { expect((await post(token('VOLUNTARIO',randomUUID(),-1))).status).toBe(401); });
test('rechaza cuenta bloqueada', async () => {

    sessionRepository.consultarEstadoAutenticacion

        .mockImplementationOnce(
            async (idUsuario, idSesion) => {

                return crearEstadoAutenticacionPrueba({

                    idUsuario,

                    idSesion,

                    estadoCuenta: 'BLOQUEADA'

                });

            }
        );

    const response =
        await post(token());

    expect(response.status)
        .toBe(403);

    expect(global.fetch)
        .not.toHaveBeenCalled();

});
test.each(['ADMIN','ORGANIZACION'])('rechaza rol %s', async rol => { expect((await post(token(rol))).status).toBe(403); });
test.each([{...body,perfil:'otro'}, {...body,origen:{latitud:91,longitud:0}}, {...body,destino:{latitud:null,longitud:0}}, {...body,origen:{latitud:0,longitud:181}}])('rechaza entrada inválida', async b => { expect((await post(token(),b)).status).toBe(400); expect(global.fetch).not.toHaveBeenCalled(); });
test.each([[401,502],[403,502],[429,429],[500,502]])('traduce ORS %s a %s', async (status,esperado) => { global.fetch.mockResolvedValue({ok:false,status}); expect((await post(token())).status).toBe(esperado); });
test('rechaza respuesta incompleta', async () => { global.fetch.mockResolvedValue({ok:true,json:async()=>({features:[]})}); expect((await post(token())).status).toBe(502); });
test('controla timeout', async () => { global.fetch.mockRejectedValue(Object.assign(new Error('timeout'),{name:'TimeoutError'})); expect((await post(token())).status).toBe(504); });
test('limita consultas por usuario', async () => { const t=token(); for(let i=0;i<3;i++) expect((await post(t)).status).toBe(200); expect((await post(t)).status).toBe(429); expect(global.fetch).toHaveBeenCalledTimes(3); });
test('rechaza cuenta inexistente', async () => {

    sessionRepository.consultarEstadoAutenticacion
        .mockResolvedValueOnce(null);

    const response = await post(token());

    expect(response.status).toBe(401);

    expect(response.body.codigo)
        .toBe('USUARIO_NO_ENCONTRADO');

    expect(global.fetch)
        .not.toHaveBeenCalled();

});
test('no expone credenciales cuando falta configuración', async () => { const old=process.env.ORS_API_KEY; try { delete process.env.ORS_API_KEY; expect((await post(token())).status).toBe(503); expect(global.fetch).not.toHaveBeenCalled(); } finally { process.env.ORS_API_KEY=old; } });
