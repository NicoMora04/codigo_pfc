import React from 'react';

import {
  View,
  Pressable,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// ENCABEZADO REUTILIZABLE DE LISTADOS
// ======================================================

export default function DonationListHeader({

  title,
  subtitle,

  onBack,

  backLabel = 'Volver',

  rightAction,

  variant = 'light',

  style,

}) {

  const isGreen =
    variant === 'green';

  const titleColor =
    isGreen
      ? colors.white
      : colors.textStrong;

  const iconColor =
    isGreen
      ? colors.white
      : colors.primary;


  return (

    <View
      style={[
        styles.container,
        isGreen
          ? styles.green
          : styles.light,
        style,
      ]}
    >

      <View style={styles.row}>

        {typeof onBack === 'function' && (

          <Pressable

            accessibilityRole="button"

            accessibilityLabel={backLabel}

            onPress={onBack}

            hitSlop={6}

            style={({ pressed }) => [

              styles.backButton,

              pressed && {
                backgroundColor: isGreen
                  ? 'rgba(255,255,255,0.12)'
                  : colors.primarySoft,
              },

            ]}

          >

            <AppIcon
              name="arrow-back-outline"
              size={24}
              color={iconColor}
            />

          </Pressable>

        )}


        <View style={styles.textContainer}>

          <AppText

            variant="screenTitle"

            color={titleColor}

            accessibilityRole="header"

            style={styles.title}

          >

            {title}

          </AppText>


          {!!subtitle && (

            <AppText

              variant="secondary"

              color={
                isGreen
                  ? 'rgba(255,255,255,0.85)'
                  : colors.textSecondary
              }

              style={styles.subtitle}

            >

              {subtitle}

            </AppText>

          )}

        </View>


        {rightAction != null && (

          <View style={styles.rightAction}>

            {rightAction}

          </View>

        )}

      </View>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {
    width: '100%',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },

  light: {
    backgroundColor: colors.white,
  },

  green: {
    backgroundColor: colors.primary,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 48,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },

  textContainer: {
    flex: 1,
    gap: 3,
  },

  title: {
    fontSize: 21,
    lineHeight: 27,
  },

  subtitle: {
    fontSize: 12,
    lineHeight: 17,
  },

  rightAction: {
    flexShrink: 0,
  },

});