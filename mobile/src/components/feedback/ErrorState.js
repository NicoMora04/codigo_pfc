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


export default function ErrorState({

  title = 'No pudimos cargar la información',

  description = 'Intentá nuevamente en unos momentos.',

  icon = 'alert-circle-outline',

  actionLabel = 'Reintentar',

  onRetry,

  loading = false,

  compact = false,

  style,

}) {

  return (

    <View

      style={[

        styles.container,

        compact && styles.compact,

        style,

      ]}

    >

      <View style={styles.iconContainer}>

        <AppIcon

          name={icon}

          size={30}

          color={colors.warning}

        />

      </View>


      <AppText

        variant="cardTitle"

        color={colors.textStrong}

        align="center"

      >

        {title}

      </AppText>


      {!!description && (

        <AppText

          variant="secondary"

          color={colors.textSecondary}

          align="center"

          style={styles.description}

        >

          {description}

        </AppText>

      )}


      {typeof onRetry === 'function' && (

        <AppButton

          title={actionLabel}

          iconLeft="refresh-outline"

          variant="outline"

          loading={loading}

          loadingTitle="Reintentando..."

          onPress={onRetry}

          style={styles.action}

        />

      )}

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    backgroundColor: colors.surface,

    borderRadius: radius.lg,

    borderWidth: 1,

    borderColor: colors.border,

    padding: spacing.xl,

    alignItems: 'center',

  },

  compact: {

    padding: spacing.md,

  },

  iconContainer: {

    width: 58,

    height: 58,

    borderRadius: radius.xl,

    backgroundColor: colors.warningSoft,

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: spacing.sm,

  },

  description: {

    marginTop: spacing.xs,

  },

  action: {

    marginTop: spacing.md,

  },

});