const pool = require('../src/config/db');

const inscripcionRepository =
  require('../src/repositories/inscripcionRepository');

const notificacionRepository =
  require('../src/repositories/notificacionRepository');

const envioPushRepository =
  require('../src/repositories/envioPushRepository');


// ======================================================
// REGULARIZACIÓN DE INSCRIPCIONES HISTÓRICAS
// F3.C.17
// ======================================================

async function regularizar() {

  const client = await pool.connect();

  const resultado = {
    oportunidades: 0,
    rechazadas: 0,
    notificaciones: 0,
    enviosPush: 0,
  };

  try {

    await client.query('BEGIN');

    // Identificar y bloquear oportunidades afectadas.

    const { rows: oportunidades } = await client.query(
      `
      SELECT
        o.id_oportunidad,
        o.titulo,
        o.estado

      FROM oportunidad o

      WHERE o.estado IN (
        'CERRADA',
        'FINALIZADA'
      )

        AND o.eliminado_en IS NULL

        AND EXISTS (

          SELECT 1

          FROM inscripcion i

          WHERE i.id_oportunidad = o.id_oportunidad

            AND i.estado = 'PENDIENTE'

        )

      ORDER BY o.id_oportunidad

      FOR UPDATE OF o;
      `
    );

    resultado.oportunidades = oportunidades.length;

    for (const oportunidad of oportunidades) {

      console.log(
        '[REGULARIZACIÓN] Oportunidad:',
        oportunidad.titulo,
        oportunidad.estado
      );

      // Rechazar solicitudes pendientes.

      const rechazadas =
        await inscripcionRepository
          .rechazarPendientesPorCierre(
            oportunidad.id_oportunidad,
            client
          );

      resultado.rechazadas += rechazadas.length;

      // Registrar notificaciones.

      for (const inscripcion of rechazadas) {

        const notificaciones =
          await notificacionRepository
            .crearPorRechazoAutomaticoInscripcion(
              inscripcion.id_inscripcion,
              client
            );

        resultado.notificaciones +=
          notificaciones.length;

        // Registrar envíos push.

        for (const notificacion of notificaciones) {

          const envios =
            await envioPushRepository
              .crearPendientesPorNotificacion(
                notificacion.id_notificacion,
                client
              );

          resultado.enviosPush += envios.length;

        }

      }

    }

    await client.query('COMMIT');

    console.log(
      '[REGULARIZACIÓN] Operación completada:',
      resultado
    );

  } catch (error) {

    await client.query('ROLLBACK');

    throw error;

  } finally {

    client.release();

  }

}


// ======================================================
// EJECUCIÓN
// ======================================================

regularizar()

  .catch(error => {

    console.error(
      '[REGULARIZACIÓN] Error:',
      error.message
    );

    process.exitCode = 1;

  })

  .finally(async () => {

    await pool.end();

  });