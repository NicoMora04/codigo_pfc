
import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppButton,
} from '../ui';

import {
  obtenerCantidadCupos,
} from '../../utils/capacityUtils';

import {

  obtenerMensajeParticipacion,

} from '../../utils/enrollmentUtils';


import DetailSection
  from './DetailSection';

import EnrollmentStatusBadge
  from '../cards/EnrollmentStatusBadge';

import {
  colors,
  spacing,
  radius,
} from '../../theme';



// ======================================================
// ETAPAS DEL PROCESO DE INSCRIPCIÓN
// ======================================================

const ETAPAS_INSCRIPCION = Object.freeze([

  {
    id: 'SOLICITUD',
    titulo: 'Enviá tu solicitud',
    descripcion:
      'Inscribite en la oportunidad que te interesa.',
  },

  {
    id: 'REVISION',
    titulo: 'Revisión de la organización',
    descripcion:
      'La organización evaluará tu solicitud de participación.',
  },

  {
    id: 'RESULTADO',
    titulo: 'Resultado de la solicitud',
    descripcion:
      'Consultá si tu inscripción fue aceptada desde Mis inscripciones.',
  },

]);


// ======================================================
// ETAPA INDIVIDUAL
// ======================================================

function EnrollmentStep({

  numero,
  titulo,
  descripcion,
  ultima = false,

}) {

  return (

    <View style={styles.stepRow}>

      <View style={styles.stepTimeline}>

        <View style={styles.stepNumber}>

          <AppText

            variant="label"

            color={colors.primaryDark}

            style={styles.stepNumberText}

          >

            {numero}

          </AppText>

        </View>

        {!ultima && (

          <View style={styles.stepConnector} />

        )}

      </View>


      <View

        style={[

          styles.stepContent,

          ultima && styles.lastStepContent,

        ]}

      >

        <AppText

          variant="bodyMedium"

          color={colors.textStrong}

          style={styles.stepTitle}

        >

          {titulo}

        </AppText>

        <AppText

          variant="secondary"

          color={colors.textSecondary}

        >

          {descripcion}

        </AppText>

      </View>

    </View>

  );

}

// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function OpportunityEnrollment({

   estadoInscripcion,
  oportunidad,

  tieneInscripcion,

  cuposDisponibles,

  onInscribirse,

  mostrarAccion = true,

  style,

}) {

  const disponibles =
  obtenerCantidadCupos(cuposDisponibles);

  const estadoNormalizado =
  typeof estadoInscripcion === 'string'
    ? estadoInscripcion.trim().toUpperCase()
    : '';

  // ====================================================
  // ESTADO DE INSCRIPCIÓN EXISTENTE
  // ====================================================

if (estadoNormalizado !== '') {

  const descripcion =

    estadoNormalizado === 'ACEPTADA' && oportunidad?.estado === 'FINALIZADA'
      ? 'La organización aún no ha registrado tu participación en esta actividad.'
      : estadoNormalizado === 'ACEPTADA' && oportunidad?.estado === 'CANCELADA'
        ? 'La organización canceló esta actividad. Ya no será posible participar en ella.'
        : obtenerMensajeParticipacion(

      estadoNormalizado,

      'detalle'

    );


  const esEstadoActividad =

    estadoNormalizado === 'ACTIVIDAD_CANCELADA' ||

    estadoNormalizado === 'ACTIVIDAD_FINALIZADA';


  const poseeInscripcion =

    tieneInscripcion ?? !esEstadoActividad;


    return (

    <DetailSection

  title={

    poseeInscripcion

      ? 'Mi inscripción'

      : 'Estado de la actividad'

  }

  subtitle={

    poseeInscripcion

      ? 'Estado de tu participación'

      : 'Disponibilidad de participación'

  }

  icon="clipboard-outline"

        style={style}

        contentStyle={styles.content}

      >

      <EnrollmentStatusBadge

        estado={estadoNormalizado}

        style={styles.statusBadge}

      />


        <AppText

          variant="body"

          color={colors.textSecondary}

        >

          {descripcion}

        </AppText>

      </DetailSection>

    );

  }


  // ====================================================
  // OPORTUNIDAD SIN CUPOS
  // ====================================================

  if (disponibles === 0) {

    return (

      <DetailSection

        title="Cupos completos"

        subtitle="Disponibilidad de participación"

        icon="people-outline"

        style={style}

        contentStyle={styles.content}

      >

        <AppText

          variant="body"

          color={colors.textSecondary}

        >

          Esta oportunidad no tiene cupos
          disponibles actualmente.

        </AppText>


        {mostrarAccion && (

  <AppButton

    title="Sin cupos disponibles"

    iconLeft="people-outline"

    disabled={true}

    fullWidth={true}

    size="large"

  />

)}

      </DetailSection>

    );

  }


  // ====================================================
  // OPORTUNIDAD DISPONIBLE
  // ====================================================

  return (

  <DetailSection

    title="¿Cómo funciona la inscripción?"

    icon="clipboard-outline"

    style={style}

    contentStyle={styles.content}

  >

    {/* ETAPAS DEL PROCESO */}

    <View style={styles.stepsContainer}>

      {ETAPAS_INSCRIPCION.map((etapa, index) => (

        <EnrollmentStep

          key={etapa.id}

          numero={index + 1}

          titulo={etapa.titulo}

          descripcion={etapa.descripcion}

          ultima={
            index === ETAPAS_INSCRIPCION.length - 1
          }

        />

      ))}

    </View>


    {/* ACCIÓN PRINCIPAL OPCIONAL */}

    {mostrarAccion && (

      <AppButton

        title="Inscribirme"

        iconLeft="heart-outline"

        onPress={onInscribirse}

        disabled={
          typeof onInscribirse !== 'function'
        }

        fullWidth

        size="large"

        accessibilityLabel="Inscribirme en esta oportunidad"

      />

    )}

  </DetailSection>

);

}

const styles = StyleSheet.create({

  content: {

    gap: spacing.md,

  },


  // ====================================================
  // ESTADO DE INSCRIPCIÓN
  // ====================================================

  statusBadge: {

    alignSelf: 'stretch',

    minHeight: 52,

    borderRadius: radius.md,

    paddingVertical: spacing.sm,

  },


  // ====================================================
  // SECUENCIA DEL PROCESO
  // ====================================================

  stepsContainer: {

    width: '100%',

  },


  stepRow: {

    flexDirection: 'row',

    alignItems: 'stretch',

    gap: spacing.sm,

  },


  stepTimeline: {

    width: 32,

    alignItems: 'center',

  },


  stepNumber: {

    width: 32,

    height: 32,

    borderRadius: radius.full,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },


  stepNumberText: {

    fontSize: 14,

    fontWeight: '600',

  },


  stepConnector: {

    flex: 1,

    width: 2,

    minHeight: spacing.sm,

    backgroundColor: colors.border,

    marginVertical: spacing.xxs,

  },


  stepContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

    paddingBottom: spacing.lg,

    paddingTop: spacing.xxs,

  },


  lastStepContent: {

    paddingBottom: 0,

  },


  stepTitle: {

    fontWeight: '600',

  },

});