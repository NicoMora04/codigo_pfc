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

export default function EmptyState({

  icon = 'information-circle-outline',

  title,

  description,

  actionLabel,

  onAction,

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
          color={colors.primary}
        />

      </View>

      <AppText

        variant="cardTitle"

        align="center"

        color={colors.primaryDark}

      >

        {title}

      </AppText>

      {!!description && (

        <AppText

          variant="secondary"

          align="center"

          color={colors.textSecondary}

          style={styles.description}

        >

          {description}

        </AppText>

      )}

      {!!actionLabel &&
        typeof onAction === 'function' && (

          <AppButton

            title={actionLabel}

            variant="outline"

            size="small"

            onPress={onAction}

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

    backgroundColor: colors.primarySoft,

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