import React from 'react';

import {
  View,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import AnimatedPressable
  from '../motion/AnimatedPressable';

import {
  colors,
  spacing,
  radius,
  animationScale,
} from '../../theme';


export default function RecommendationLocationCard({

  ubicacion,

  loading = false,

  onActivarUbicacion,

}) {

  const activa = Boolean(ubicacion);

  const radioKm = Number(
  ubicacion?.radioKm
);

const radioValido =

  Number.isFinite(radioKm) &&

  radioKm > 0;

  const contenido = (

    <>

      {/* ICONO PRINCIPAL */}

      <View style={styles.iconContainer}>

        <AppIcon

          name={
            activa
              ? 'location'
              : 'location-outline'
          }

          size={25}

          color={colors.primary}

        />

      </View>


      {/* INFORMACIÓN */}

      <View style={styles.textContainer}>

        <AppText

          variant="bodyMedium"

          color={colors.primaryDark}

        >

          {activa

            ? 'Ubicación activada'

            : 'Oportunidades cerca tuyo'}

        </AppText>


        <AppText

          variant="caption"

          color={colors.textSecondary}

          style={styles.description}

        >

          {activa
          
          ? radioValido

            ? `Radio de cercanía: ${radioKm} km`

            : 'Tu ubicación se utiliza para las recomendaciones.'

          : 'Usá tu ubicación para mejorar tus recomendaciones.'}

        </AppText>


        {!activa && (

          <AppText

            variant="buttonSmall"

            color={colors.primary}

            style={styles.actionText}

          >

            Activar mi ubicación

          </AppText>

        )}

      </View>


      {/* INDICADOR DE ESTADO */}

      {loading ? (

        <ActivityIndicator

          size="small"

          color={colors.primary}

        />

      ) : (

        <AppIcon

          name={
            activa
              ? 'checkmark-circle'
              : 'chevron-forward-outline'
          }

          size={23}

          color={
            activa
              ? colors.success
              : colors.primary
          }

        />

      )}

    </>

  );


  // ====================================================
  // UBICACIÓN ACTIVADA
  // ====================================================

  if (activa) {

    return (

      <View

        style={[
          styles.container,
          styles.activeContainer,
        ]}

      >

        {contenido}

      </View>

    );

  }


  // ====================================================
  // UBICACIÓN DESACTIVADA
  // ====================================================

  return (

    <AnimatedPressable

      accessibilityRole="button"

      accessibilityLabel="Activar mi ubicación para mejorar las recomendaciones"

      accessibilityState={{
        disabled:
          loading ||
          typeof onActivarUbicacion !== 'function',
        busy: loading,
      }}

      disabled={
        loading ||
        typeof onActivarUbicacion !== 'function'
      }

      onPress={onActivarUbicacion}

      scaleTo={animationScale.cardPressed}

      style={[

        styles.container,

        loading && styles.loadingContainer,

      ]}

    >

      {contenido}

    </AnimatedPressable>

  );

}


const styles = StyleSheet.create({

  container: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    backgroundColor: colors.primarySoft,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    padding: spacing.sm,

    marginBottom: spacing.md,

    minHeight: 80,

  },

  activeContainer: {

    borderColor: colors.primaryLight,

  },

  loadingContainer: {

    opacity: 0.7,

  },

  iconContainer: {

    width: 44,

    height: 44,

    backgroundColor: colors.white,

    borderRadius: radius.md,

    alignItems: 'center',

    justifyContent: 'center',

  },

  textContainer: {

    flex: 1,

    minWidth: 0,

  },

  description: {

    marginTop: spacing.xxs,

  },

  actionText: {

    marginTop: spacing.xs,

  },

});