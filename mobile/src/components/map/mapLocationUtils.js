// ======================================================
// UTILIDADES DE REPRESENTACIÓN GEOGRÁFICA
// ======================================================


// ======================================================
// OBTENER RADIO DE UBICACIÓN APROXIMADA
// ======================================================

export function obtenerRadioAproximado(oportunidad) {

  const valor = oportunidad?.radio_km;

  if (
    valor == null ||
    String(valor).trim() === ''
  ) {
    return null;
  }

  const radio = Number(valor);

  if (
    !Number.isFinite(radio) ||
    radio <= 0
  ) {
    return null;
  }

  return radio;

}


// ======================================================
// IDENTIFICAR UBICACIÓN APROXIMADA
// ======================================================

export function esUbicacionAproximada(oportunidad) {

  return obtenerRadioAproximado(oportunidad) !== null;

}


// ======================================================
// FORMATEAR RADIO PARA PRESENTACIÓN
// ======================================================

export function formatearRadioAproximado(oportunidad) {

  const radio = obtenerRadioAproximado(oportunidad);

  if (radio === null) {
    return null;
  }

  return `${radio.toLocaleString('es-AR', {
    maximumFractionDigits: 3,
  })} km`;

}


// ======================================================
// VALIDAR COORDENADAS GEOGRÁFICAS
// ======================================================

export function tieneCoordenadasValidas(ubicacion) {

  if (
    !ubicacion ||
    ubicacion.latitud == null ||
    ubicacion.longitud == null
  ) {
    return false;
  }

  if (
    String(ubicacion.latitud).trim() === '' ||
    String(ubicacion.longitud).trim() === ''
  ) {
    return false;
  }

  const latitud = Number(ubicacion.latitud);

  const longitud = Number(ubicacion.longitud);

  return (

    Number.isFinite(latitud) &&

    Number.isFinite(longitud) &&

    latitud >= -90 &&
    latitud <= 90 &&

    longitud >= -180 &&
    longitud <= 180

  );

}


// ======================================================
// FILTRAR OPORTUNIDADES GEOLOCALIZADAS
// ======================================================

export function obtenerOportunidadesGeolocalizadas(
  oportunidades
) {

  if (!Array.isArray(oportunidades)) {
    return [];
  }

  return oportunidades.filter(
    tieneCoordenadasValidas
  );

}


// ======================================================
// AGRUPAR OPORTUNIDADES POR COORDENADAS
// ======================================================

export function agruparPorCoordenadas(
  oportunidades
) {

  const grupos = new Map();

  if (!Array.isArray(oportunidades)) {
    return [];
  }

  oportunidades.forEach(oportunidad => {

    if (!tieneCoordenadasValidas(oportunidad)) {
      return;
    }

    const clave =

      `${Number(oportunidad.latitud)},` +

      `${Number(oportunidad.longitud)}`;


    if (!grupos.has(clave)) {

      grupos.set(clave, []);

    }

    grupos.get(clave).push(oportunidad);

  });

  return Array.from(grupos.values());

}

// ======================================================
// CALCULAR DISTANCIA GEOGRÁFICA EN KILÓMETROS
// ======================================================

export function calcularDistanciaGeograficaKm(
  origen,
  destino
) {

  if (
    !tieneCoordenadasValidas(origen) ||
    !tieneCoordenadasValidas(destino)
  ) {
    return null;
  }

  const radioTierraKm = 6371;

  const convertirARadianes = grados =>
    grados * Math.PI / 180;

  const latitud1 = Number(origen.latitud);
  const longitud1 = Number(origen.longitud);

  const latitud2 = Number(destino.latitud);
  const longitud2 = Number(destino.longitud);

  const diferenciaLatitud =
    convertirARadianes(latitud2 - latitud1);

  const diferenciaLongitud =
    convertirARadianes(longitud2 - longitud1);

  const latitud1Rad =
    convertirARadianes(latitud1);

  const latitud2Rad =
    convertirARadianes(latitud2);

  const a =
    Math.sin(diferenciaLatitud / 2) ** 2 +
    Math.cos(latitud1Rad) *
    Math.cos(latitud2Rad) *
    Math.sin(diferenciaLongitud / 2) ** 2;

  const aNormalizado =
    Math.min(1, Math.max(0, a));

  const c = 2 * Math.atan2(
    Math.sqrt(aNormalizado),
    Math.sqrt(1 - aNormalizado)
  );

  return radioTierraKm * c;

}


// ======================================================
// FORMATEAR DISTANCIA GEOGRÁFICA
// ======================================================

export function formatearDistanciaKm(valor) {

  if (
    valor == null ||
    (
      typeof valor === 'string' &&
      valor.trim() === ''
    ) ||
    (
      typeof valor !== 'number' &&
      typeof valor !== 'string'
    )
  ) {
    return null;
  }

  const distancia = Number(valor);

  if (
    !Number.isFinite(distancia) ||
    distancia < 0
  ) {
    return null;
  }

  const metros = Math.round(
    distancia * 1000
  );

  if (metros < 1000) {

    return `${metros.toLocaleString('es-AR')} m`;

  }

  const kilometros = distancia.toLocaleString(
    'es-AR',
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 1,
    }
  );

  return `${kilometros} km`;

}