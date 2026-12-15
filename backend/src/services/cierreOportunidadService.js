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
// RECHAZAR SOLICITUDES PENDIENTES Y NOTIFICAR
// Se utiliza tanto al cerrar manualmente como al finalizar
// automáticamente una oportunidad vencida.
// ======================================================

const rechazarPendientesYNotificar = async (
  idOportunidad,
  client
) => {

  const rechazadas =
    await inscripcionRepository.rechazarPendientesPorCierre(
      idOportunidad,
      client
    );

  for (const inscripcion of rechazadas) {

    const notificaciones =
      await notificacionRepository.crearPorRechazoAutomaticoInscripcion(
        inscripcion.id_inscripcion,
        client
      );

    await registrarEnviosPush(notificaciones, client);

  }

  return rechazadas;

};


// ======================================================
// CIERRE MANUAL DE INSCRIPCIONES
// ======================================================

const cerrar = async (
  idOportunidad,
  idOrganizacion
) => {

  const client = await pool.connect();

  try {

    await client.query('BEGIN');

    const oportunidad =
      await oportunidadRepository.cerrarOportunidad(
        idOportunidad,
        idOrganizacion,
        client
      );

    if (!oportunidad) {

      const error = new Error(
        'La oportunidad ya no puede cerrarse'
      );

      error.status = 409;
      throw error;

    }

    await rechazarPendientesYNotificar(
      idOportunidad,
      client
    );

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
// FINALIZACIÓN AUTOMÁTICA AL ALCANZAR FECHA_FIN
// PUBLICADA/CERRADA -> FINALIZADA
// ======================================================

const finalizarAutomaticamente = async (
  idOportunidad,
  idOrganizacion
) => {

  const client = await pool.connect();

  try {

    await client.query('BEGIN');

    const oportunidad =
      await oportunidadRepository.finalizarOportunidadVencida(
        idOportunidad,
        idOrganizacion,
        client
      );

    // Otra instancia del worker pudo procesarla primero,
    // o la oportunidad pudo cambiar antes de tomar el bloqueo.
    if (!oportunidad) {

      await client.query('ROLLBACK');
      return null;

    }

    await rechazarPendientesYNotificar(
      idOportunidad,
      client
    );

    const notificaciones =
      await notificacionRepository.crearPorFinalizacionAutomaticaOportunidad(
        idOportunidad,
        client
      );

    await registrarEnviosPush(notificaciones, client);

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

  finalizarAutomaticamente,

};