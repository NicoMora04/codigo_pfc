const express = require('express');
const cors = require('cors');
require('dotenv').config();
const {
    obtenerOrigenesWebPermitidos
} = require('./config/webSession');


const envioPushWorker =
  require('./services/envioPushWorker');

const reciboPushWorker =
  require('./services/reciboPushWorker');
  const passwordRecoveryService =
  require('./services/passwordRecoveryService');

  const cierreOportunidadWorker =
  require('./services/cierreOportunidadWorker');

const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes'); // Importamos las rutas de auth
const adminRoutes = require('./routes/adminRoutes');
const organizacionRoutes = require('./routes/organizacionRoutes');
const oportunidadRoutes =require('./routes/oportunidadRoutes');
const ubicacionRoutes =require('./routes/ubicacionRoutes');
const tipoActividadRoutes =require('./routes/tipoActividadRoutes');
const inscripcionRoutes = require('./routes/inscripcionRoutes');
const publicRoutes = require('./routes/publicRoutes');
const donacionRoutes =require('./routes/donacionRoutes');
const calificacionRoutes =require('./routes/calificacionRoutes');
const notificacionRoutes =
  require('./routes/notificacionRoutes');
const path = require('path');
const voluntarioRoutes = require('./routes/voluntarioRoutes');
const estadisticaRoutes = require('./routes/estadisticaRoutes');
const rutaRoutes = require('./routes/rutaRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
// ======================================================
// CONFIGURACION CORS
// AUTH-W03
// ======================================================

const corsOrigins =
    obtenerOrigenesWebPermitidos();

app.use(

    cors({

        origin: (origin, callback) => {

            // Mantener compatibilidad con Android,
            // Postman y solicitudes servidor a servidor.

            if (!origin) {

                return callback(null, true);

            }


            if (corsOrigins.includes(origin)) {

                return callback(null, true);

            }


            return callback(null, false);

        },


        // Permitir el intercambio de cookies
        // con origenes web autorizados.

        credentials: true,


        exposedHeaders: [

            'Retry-After'

        ]

    })

);
// El documento modular admite 512 KiB; permitir su envoltorio JSON sin ampliar otras rutas.
if (process.env.MF046A_INTEGRACION === 'true') {
  app.use('/api/organizaciones/mi-perfil/versionado/modular', express.json({limit:'768kb'}));
}
app.use(express.json());
// MF-04.6.A: activación explícita en pruebas o en la base local validada.
// No habilitar en otros entornos sin una revisión de despliegue.
if (process.env.MF046A_INTEGRACION === 'true') {
  const { baseIntegracion, habilitarModular } =
    require('./config/perfilVersionadoActivacion').resolverActivacionVersionada();
  const media = require('./services/perfilVersionadoMedia');
  const almacen = media.crearAlmacen();
  const repo = require('./repositories/perfilVersionadoIntegracionRepository').crearIntegracion(pool, almacen);
  const rutas = require('./routes/perfilVersionadoIntegracionRoutes').crearRutas({
    habilitarModular,
    express, multer: require('multer'), pool, repo, consultar: media.crearConsulta(pool, almacen),
    autenticar: require('./middleware/authMiddleware'),
    rol: require('./middleware/roleMiddleware')('ORGANIZACION'),
    verificada: require('./middleware/organizacionVerificadaMiddleware')
  });
  const comprobarBase = async (req, res, next) => {
    try {
      const {rows:[r]} = await pool.query('SELECT current_database() AS base');
      if (r.base !== baseIntegracion) return res.status(503).json({error:'Base de integración incorrecta'});
      next();
    } catch { return res.status(503).json({error:'No se pudo verificar la base de integración'}); }
  };
  app.use('/api/organizaciones/mi-perfil/versionado', comprobarBase, rutas.privadas);
  app.use('/api/public/perfiles', comprobarBase, rutas.publicas);
  app.use('/api/organizaciones/mi-perfil', comprobarBase, rutas.bloquearLegado);
  app.use('/uploads', comprobarBase, rutas.protegerUploads);
}

app.use(
  '/uploads',
  express.static(
    path.join(
      __dirname,
      '../uploads'
    )
  )
);
app.use('/api/ubicaciones',ubicacionRoutes);

// Enlazamos las rutas bajo el prefijo /api/auth
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/oportunidades', oportunidadRoutes);
app.use('/api/organizaciones', organizacionRoutes);
app.use('/api/tipos-actividad',tipoActividadRoutes);
app.use('/api/inscripciones', inscripcionRoutes);
app.use('/api/donaciones',donacionRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/voluntarios', voluntarioRoutes);
app.use('/api/calificaciones', calificacionRoutes);
app.use('/api/notificaciones', notificacionRoutes);
app.use('/api/estadisticas', estadisticaRoutes);
app.use('/api/rutas', rutaRoutes);

// Ruta de diagnóstico (Health Check)
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'OK',
      message: 'Servidor y Base de Datos funcionando correctamente',
      timestamp: result.rows[0].now
    });
  } catch (error) {
  console.error(
    'ERROR EN HEALTH CHECK:',
    error
  );

  res.status(500).json({
    status: 'ERROR',
    message:
      'No se pudo verificar el estado del servicio'
  });
}
});

// ======================================================
// INICIO DEL SERVIDOR Y PROCESADORES PUSH
// ACTIVIDAD 3.3.1
// ======================================================

if (require.main === module) {

  // ====================================================
  // CONFIGURACIÓN DE INTERVALOS
  // ====================================================

  const INTERVALO_ENVIOS = 30 * 1000;

  const INTERVALO_RECIBOS = 60 * 1000;
  // Limpieza de solicitudes de recuperación cada hora.

const INTERVALO_LIMPIEZA_RECUPERACION =
  60 * 60 * 1000;

const INTERVALO_FINALIZACION_OPORTUNIDADES =
  30 * 1000;
  // ====================================================
  // CONTROL DE EJECUCIONES SIMULTÁNEAS
  // ====================================================

  let procesandoEnvios = false;

  let procesandoRecibos = false;
  let procesandoLimpiezaRecuperacion = false;
let procesandoFinalizacionOportunidades = false;

  // ====================================================
  // PROCESAR ENVÍOS PENDIENTES
  // ====================================================

  const ejecutarProcesadorEnvios = async () => {

    // Evitar ejecuciones superpuestas

    if (procesandoEnvios) {
      return;
    }

    procesandoEnvios = true;

    try {

      const resultado =
        await envioPushWorker.procesarLote();


      // Mostrar información solamente
      // cuando existen envíos procesados.

      if (resultado.total > 0) {

        console.log(
          '[PUSH] Procesamiento de envíos:',
          resultado
        );

      }

    }
    catch (error) {

      console.error(
        '[PUSH] Error al procesar envíos:',
        error
      );

    }
    finally {

      procesandoEnvios = false;

    }

  };


  // ====================================================
  // PROCESAR RECIBOS PENDIENTES
  // ====================================================

  const ejecutarProcesadorRecibos = async () => {

    // Evitar ejecuciones superpuestas

    if (procesandoRecibos) {
      return;
    }

    procesandoRecibos = true;

    try {

      const resultado =
        await reciboPushWorker.procesarRecibos();


      // Mostrar resultados relevantes

      if (
        resultado.total > 0 ||
        resultado.sinConfirmacion > 0
      ) {

        console.log(
          '[PUSH] Procesamiento de recibos:',
          resultado
        );

      }

    }
    catch (error) {

      console.error(
        '[PUSH] Error al procesar recibos:',
        error
      );

    }
    finally {

      procesandoRecibos = false;

    }

  };
  // ====================================================
// LIMPIEZA DE SOLICITUDES DE RECUPERACION
// MEJORAS UI/UX - ACTIVIDAD 5.7
// ====================================================

const ejecutarLimpiezaRecuperacion = async () => {

  // Evitar ejecuciones superpuestas.

  if (procesandoLimpiezaRecuperacion) {

    return;

  }


  procesandoLimpiezaRecuperacion = true;


  try {

    const cantidadEliminada =
      await passwordRecoveryService
        .limpiarSolicitudesAntiguas();


    if (cantidadEliminada > 0) {

      console.log(

        '[RECUPERACION] Limpieza de solicitudes:',

        {
          eliminadas: cantidadEliminada,
        }

      );

    }

  }

  catch (error) {

    console.error(

      '[RECUPERACION] Error durante la limpieza:',

      error.code || 'ERROR_LIMPIEZA'

    );

  }

  finally {

    procesandoLimpiezaRecuperacion = false;

  }

};

// ====================================================
// FINALIZACIÓN AUTOMÁTICA DE OPORTUNIDADES
// F3.C.17
// ====================================================

const ejecutarFinalizacionOportunidades = async () => {

  if (procesandoFinalizacionOportunidades) {

    return;

  }


  procesandoFinalizacionOportunidades = true;


  try {

    const resultado =
      await cierreOportunidadWorker
        .procesarLote();


    if (resultado.total > 0) {

      console.log(

        '[FINALIZACION] Procesamiento de oportunidades:',

        resultado

      );

    }

  }

  catch (error) {

    console.error(

      '[FINALIZACION] Error al procesar oportunidades:',

      error.message

    );

  }

  finally {

    procesandoFinalizacionOportunidades = false;

  }

};
  // ====================================================
  // INICIAR SERVIDOR EXPRESS
  // ====================================================

  app.listen(PORT, () => {

    console.log(
      `Servidor backend corriendo en el puerto ${PORT}`
    );

    if (process.env.MF046A_INTEGRACION === 'true' && process.env.DB_NAME === 'codigo_pfc_test') {
      console.log('MF046A: integración sobre base de pruebas; workers deshabilitados.');
      return;
    }

    // Facilita identificar el proceso correcto durante las pruebas F3.D.
    console.log(
      '[F3.D-03] Perfil del donante: GET /api/donaciones/recibidas/:id/donante'
    );


    // Ejecutar una primera revisión
    // al iniciar el backend.

    ejecutarProcesadorEnvios();

    ejecutarProcesadorRecibos();
    ejecutarLimpiezaRecuperacion();
    ejecutarFinalizacionOportunidades();

    // ==================================================
    // PROGRAMAR EJECUCIONES PERIÓDICAS
    // ==================================================

    setInterval(
      ejecutarProcesadorEnvios,
      INTERVALO_ENVIOS
    );
    setInterval(

  ejecutarLimpiezaRecuperacion,

  INTERVALO_LIMPIEZA_RECUPERACION

);

setInterval(

  ejecutarFinalizacionOportunidades,

  INTERVALO_FINALIZACION_OPORTUNIDADES

);
    setInterval(
      ejecutarProcesadorRecibos,
      INTERVALO_RECIBOS
    );


    console.log(
      '[PUSH] Procesador de envíos iniciado (30 s)'
    );

    console.log(
      '[PUSH] Procesador de recibos iniciado (60 s)'
    );
    console.log(

  '[RECUPERACION] Procesador de limpieza iniciado (1 h)'

);
console.log(

  '[FINALIZACION] Procesador de oportunidades vencidas iniciado (30 s)'

);

  });

}


// ======================================================
// EXPORTAR EXPRESS PARA PRUEBAS
// ======================================================

module.exports = app;