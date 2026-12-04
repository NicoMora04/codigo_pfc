// ======================================================
// ACCIONES DE NAVEGACIÓN DE NOTIFICACIONES
// MEJORAS UI/UX - ACTIVIDAD 2.13
// ======================================================

export const getNotificationAction = (

  notificacion,

  opciones = {}

) => {

  if (!notificacion) {

    return null;

  }


  const {

    modoOrganizacion = false,

    onVerOportunidad,

    onVerInscripciones,

    onVerDonaciones,

    onVerDonacion,

    onGestionarInscripciones,

  } = opciones;


  switch (notificacion.tipo) {


    // ==================================================
    // VOLUNTARIO - NUEVA OPORTUNIDAD
    // ==================================================

    case 'NUEVA_OPORTUNIDAD':

      if (

        modoOrganizacion ||

        notificacion.oportunidad_disponible !== true ||

        typeof onVerOportunidad !== 'function'

      ) {

        return null;

      }

      return {

        label: 'Ver oportunidad',

        onPress: onVerOportunidad,

      };


    // ==================================================
    // VOLUNTARIO - INSCRIPCIÓN ACEPTADA
    // ==================================================

    case 'INSCRIPCION_ACEPTADA':

      if (

        modoOrganizacion ||

        typeof onVerInscripciones !== 'function'

      ) {

        return null;

      }

      return {

        label: 'Ver mis inscripciones',

        onPress: onVerInscripciones,

      };


    // ==================================================
    // VOLUNTARIO - DONACIÓN COORDINADA
    // ==================================================

    case 'DONACION_COORDINADA':

      if (

        modoOrganizacion ||

        typeof onVerDonaciones !== 'function'

      ) {

        return null;

      }

      return {

        label: 'Ver mis donaciones',

        onPress: onVerDonaciones,

      };


    // ==================================================
    // ORGANIZACIÓN - NUEVA DONACIÓN
    // ==================================================

    case 'NUEVA_DONACION_ORGANIZACION':

      if (

        !modoOrganizacion ||

        !notificacion.id_donacion ||

        typeof onVerDonacion !== 'function'

      ) {

        return null;

      }

      return {

        label: 'Ver donación',

        onPress: onVerDonacion,

      };


    // ==================================================
    // ORGANIZACIÓN - INSCRIPCIÓN CANCELADA
    // ==================================================

    case 'INSCRIPCION_CANCELADA_ORGANIZACION':

      if (

        !modoOrganizacion ||

        !notificacion.id_oportunidad ||

        typeof onGestionarInscripciones !== 'function'

      ) {

        return null;

      }

      return {

        label: 'Gestionar inscripciones',

        onPress: onGestionarInscripciones,

      };


    default:

      return null;

  }

};


// ======================================================
// ESTADO DE DISPONIBILIDAD DE OPORTUNIDADES
// ======================================================

export const getNotificationStatus = notificacion => {

  if (

    !notificacion ||

    notificacion.tipo !== 'NUEVA_OPORTUNIDAD'

  ) {

    return null;

  }


  if (

    notificacion.oportunidad_disponible === true

  ) {

    return {

      label: 'Disponible',

      available: true,

    };

  }


  const estados = {

    CANCELADA: 'Cancelada',

    CERRADA: 'Cerrada',

    FINALIZADA: 'Finalizada',

  };


  return {

    label:

      estados[notificacion.oportunidad_estado] ||

      'No disponible',

    available: false,

  };

};