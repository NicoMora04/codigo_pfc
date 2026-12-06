import React, {
  useState,
} from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// PALETAS DEL INDICADOR
// ======================================================

const PALETTES = {

  default: {
    activeBackground: colors.primary,
    activeBorder: colors.primary,
    activeForeground: colors.white,

    completedBackground: colors.primaryLight,
    completedBorder: colors.primaryLight,
    completedForeground: colors.white,

    pendingBackground: colors.surfaceSecondary,
    pendingBorder: colors.border,
    pendingForeground: colors.textSecondary,

    activeLabel: colors.primaryDark,
    completedLabel: colors.primary,
    pendingLabel: colors.textSecondary,

    connector: colors.border,
    completedConnector: colors.primaryLight,

    progressTrack: colors.surfaceSecondary,
    progressFill: colors.primary,
  },

  inverse: {
    activeBackground: colors.white,
    activeBorder: colors.white,
    activeForeground: colors.primaryDark,

    completedBackground: colors.primarySoft,
    completedBorder: colors.primarySoft,
    completedForeground: colors.primary,

    pendingBackground: 'rgba(255,255,255,0.12)',
    pendingBorder: 'rgba(255,255,255,0.45)',
    pendingForeground: colors.white,

    activeLabel: colors.white,
    completedLabel: colors.white,
    pendingLabel: '#E6F2EF',

    connector: 'rgba(255,255,255,0.35)',
    completedConnector: colors.white,

    progressTrack: 'rgba(255,255,255,0.25)',
    progressFill: colors.white,
  },
  auth: {

    activeBackground: colors.primaryDark,
    activeBorder: colors.primaryDark,
    activeForeground: colors.white,

    completedBackground: colors.primaryLight,
    completedBorder: colors.primaryLight,
    completedForeground: colors.white,

    pendingBackground: '#F4F9F7',
    pendingBorder: '#91B5AA',
    pendingForeground: colors.textSecondary,

    activeLabel: colors.primaryDark,
    completedLabel: colors.primary,
    pendingLabel: '#526B63',

    connector: '#91B5AA',
    completedConnector: colors.primaryLight,

    progressTrack: '#A9C9BF',
    progressFill: colors.primaryDark,

},

};


// ======================================================
// INDICADOR REUTILIZABLE DE ETAPAS
// ======================================================

export default function FormStepIndicator({
  steps = [],
  currentStep = 1,
  completedSteps = [],

  variant = 'default',
  compact = false,

  style,
}) {

  const { fontScale } = useWindowDimensions();

  const [
    availableWidth,
    setAvailableWidth,
  ] = useState(0);

  const palette =
    PALETTES[variant] || PALETTES.default;


  // ====================================================
  // NORMALIZAR ETAPAS
  // ====================================================

  const normalizedSteps = Array.isArray(steps)
    ? steps.map((step, index) => ({
        id: index + 1,
        label:
          typeof step === 'string'
            ? step
            : step?.label || `Paso ${index + 1}`,
      }))
    : [];

  const total = normalizedSteps.length;

  if (total === 0) {
    return null;
  }

  const numericStep = Number(currentStep);

  const activeStep = Number.isInteger(numericStep)
    ? Math.max(1, Math.min(numericStep, total))
    : 1;

  const activeLabel =
    normalizedSteps[activeStep - 1].label;

  const completed = Array.isArray(completedSteps)
    ? completedSteps
    : [];

  const useCompactLayout =
    compact ||
    total > 4 ||
    fontScale > 1.2 ||
    (
      availableWidth > 0 &&
      availableWidth < total * 88
    );

  const progress = activeStep / total;


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (
    <View
      style={[styles.container, style]}
      onLayout={event => {
        setAvailableWidth(
          event.nativeEvent.layout.width
        );
      }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={
        `Paso ${activeStep} de ${total}: ${activeLabel}`
      }
      accessibilityValue={{
        min: 1,
        max: total,
        now: activeStep,
      }}
    >

      {useCompactLayout ? (

        // ==============================================
        // PRESENTACIÓN COMPACTA
        // ==============================================

        <View style={styles.compactContainer}>

          <View style={styles.compactHeader}>

            <AppText
              variant="buttonSmall"
              color={palette.activeLabel}
              style={styles.compactTitle}
            >
              {activeLabel}
            </AppText>

            <AppText
              variant="caption"
              color={palette.pendingLabel}
            >
              Paso {activeStep} de {total}
            </AppText>

          </View>

          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: palette.progressTrack,
              },
            ]}
          >

            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%`,
                  backgroundColor: palette.progressFill,
                },
              ]}
            />

          </View>

        </View>

      ) : (

        // ==============================================
        // PRESENTACIÓN HORIZONTAL
        // ==============================================

        <View style={styles.stepsRow}>

          {normalizedSteps.map((step, index) => {

            const isCurrent =
              step.id === activeStep;

            const isCompleted =
              !isCurrent &&
              completed.includes(step.id);

            const markerBackground = isCurrent
              ? palette.activeBackground
              : isCompleted
                ? palette.completedBackground
                : palette.pendingBackground;

            const markerBorder = isCurrent
              ? palette.activeBorder
              : isCompleted
                ? palette.completedBorder
                : palette.pendingBorder;

            const markerForeground = isCurrent
              ? palette.activeForeground
              : isCompleted
                ? palette.completedForeground
                : palette.pendingForeground;

            const labelColor = isCurrent
              ? palette.activeLabel
              : isCompleted
                ? palette.completedLabel
                : palette.pendingLabel;

            return (
              <View
                key={step.id}
                style={styles.step}
              >

                <View style={styles.markerRow}>

                  {/* CONECTOR IZQUIERDO */}

                  <View
                    style={[
                      styles.connector,
                      variant === 'auth' && styles.connectorAuth,
                      {
                        backgroundColor:
                          completed.includes(step.id - 1)
                            ? palette.completedConnector
                            : palette.connector,
                      },
                      index === 0 && styles.invisible,
                    ]}
                  />

                  {/* MARCADOR */}

                  <View
                   style={[

                      styles.marker,

                      {
                          backgroundColor: markerBackground,
                          borderColor: markerBorder,
                      },

                      variant === 'auth' &&
                          styles.markerAuth,

                      variant === 'auth' &&
                          isCurrent &&
                          styles.markerAuthActive,

                  ]}
                  >

                    {isCompleted ? (
                      <AppIcon
                        name="checkmark"
                        size={17}
                        color={markerForeground}
                      />
                    ) : (
                      <AppText
                        variant="buttonSmall"
                        color={markerForeground}
                        style={styles.markerNumber}
                      >
                        {step.id}
                      </AppText>
                    )}

                  </View>

                  {/* CONECTOR DERECHO */}

                  <View
                    style={[
                      styles.connector,
                      variant === 'auth' && styles.connectorAuth,
                      {
                        backgroundColor:
                          completed.includes(step.id)
                            ? palette.completedConnector
                            : palette.connector,
                      },
                      index === total - 1 &&
                        styles.invisible,
                    ]}
                  />

                </View>

                {/* ETIQUETA */}

                <AppText
                  variant="caption"
                  align="center"
                  color={labelColor}
                  style={[
                    styles.stepLabel,
                    isCurrent && styles.stepLabelCurrent,
                  ]}
                >
                  {step.label}
                </AppText>

              </View>
            );

          })}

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
  },

  stepsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  step: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: spacing.xxs,
  },

  markerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },

  marker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },

  markerNumber: {
    fontWeight: '700',
    fontSize: 12,
  },

  connector: {
    flex: 1,
    height: 2,
  },

  invisible: {
    opacity: 0,
  },

  stepLabel: {
    paddingHorizontal: spacing.xxs,
    fontSize: 11,
    lineHeight: 16,
  },

  stepLabelCurrent: {
    fontWeight: '700',
  },


  // PRESENTACIÓN COMPACTA

  compactContainer: {
    gap: spacing.xs,
  },

  compactHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },

  compactTitle: {
    flexShrink: 1,
  },

  progressTrack: {
    height: 5,
    borderRadius: radius.full,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: radius.full,
  },
  // ======================================================
// VARIANTE DE AUTENTICACIÓN
// ======================================================

connectorAuth: {

    height: 3,

    borderRadius: 2,

},

markerAuth: {

    width: 32,

    height: 32,

    borderRadius: 16,

},

markerAuthActive: {

    borderWidth: 2.5,

    borderColor: '#88B8A8',

},

});