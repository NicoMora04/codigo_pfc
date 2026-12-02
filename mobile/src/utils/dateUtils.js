// ======================================================
// CONVERSIÓN SEGURA DE FECHAS
// ======================================================

export function obtenerFechaValida(valor) {

  if (
    valor == null ||
    (
      typeof valor === 'string' &&
      valor.trim() === ''
    )
  ) {

    return null;

  }


  // Fechas de calendario sin información horaria.

  if (
    typeof valor === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(valor)
  ) {

    const [anio, mes, dia] =
      valor.split('-').map(Number);

    const fecha = new Date(
      anio,
      mes - 1,
      dia
    );

    if (

      fecha.getFullYear() !== anio ||

      fecha.getMonth() !== mes - 1 ||

      fecha.getDate() !== dia

    ) {

      return null;

    }

    return fecha;

  }


  // Fechas con información horaria.

  if (
    typeof valor !== 'string' &&
    !(valor instanceof Date)
  ) {

    return null;

  }


  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) {

    return null;

  }

  return fecha;

}


// ======================================================
// FORMATEAR FECHA DE CALENDARIO
// ======================================================

export function formatearFechaCalendario(valor) {

  const fecha = obtenerFechaValida(valor);

  if (!fecha) {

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
// FORMATEAR AÑO
// ======================================================

export function formatearAnio(valor) {

  const fecha = obtenerFechaValida(valor);

  if (!fecha) {

    return null;

  }

  return String(
    fecha.getFullYear()
  );

}


// ======================================================
// FORMATEAR HORARIO
// ======================================================

export function formatearHorario(valor) {

  const fecha = obtenerFechaValida(valor);

  if (!fecha) {

    return null;

  }


  // Una fecha sin horario no debe mostrar
  // artificialmente las 00:00 horas.

  if (
    typeof valor === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(valor)
  ) {

    return null;

  }


  return fecha.toLocaleTimeString(
    'es-AR',
    {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }
  );

}


// ======================================================
// FORMATEAR FECHA COMPACTA
// ======================================================

export function formatearFechaCorta(valor) {

  const fecha = obtenerFechaValida(valor);

  if (!fecha) {

    return null;

  }

  return fecha.toLocaleDateString(
    'es-AR',
    {
      day: 'numeric',
      month: 'short',
    }
  );

}