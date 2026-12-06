import TabScopedModal from './navigation/TabScopedModal';
import React from 'react';

import {
    View,
  ScrollView,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
  AppButton,
} from './ui';

import {
  colors,
  spacing,
  radius,
  shadows,
} from '../theme';
import { SwipeExcludedView } from './navigation/SwipeGestureExclusion';



// ======================================================
// MODAL REUTILIZABLE DE CONFIRMACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

export default function ConfirmModal({

  visible,

  title,

  message,

  confirmText = 'Confirmar',

  cancelText = 'Volver',

  onConfirm,

  onCancel,

  destructive = false,

  loading = false,

  icon,

}) {

  // ====================================================
  // CONFIGURACIÓN VISUAL
  // ====================================================

  const icono =

    icon ||

    (

      destructive

        ? 'alert-circle-outline'

        : 'checkmark-circle-outline'

    );


  const colorIcono =

    destructive

      ? colors.error

      : colors.primary;


  const fondoIcono =

    destructive

      ? colors.errorSoft

      : colors.primarySoft;


  // ====================================================
  // CONTROL DE ACCIONES
  // ====================================================

  const cerrarModal = () => {

    if (

      loading ||

      typeof onCancel !== 'function'

    ) {

      return;

    }

    onCancel();

  };


  const confirmar = () => {

    if (

      loading ||

      typeof onConfirm !== 'function'

    ) {

      return;

    }

    onConfirm();

  };


  // ====================================================
  // PRESENTACIÓN
  // ====================================================

  return (

    <TabScopedModal

      visible={visible}

      transparent

      animationType="fade"

      onRequestClose={cerrarModal}

    >

      <SwipeExcludedView style={styles.overlay}>

        <ScrollView

          style={styles.scrollArea}

          contentContainerStyle={styles.scrollContent}

          keyboardShouldPersistTaps="handled"

          showsVerticalScrollIndicator={false}

        >

          <View

            style={styles.modalCard}

            accessibilityViewIsModal={true}

          >

            {/* ICONO CONTEXTUAL */}

            <View

              style={[

                styles.iconContainer,

                {

                  backgroundColor: fondoIcono,

                },

              ]}

            >

              <AppIcon

                name={icono}

                size={32}

                color={colorIcono}

              />

            </View>


            {/* TÍTULO */}

            <AppText

              variant="subtitle"

              color={colors.textStrong}

              align="center"

              accessibilityRole="header"

            >

              {title}

            </AppText>


            {/* MENSAJE */}

            <AppText

              variant="secondary"

              color={colors.textSecondary}

              align="center"

              style={styles.message}

            >

              {message}

            </AppText>


            {/* BOTONES */}

            <View style={styles.actions}>

              <AppButton

                title={cancelText}

                variant="neutralOutline"

                size="medium"

                fullWidth

                disabled={

                  loading ||

                  typeof onCancel !== 'function'

                }

                onPress={cerrarModal}

                style={styles.cancelButton}

              />


              <AppButton

                title={confirmText}

                variant={

                  destructive

                    ? 'destructive'

                    : 'primary'

                }

                size="medium"

                fullWidth

                loading={loading}

                loadingTitle="Procesando..."

                disabled={

                  loading ||

                  typeof onConfirm !== 'function'

                }

                onPress={confirmar}

                style={styles.confirmButton}

              />

            </View>

          </View>

        </ScrollView>

      </SwipeExcludedView>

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

  scrollArea: {

    flex: 1,

  },

  scrollContent: {

    flexGrow: 1,

    justifyContent: 'center',

    alignItems: 'center',

    padding: spacing.xl,

  },

  modalCard: {

    width: '100%',

    maxWidth: 380,

    backgroundColor: colors.surface,

    borderRadius: radius['2xl'],

    padding: spacing.lg,

    alignItems: 'center',

    gap: spacing.sm,

    ...shadows.modal,

  },

  iconContainer: {

    width: 68,

    height: 68,

    borderRadius: radius.full,

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: spacing.xxs,

  },

  message: {

    width: '100%',

    lineHeight: 21,

  },

  actions: {

    width: '100%',

    flexDirection: 'row',

    alignItems: 'stretch',

    gap: spacing.xs,

    marginTop: spacing.sm,

  },

  cancelButton: {

    flex: 1,

    minWidth: 0,

    paddingHorizontal: spacing.xs,

  },

  confirmButton: {

    flex: 1.6,

    minWidth: 0,

    paddingHorizontal: spacing.xs,

  },

});