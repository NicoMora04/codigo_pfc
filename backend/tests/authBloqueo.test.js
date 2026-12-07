// ======================================================
// AUTENTICACIÓN Y BLOQUEO DE CUENTAS
// MEJORAS UI/UX - ACTIVIDAD 4.8
// ======================================================

const {
  configurarAutenticacionPruebas,
  generarTokenPrueba,
  crearEstadoAutenticacionPrueba
} = require('./helpers/sessionTestHelper');

configurarAutenticacionPruebas();

const request = require('supertest');
jest.mock('../src/config/db', () => ({
  query: jest.fn(),
  connect: jest.fn(),
}));

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));
jest.mock('../src/repositories/sessionRepository', () => ({
  consultarEstadoAutenticacion: jest.fn(),
}));

const sessionRepository =
  require('../src/repositories/sessionRepository');

const pool = require('../src/config/db');
const bcrypt = require('bcrypt');

const app = require('../src/index');


// ======================================================
// DATOS DE PRUEBA
// ======================================================

const ID_USUARIO =
  '11111111-1111-4111-8111-111111111111';

const EMAIL = 'organizacion@example.com';

const PASSWORD = 'password-prueba';

const MOTIVO = 'Incumplimiento de normas';

const USUARIO_BLOQUEADO = {
  id_usuario: ID_USUARIO,
  email: EMAIL,
  password_hash: 'hash-simulado',
  rol: 'ORGANIZACION',
  estado_cuenta: 'BLOQUEADA',
  motivo_bloqueo: MOTIVO,
};


beforeEach(() => {

  jest.resetAllMocks();

});


// ======================================================
// INICIO DE SESIÓN
// ======================================================

describe('Actividad 4.8 - Inicio de sesión bloqueado', () => {

  test('informa el motivo del bloqueo con credenciales correctas', async () => {

    pool.query.mockResolvedValue({
      rows: [USUARIO_BLOQUEADO],
    });

    bcrypt.compare.mockResolvedValue(true);

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: EMAIL,
        password: PASSWORD,
      });

    expect(response.status).toBe(403);

    expect(response.body).toMatchObject({
      codigo: 'CUENTA_BLOQUEADA',
      motivo_bloqueo: MOTIVO,
    });

    expect(response.body.token)
      .toBeUndefined();

    expect(response.body.user)
      .toBeUndefined();

    expect(bcrypt.compare)
      .toHaveBeenCalledWith(
        PASSWORD,
        USUARIO_BLOQUEADO.password_hash
      );

  });


  test('no revela el bloqueo cuando la contraseña es incorrecta', async () => {

    pool.query.mockResolvedValue({
      rows: [USUARIO_BLOQUEADO],
    });

    bcrypt.compare.mockResolvedValue(false);

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: EMAIL,
        password: 'password-incorrecta',
      });

    expect(response.status).toBe(401);

    expect(response.body.error).toBe(
      'Credenciales inválidas'
    );

    expect(response.body.codigo)
      .toBeUndefined();

    expect(response.body.motivo_bloqueo)
      .toBeUndefined();

    expect(response.body.token)
      .toBeUndefined();

  });

});


// ======================================================
// SESIONES PREVIAMENTE INICIADAS
// ======================================================

describe('Actividad 4.8 - Control de sesiones existentes', () => {

  test('rechaza un JWT válido cuando la cuenta se encuentra bloqueada', async () => {

    const ID_SESION =
      '22222222-2222-4222-8222-222222222222';

    const token = generarTokenPrueba({

      id: ID_USUARIO,

      rol: 'ORGANIZACION',

      idSesion: ID_SESION

    });


    sessionRepository.consultarEstadoAutenticacion
      .mockResolvedValue(

        crearEstadoAutenticacionPrueba({

          idUsuario: ID_USUARIO,

          idSesion: ID_SESION,

          rol: 'ORGANIZACION',

          estadoCuenta: 'BLOQUEADA'

        })

      );


    const response = await request(app)
      .get(
        '/api/inscripciones/oportunidad/22222222-2222-4222-8222-222222222222'
      )
      .set(
        'Authorization',
        `Bearer ${token}`
      );


    expect(response.status)
      .toBe(403);

    expect(response.body.codigo)
      .toBe('CUENTA_BLOQUEADA');

    expect(response.body.error)
      .toBe('La cuenta se encuentra bloqueada');


    expect(
      sessionRepository.consultarEstadoAutenticacion
    ).toHaveBeenCalledTimes(1);


    expect(
      sessionRepository.consultarEstadoAutenticacion
    ).toHaveBeenCalledWith(

      ID_USUARIO,

      ID_SESION

    );


    expect(pool.query)
      .not.toHaveBeenCalled();

  });

});