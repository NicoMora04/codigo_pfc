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
      .buscarOportunidadesVencidasParaFinalizar(limite);


  const resultado = {

    total: oportunidades.length,

    finalizadas: 0,

    omitidas: 0,

    errores: 0,

  };


  // ====================================================
  // PROCESAR CADA OPORTUNIDAD
  // ====================================================

  for (const oportunidad of oportunidades) {

    try {

      const finalizada =
        await cierreOportunidadService.finalizarAutomaticamente(
          oportunidad.id_oportunidad,
          oportunidad.id_organizacion
        );


      if (finalizada) {

        resultado.finalizadas += 1;

      } else {

        resultado.omitidas += 1;

      }

    }

    catch (error) {

      resultado.errores += 1;


      console.error(

        '[FINALIZACION] Error al finalizar oportunidad:',

        {
          idOportunidad:
            oportunidad.id_oportunidad,

          codigo:
            error.code ||
            'ERROR_FINALIZACION',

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