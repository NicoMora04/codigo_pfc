// ======================================================
// VALIDAR CANTIDADES DE CUPOS
// ======================================================

export function obtenerCantidadCupos(valor) {

  if (
    valor == null ||
    (
      typeof valor !== 'number' &&
      typeof valor !== 'string'
    ) ||
    String(valor).trim() === ''
  ) {
    return null;
  }

  const cantidad = Number(valor);

  return Number.isSafeInteger(cantidad) &&
    cantidad >= 0
      ? cantidad
      : null;

}


// ======================================================
// NORMALIZAR DISPONIBILIDAD DE LA OPORTUNIDAD
// ======================================================

export function obtenerInformacionCupos({

  cupoIlimitado = false,

  cupoTotal,

  cuposOcupados,

  cuposDisponibles,

} = {}) {

  if (cupoIlimitado === true) {
    return {
      total: null,
      ocupados: obtenerCantidadCupos(cuposOcupados),
      disponibles: null,
      datosValidos: false, // No existe denominador para calcular un porcentaje.
      porcentajeOcupacion: null,
      disponibilidadConfirmada: null,
      sinCupos: false,
      ilimitado: true,
    };
  }

  const total =
    obtenerCantidadCupos(cupoTotal);

  const ocupadosInformados =
    obtenerCantidadCupos(cuposOcupados);

  const disponiblesInformados =
    obtenerCantidadCupos(cuposDisponibles);


  // Derivar cantidades únicamente cuando sea posible.

  const ocupados =

    ocupadosInformados ??

    (
      total !== null &&
      disponiblesInformados !== null

        ? total - disponiblesInformados

        : null
    );


  const disponibles =

    disponiblesInformados ??

    (
      total !== null &&
      ocupadosInformados !== null

        ? total - ocupadosInformados

        : null
    );


  // Validar la consistencia de la información.

  const datosValidos =

    total !== null &&

    total > 0 &&

    ocupados !== null &&

    disponibles !== null &&

    ocupados >= 0 &&

    disponibles >= 0 &&

    ocupados + disponibles === total;


  const porcentajeOcupacion = datosValidos

    ? (ocupados / total) * 100

    : null;


  // Mantener la disponibilidad informada por el backend.
  // Si no existe, utilizar la cantidad derivada
  // únicamente cuando los datos sean consistentes.

  const disponibilidadConfirmada =

    disponiblesInformados ??

    (
      datosValidos

        ? disponibles

        : null
    );


  return {

    ilimitado: false,

    total,

    ocupados,

    disponibles,

    datosValidos,

    porcentajeOcupacion,

    disponibilidadConfirmada,

    sinCupos:
      disponibilidadConfirmada === 0,

  };

}