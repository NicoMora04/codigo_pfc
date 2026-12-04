const express = require('express');

const router = express.Router();


const notificacionController =
  require('../controllers/notificacionController');


const verificarToken =
  require('../middleware/authMiddleware');


// ======================================================
// LISTAR MIS NOTIFICACIONES
// GET /api/notificaciones
// ======================================================

router.get(
  '/',

  verificarToken,

  notificacionController.listarMisNotificaciones
);


// ======================================================
// CONTAR NOTIFICACIONES NO LEÍDAS
// GET /api/notificaciones/no-leidas
// ======================================================

router.get(
  '/no-leidas',

  verificarToken,

  notificacionController.contarMisNoLeidas
);

// ======================================================
// MARCAR TODAS COMO LEÍDAS
// ======================================================

router.patch(

  '/leer-todas',

  verificarToken,

  notificacionController.marcarTodasComoLeidas

);


// ======================================================
// OCULTAR NOTIFICACIONES LEÍDAS
// ======================================================

router.patch(

  '/ocultar-leidas',

  verificarToken,

  notificacionController.ocultarNotificacionesLeidas

);


// ======================================================
// OCULTAR TODAS LAS NOTIFICACIONES
// ======================================================

router.patch(

  '/ocultar-todas',

  verificarToken,

  notificacionController.ocultarTodasLasNotificaciones

);


// ======================================================
// OCULTAR NOTIFICACIÓN INDIVIDUAL
// ======================================================

router.patch(

  '/:idNotificacion/ocultar',

  verificarToken,

  notificacionController.ocultarNotificacion

);


// ======================================================
// RESTAURAR NOTIFICACIÓN INDIVIDUAL
// ======================================================

router.patch(

  '/:idNotificacion/restaurar',

  verificarToken,

  notificacionController.restaurarNotificacion

);

// ======================================================
// MARCAR NOTIFICACIÓN COMO LEÍDA
// PATCH /api/notificaciones/:idNotificacion/leida
// ======================================================

router.patch(
  '/:idNotificacion/leida',

  verificarToken,

  notificacionController.marcarComoLeida
);

// ======================================================
// REGISTRAR DISPOSITIVO
// POST /api/notificaciones/dispositivos
// ======================================================

router.post(
  '/dispositivos',

  verificarToken,

  notificacionController.registrarTokenDispositivo
);


// ======================================================
// DESACTIVAR DISPOSITIVO
// DELETE /api/notificaciones/dispositivos
// ======================================================

router.delete(
  '/dispositivos',

  verificarToken,

  notificacionController.desactivarTokenDispositivo
);
// ======================================================
// EXPORTACIÓN
// ======================================================

module.exports = router;