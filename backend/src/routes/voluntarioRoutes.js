const express =
  require('express');

const router =
  express.Router();

const voluntarioController =
  require(
    '../controllers/voluntarioController'
  );

const verificarToken =
  require(
    '../middleware/authMiddleware'
  );

const verificarRol =
  require(
    '../middleware/roleMiddleware'
  );

  const voluntarioFotoController =
  require('../controllers/voluntarioFotoController');

const uploadPerfilImagen =
  require('../middleware/perfilImagenMiddleware');


const procesarFotoVoluntario = (
  req,
  res,
  next
) => {

  uploadPerfilImagen.single('imagen')(

    req,

    res,

    error => {

      if (!error) {

        return next();

      }

      if (error.code === 'LIMIT_FILE_SIZE') {

        return res.status(400).json({

          error:
            'La imagen no puede superar los 5 MB'

        });

      }

      return res.status(
        error.status === 400 ? 400 : 500
      ).json({

        error:

          error.status === 400

            ? error.message

            : 'No se pudo procesar la imagen'

      });

    }

  );

};
  // ======================================================
// INTERESES DEL VOLUNTARIO
// ======================================================

router.get(
  '/intereses',
  verificarToken,
  verificarRol('VOLUNTARIO'),
  voluntarioController
    .obtenerIntereses
);


router.put(
  '/intereses',
  verificarToken,
  verificarRol('VOLUNTARIO'),
  voluntarioController
    .actualizarIntereses
);

// ======================================================
// ACTUALIZAR DATOS PERSONALES DEL VOLUNTARIO
// ACTIVIDAD 3.5.1
// ======================================================

router.put(
  '/perfil',
  verificarToken,
  verificarRol('VOLUNTARIO'),
  voluntarioController.actualizarDatosPersonales
);

// ======================================================
// FOTO DE PERFIL DEL VOLUNTARIO
// F3.C.9
// ======================================================

router.post(

  '/perfil/foto',

  verificarToken,

  verificarRol('VOLUNTARIO'),

  procesarFotoVoluntario,

  voluntarioFotoController.guardarFoto

);


router.delete(

  '/perfil/foto',

  verificarToken,

  verificarRol('VOLUNTARIO'),

  voluntarioFotoController.eliminarFoto

);

// ======================================================
// RECOMENDACIONES DEL VOLUNTARIO
// ======================================================

router.get(
  '/recomendaciones',
  verificarToken,
  verificarRol('VOLUNTARIO'),
  voluntarioController
    .obtenerRecomendaciones
);


module.exports =
  router;