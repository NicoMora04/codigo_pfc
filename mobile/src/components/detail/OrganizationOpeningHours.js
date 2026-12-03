import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// NORMALIZAR HORARIO DE ATENCIÓN
// ======================================================

function obtenerTextoHorario(horarioAtencion) {

  const valor =

    typeof horarioAtencion === 'string'

      ? horarioAtencion

      : horarioAtencion?.texto;


  return typeof valor === 'string'

    ? valor.trim()

    : '';

}


// ======================================================
// COMPONENTE PRINCIPAL
// MEJORAS UI/UX - ACTIVIDAD 2.2
// ======================================================

export default function OrganizationOpeningHours({

  horarioAtencion,

  style,

}) {

  const horario = obtenerTextoHorario(

    horarioAtencion

  );


  // Ocultar la sección cuando no existen
  // horarios publicados.

  if (!horario) {

    return null;

  }


  return (

    <View style={[styles.container, style]}>

      {/* ===============================================
          ENCABEZADO DE SECCIÓN
      =============================================== */}

      <View style={styles.header}>

        <View style={styles.headerIcon}>

          <AppIcon

            name="time-outline"

            size={25}

            color={colors.primary}

          />

        </View>


        <View style={styles.headerText}>

          <AppText

            variant="subtitle"

            color={colors.textStrong}

            accessibilityRole="header"

          >

            Horarios de atención

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            Cuándo podés comunicarte.

          </AppText>

        </View>

      </View>


      {/* ===============================================
          HORARIO PUBLICADO
      =============================================== */}

      <View style={styles.hoursCard}>

        <View style={styles.hoursIcon}>

          <AppIcon

            name="calendar-outline"

            size={24}

            color={colors.primary}

          />

        </View>


        <View style={styles.hoursContent}>

          <AppText

            variant="bodyMedium"

            color={colors.textStrong}

          >

            Disponibilidad institucional

          </AppText>


          <AppText

            variant="body"

            color={colors.textSecondary}

            style={styles.hoursText}

            selectable

          >

            {horario}

          </AppText>

        </View>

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

    gap: spacing.md,

  },

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },

  headerIcon: {

    width: 48,

    height: 48,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  headerText: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  // ====================================================
  // TARJETA DE HORARIOS
  // ====================================================

  hoursCard: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    backgroundColor: colors.surface,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    padding: spacing.md,

    gap: spacing.sm,

  },

  hoursIcon: {

    width: 44,

    height: 44,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

    flexShrink: 0,

  },

  hoursContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xs,

  },

  hoursText: {

    lineHeight: 24,

  },

});