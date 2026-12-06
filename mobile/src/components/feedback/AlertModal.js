import TabScopedModal from '../navigation/TabScopedModal';
import React from 'react';

import {
  View,
    ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  AppText,
  AppIcon,
  AppButton,
} from '../ui';

import SuccessAnimation
  from './SuccessAnimation';

import useReducedMotion
  from '../../hooks/useReducedMotion';

import {
  colors,
  spacing,
  radius,
} from '../../theme';
import { SwipeExcludedSafeAreaView } from '../navigation/SwipeGestureExclusion';



// ======================================================
// CONFIGURACIÓN VISUAL DE LAS ALERTAS
// ======================================================

const ALERT_VARIANTS = {

  success: {

    icon: 'checkmark-circle-outline',

    color: colors.success,

    backgroundColor: colors.successSoft,

  },

  error: {

    icon: 'close-circle-outline',

    color: colors.error,

    backgroundColor: colors.errorSoft,

  },

  warning: {

    icon: 'warning-outline',

    color: colors.warning,

    backgroundColor: colors.warningSoft,

  },

  info: {

    icon: 'information-circle-outline',

    color: colors.info,

    backgroundColor: colors.infoSoft,

  },

};


// ======================================================
// MODAL GENERAL DE ALERTAS
// MEJORAS UI/UX - ACTIVIDAD 1.14
// ======================================================

export default function AlertModal({

  visible = false,

  type = 'info',

  title = '',

  message = '',

  buttonLabel = 'Entendido',

  onClose,

}) {

  const reduceMotion = useReducedMotion();

  const { height } = useWindowDimensions();


  const tipoNormalizado =

    Object.prototype.hasOwnProperty.call(
      ALERT_VARIANTS,
      type
    )

      ? type

      : 'info';


  const configuracion =
    ALERT_VARIANTS[tipoNormalizado];


  const esExito =
    tipoNormalizado === 'success';


  // ====================================================
  // NORMALIZAR CONTENIDO
  // ====================================================

  const tituloVisible =

    typeof title === 'string'

      ? title

      : String(title ?? '');


  const mensajeVisible =

    typeof message === 'string'

      ? message

      : Array.isArray(message)

        ? message.map(item =>

            typeof item === 'string'

              ? item

              : item?.mensaje ||
                item?.message ||
                item?.error ||
                JSON.stringify(item)

          ).join('\n\n')

        : message != null

          ? message.mensaje ||
            message.message ||
            message.error ||
            JSON.stringify(message)

          : '';


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <TabScopedModal

      visible={visible}

      transparent

      animationType={
        reduceMotion ? 'none' : 'fade'
      }

      onRequestClose={onClose}

    >

      <SwipeExcludedSafeAreaView

        style={styles.overlay}

        edges={[
          'top',
          'bottom',
          'left',
          'right',
        ]}

      >

        <View

          style={[
            styles.card,
            {
              maxHeight: height * 0.85,
            },
          ]}

          accessibilityViewIsModal={true}

        >

          <ScrollView

            style={styles.scroll}

            contentContainerStyle={
              styles.content
            }

            showsVerticalScrollIndicator={false}

            bounces={false}

            keyboardShouldPersistTaps="handled"

          >

            {/* ======================================== */}
            {/* ICONO PRINCIPAL                          */}
            {/* ======================================== */}

            {esExito ? (

              <View style={styles.successContainer}>

                <SuccessAnimation

                  active={visible}

                  size={88}

                />

              </View>

            ) : (

              <View

                style={[
                  styles.iconContainer,
                  {
                    backgroundColor:
                      configuracion.backgroundColor,
                  },
                ]}

              >

                <AppIcon

                  name={configuracion.icon}

                  size={36}

                  color={configuracion.color}

                />

              </View>

            )}


            {/* ======================================== */}
            {/* TÍTULO                                   */}
            {/* ======================================== */}

            <AppText

              variant="subtitle"

              color={colors.textStrong}

              align="center"

              accessibilityRole="header"

              accessibilityLiveRegion="polite"

              style={styles.title}

            >

              {tituloVisible}

            </AppText>


            {/* ======================================== */}
            {/* MENSAJE                                  */}
            {/* ======================================== */}

            <AppText

              variant="body"

              color={colors.textSecondary}

              align="center"

              style={styles.message}

            >

              {mensajeVisible}

            </AppText>

          </ScrollView>


          {/* ========================================== */}
          {/* ACCIÓN PRINCIPAL                           */}
          {/* ========================================== */}

          <View style={styles.actions}>

            <AppButton

              title={buttonLabel}

              variant="primary"

              fullWidth

              onPress={onClose}

            />

          </View>

        </View>

      </SwipeExcludedSafeAreaView>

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

    justifyContent: 'center',

    alignItems: 'center',

    paddingHorizontal: spacing.xl,

    paddingVertical: spacing.md,

  },

  card: {

    width: '100%',

    maxWidth: 380,

    backgroundColor: colors.white,

    borderRadius: radius['2xl'],

    elevation: 16,

    shadowColor: colors.shadow,

    shadowOpacity: 0.18,

    shadowRadius: 20,

    shadowOffset: {
      width: 0,
      height: 8,
    },

  },

  scroll: {

    flexGrow: 0,

    flexShrink: 1,

    width: '100%',

  },

  content: {

    alignItems: 'center',

    paddingTop: spacing.xl,

    paddingHorizontal: spacing.xl,

    paddingBottom: spacing.md,

  },

  iconContainer: {

    width: 76,

    height: 76,

    borderRadius: radius.full,

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: spacing.md,

  },

  successContainer: {

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: spacing.md,

  },

  title: {

    width: '100%',

    marginBottom: spacing.xs,

  },

  message: {

    width: '100%',

  },

  actions: {

    width: '100%',

    paddingHorizontal: spacing.xl,

    paddingBottom: spacing.xl,

    paddingTop: spacing.xs,

  },

});