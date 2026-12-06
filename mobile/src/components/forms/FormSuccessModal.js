import TabScopedModal from '../navigation/TabScopedModal';
import React from 'react';

import {
    View,
  ScrollView,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';
import AppButton from '../ui/AppButton';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
} from '../../theme';
import { SwipeExcludedView } from '../navigation/SwipeGestureExclusion';



// ======================================================
// MODAL REUTILIZABLE DE RESULTADO DE FORMULARIOS
// MEJORAS UI/UX - ACTIVIDAD 2.4
// ======================================================

export default function FormSuccessModal({

  visible = false,

  title,
  message,

  tone = 'success',

  children,

  primaryLabel,
  primaryIcon,
  onPrimary,

  secondaryLabel,
  onSecondary,

  loading = false,
  loadingTitle = 'Procesando...',

  onRequestClose,

}) {

  const reduceMotion = useReducedMotion();

  const isWarning = tone === 'warning';

  const isError = tone === 'error';


  // ====================================================
  // CONFIGURACIÓN VISUAL
  // ====================================================

  const foreground = isError
    ? colors.error
    : isWarning
      ? colors.warning
      : colors.primary;

  const iconBackground = isError
    ? colors.errorSoft
    : isWarning
      ? colors.warningSoft
      : colors.primarySoft;

  const iconName = isError
    ? 'alert-circle-outline'
    : isWarning
      ? 'information-circle-outline'
      : 'checkmark-circle-outline';


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <TabScopedModal

      visible={visible}

      transparent

      animationType={
        reduceMotion ? 'none' : 'fade'
      }

      onRequestClose={() => {

        if (!loading) {

          onRequestClose?.();

        }

      }}

    >

      <ScrollView

        style={styles.overlay}

        contentContainerStyle={styles.center}

        keyboardShouldPersistTaps="handled"

        showsVerticalScrollIndicator={false}

      >

        <SwipeExcludedView

          style={styles.card}

          accessibilityViewIsModal

        >

          {/* ICONO DEL RESULTADO */}

          <View
            style={[
              styles.iconContainer,
              {
                backgroundColor: iconBackground,
              },
            ]}
          >

            <AppIcon

              name={iconName}

              size={46}

              color={foreground}

            />

          </View>


          {/* TÍTULO Y MENSAJE */}

          <View style={styles.heading}>

            <AppText

              variant="title"

              color={colors.textStrong}

              align="center"

              accessibilityRole="header"

              style={styles.title}

            >

              {title}

            </AppText>


            {Boolean(message) && (

              <AppText

                variant="body"

                color={colors.textSecondary}

                align="center"

                style={styles.message}

                accessibilityLiveRegion="polite"

              >

                {message}

              </AppText>

            )}

          </View>


          {/* INFORMACIÓN COMPLEMENTARIA */}

          {children != null && (

            <View style={styles.details}>

              {children}

            </View>

          )}


          {/* ACCIONES */}

          <View style={styles.actions}>

            {Boolean(primaryLabel) && (

              <AppButton

                title={primaryLabel}

                variant="primary"

                iconRight={primaryIcon}

                onPress={onPrimary}

                loading={loading}

                loadingTitle={loadingTitle}

                disabled={
                  typeof onPrimary !== 'function'
                }

                fullWidth

              />

            )}


            {Boolean(secondaryLabel) && (

              <AppButton

                title={secondaryLabel}

                variant="ghost"

                onPress={onSecondary}

                disabled={
                  loading ||
                  typeof onSecondary !== 'function'
                }

                fullWidth

              />

            )}

          </View>

        </SwipeExcludedView>

      </ScrollView>

    </TabScopedModal>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
  },

  center: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },

  card: {
    width: '100%',
    maxWidth: 430,
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
  },

  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heading: {
    width: '100%',
    gap: spacing.sm,
  },

  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },

  message: {
    fontSize: 14,
    lineHeight: 21,
  },

  details: {
    width: '100%',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.divider,
    paddingVertical: spacing.sm,
  },

  actions: {
    width: '100%',
    gap: spacing.xs,
  },

});