import {
  colors,
  getCategoryVisual,
} from '../theme';

import {
  construirDatosDistribucion,
} from '../components/statistics/statisticsUtils';


// ======================================================
// CONFIGURACIÓN DEL DASHBOARD ADMINISTRATIVO
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================


// ======================================================
// PESTAÑAS PRINCIPALES
// ======================================================

export const STATISTICS_TABS = [

  {
    id: 'COMUNIDAD',
    label: 'Comunidad',
  },

  {
    id: 'ACTIVIDAD',
    label: 'Actividad',
  },

  {
    id: 'RANKINGS',
    label: 'Rankings',
  },

];


// ======================================================
// DIMENSIONES DE ORGANIZACIONES
// ======================================================

export const ORGANIZATION_DIMENSIONS = [

  {
    id: 'VERIFICACION',
    label: 'Verificación',
  },

  {
    id: 'CUENTA',
    label: 'Cuenta',
  },

  {
    id: 'PERFIL',
    label: 'Perfil público',
  },

];


// ======================================================
// TIPOS DE RANKING
// ======================================================

export const RANKING_TYPES = [

  {
    id: 'ORGANIZACIONES',
    label: 'Organizaciones',
  },

  {
    id: 'VOLUNTARIOS',
    label: 'Voluntarios',
  },

];


// ======================================================
// INDICADORES DE RANKING INSTITUCIONAL
// ======================================================

export const ORGANIZATION_RANKING_METRICS = [

  {
    id: 'OPORTUNIDADES',
    label: 'Oportunidades',
    icon: 'calendar-outline',
  },

  {
    id: 'PARTICIPACION',
    label: 'Participaciones completadas',
    icon: 'people-outline',
  },

  {
    id: 'DONACIONES',
    label: 'Donaciones recibidas',
    icon: 'heart-outline',
  },

];
// ======================================================
// INDICADORES DE RANKING DE VOLUNTARIOS
// MEJORAS UI/UX - ACTIVIDAD 4.11
// ======================================================

export const VOLUNTEER_RANKING_METRICS = [

  {
    id: 'PARTICIPACION',
    label: 'Participaciones completadas',
    icon: 'people-outline',
  },

  {
    id: 'DONACIONES',
    label: 'Donaciones realizadas',
    icon: 'heart-outline',
  },

];


// ======================================================
// VOLUNTARIOS POR ESTADO DE CUENTA
// ======================================================

const VOLUNTEER_ACCOUNT_STATES = [

  {
    id: 'ACTIVA',
    label: 'Activos',
    color: colors.success,
  },

  {
    id: 'BLOQUEADA',
    label: 'Bloqueados',
    color: colors.error,
  },

];


// ======================================================
// ORGANIZACIONES POR VERIFICACIÓN
// ======================================================

const ORGANIZATION_VERIFICATION_STATES = [

  {
    id: 'VERIFICADA',
    label: 'Verificadas',
    color: colors.success,
  },

  {
    id: 'PENDIENTE',
    label: 'Pendientes',
    color: colors.warning,
  },

];


// ======================================================
// ORGANIZACIONES POR ESTADO DE CUENTA
// ======================================================

const ORGANIZATION_ACCOUNT_STATES = [

  {
    id: 'ACTIVA',
    label: 'Activas',
    color: colors.success,
  },

  {
    id: 'BLOQUEADA',
    label: 'Bloqueadas',
    color: colors.error,
  },

];


// ======================================================
// ORGANIZACIONES POR ESTADO DE PERFIL PÚBLICO
// ======================================================

const ORGANIZATION_PROFILE_STATES = [

  {
    id: 'PUBLICADO',
    label: 'Publicados',
    color: colors.success,
  },

  {
    id: 'NO_PUBLICADO',
    label: 'No publicados',
    color: colors.neutral,
  },

  {
    id: 'BORRADOR',
    label: 'Borradores',
    color: colors.info,
  },

  {
    id: 'OCULTO',
    label: 'Ocultos',
    color: colors.error,
  },

  {
    id: 'SIN_PERFIL',
    label: 'Sin perfil',
    color: '#C2410C',
  },

];


// ======================================================
// ESTADOS DE OPORTUNIDADES
//
// Se excluyen los borradores de oportunidades.
// ======================================================

const OPPORTUNITY_STATES = [

  {
    id: 'PUBLICADA',
    label: 'Publicadas',
    color: colors.primary,
  },

  {
    id: 'CERRADA',
    label: 'Cerradas',
    color: colors.info,
  },

  {
    id: 'FINALIZADA',
    label: 'Finalizadas',
    color: colors.success,
  },

  {
    id: 'CANCELADA',
    label: 'Canceladas',
    color: colors.neutral,
  },

];


// ======================================================
// ESTADOS DE INSCRIPCIONES
// ======================================================

const ENROLLMENT_STATES = [

  {
    id: 'PENDIENTE',
    label: 'Pendientes',
    color: colors.warning,
  },

  {
    id: 'ACEPTADA',
    label: 'Aceptadas',
    color: colors.info,
  },

  {
    id: 'COMPLETADA',
    label: 'Completadas',
    color: colors.success,
  },

  {
    id: 'AUSENTE',
    label: 'Ausentes',
    color: '#C2410C',
  },

  {
    id: 'RECHAZADA',
    label: 'Rechazadas',
    color: colors.error,
  },

  {
    id: 'CANCELADA',
    label: 'Canceladas',
    color: colors.neutral,
  },

];


// ======================================================
// ESTADOS DE DONACIONES
// ======================================================

const DONATION_STATES = [

  {
    id: 'PENDIENTE',
    label: 'Pendientes',
    color: colors.warning,
  },

  {
    id: 'ACEPTADA',
    label: 'Aceptadas',
    color: colors.info,
  },

  {
    id: 'COORDINADA',
    label: 'Coordinadas',
    color: colors.primaryLight,
  },

  {
    id: 'RECIBIDA',
    label: 'Recibidas',
    color: colors.success,
  },

  {
    id: 'RECHAZADA',
    label: 'Rechazadas',
    color: colors.error,
  },

];


// ======================================================
// PREPARAR DISTRIBUCIÓN DE VOLUNTARIOS
// ======================================================

export function getVolunteerStatistics(estadisticas) {

  return construirDatosDistribucion(

    estadisticas?.usuarios?.voluntariosPorEstadoCuenta,

    VOLUNTEER_ACCOUNT_STATES

  );

}


// ======================================================
// PREPARAR DIMENSIONES DE ORGANIZACIONES
// ======================================================

export function getOrganizationStatistics(

  estadisticas,

  dimension

) {

  const organizaciones =
    estadisticas?.organizaciones;


  switch (dimension) {

    case 'CUENTA':

      return {

        description:
          'Estado actual de las cuentas institucionales.',

        information:
  'Organizaciones con cuentas activas o bloqueadas, independientemente de su verificación.',

        data: construirDatosDistribucion(

          organizaciones?.porEstadoCuenta,

          ORGANIZATION_ACCOUNT_STATES

        ),

      };


    case 'PERFIL':

      return {

        description:
          'Estado de publicación de los perfiles públicos.',

       information:
  'Estado de publicación de los perfiles institucionales, incluyendo organizaciones sin perfil.',

        data: construirDatosDistribucion(

          organizaciones?.porEstadoPerfilPublico,

          ORGANIZATION_PROFILE_STATES

        ),

      };


    case 'VERIFICACION':

    default:

      return {

        description:
          'Estado actual de verificación institucional.',

       information:
  'Organizaciones verificadas y pendientes de aprobación, independientemente del estado de su cuenta.',

        data: construirDatosDistribucion(

          organizaciones?.porEstado,

          ORGANIZATION_VERIFICATION_STATES

        ),

      };

  }

}


// ======================================================
// PREPARAR DISTRIBUCIÓN HISTÓRICA DE OPORTUNIDADES
// ======================================================

export function getOpportunityStatistics(estadisticas) {

  return construirDatosDistribucion(

    estadisticas?.oportunidades?.porEstado,

    OPPORTUNITY_STATES

  );

}


// ======================================================
// PREPARAR DISTRIBUCIÓN POR CATEGORÍAS
// ======================================================

export function getOpportunityCategoryStatistics(

  estadisticas

) {

  const categorias =
    estadisticas?.oportunidades?.porTipoActividad;

  if (!Array.isArray(categorias)) {
    return null;
  }


  return categorias.map(item => {

    if (
      !item ||
      typeof item !== 'object'
    ) {
      return null;
    }

    const visual =
      getCategoryVisual(item.nombre);

    return {

      id: item.idTipoActividad,

      label: item.nombre,

      value: item.cantidad,

      icon: visual.icon,

      color: visual.iconColor,

      backgroundColor: visual.backgroundColor,

    };

  });

}


// ======================================================
// PREPARAR DISTRIBUCIÓN DE INSCRIPCIONES
// ======================================================

export function getEnrollmentStatistics(estadisticas) {

  return construirDatosDistribucion(

    estadisticas?.inscripciones?.porEstado,

    ENROLLMENT_STATES

  );

}


// ======================================================
// PREPARAR DISTRIBUCIÓN DE DONACIONES
// ======================================================

export function getDonationStatistics(estadisticas) {

  return construirDatosDistribucion(

    estadisticas?.donaciones?.porEstado,

    DONATION_STATES

  );

}


// ======================================================
// ADAPTAR RANKING DE ORGANIZACIONES
// ======================================================

function mapOrganizationRanking(data, valueField) {

  if (!Array.isArray(data)) {
    return null;
  }

  return data.map(item => {

    if (
      !item ||
      typeof item !== 'object'
    ) {
      return null;
    }

    return {

      id: item.idOrganizacion,

      label: item.razonSocial,

      value: item[valueField],

      icon: 'business-outline',

    };

  });

}


// ======================================================
// ADAPTAR RANKING DE VOLUNTARIOS
// ======================================================

function mapVolunteerRanking(data, valueField) {

  if (!Array.isArray(data)) {
    return null;
  }

  return data.map(item => {

    if (
      !item ||
      typeof item !== 'object'
    ) {
      return null;
    }

    const nombre = [

      item.nombre,

      item.apellido,

    ]
      .filter(value =>

        typeof value === 'string' &&
        value.trim() !== ''

      )
      .map(value => value.trim())
      .join(' ');

    return {

      id: item.idVoluntario,

      label: nombre,

     value: item[valueField],

      icon: 'person-outline',

    };

  });

}

// ======================================================
// PREPARAR RANKING SELECCIONADO
// ======================================================

export function getRankingStatistics(
  estadisticas,
  rankingType,
  rankingMetric
) {

  const rankings =
    estadisticas?.rankings;


  // ====================================================
  // VOLUNTARIOS
  // ====================================================

  if (rankingType === 'VOLUNTARIOS') {

    switch (rankingMetric) {

      // DONACIONES REALIZADAS

      case 'DONACIONES':

        return {

          description:
            'Voluntarios con más donaciones realizadas.',

          information:
            'Hasta cinco voluntarios con más donaciones efectivamente entregadas y recibidas por las organizaciones.',

          unitLabel:
            'donaciones realizadas',

          data: mapVolunteerRanking(
            rankings?.voluntariosPorDonaciones,
            'donacionesRealizadas'
          ),

        };


      // PARTICIPACIONES COMPLETADAS

      case 'PARTICIPACION':

      default:

        return {

          description:
            'Voluntarios con mayor participación efectiva.',

          information:
            'Hasta cinco voluntarios con más participaciones completadas, independientemente del estado actual de su cuenta.',

          unitLabel:
            'participaciones completadas',

          data: mapVolunteerRanking(
            rankings?.voluntariosPorParticipacion,
            'oportunidadesCompletadas'
          ),

        };

    }

  }


  // ====================================================
  // ORGANIZACIONES
  // ====================================================

  switch (rankingMetric) {

    // PARTICIPACIONES COMPLETADAS

    case 'PARTICIPACION':

      return {

        description:
          'Organizaciones con más participaciones completadas.',

        information:
          'Hasta cinco organizaciones con mayor cantidad de inscripciones completadas.',

        unitLabel:
          'participaciones completadas',

        data: mapOrganizationRanking(
          rankings?.organizacionesPorParticipacion,
          'participacionesCompletadas'
        ),

      };


    // DONACIONES RECIBIDAS

    case 'DONACIONES':

      return {

        description:
          'Organizaciones con más donaciones recibidas.',

        information:
          'Hasta cinco organizaciones con más donaciones efectivamente recibidas.',

        unitLabel:
          'donaciones recibidas',

        data: mapOrganizationRanking(
          rankings?.organizacionesPorDonaciones,
          'donacionesRecibidas'
        ),

      };


    // OPORTUNIDADES

    case 'OPORTUNIDADES':

    default:

      return {

        description:
          'Organizaciones con más oportunidades registradas.',

        information:
          'Hasta cinco organizaciones con más oportunidades, excluyendo borradores, canceladas y eliminadas.',

        unitLabel:
          'oportunidades',

        data: mapOrganizationRanking(
          rankings?.organizacionesPorOportunidades,
          'totalOportunidades'
        ),

      };

  }

}