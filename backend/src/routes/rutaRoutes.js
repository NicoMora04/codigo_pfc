const express = require('express');
const verificarToken = require('../middleware/authMiddleware');
const verificarRol = require('../middleware/roleMiddleware');
const { calcular } = require('../controllers/rutaController');
const router = express.Router();
router.post('/', verificarToken, verificarRol('VOLUNTARIO'), calcular);
module.exports = router;
