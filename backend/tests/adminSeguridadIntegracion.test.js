
// ======================================================
// ACTIVIDAD 4.12 - SEGURIDAD ADMINISTRATIVA
// MOD-58.3.4 - INTEGRACIÓN POSTGRESQL REAL
// ======================================================

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'codigo_pfc_test';

const { randomUUID } = require('node:crypto');

const pool = require('../src/config/db');

const adminRepository =
  require('../src/repositories/adminRepository');


// ======================================================
// CONFIGURACIÓN
// ======================================================

const usuariosCreados = [];

const MOTIVO = 'Motivo de prueba de seguridad';

let baseValidada = false;


// ======================================================
// VERIFICAR BASE DE DATOS
// ======================================================

beforeAll(async () => {

  const resultado = await pool.query(
    'SELECT current_database() AS nombre'
  );

  if (
    resultado.rows[0].nombre !== 'codigo_pfc_test'
  ) {

    throw new Error(
      'Pruebas bloqueadas: la base no es codigo_pfc_test'
    );

  }

  baseValidada = true;

});


// ======================================================
// CREAR USUARIOS TEMPORALES
// ======================================================

async function crearUsuario(
  rol,
  estado = 'ACTIVA'
) {

  if (!baseValidada) {
    throw new Error('Base de pruebas no validada');
  }

  const id = randomUUID();

  const email = `seguridad-${id}@pfc.test`;

  const motivo =
    estado === 'BLOQUEADA'
      ? MOTIVO
      : null;

  usuariosCreados.push(id);

  const resultado = await pool.query(
    `
    INSERT INTO usuario (
      id_usuario,
      email,
      password_hash,
      rol,
      estado_cuenta,
      motivo_bloqueo
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id_usuario
    `,
    [
      id,
      email,
      'hash-test',
      rol,
      estado,
      motivo,
    ]
  );

  return resultado.rows[0].id_usuario;

}


// ======================================================
// CONSULTAR ESTADO REAL DE UNA CUENTA
// ======================================================

async function consultarUsuario(idUsuario) {

  const resultado = await pool.query(
    `
    SELECT
      id_usuario,
      rol,
      estado_cuenta,
      motivo_bloqueo
    FROM usuario
    WHERE id_usuario = $1
    `,
    [idUsuario]
  );

  return resultado.rows[0];

}


// ======================================================
// LIMPIEZA FINAL
// ======================================================

afterAll(async () => {

  try {

    if (
      baseValidada &&
      usuariosCreados.length > 0
    ) {

      await pool.query(
        `
        DELETE FROM usuario
        WHERE id_usuario = ANY($1::uuid[])
        `,
        [usuariosCreados]
      );

    }

  } finally {

    await pool.end();

  }

});


// ======================================================
// PRUEBAS DE INTEGRACIÓN
// ======================================================

describe(
  'Actividad 4.12 - Seguridad administrativa PostgreSQL',
  () => {

    // ==================================================
    // SEG-01 - IMPEDIR BLOQUEO DE ADMINISTRADORES
    // ==================================================

    test(
      'SEG-01 - impide bloquear una cuenta ADMIN activa',
      async () => {

        const idUsuario = await crearUsuario(
          'ADMIN',
          'ACTIVA'
        );

        const resultado =
          await adminRepository.bloquearUsuario(
            idUsuario,
            MOTIVO
          );

        expect(resultado).toBeUndefined();

        const usuario =
          await consultarUsuario(idUsuario);

        expect(usuario.rol).toBe('ADMIN');

        expect(usuario.estado_cuenta)
          .toBe('ACTIVA');

        expect(usuario.motivo_bloqueo)
          .toBeNull();

      }
    );


    // ==================================================
    // SEG-02 - IMPEDIR REHABILITACIÓN DE ADMINISTRADORES
    // ==================================================

    test(
      'SEG-02 - impide rehabilitar una cuenta ADMIN bloqueada',
      async () => {

        const idUsuario = await crearUsuario(
          'ADMIN',
          'BLOQUEADA'
        );

        const resultado =
          await adminRepository.rehabilitarUsuario(
            idUsuario
          );

        expect(resultado).toBeUndefined();

        const usuario =
          await consultarUsuario(idUsuario);

        expect(usuario.rol).toBe('ADMIN');

        expect(usuario.estado_cuenta)
          .toBe('BLOQUEADA');

        expect(usuario.motivo_bloqueo)
          .toBe(MOTIVO);

      }
    );


    // ==================================================
    // SEG-03 Y SEG-04 - ROLES PERMITIDOS
    // ==================================================

    test.each([
      ['SEG-03', 'VOLUNTARIO'],
      ['SEG-04', 'ORGANIZACION'],
    ])(
      '%s - permite bloquear y rehabilitar una cuenta %s',
      async (_, rol) => {

        const idUsuario = await crearUsuario(
          rol,
          'ACTIVA'
        );

        // Bloquear cuenta.

        const bloqueo =
          await adminRepository.bloquearUsuario(
            idUsuario,
            MOTIVO
          );

        expect(bloqueo).toBeDefined();

        expect(bloqueo.estado_cuenta)
          .toBe('BLOQUEADA');

        const usuarioBloqueado =
          await consultarUsuario(idUsuario);

        expect(usuarioBloqueado.rol)
          .toBe(rol);

        expect(usuarioBloqueado.estado_cuenta)
          .toBe('BLOQUEADA');

        expect(usuarioBloqueado.motivo_bloqueo)
          .toBe(MOTIVO);


        // Rehabilitar cuenta.

        const rehabilitacion =
          await adminRepository.rehabilitarUsuario(
            idUsuario
          );

        expect(rehabilitacion).toBeDefined();

        expect(rehabilitacion.estado_cuenta)
          .toBe('ACTIVA');

        const usuarioRehabilitado =
          await consultarUsuario(idUsuario);

        expect(usuarioRehabilitado.rol)
          .toBe(rol);

        expect(usuarioRehabilitado.estado_cuenta)
          .toBe('ACTIVA');

        expect(usuarioRehabilitado.motivo_bloqueo)
          .toBeNull();

      }
    );

  }
);
