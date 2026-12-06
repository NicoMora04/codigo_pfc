const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const verificarToken = require('../middleware/authMiddleware');
const verificarRol = require('../middleware/roleMiddleware');
const limitarValidacionRecuperacion =
    require('../middleware/passwordRecoveryValidationMiddleware');

// Mapeamos los métodos HTTP POST hacia las funciones del controlador
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post(
  '/reset-password',
  authController.resetPassword
);

// ======================================================
// VALIDACION ANTICIPADA DEL ENLACE
// MEJORAS UI/UX - ACTIVIDAD 5.8
// ======================================================

router.post(

    '/validate-reset-token',

    limitarValidacionRecuperacion,

    authController.validateResetToken

);

router.get(
  '/perfil-protegido',
  verificarToken,
  (req, res) => {
    res.json({
      message: 'Acceso autorizado',
      usuario: req.user
    });
  }
);

router.get(
  '/mi-organizacion',
  verificarToken,
  verificarRol('ORGANIZACION'),
  authController.obtenerMiOrganizacion
);

// ======================================================
// CONSULTAR MI PERFIL DE VOLUNTARIO
// ACTIVIDAD 3.2.1
// ======================================================

router.get(
  '/mi-voluntario',

  verificarToken,

  verificarRol('VOLUNTARIO'),

  authController.obtenerMiVoluntario
);

module.exports = router;