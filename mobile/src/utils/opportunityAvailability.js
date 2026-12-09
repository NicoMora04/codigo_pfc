// ======================================================
// DISPONIBILIDAD DE OPORTUNIDADES
// F3.C.17
// ======================================================

function obtenerTimestamp(valor) {

  if (valor == null || valor === '') {
    return NaN;
  }

  return new Date(valor).getTime();

}


// ======================================================
// SITUACIÓN TEMPORAL
// ======================================================

export function obtenerSituacionTemporal(
  oportunidad,
  ahora = new Date()
) {

  if (!oportunidad) {
    return null;
  }

  const inicio =
    obtenerTimestamp(oportunidad.fecha_inicio);

  const fin =
    obtenerTimestamp(oportunidad.fecha_fin);

  const momentoActual =
    ahora.getTime();

  if (
    !Number.isFinite(inicio) ||
    !Number.isFinite(fin) ||
    !Number.isFinite(momentoActual) ||
    fin <= inicio
  ) {
    return null;
  }

  if (momentoActual >= fin) {
    return 'VENCIDA';
  }

  if (momentoActual >= inicio) {
    return 'EN_CURSO';
  }

  return 'PROXIMA';

}


// ======================================================
// VISIBILIDAD PÚBLICA
// ======================================================

export function esOportunidadPublicadaVigente(
  oportunidad,
  ahora = new Date()
) {

  if (
    !oportunidad ||
    oportunidad.estado !== 'PUBLICADA' ||
    oportunidad.eliminado_en
  ) {
    return false;
  }

  const fin =
    obtenerTimestamp(oportunidad.fecha_fin);

  return (
    Number.isFinite(fin) &&
    fin > ahora.getTime()
  );

}


// ======================================================
// DISPONIBILIDAD DE INSCRIPCIÓN
// ======================================================

export function admiteInscripciones(
  oportunidad,
  cuposDisponibles,
  ahora = new Date()
) {

  if (
    !esOportunidadPublicadaVigente(
      oportunidad,
      ahora
    )
  ) {
    return false;
  }

  if (
    cuposDisponibles != null &&
    Number(cuposDisponibles) <= 0
  ) {
    return false;
  }

  return true;

}


// ======================================================
// FILTRAR OPORTUNIDADES VISIBLES
// ======================================================

export function filtrarOportunidadesPublicadasVigentes(
  oportunidades,
  ahora = new Date()
) {

  if (!Array.isArray(oportunidades)) {
    return [];
  }

  return oportunidades.filter(oportunidad =>
    esOportunidadPublicadaVigente(
      oportunidad,
      ahora
    )
  );

}