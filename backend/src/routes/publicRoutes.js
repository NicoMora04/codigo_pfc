const express = require('express');
const router = express.Router();

const tipoActividadController =
  require('../controllers/tipoActividadController');

const perfilPublicoController =
  require('../controllers/perfilPublicoController');


// ======================================================
// TIPOS DE ACTIVIDAD
// ======================================================

router.get(
  '/tipos-actividad',
  tipoActividadController.listarTiposActividad
);


// ======================================================
// DIRECTORIO PÚBLICO DE ORGANIZACIONES
// ======================================================

router.get(
  '/organizaciones',
  perfilPublicoController.listarOrganizacionesPublicas
);

// ======================================================
// FICHA INSTITUCIONAL DE ORGANIZACIÓN VERIFICADA
// ACTIVIDAD 3.5.1
// ======================================================

router.get(
  '/organizaciones/id/:idOrganizacion',
  perfilPublicoController.obtenerFichaInstitucionalPorId
);

// ======================================================
// PERFIL PÚBLICO DE ORGANIZACIÓN POR SLUG
// ======================================================

router.get(
  '/organizaciones/:slug',
  perfilPublicoController.obtenerPerfilPublicoPorSlug
);


const publicOpportunityController = require('../controllers/publicOpportunityController');
router.get('/oportunidades/destacadas', publicOpportunityController.listarDestacadas);
router.get('/oportunidades/:id', publicOpportunityController.obtenerPorId);

router.get('/oportunidades/:id/imagen', require('../controllers/oportunidadImagenController').publica);
router.get('/mapa', require('../controllers/publicMapController').listar);
module.exports = router;