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


export default function FilterSection({
  title,
  description,
  icon,
  children,
  divider = true,
  style,
}) {

  return (

    <View
      style={[
        styles.container,
        divider && styles.divider,
        style,
      ]}
    >

      <View style={styles.header}>

        {!!icon && (

          <View style={styles.iconContainer}>

            <AppIcon
              name={icon}
              size={20}
              color={colors.primary}
            />

          </View>

        )}

        <AppText
          variant="subtitle"
          color={colors.textStrong}
          accessibilityRole="header"
          style={styles.title}
        >
          {title}
        </AppText>

      </View>


      {!!description && (

        <AppText
          variant="secondary"
          color={colors.textSecondary}
          style={styles.description}
        >
          {description}
        </AppText>

      )}


      <View style={styles.content}>

        {children}

      </View>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {
    width: '100%',
    paddingVertical: spacing.md,
  },

  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    flex: 1,
  },

  description: {
    marginTop: spacing.xs,
  },

  content: {
    marginTop: spacing.sm,
  },

});