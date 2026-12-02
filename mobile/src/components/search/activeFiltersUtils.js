import { colors } from '../../theme';


// ======================================================
// CONFIGURACIÓN DE URGENCIAS
// ======================================================

const urgencias = {

  BAJA: {
    label: 'Urgencia baja',
    icon: 'arrow-down-outline',
    color: colors.success,
    backgroundColor: colors.successSoft,
  },

  MEDIA: {
    label: 'Urgencia media',
    icon: 'remove-outline',
    color: colors.warning,
    backgroundColor: colors.warningSoft,
  },

  ALTA: {
    label: 'Urgencia alta',
    icon: 'arrow-up-outline',
    color: colors.error,
    backgroundColor: colors.errorSoft,
  },

};


// ======================================================
// FORMATEAR FECHA LOCAL
// ======================================================

function formatearFecha(valor) {

  if (
    typeof valor !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(valor)
  ) {

    return null;

  }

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

  return fecha.toLocaleDateString(
    'es-AR',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  );

}


// ======================================================
// OBTENER FILTROS AVANZADOS APLICADOS
// ======================================================

export function obtenerFiltrosActivos(

  filtrosGuardados = {},

  estadoUbicacionGuardado = null

) {

  const filtros = [];


  // ====================================================
  // ORGANIZACIÓN
  // ====================================================

  if (

    typeof filtrosGuardados.organizacion === 'string' &&

    filtrosGuardados.organizacion.trim() !== ''

  ) {

    filtros.push({

      id: 'organizacion',

      label: filtrosGuardados.organizacion.trim(),

      icon: 'business-outline',

      color: colors.primary,

      backgroundColor: colors.primarySoft,

    });

  }


  // ====================================================
  // URGENCIA
  // ====================================================

  const urgencia =
    urgencias[filtrosGuardados.urgencia];

  if (urgencia) {

    filtros.push({

      id: 'urgencia',

      ...urgencia,

    });

  }


  // ====================================================
  // FECHA
  // ====================================================

  const fecha =
    formatearFecha(filtrosGuardados.fecha);

  if (fecha) {

    filtros.push({

      id: 'fecha',

      label: fecha,

      icon: 'calendar-outline',

      color: colors.primary,

      backgroundColor: colors.primarySoft,

    });

  }


  // ====================================================
  // UBICACIÓN Y RADIO
  // ====================================================

  const latitud =
    Number(filtrosGuardados.latitud);

  const longitud =
    Number(filtrosGuardados.longitud);

  const radio =
    Number(filtrosGuardados.radioBusquedaKm);


  const tieneUbicacion =

    filtrosGuardados.latitud != null &&

    filtrosGuardados.longitud != null &&

    Number.isFinite(latitud) &&

    Number.isFinite(longitud) &&

    Number.isFinite(radio) &&

    radio > 0;


  if (tieneUbicacion) {

    const modo =
      estadoUbicacionGuardado?.modoUbicacion;

    let nombreUbicacion =
      'Ubicación seleccionada';


    if (modo === 'GPS') {

      nombreUbicacion =
        'Mi ubicación';

    } else if (modo === 'MANUAL') {

      nombreUbicacion =

        estadoUbicacionGuardado
          ?.ubicacionManualSeleccionada
          ?.direccion ||

        estadoUbicacionGuardado
          ?.textoUbicacion ||

        'Ubicación elegida';

    }


    const radioFormateado =
      radio.toLocaleString(
        'es-AR',
        {
          maximumFractionDigits: 3,
        }
      );


    filtros.push({

      id: 'ubicacion',

      label:
        `${nombreUbicacion} · ${radioFormateado} km`,

      icon:
        modo === 'GPS'
          ? 'navigate-outline'
          : 'location-outline',

      color: colors.info,

      backgroundColor: colors.infoSoft,

    });

  }


  return filtros;

}