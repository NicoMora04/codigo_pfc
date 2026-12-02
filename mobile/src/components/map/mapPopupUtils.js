// ======================================================
// ESCAPAR CONTENIDO HTML
// ======================================================

export function escaparHTML(valor) {

  return String(valor ?? '')

    .replace(/&/g, '&amp;')

    .replace(/</g, '&lt;')

    .replace(/>/g, '&gt;')

    .replace(/"/g, '&quot;')

    .replace(/'/g, '&#39;');

}


// ======================================================
// SERIALIZAR CONTENIDO DENTRO DE UN SCRIPT HTML
// ======================================================

export function serializarParaScript(valor) {

  return JSON.stringify(valor)

    .replace(/</g, '\\u003c')

    .replace(/>/g, '\\u003e')

    .replace(/&/g, '\\u0026')

    .replace(/\u2028/g, '\\u2028')

    .replace(/\u2029/g, '\\u2029');

}


// ======================================================
// FORMATEAR FECHA
// ======================================================

export function formatearFechaPopup(valor) {

  if (!valor) {
    return null;
  }

  let fecha;


  if (
    typeof valor === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(valor)
  ) {

    const [anio, mes, dia] =
      valor.split('-').map(Number);

    fecha = new Date(anio, mes - 1, dia);

    if (

      fecha.getFullYear() !== anio ||

      fecha.getMonth() !== mes - 1 ||

      fecha.getDate() !== dia

    ) {
      return null;
    }

  } else {

    fecha = new Date(valor);

  }


  if (Number.isNaN(fecha.getTime())) {
    return null;
  }


  return fecha.toLocaleDateString(

    'es-AR',

    {
      day: 'numeric',
      month: 'long',
    }

  );

}


// ======================================================
// OBTENER NÚMERO VÁLIDO
// ======================================================

export function obtenerNumeroPopup(valor) {

  if (

    valor == null ||

    String(valor).trim() === ''

  ) {
    return null;
  }

  const numero = Number(valor);

  return Number.isFinite(numero)
    ? numero
    : null;

}