const pool =
  require('../config/db');

const oportunidadRepository =
  require('../repositories/oportunidadRepository');

const inscripcionRepository =
  require('../repositories/inscripcionRepository');

const notificacionRepository =
  require('../repositories/notificacionRepository');

const envioPushRepository =
  require('../repositories/envioPushRepository');


// ======================================================
// REGISTRAR ENVÍOS PUSH
// ======================================================

const registrarEnviosPush = async (
  notificaciones,
  client
) => {

  for (const notificacion of notificaciones) {

    await envioPushRepository
      .crearPendientesPorNotificacion(
        notificacion.id_notificacion,
        client
      );

  }

};


// ======================================================
// CIERRE TRANSACCIONAL DE OPORTUNIDAD
// F3.C.17
// ======================================================

const cerrar = async (
  idOportunidad,
  idOrganizacion,
  { automatico = false } = {}
) => {

  const client = await pool.connect();

  try {

    await client.query('BEGIN');


    // ==================================================
    // 1. CERRAR OPORTUNIDAD
    // ==================================================

    const oportunidad =
      await oportunidadRepository.cerrarOportunidad(
        idOportunidad,
        idOrganizacion,
        client,
        { automatico }
      );


    if (!oportunidad) {

      // En un cierre automático puede ocurrir que
      // otra ejecución ya haya cerrado la oportunidad
      // o que su fecha haya cambiado.

      if (automatico) {

        await client.query('ROLLBACK');

        return null;

      }


      const error = new Error(
        'La oportunidad ya no puede cerrarse'
      );

      error.status = 409;

      throw error;

    }


    // ==================================================
    // 2. RECHAZAR SOLICITUDES PENDIENTES
    // ==================================================

    const rechazadas =
      await inscripcionRepository
        .rechazarPendientesPorCierre(
          idOportunidad,
          client
        );


    // ==================================================
    // 3. NOTIFICAR A VOLUNTARIOS RECHAZADOS
    // ==================================================

    for (const inscripcion of rechazadas) {

      const notificaciones =
        await notificacionRepository
          .crearPorRechazoAutomaticoInscripcion(
            inscripcion.id_inscripcion,
            client
          );


      await registrarEnviosPush(
        notificaciones,
        client
      );

    }


    // ==================================================
    // 4. NOTIFICAR CIERRE AUTOMÁTICO A LA ORGANIZACIÓN
    // ==================================================

    if (automatico) {

      const notificaciones =
        await notificacionRepository
          .crearPorCierreAutomaticoOportunidad(
            idOportunidad,
            client
          );


      await registrarEnviosPush(
        notificaciones,
        client
      );

    }


    // ==================================================
    // 5. CONFIRMAR TRANSACCIÓN
    // ==================================================

    await client.query('COMMIT');


    return oportunidad;

  }

  catch (error) {

    await client.query('ROLLBACK');

    throw error;

  }

  finally {

    client.release();

  }

};


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

  cerrar,

};