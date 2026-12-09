const voluntarioRepository =
  require(
    '../repositories/voluntarioRepository'
  );

const {

    normalizarTelefonoVoluntario,

} = require('../utils/telefono');
// ======================================================
// OBTENER INTERESES
// ======================================================

const obtenerIntereses = async (
  idVoluntario
) => {

  return await voluntarioRepository
    .obtenerIntereses(
      idVoluntario
    );

};


// ======================================================
// ACTUALIZAR INTERESES
// ======================================================

const actualizarIntereses = async (
  idVoluntario,
  intereses
) => {

  if (
    !Array.isArray(
      intereses
    )
  ) {

    const error =
      new Error(
        'Los intereses deben enviarse como un arreglo'
      );

    error.status = 400;

    throw error;

  }


  const interesesNormalizados =
    [
      ...new Set(
        intereses.map(
          (id) =>
            Number(id)
        )
      )
    ];


  const hayValorInvalido =
    interesesNormalizados
      .some(
        (id) =>
          !Number.isInteger(id) ||
          id <= 0
      );


  if (
    hayValorInvalido
  ) {

    const error =
      new Error(
        'Uno o más tipos de actividad no son válidos'
      );

    error.status = 400;

    throw error;

  }


  const tiposExistentes =
    await voluntarioRepository
      .obtenerTiposExistentes(
        interesesNormalizados
      );


  if (
    tiposExistentes.length !==
    interesesNormalizados.length
  ) {

    const error =
      new Error(
        'Uno o más tipos de actividad no existen'
      );

    error.status = 400;

    throw error;

  }


  await voluntarioRepository
    .reemplazarIntereses(
      idVoluntario,
      interesesNormalizados
    );


  return await voluntarioRepository
    .obtenerIntereses(
      idVoluntario
    );

};
// ======================================================
// ACTUALIZAR TELÉFONO DEL VOLUNTARIO
// ACTIVIDAD 3.5.1
// ======================================================
// ======================================================
// ACTUALIZAR DATOS PERSONALES DEL VOLUNTARIO
// F3.C - EDICIÓN DEL PERFIL
// ======================================================

const actualizarDatosPersonales = async (
  idUsuario,
  datos
) => {

  const errorValidacion = mensaje => {

    const error = new Error(mensaje);

    error.status = 400;

    throw error;

  };


  // ====================================================
  // 1. VALIDAR ESTRUCTURA
  // ====================================================

  if (
    !datos ||
    typeof datos !== 'object' ||
    Array.isArray(datos)
  ) {

    errorValidacion(
      'Los datos enviados no son válidos'
    );

  }


  // ====================================================
  // 2. RESTRINGIR CAMPOS MODIFICABLES
  // ====================================================

  const camposPermitidos = [
    'nombre',
    'apellido',
    'telefono'
  ];

  const camposRecibidos = Object.keys(datos);

  if (camposRecibidos.length === 0) {

    errorValidacion(
      'Debe enviarse al menos un campo para actualizar'
    );

  }

  if (
    camposRecibidos.some(
      campo => !camposPermitidos.includes(campo)
    )
  ) {

    errorValidacion(
      'Solo está permitido modificar el nombre, apellido y teléfono'
    );

  }

  const datosNormalizados = {};


  // ====================================================
  // 3. VALIDAR NOMBRE Y APELLIDO
  // ====================================================

  for (const campo of ['nombre', 'apellido']) {

    if (
      !Object.prototype.hasOwnProperty.call(
        datos,
        campo
      )
    ) {

      continue;

    }

    const valor = datos[campo];

    if (typeof valor !== 'string') {

      errorValidacion(
        `El campo ${campo} debe enviarse como texto`
      );

    }

    const normalizado = valor
      .trim()
      .replace(/\s+/g, ' ');

    if (normalizado.length === 0) {

      errorValidacion(
        `El campo ${campo} no puede estar vacío`
      );

    }

    if (normalizado.length > 100) {

      errorValidacion(
        `El campo ${campo} no puede superar los 100 caracteres`
      );

    }

    if (
      /[\u0000-\u001F\u007F]/.test(normalizado)
    ) {

      errorValidacion(
        `El campo ${campo} contiene caracteres no válidos`
      );

    }

    datosNormalizados[campo] = normalizado;

  }


  // ====================================================
  // 4. VALIDAR TELÉFONO
  // ====================================================

  if (
    Object.prototype.hasOwnProperty.call(
      datos,
      'telefono'
    )
  ) {

    const { telefono } = datos;

    if (
      telefono !== null &&
      typeof telefono !== 'string'
    ) {

      errorValidacion(
        'El teléfono debe enviarse como texto o null'
      );

    }

    const telefonoNormalizado =
      normalizarTelefonoVoluntario(
        telefono
      );

    if (
      telefono !== null &&
      telefono.trim() !== '' &&
      !telefonoNormalizado
    ) {

      errorValidacion(
        'Ingresá un número de teléfono válido'
      );

    }

    datosNormalizados.telefono =
      telefonoNormalizado;

  }


  // ====================================================
  // 5. ACTUALIZAR PERFIL
  // ====================================================

  const voluntarioActualizado =
    await voluntarioRepository
      .actualizarDatosPersonales(
        idUsuario,
        datosNormalizados
      );


  // ====================================================
  // 6. VERIFICAR EXISTENCIA
  // ====================================================

  if (!voluntarioActualizado) {

    const error = new Error(
      'No se encontró el perfil del voluntario'
    );

    error.status = 404;

    throw error;

  }

  return voluntarioActualizado;

};

module.exports = {
  obtenerIntereses,
  actualizarIntereses,
  actualizarDatosPersonales
};