
import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../ui';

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
// MENSAJES DE LOS ESTADOS DE INSCRIPCIÓN
// ======================================================

const descripcionesEstados = {

  PENDIENTE:
    'Tu solicitud fue enviada. La organización deberá revisarla y confirmar tu participación.',

  ACEPTADA:
    'La organización confirmó tu participación. Ya podés prepararte para la actividad.',

  RECHAZADA:
    'La organización no aceptó tu solicitud de inscripción.',

  CANCELADA:
    'Esta inscripción fue cancelada.',

  COMPLETADA:
    'Completaste esta actividad. Gracias por contribuir con tu tiempo y compromiso.',

  AUSENTE:
    'La organización registró tu ausencia en esta actividad.',

};


// ======================================================
// COMPONENTE PRINCIPAL
// ======================================================

export default function OpportunityEnrollment({

  estadoInscripcion,

  cuposDisponibles,

  onInscribirse,

  style,

}) {

  // ====================================================
  // ESTADO DE INSCRIPCIÓN EXISTENTE
  // ====================================================

  if (estadoInscripcion) {

    const estadoNormalizado =
      String(estadoInscripcion)
        .toUpperCase();


    const descripcion =

      descripcionesEstados[
        estadoNormalizado
      ] ||

      'Consultá el estado actual de tu inscripción.';


    return (

      <DetailSection

        title="Mi inscripción"

        subtitle="Estado de tu participación"

        icon="clipboard-outline"

        style={style}

        contentStyle={styles.content}

      >

        <EnrollmentStatusBadge

          estado={estadoInscripcion}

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

  if (cuposDisponibles === 0) {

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


        <AppButton

          title="Sin cupos disponibles"

          iconLeft="people-outline"

          disabled={true}

          fullWidth={true}

          size="large"

        />

      </DetailSection>

    );

  }


  // ====================================================
  // OPORTUNIDAD DISPONIBLE
  // ====================================================

  return (

    <DetailSection

      title="Sumate a esta actividad"

      subtitle="Tu tiempo puede hacer la diferencia."

      icon="heart-outline"

      style={style}

      contentStyle={styles.content}

    >

      {/* ============================================= */}
      {/* INFORMACIÓN SOBRE LA SOLICITUD */}
      {/* ============================================= */}

      <View style={styles.infoCard}>

        <AppIcon

          name="information-circle-outline"

          size={22}

          color={colors.primary}

        />


        <View style={styles.infoContent}>

          <AppText

            variant="bodyMedium"

            color={colors.primaryDark}

          >

            ¿Cómo funciona?

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            La organización recibirá tu solicitud
            y deberá confirmar tu participación.

          </AppText>

        </View>

      </View>


      {/* ============================================= */}
      {/* ACCIÓN PRINCIPAL */}
      {/* ============================================= */}

      <AppButton

        title="Quiero participar"

        iconLeft="heart-outline"

        onPress={onInscribirse}

        disabled={
          typeof onInscribirse !== 'function'
        }

        fullWidth={true}

        size="large"

        accessibilityLabel="Inscribirme en esta oportunidad"

      />

    </DetailSection>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  content: {

    gap: spacing.md,

  },


  statusBadge: {

    alignSelf: 'stretch',

    minHeight: 52,

    borderRadius: radius.md,

    paddingVertical: spacing.sm,

  },


  infoCard: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.neutralSoft,

    borderRadius: radius.md,

    padding: spacing.sm,

    gap: spacing.sm,

  },


  infoContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

});
