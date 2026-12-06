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

const actualizarDatosPersonales = async (
  idUsuario,
  datos
) => {

  // ==================================================
  // 1. VALIDAR ESTRUCTURA DE LA SOLICITUD
  // ==================================================

  if (
    !datos ||
    typeof datos !== 'object' ||
    Array.isArray(datos)
  ) {

    const error = new Error(
      'Los datos enviados no son válidos'
    );

    error.status = 400;
    throw error;

  }


  // ==================================================
  // 2. RESTRINGIR CAMPOS MODIFICABLES
  // ==================================================

  const camposPermitidos = [
    'telefono'
  ];

  const camposRecibidos =
    Object.keys(datos);

  const contieneCamposNoPermitidos =
    camposRecibidos.some(
      campo =>
        !camposPermitidos.includes(campo)
    );

  if (contieneCamposNoPermitidos) {

    const error = new Error(
      'Solo está permitido modificar el teléfono'
    );

    error.status = 400;
    throw error;

  }


  // ==================================================
  // 3. VERIFICAR PRESENCIA DEL TELÉFONO
  // ==================================================

  if (
    !Object.prototype.hasOwnProperty.call(
      datos,
      'telefono'
    )
  ) {

    const error = new Error(
      'Debe enviarse el campo telefono'
    );

    error.status = 400;
    throw error;

  }


  // ==================================================
  // 4. VALIDAR TIPO DE DATO
  // ==================================================

  const { telefono } = datos;

  if (
    telefono !== null &&
    typeof telefono !== 'string'
  ) {

    const error = new Error(
      'El teléfono debe enviarse como texto o null'
    );

    error.status = 400;
    throw error;

  }


 // ==================================================
// 5. NORMALIZAR TELEFONO
// ==================================================

const telefonoNormalizado =
    normalizarTelefonoVoluntario(
        telefono
    );


// ==================================================
// 6. VALIDAR FORMATO
// ==================================================

if (

    telefono !== null &&

    telefono.trim() !== '' &&

    !telefonoNormalizado

) {

    const error = new Error(

        'Ingresá un número de teléfono válido'

    );

    error.status = 400;

    throw error;

}
  // ==================================================
  // 7. ACTUALIZAR TELÉFONO
  // ==================================================

  const voluntarioActualizado =
    await voluntarioRepository
      .actualizarDatosPersonales(
        idUsuario,
        {
          telefono: telefonoNormalizado
        }
      );


  // ==================================================
  // 8. VERIFICAR EXISTENCIA DEL PERFIL
  // ==================================================

  if (!voluntarioActualizado) {

    const error = new Error(
      'No se encontró el perfil del voluntario'
    );

    error.status = 404;
    throw error;

  }


  // ==================================================
  // 9. DEVOLVER PERFIL ACTUALIZADO
  // ==================================================

  return voluntarioActualizado;

};

module.exports = {
  obtenerIntereses,
  actualizarIntereses,
  actualizarDatosPersonales
};