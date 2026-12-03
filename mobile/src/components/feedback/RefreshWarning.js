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

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// ADVERTENCIA DE ACTUALIZACIÓN
// MEJORAS UI/UX - ACTIVIDAD 1.12
// ======================================================

export default function RefreshWarning({

  title = 'No pudimos actualizar tus datos',

  description =
    'Estás viendo la última información disponible.',

  actionLabel = 'Actualizar',

  onRetry,

  loading = false,

  style,

}) {

  return (

    <View

      style={[styles.container, style]}

    >

      <View style={styles.content}>

        <View style={styles.iconContainer}>

          <AppIcon

            name="alert-circle-outline"

            size={24}

            color={colors.warning}

          />

        </View>


        <View

          style={styles.information}

          accessibilityLiveRegion="polite"

        >

          <AppText

            variant="bodyMedium"

            color={colors.warning}

          >

            {title}

          </AppText>


          <AppText

            variant="secondary"

            color={colors.textSecondary}

          >

            {description}

          </AppText>

        </View>

      </View>


      {typeof onRetry === 'function' && (

        <AppButton

          title={actionLabel}

          variant="outline"

          size="small"

          iconLeft="refresh-outline"

          loading={loading}

          loadingTitle="Actualizando..."

          onPress={onRetry}

          fullWidth

        />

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

    backgroundColor: colors.warningSoft,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: '#FDE68A',

    padding: spacing.sm,

    gap: spacing.sm,

  },

  content: {

    flexDirection: 'row',

    alignItems: 'flex-start',

    gap: spacing.sm,

  },

  iconContainer: {

    width: 36,

    height: 36,

    alignItems: 'center',

    justifyContent: 'center',

  },

  information: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },

});