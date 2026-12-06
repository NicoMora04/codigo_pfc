const express = require('express');

const router = express.Router();

const adminController = require('../controllers/adminController');

const verificarToken = require('../middleware/authMiddleware');

const verificarRol = require('../middleware/roleMiddleware');

// ======================================================
// LISTAR TODAS LAS ORGANIZACIONES
// MEJORAS UI/UX - ACTIVIDAD 4.3
// ======================================================

router.get(

  '/organizaciones',

  verificarToken,

  verificarRol('ADMIN'),

  adminController.listarOrganizaciones

);


// ======================================================
// LISTAR VOLUNTARIOS - ADMIN
// MEJORAS UI/UX - ACTIVIDAD 4.7
// ======================================================

router.get(

  '/voluntarios',

  verificarToken,

  verificarRol('ADMIN'),

  adminController.listarVoluntarios

);

router.patch(
  '/organizaciones/:idOrganizacion/aprobar',
  verificarToken,
  verificarRol('ADMIN'),
  adminController.aprobarOrganizacion
);

router.patch(
  '/organizaciones/:idOrganizacion/rechazar',
  verificarToken,
  verificarRol('ADMIN'),
  adminController.rechazarOrganizacion
);

router.patch(
  '/usuarios/:idUsuario/bloquear',
  verificarToken,
  verificarRol('ADMIN'),
  adminController.bloquearUsuario
);

router.patch(
  '/usuarios/:idUsuario/rehabilitar',
  verificarToken,
  verificarRol('ADMIN'),
  adminController.rehabilitarUsuario
);


// ======================================================
// MODERACIÓN DE PERFILES PÚBLICOS
// ACTIVIDAD 3.6.4
// ======================================================

router.patch(
  '/perfiles/:idPerfilPublico/ocultar',
  verificarToken,
  verificarRol('ADMIN'),
  adminController
    .ocultarPerfilPublico
)


router.patch(
  '/perfiles/:idPerfilPublico/rehabilitar',
  verificarToken,
  verificarRol('ADMIN'),
  adminController
    .rehabilitarPerfilPublico
)

module.exports = router;