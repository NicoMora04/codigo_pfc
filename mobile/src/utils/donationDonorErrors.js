// ======================================================
// DIAGNÓSTICO DE ERRORES AL CONSULTAR EL PERFIL DEL DONANTE
// ======================================================

export function clasificarErrorPerfilDonante(error) {
  const response = error?.response;
  const status = response?.status;
  const data = response?.data;

  const codigo = data && typeof data === 'object'
    ? data.codigo
    : undefined;

  if (error?.code === 'RESPUESTA_PERFIL_INVALIDA') {
    return {
      tipo: 'RESPUESTA_PERFIL_INVALIDA',
      mensaje: 'El servidor no devolvió un perfil válido. Intentá nuevamente más tarde.',
    };
  }

  if (!response) {
    return {
      tipo: 'SIN_RESPUESTA',
      mensaje: 'No pudimos comunicarnos con el servidor. Revisá tu conexión e intentá nuevamente.',
    };
  }

  if (status === 404) {
    // Compatibilidad con la respuesta JSON anterior a este ajuste.
    const perfilNoEncontrado = codigo === 'DONANTE_NO_ENCONTRADO' ||
      (data && typeof data === 'object' &&
        data.error === 'Donación no encontrada');

    if (perfilNoEncontrado) {
      return {
        tipo: 'DONANTE_NO_ENCONTRADO',
        mensaje: 'No se encontró un perfil disponible para este aporte.',
      };
    }

    // Express responde HTML cuando no encuentra la ruta. Un 404 JSON
    // desconocido, en cambio, no alcanza para identificar su origen.
    const respuestaRutaNoEncontrada = typeof data === 'string' &&
      /Cannot GET|<html|<!doctype html/i.test(data);

    return {
      tipo: respuestaRutaNoEncontrada ? 'RUTA_NO_DISPONIBLE' : '404_NO_IDENTIFICADO',
      mensaje: 'La consulta de perfiles no está disponible en el servidor actual. Intentá nuevamente más tarde.',
    };
  }

  if (status === 400) {
    return {
      tipo: 'SOLICITUD_INVALIDA',
      mensaje: 'No pudimos identificar correctamente este aporte. Volvé a abrir el detalle.',
    };
  }

  if (status === 401 || status === 403) {
    return {
      tipo: 'SIN_AUTORIZACION',
      mensaje: 'No tenés autorización para consultar este perfil.',
    };
  }

  return {
    tipo: 'ERROR_SERVIDOR',
    mensaje: 'No se pudo consultar el perfil del donante. Intentá nuevamente más tarde.',
  };
}
