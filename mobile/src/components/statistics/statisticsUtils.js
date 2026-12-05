// ======================================================
// FUNCIONES AUXILIARES PARA ESTADÍSTICAS
// MEJORAS UI/UX - ACTIVIDAD 4.11
//
// Componentes reutilizables para estadísticas
// administrativas e institucionales.
// ======================================================


// ======================================================
// VALIDAR CANTIDAD
// ======================================================

export function obtenerCantidadEstadistica(valor) {

  if (
    typeof valor !== 'number' &&
    typeof valor !== 'string'
  ) {
    return null;
  }

  if (
    typeof valor === 'string' &&
    valor.trim() === ''
  ) {
    return null;
  }

  const cantidad = Number(valor);

  if (
    !Number.isSafeInteger(cantidad) ||
    cantidad < 0
  ) {
    return null;
  }

  return cantidad;

}


// ======================================================
// CALCULAR PORCENTAJE
// ======================================================

export function calcularPorcentajeEstadistico(
  cantidad,
  total
) {

  const numerador =
    obtenerCantidadEstadistica(cantidad);

  const denominador =
    obtenerCantidadEstadistica(total);

  if (
    numerador === null ||
    denominador === null ||
    denominador === 0 ||
    numerador > denominador
  ) {
    return null;
  }

  return (
    numerador / denominador
  ) * 100;

}


// ======================================================
// FORMATEAR CANTIDADES
// ======================================================

export function formatearCantidadEstadistica(valor) {

  const cantidad =
    obtenerCantidadEstadistica(valor);

  if (cantidad === null) {
    return '—';
  }

  return cantidad.toLocaleString('es-AR');

}


// ======================================================
// FORMATEAR PORCENTAJES
// ======================================================

export function formatearPorcentajeEstadistico(valor) {

  if (
    typeof valor !== 'number' ||
    !Number.isFinite(valor) ||
    valor < 0 ||
    valor > 100
  ) {
    return '—';
  }

  return `${valor.toLocaleString('es-AR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  })}%`;

}


// ======================================================
// PREPARAR DISTRIBUCIÓN ESTADÍSTICA
//
// Formato de entrada:
//
// [
//   {
//     id: 'ACTIVA',
//     label: 'Activos',
//     value: 6,
//     color: '#15803D',
//     icon: 'checkmark-circle-outline',
//   },
// ]
// ======================================================

export function prepararDistribucionEstadistica(data) {

  const resultadoInvalido = {

    valid: false,

    total: null,

    items: [],

    hasData: false,

  };

  if (!Array.isArray(data)) {
    return resultadoInvalido;
  }

  const identificadores = new Set();

  const items = [];

  let total = 0;

  for (const item of data) {

    if (
      !item ||
      typeof item !== 'object'
    ) {
      return resultadoInvalido;
    }

    if (
      typeof item.id !== 'string' &&
      typeof item.id !== 'number'
    ) {
      return resultadoInvalido;
    }

    const id = String(item.id).trim();

    const label =
      typeof item.label === 'string'
        ? item.label.trim()
        : '';

    const value =
      obtenerCantidadEstadistica(item.value);

    if (
      !id ||
      !label ||
      value === null ||
      identificadores.has(id)
    ) {
      return resultadoInvalido;
    }

    identificadores.add(id);

    total += value;

    if (!Number.isSafeInteger(total)) {
      return resultadoInvalido;
    }

    items.push({

      ...item,

      id,

      label,

      value,

    });

  }

  const itemsNormalizados =
    items.map(item => ({

      ...item,

      percentage:
        calcularPorcentajeEstadistico(
          item.value,
          total
        ),

    }));

  return {

    valid: true,

    total,

    items: itemsNormalizados,

    hasData: total > 0,

  };

}


// ======================================================
// CONVERTIR DISTRIBUCIÓN DEL BACKEND
//
// Ejemplo:
//
// distribucion = {
//   ACTIVA: 6,
//   BLOQUEADA: 1,
// }
//
// configuracion = [
//   {
//     id: 'ACTIVA',
//     label: 'Activos',
//     color: '#15803D',
//   },
// ]
// ======================================================

export function construirDatosDistribucion(
  distribucion,
  configuracion
) {

  if (
    !distribucion ||
    typeof distribucion !== 'object' ||
    Array.isArray(distribucion) ||
    !Array.isArray(configuracion)
  ) {
    return null;
  }

  const estadosConfigurados =
    new Set(
      configuracion.map(item => item.id)
    );

  // Evita ignorar estados desconocidos y calcular
  // porcentajes sobre un total incompleto.

  const estadosDesconocidos =
    Object.keys(distribucion).some(
      estado => !estadosConfigurados.has(estado)
    );

  if (estadosDesconocidos) {
    return null;
  }

  return configuracion.map(item => ({

    ...item,

    value:
      Object.prototype.hasOwnProperty.call(
        distribucion,
        item.id
      )
        ? distribucion[item.id]
        : null,

  }));

}


// ======================================================
// CALCULAR LONGITUD RELATIVA DE UNA BARRA
//
// Exclusivamente para comparaciones de magnitudes,
// por ejemplo, rankings.
//
// No representa un porcentaje del total global.
// ======================================================

export function calcularLongitudComparativa(
  cantidad,
  maximo
) {

  return calcularPorcentajeEstadistico(
    cantidad,
    maximo
  );

}


// ======================================================
// ORDENAR DISTRIBUCIÓN DE MAYOR A MENOR
// ======================================================

export function ordenarDistribucionEstadistica(items) {

  if (!Array.isArray(items)) {
    return [];
  }

  return [...items].sort((a, b) => {

    if (b.value !== a.value) {
      return b.value - a.value;
    }

    const ordenNombre =
      a.label.localeCompare(
        b.label,
        'es-AR'
      );

    if (ordenNombre !== 0) {
      return ordenNombre;
    }

    return String(a.id).localeCompare(
      String(b.id)
    );

  });

}