const notificacionService =
  require('../services/notificacionService');

const tokenDispositivoService =
  require('../services/tokenDispositivoService');
// ======================================================
// LISTAR MIS NOTIFICACIONES
// ACTIVIDAD 3.3.1
// ======================================================

const listarMisNotificaciones = async (
  req,
  res
) => {

  try {

    // Obtener usuario autenticado mediante JWT

    const idUsuario = req.user.id;

    // Obtener parámetros de paginación

    const {
      limite,
      offset
    } = req.query;

    // Consultar notificaciones

    const notificaciones =
      await notificacionService
        .listarMisNotificaciones(
          idUsuario,
          {
            limite,
            offset
          }
        );

    return res.status(200).json({
      notificaciones
    });

  }
  catch (error) {

    console.error(
      'Error al listar notificaciones:',
      error
    );

    return res.status(
      error.status || 500
    ).json({

      mensaje:
        error.status
          ? error.message
          : 'No se pudieron obtener las notificaciones'

    });

  }

};


// ======================================================
// MARCAR NOTIFICACIÓN COMO LEÍDA
// ======================================================

const marcarComoLeida = async (
  req,
  res
) => {

  try {

    // Usuario autenticado

    const idUsuario = req.user.id;

    // Notificación solicitada

    const {
      idNotificacion
    } = req.params;

    // Actualizar notificación

    const notificacion =
      await notificacionService
        .marcarComoLeida(
          idNotificacion,
          idUsuario
        );

    return res.status(200).json({

      mensaje:
        'Notificación marcada como leída',

      notificacion

    });

  }
  catch (error) {

    console.error(
      'Error al marcar notificación:',
      error
    );

    return res.status(
      error.status || 500
    ).json({

      mensaje:
        error.status
          ? error.message
          : 'No se pudo actualizar la notificación'

    });

  }

};


// ======================================================
// CONTAR MIS NOTIFICACIONES NO LEÍDAS
// ======================================================

const contarMisNoLeidas = async (
  req,
  res
) => {

  try {

    const idUsuario = req.user.id;

    const cantidad =
      await notificacionService
        .contarMisNoLeidas(
          idUsuario
        );

    return res.status(200).json({
      cantidad
    });

  }
  catch (error) {

    console.error(
      'Error al contar notificaciones:',
      error
    );

    return res.status(
      error.status || 500
    ).json({

      mensaje:
        error.status
          ? error.message
          : 'No se pudieron contar las notificaciones'

    });

  }

};

// ======================================================
// REGISTRAR TOKEN DE DISPOSITIVO
// ACTIVIDAD 3.3.1
// ======================================================

const registrarTokenDispositivo = async (
    req,
    res
) => {

    try {

        const idUsuario = req.user.id;

        const idSesion = req.user.sid;

        const {
            token,
            plataforma
        } = req.body;


        const dispositivo =
            await tokenDispositivoService.registrarToken({

                idUsuario,

                idSesion,

                token,

                plataforma

            });


        return res.status(200).json({

            mensaje:
                'Dispositivo registrado correctamente',

            dispositivo

        });

    }

    catch (error) {

        const status =
            error.status || 500;

        console.error(
            'Error al registrar dispositivo:',
            {
                status,
                codigo: error.codigo || null
            }
        );

        return res.status(status).json({

            codigo:
                error.codigo || 'ERROR_REGISTRO_DISPOSITIVO',

            mensaje:
                error.status
                    ? error.message
                    : 'No se pudo registrar el dispositivo'

        });

    }

};


// ======================================================
// DESACTIVAR TOKEN DE DISPOSITIVO
// ======================================================

const desactivarTokenDispositivo = async (
    req,
    res
) => {

    try {

        const idUsuario = req.user.id;

        const idSesion = req.user.sid;

        const { token } = req.body;


        await tokenDispositivoService.desactivarToken({

            idUsuario,

            idSesion,

            token

        });


        return res.status(200).json({

            mensaje:
                'Dispositivo desactivado correctamente'

        });

    }

    catch (error) {

        const status =
            error.status || 500;

        console.error(
            'Error al desactivar dispositivo:',
            {
                status,
                codigo: error.codigo || null
            }
        );

        return res.status(status).json({

            codigo:
                error.codigo || 'ERROR_DESACTIVACION_DISPOSITIVO',

            mensaje:
                error.status
                    ? error.message
                    : 'No se pudo desactivar el dispositivo'

        });

    }

};

// ======================================================
// CONTROLADOR DE OPERACIONES INDIVIDUALES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const ejecutarOperacionIndividual = (
  operacion,
  mensajeExito,
  mensajeError
) => {

  return async (req, res) => {

    try {

      const idUsuario = req.user.id;

      const { idNotificacion } =
        req.params;


      const notificacion =
        await operacion(
          idNotificacion,
          idUsuario
        );


      return res.status(200).json({

        mensaje: mensajeExito,

        notificacion

      });

    }

    catch (error) {

      console.error(
        mensajeError,
        error
      );


      const status =
        Number.isInteger(error.status) &&
        error.status >= 400 &&
        error.status < 500

          ? error.status

          : 500;


      return res.status(status).json({

        mensaje:
          status === 500
            ? mensajeError
            : error.message

      });

    }

  };

};
const ocultarNotificacion =
  ejecutarOperacionIndividual(

    notificacionService.ocultarNotificacion,

    'Notificación ocultada correctamente',

    'No se pudo ocultar la notificación'

  );


const restaurarNotificacion =
  ejecutarOperacionIndividual(

    notificacionService.restaurarNotificacion,

    'Notificación restaurada correctamente',

    'No se pudo restaurar la notificación'

  );
  // ======================================================
// CONTROLADOR DE OPERACIONES MASIVAS
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

const ejecutarOperacionMasiva = (
  operacion,
  mensajeExito,
  mensajeError
) => {

  return async (req, res) => {

    try {

      const idUsuario = req.user.id;


      const cantidad =
        await operacion(idUsuario);


      return res.status(200).json({

        mensaje: mensajeExito,

        cantidad

      });

    }

    catch (error) {

      console.error(
        mensajeError,
        error
      );


      const status =
        Number.isInteger(error.status) &&
        error.status >= 400 &&
        error.status < 500

          ? error.status

          : 500;


      return res.status(status).json({

        mensaje:
          status === 500
            ? mensajeError
            : error.message

      });

    }

  };

};

const marcarTodasComoLeidas =
  ejecutarOperacionMasiva(

    notificacionService.marcarTodasComoLeidas,

    'Notificaciones marcadas como leídas',

    'No se pudieron marcar las notificaciones como leídas'

  );


const ocultarNotificacionesLeidas =
  ejecutarOperacionMasiva(

    notificacionService.ocultarNotificacionesLeidas,

    'Notificaciones leídas ocultadas correctamente',

    'No se pudieron ocultar las notificaciones leídas'

  );


const ocultarTodasLasNotificaciones =
  ejecutarOperacionMasiva(

    notificacionService.ocultarTodasLasNotificaciones,

    'Notificaciones ocultadas correctamente',

    'No se pudieron ocultar las notificaciones'

  );
// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

  listarMisNotificaciones,

  marcarComoLeida,

  contarMisNoLeidas,

  ocultarNotificacion,

  restaurarNotificacion,

  marcarTodasComoLeidas,

  ocultarNotificacionesLeidas,

  ocultarTodasLasNotificaciones,

  registrarTokenDispositivo,

  desactivarTokenDispositivo

};