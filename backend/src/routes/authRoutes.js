const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const sessionController =
    require('../controllers/sessionController');
const verificarToken = require('../middleware/authMiddleware');
const verificarRol = require('../middleware/roleMiddleware');
const limitarValidacionRecuperacion =
    require('../middleware/passwordRecoveryValidationMiddleware');

    const webSessionController =
    require('../controllers/webSessionController');

const verificarSolicitudSesionWeb =
    require('../middleware/webSessionSecurityMiddleware');

    const {

    limitarRenovacionSesion,

    limitarCierreSesion

} = require('../middleware/sessionRateLimitMiddleware');

// Mapeamos los métodos HTTP POST hacia las funciones del controlador
const legalController = require('../controllers/legalController');
router.get('/legal', legalController.documentos);
router.post('/register', authController.register);
router.post('/login', authController.login);
// ======================================================
// SISTEMA DE SESIONES
// MEJORAS UI/UX - ACTIVIDAD 5.10
// ======================================================

router.post(

    '/refresh',

    limitarRenovacionSesion,

    sessionController.refresh

);
router.post(

    '/logout',

    limitarCierreSesion,

    sessionController.logout

);

// ======================================================
// AUTENTICACION PERSISTENTE WEB
// AUTH-W02 - AUTH-W03
// ======================================================

router.post(

    '/web/login',

    verificarSolicitudSesionWeb,

    authController.loginWeb

);


router.post(

    '/web/refresh',

    verificarSolicitudSesionWeb,

    limitarRenovacionSesion,

    webSessionController.refresh

);


router.post(

    '/web/logout',

    verificarSolicitudSesionWeb,

    limitarCierreSesion,

    webSessionController.logout

);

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