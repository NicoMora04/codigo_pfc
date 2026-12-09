import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {

  AppButton,

  AppText,

} from '../ui';
import {
  esOportunidadPublicadaVigente,
} from '../../utils/opportunityAvailability';
import {

  obtenerMensajeParticipacion,

} from '../../utils/enrollmentUtils';

import EnrollmentStatusBadge
  from '../cards/EnrollmentStatusBadge';

import {
  obtenerCantidadCupos,
} from '../../utils/capacityUtils';

import {
  colors,
  spacing,
  dimensions,
} from '../../theme';
import useOpportunityClock
  from '../../hooks/useOpportunityClock';

// ======================================================
// BARRA PERMANENTE DE INSCRIPCIÓN
// ======================================================

export default function OpportunityEnrollmentBar({

 estadoInscripcion,

  tieneInscripcion,

  cuposDisponibles,

  loading = false,
  bloqueada = loading,

  onInscribirse,

  onMisInscripciones,

  style,
  oportunidad,

}) {

  const disponibles =
    obtenerCantidadCupos(cuposDisponibles);


  const estadoNormalizado =

    typeof estadoInscripcion === 'string'

      ? estadoInscripcion.trim().toUpperCase()

      : '';


const tieneEstadoVisual =

  estadoNormalizado !== '';


const esEstadoActividad =

  estadoNormalizado === 'ACTIVIDAD_CANCELADA' ||

  estadoNormalizado === 'ACTIVIDAD_FINALIZADA';


const poseeInscripcion =

  tieneInscripcion ??

  (

    tieneEstadoVisual &&

    !esEstadoActividad

  );


  const sinCupos =
    disponibles === 0;

const ahora = useOpportunityClock();

const inscripcionesAbiertas =
  esOportunidadPublicadaVigente(

    oportunidad,

    new Date(ahora)

  );

const tituloAccion =
  !inscripcionesAbiertas

    ? 'Inscripciones cerradas'

    : sinCupos

      ? 'Cupo completo'

      : 'Inscribirme';
  // ====================================================
  // INSCRIPCIÓN EXISTENTE
  // ====================================================

 // ======================================================
// ESTADO DE INSCRIPCIÓN O ACTIVIDAD
// ======================================================

if (tieneEstadoVisual) {

  return (

    <View style={[styles.container, style]}>

      <View style={styles.content}>

        {/* INDICADOR DE ESTADO */}

        <EnrollmentStatusBadge

          estado={estadoNormalizado}

          style={styles.statusBadge}

        />


        {/* MENSAJE PERSONALIZADO */}

        <AppText

          variant="caption"

          color={colors.textSecondary}

          align="center"

        >

          {estadoNormalizado === 'ACEPTADA' && oportunidad?.estado === 'FINALIZADA'
            ? 'Asistencia pendiente de confirmación.'
            : estadoNormalizado === 'ACEPTADA' && oportunidad?.estado === 'CANCELADA'
              ? 'Cancelada por la organización.'
              : obtenerMensajeParticipacion(

            estadoNormalizado,

            'breve'

          )}

        </AppText>


        {/* ACCESO A MIS INSCRIPCIONES */}

        {poseeInscripcion && (

          <AppButton

            title="Mis inscripciones"

            variant="outline"

            size="medium"

            iconLeft="clipboard-outline"

            iconRight="arrow-forward-outline"

            fullWidth

            onPress={onMisInscripciones}

            disabled={

              bloqueada ||

              loading ||

              typeof onMisInscripciones !== 'function'

            }

            accessibilityLabel="Ir a mis inscripciones"

          />

        )}

      </View>

    </View>

  );

}


  // ====================================================
  // ACCIÓN PRINCIPAL DE INSCRIPCIÓN
  // ====================================================

  return (

    <View style={[styles.container, style]}>

      <View style={styles.content}>

        <AppButton

  title={tituloAccion}

  loadingTitle="Enviando solicitud..."

  iconLeft={

    !inscripcionesAbiertas

      ? 'lock-closed-outline'

      : sinCupos

        ? 'people-outline'

        : 'heart-outline'

  }

  size="large"

  fullWidth

  loading={loading}

  disabled={

    !inscripcionesAbiertas ||

    sinCupos ||

    bloqueada ||

    loading ||

    typeof onInscribirse !== 'function'

  }

  onPress={() => {

    if (

      !sinCupos &&

      !bloqueada &&

      !loading &&

      esOportunidadPublicadaVigente(
        oportunidad
      )

    ) {

      onInscribirse?.();

    }

  }}

  accessibilityLabel={tituloAccion}

/>

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    flexShrink: 0,

    backgroundColor: colors.surface,

    borderTopWidth: 1,

    borderTopColor: colors.border,

  },


  content: {

    width: '100%',

    maxWidth: dimensions.contentMaxWidth,

    alignSelf: 'center',

    paddingHorizontal: dimensions.screenPadding,

    paddingTop: spacing.xs,

    paddingBottom: spacing.xs,

    gap: spacing.xs,

  },


  statusBadge: {

    alignSelf: 'stretch',

  },

});