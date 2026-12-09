const oportunidadRepository =
  require('../repositories/oportunidadRepository');

const cierreOportunidadService =
  require('./cierreOportunidadService');


// ======================================================
// CONFIGURACIÓN
// ======================================================

const LIMITE_LOTE = 50;


// ======================================================
// PROCESAR OPORTUNIDADES VENCIDAS
// F3.C.17
// ======================================================

const procesarLote = async (
  limite = LIMITE_LOTE
) => {

  const oportunidades =
    await oportunidadRepository
      .buscarPublicadasVencidas(limite);


  const resultado = {

    total: oportunidades.length,

    cerradas: 0,

    omitidas: 0,

    errores: 0,

  };


  // ====================================================
  // PROCESAR CADA OPORTUNIDAD
  // ====================================================

  for (const oportunidad of oportunidades) {

    try {

      const cerrada =
        await cierreOportunidadService.cerrar(

          oportunidad.id_oportunidad,

          oportunidad.id_organizacion,

          {
            automatico: true
          }

        );


      if (cerrada) {

        resultado.cerradas += 1;

      } else {

        resultado.omitidas += 1;

      }

    }

    catch (error) {

      resultado.errores += 1;


      console.error(

        '[CIERRE] Error al cerrar oportunidad:',

        {
          idOportunidad:
            oportunidad.id_oportunidad,

          codigo:
            error.code ||
            'ERROR_CIERRE',

          mensaje:
            error.message,
        }

      );

    }

  }


  return resultado;

};


// ======================================================
// EXPORTACIONES
// ======================================================

module.exports = {

  procesarLote,

};