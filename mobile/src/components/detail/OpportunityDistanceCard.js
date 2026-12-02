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

import {
  formatearDistanciaKm,
} from '../map/mapLocationUtils';


// ======================================================
// DISTANCIA GEOGRÁFICA DE LA OPORTUNIDAD
// ======================================================

export default function OpportunityDistanceCard({

  distanciaKm,

  tipoUbicacion,

  esAproximada = false,

  style,

}) {

  const distanciaFormateada =

    formatearDistanciaKm(
      distanciaKm
    );


  if (!distanciaFormateada) {

    return null;

  }


  // ====================================================
  // ORIGEN DE LA DISTANCIA
  // ====================================================

  const textoReferencia =

    tipoUbicacion === 'MANUAL'

      ? 'Desde la ubicación seleccionada'

      : tipoUbicacion === 'GPS'

        ? 'Desde tu ubicación actual'

        : 'Desde tu ubicación de referencia';


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {/* ENCABEZADO */}

      <View style={styles.header}>

        <View style={styles.iconContainer}>

          <AppIcon

            name="navigate-outline"

            size={25}

            color={colors.primary}

          />

        </View>


        <View style={styles.headerContent}>

          <AppText

            variant="bodyMedium"

            color={colors.primaryDark}

          >

            Distancia en línea recta

          </AppText>

        </View>

      </View>


      {/* DISTANCIA */}

      <AppText

        variant="metric"

        color={colors.primaryDark}

      >

        {distanciaFormateada}

      </AppText>


      {/* UBICACIÓN DE REFERENCIA */}

      <AppText

        variant="secondary"

        color={colors.textSecondary}

      >

        {textoReferencia}

      </AppText>


      {/* UBICACIÓN APROXIMADA */}

      {esAproximada && (

        <View style={styles.approximateNote}>

          <AppIcon

            name="information-circle-outline"

            size={18}

            color={colors.warning}

          />


          <AppText

            variant="caption"

            color={colors.warning}

            style={styles.noteText}

          >

            Distancia calculada hasta el centro
            de la zona aproximada.

          </AppText>

        </View>

      )}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    padding: spacing.md,

    borderRadius: radius.lg,

    backgroundColor: colors.primarySoft,

    borderWidth: 1,

    borderColor: colors.border,

    gap: spacing.xs,

  },


  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    marginBottom: spacing.xxs,

  },


  iconContainer: {

    width: 44,

    height: 44,

    borderRadius: radius.md,

    backgroundColor: colors.white,

    justifyContent: 'center',

    alignItems: 'center',

  },


  headerContent: {

    flex: 1,

    minWidth: 0,

  },


  approximateNote: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.xs,

    padding: spacing.xs,

    marginTop: spacing.xs,

    borderRadius: radius.sm,

    backgroundColor: colors.warningSoft,

  },


  noteText: {

    flex: 1,

    minWidth: 0,

  },

});