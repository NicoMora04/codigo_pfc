const express = require('express');

const router = express.Router();

const tipoActividadController =
  require('../controllers/tipoActividadController');


// ======================================================
// CONSULTAR CATÁLOGO DE TIPOS DE ACTIVIDAD
// ======================================================

router.get(
  '/',
  tipoActividadController.listarTiposActividad
);


module.exports = router;