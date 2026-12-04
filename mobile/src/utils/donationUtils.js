import BASE_URL from '../config/api';

import { colors } from '../theme';


// ======================================================
// ESTADOS DE DONACIONES
// ======================================================

export const DONATION_STATES = [
  {
    value: null,
    label: 'Todas',
  },
  {
    value: 'PENDIENTE',
    label: 'Pendientes',
  },
  {
    value: 'ACEPTADA',
    label: 'Aceptadas',
  },
  {
    value: 'COORDINADA',
    label: 'Coordinadas',
  },
  {
    value: 'RECIBIDA',
    label: 'Recibidas',
  },
  {
    value: 'RECHAZADA',
    label: 'Rechazadas',
  },
];


// ======================================================
// PRESENTACIÓN DE ESTADOS
// ======================================================

const STATUS_CONFIG = {

  PENDIENTE: {
    label: 'Pendiente',
    detail: 'Pendiente de revisión',
    icon: 'time-outline',
    color: colors.warning,
    background: colors.warningSoft,
  },

  ACEPTADA: {
    label: 'Aceptada',
    detail: 'Pendiente de coordinación',
    icon: 'checkmark-circle-outline',
    color: colors.success,
    background: colors.successSoft,
  },

  COORDINADA: {
    label: 'Coordinada',
    detail: 'Entrega coordinada',
    icon: 'calendar-outline',
    color: colors.info,
    background: colors.infoSoft,
  },

  RECIBIDA: {
    label: 'Recibida',
    detail: 'Donación recibida',
    icon: 'checkmark-done-outline',
    color: colors.success,
    background: colors.successSoft,
  },

  RECHAZADA: {
    label: 'Rechazada',
    detail: 'Donación rechazada',
    icon: 'close-circle-outline',
    color: colors.error,
    background: colors.errorSoft,
  },

};


export function obtenerEstadoDonacion(estado) {

  return STATUS_CONFIG[estado] || {

    label: estado || 'Sin estado',

    detail: estado || 'Estado no disponible',

    icon: 'help-circle-outline',

    color: colors.textSecondary,

    background: colors.surfaceSecondary,

  };

}


// ======================================================
// FORMATEAR FECHAS
// ======================================================

export function formatearFechaDonacion(
  fecha,
  formato = 'short'
) {

  if (!fecha) {
    return 'Sin fecha';
  }

  let valor;

  // Evitar desplazamientos de día por zona horaria
  // cuando el backend devuelve una fecha YYYY-MM-DD.

  if (
    typeof fecha === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(fecha)
  ) {

    const [anio, mes, dia] =
      fecha.split('-').map(Number);

    valor = new Date(
      anio,
      mes - 1,
      dia
    );

  } else {

    valor = new Date(fecha);

  }

  if (Number.isNaN(valor.getTime())) {
    return 'Sin fecha';
  }
  if (formato === 'compact') {

  const meses = [

    'ene.',

    'feb.',

    'mar.',

    'abr.',

    'may.',

    'jun.',

    'jul.',

    'ago.',

    'sep.',

    'oct.',

    'nov.',

    'dic.',

  ];

  return `${String(valor.getDate()).padStart(2, '0')} ${
    meses[valor.getMonth()]
  } ${valor.getFullYear()}`;

}

  if (formato === 'long') {

    return valor.toLocaleDateString(
      'es-AR',
      {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }
    );

  }

  if (formato === 'numeric') {

    return valor.toLocaleDateString(
      'es-AR'
    );

  }

  return valor.toLocaleDateString(
    'es-AR',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  );

}


// ======================================================
// FORMATEAR CANTIDAD Y UNIDAD
// ======================================================

export function formatearCantidadDonacion(
  cantidad,
  unidad
) {

  if (cantidad == null || cantidad === '') {
    return 'Sin cantidad';
  }

  const numero = Number(cantidad);

  const cantidadVisible =
    Number.isFinite(numero)
      ? numero.toLocaleString(
          'es-AR',
          {
            maximumFractionDigits: 2,
          }
        )
      : String(cantidad);

  return [
    cantidadVisible,
    unidad,
  ].filter(Boolean).join(' ');

}


// ======================================================
// RESOLVER URL DE IMÁGENES
// ======================================================

export function obtenerUrlImagenDonacion(
  imagenUrl
) {

  if (
    typeof imagenUrl !== 'string' ||
    !imagenUrl.trim()
  ) {
    return null;
  }

  const url = imagenUrl.trim();

  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  const origenBackend = BASE_URL
    .replace(/\/api\/?$/i, '')
    .replace(/\/+$/, '');

  return `${origenBackend}${
    url.startsWith('/') ? '' : '/'
  }${url}`;

}


// ======================================================
// NORMALIZAR NOMBRE DE CATEGORÍA
// ======================================================

export function normalizarCategoriaDonacion(
  categoria
) {

  return String(categoria || '')

    .normalize('NFD')

    .replace(/[\u0300-\u036f]/g, '')

    .toLowerCase()

    .trim();

}


// ======================================================
// ICONOGRAFÍA DE CATEGORÍAS
// ======================================================

export function obtenerIconoCategoriaDonacion(
  categoria
) {

  return obtenerVisualCategoriaDonacion(
    categoria
  ).icon;

}
// ======================================================
// IDENTIDAD VISUAL DE CATEGORÍAS DE DONACIÓN
// SISTEMA DE DISEÑO UI/UX
// ======================================================

const DONATION_CATEGORY_VISUALS = [

  // ALIMENTOS

  {
    pattern: /aliment|comida|bebida/,
    icon: 'nutrition-outline',
    backgroundColor: '#FFF1DC',
    iconColor: '#B45309',
  },

  // ROPA Y VESTIMENTA

  {
    pattern: /ropa|vestiment|indument|calzado|textil/,
    icon: 'shirt-outline',
    backgroundColor: '#F0E7FF',
    iconColor: '#6D28D9',
  },

  // HIGIENE

  {
    pattern: /higiene|limpieza|aseo/,
    icon: 'water-outline',
    backgroundColor: '#DCF5EB',
    iconColor: '#047857',
  },

  // MEDICAMENTOS Y SALUD

  {
    pattern: /medic|salud|sanitar/,
    icon: 'medkit-outline',
    backgroundColor: '#FEE7E7',
    iconColor: '#B91C1C',
  },

  // EDUCACIÓN Y LIBROS

  {
    pattern: /educa|escolar|libro|utiles/,
    icon: 'book-outline',
    backgroundColor: '#EDE9FE',
    iconColor: '#5B21B6',
  },

  // JUGUETES

  {
    pattern: /juguet|infantil|recrea/,
    icon: 'game-controller-outline',
    backgroundColor: '#FCE7F3',
    iconColor: '#BE185D',
  },

  // MUEBLES Y HOGAR

  {
    pattern: /mueble|hogar|colchon/,
    icon: 'home-outline',
    backgroundColor: '#E1ECFF',
    iconColor: '#2563A6',
  },

  // TECNOLOGÍA

  {
    pattern: /tecnolog|electron|informat/,
    icon: 'desktop-outline',
    backgroundColor: '#E8EAFF',
    iconColor: '#4338CA',
  },

  // HERRAMIENTAS E INSUMOS

  {
    pattern: /herramient|construc|material|insumo/,
    icon: 'construct-outline',
    backgroundColor: '#DFF3F8',
    iconColor: '#0E7490',
  },

  // ANIMALES Y MASCOTAS

  {
    pattern: /animal|mascota/,
    icon: 'paw-outline',
    backgroundColor: '#FFF0E4',
    iconColor: '#9A5B32',
  },

];

// ======================================================
// OBTENER IDENTIDAD VISUAL
// ======================================================

export function obtenerVisualCategoriaDonacion(
  categoria
) {

  const nombre =
    normalizarCategoriaDonacion(categoria);

  const visual =
    DONATION_CATEGORY_VISUALS.find(config =>

      config.pattern.test(nombre)

    );

  return visual || {

    icon: 'gift-outline',

    backgroundColor: colors.primarySoft,

    iconColor: colors.primary,

  };

}