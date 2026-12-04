import React, { useState } from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';
import AppButton from '../ui/AppButton';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// BARRA REUTILIZABLE DE ACCIONES DE FORMULARIO
// ======================================================

export default function FormFooter({
  primaryLabel = 'Continuar',
  primaryIcon = 'arrow-forward-outline',
  primaryIconPosition = 'right',
  primaryVariant = 'primary',
  onPrimary,
  primaryDisabled = false,

  secondaryLabel = 'Anterior',
  secondaryIcon = 'arrow-back-outline',
  onSecondary,
  secondaryDisabled = false,
  showSecondary = false,

  loading = false,
  loadingTitle = '...',
  loadingMessage,

  helperText,
  helperIcon = 'information-circle-outline',
  style,
}) {

  const { fontScale, width } = useWindowDimensions();

  const [availableWidth, setAvailableWidth] = useState(0);

  const hasSecondary =
    showSecondary &&
    typeof onSecondary === 'function';

  // Ancho disponible dentro de la fila de acciones.
  const actionsWidth =
    availableWidth > 0
      ? availableWidth
      : Math.min(width, 700) - spacing.md * 2;

  const stackButtons =
    hasSecondary &&
    (
      fontScale > 1.2 ||
      actionsWidth < 300
    );

  const horizontalLayout =
    hasSecondary && !stackButtons;

  // Descontar la separación entre ambos botones.
  const usableWidth = Math.max(
    0,
    actionsWidth - spacing.sm
  );

  const secondaryWidth = Math.floor(
    usableWidth * 0.38
  );

  const primaryWidth =
    usableWidth - secondaryWidth;

  const iconLeft =
    primaryIconPosition === 'left'
      ? primaryIcon
      : undefined;

  const iconRight =
    primaryIconPosition === 'right'
      ? primaryIcon
      : undefined;

  const visibleMessage =
    loading ? loadingMessage : helperText;


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (
    <View style={[styles.container, style]}>

      <View style={styles.inner}>

        {Boolean(visibleMessage) && (
          <View
            style={styles.helperRow}
            accessibilityLiveRegion="polite"
          >

            <AppIcon
              name={
                loading
                  ? 'time-outline'
                  : helperIcon
              }
              size={16}
              color={colors.textSecondary}
            />

            <AppText
              variant="caption"
              color={colors.textSecondary}
              style={styles.helperText}
            >
              {visibleMessage}
            </AppText>

          </View>
        )}


        {/* ACCIONES */}

        <View
          onLayout={event => {
            const nextWidth =
              event.nativeEvent.layout.width;

            setAvailableWidth(previous =>
              previous === nextWidth
                ? previous
                : nextWidth
            );
          }}
          style={[
            styles.actions,
            horizontalLayout
              ? styles.horizontalActions
              : styles.verticalActions,
          ]}
        >

          {hasSecondary && (

            <View
              style={{
                width: horizontalLayout
                  ? secondaryWidth
                  : '100%',
              }}
            >

              <AppButton
                title={secondaryLabel}
                variant="neutralOutline"
                iconLeft={secondaryIcon}
                onPress={onSecondary}
                disabled={
                  secondaryDisabled || loading
                }
                fullWidth
                style={styles.actionButton}
              />

            </View>

          )}


          <View
            style={{
              width: horizontalLayout
                ? primaryWidth
                : '100%',
            }}
          >

            <AppButton
              title={primaryLabel}
              variant={primaryVariant}
              iconLeft={iconLeft}
              iconRight={iconRight}
              onPress={onPrimary}
              disabled={
                !loading &&
                (
                  primaryDisabled ||
                  typeof onPrimary !== 'function'
                )
              }
              loading={loading}
              loadingTitle={loadingTitle}
              fullWidth
              style={styles.actionButton}
            />

          </View>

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
    flexShrink: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },

  inner: {
    width: '100%',
    maxWidth: 700,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },

  helperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
  },

  helperText: {
    flexShrink: 1,
    lineHeight: 17,
  },

  actions: {
    width: '100%',
    flexGrow: 0,
    flexShrink: 0,
    gap: spacing.sm,
  },

  horizontalActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  verticalActions: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },

  actionButton: {
    width: '100%',
    paddingHorizontal: spacing.xs,
  },

});