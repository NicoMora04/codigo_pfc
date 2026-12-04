import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import ProfileAvatar from './ProfileAvatar';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// IDENTIDAD VISUAL DEL PERFIL
// ======================================================

export default function ProfileIdentity({

  name,

  subtitle,

  badgeLabel,

  badgeIcon,

  badgeColor = colors.primary,

  badgeBackground = colors.primarySoft,

  initials,

  imageSource,

  fallbackIcon = 'person-outline',

  action,

  style,

}) {

  return (

    <View style={[styles.container, style]}>

      {/* DECORACIÓN INSTITUCIONAL */}

      <View

        pointerEvents="none"

        importantForAccessibility="no-hide-descendants"

        style={styles.decorativeArea}

      >

        <View style={styles.circleLarge} />

        <View style={styles.circleSmall} />

        <View style={styles.circleLeft} />

      </View>


      {/* IDENTIDAD */}

      <View style={styles.identityContent}>

        <ProfileAvatar

          name={name}

          initials={initials}

          imageSource={imageSource}

          fallbackIcon={fallbackIcon}

          size={92}

        />


        <AppText

          variant="title"

          color={colors.primaryDark}

          align="center"

          accessibilityRole="header"

          style={styles.name}

        >

          {name || 'Perfil'}

        </AppText>


        {!!badgeLabel && (

          <View

            style={[

              styles.badge,

              {
                backgroundColor: badgeBackground,
              },

            ]}

          >

            {!!badgeIcon && (

              <AppIcon

                name={badgeIcon}

                size={14}

                color={badgeColor}

              />

            )}

            <AppText

              variant="caption"

              color={badgeColor}

              style={styles.badgeText}

            >

              {badgeLabel}

            </AppText>

          </View>

        )}


        {!!subtitle && (

          <AppText

            variant="secondary"

            color={colors.textSecondary}

            align="center"

            style={styles.subtitle}

          >

            {subtitle}

          </AppText>

        )}


        {action != null && (

          <View style={styles.action}>

            {action}

          </View>

        )}

      </View>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    width: '100%',

    backgroundColor: colors.white,

    overflow: 'hidden',

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },

  decorativeArea: {

    position: 'absolute',

    top: 0,

    left: 0,

    right: 0,

    height: 118,

    overflow: 'hidden',

    backgroundColor: colors.primarySoft,

  },

  circleLarge: {

    position: 'absolute',

    width: 180,

    height: 180,

    borderRadius: 90,

    top: -100,

    right: -25,

    backgroundColor: colors.primary,

    opacity: 0.07,

  },

  circleSmall: {

    position: 'absolute',

    width: 90,

    height: 90,

    borderRadius: 45,

    right: 35,

    bottom: -45,

    backgroundColor: colors.primary,

    opacity: 0.09,

  },

  circleLeft: {

    position: 'absolute',

    width: 130,

    height: 130,

    borderRadius: 65,

    left: -60,

    top: -20,

    backgroundColor: colors.primary,

    opacity: 0.06,

  },

  identityContent: {

    alignItems: 'center',

    paddingHorizontal: spacing.lg,

    paddingTop: 64,

    paddingBottom: spacing.lg,

    gap: spacing.xs,

  },

  name: {

    fontSize: 22,

    lineHeight: 30,

    fontWeight: '600',

    marginTop: spacing.xs,

  },

  badge: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    gap: spacing.xxs,

    paddingHorizontal: spacing.sm,

    paddingVertical: 5,

    borderRadius: radius.full,

    maxWidth: '100%',

  },

  badgeText: {

    fontWeight: '600',

    flexShrink: 1,

  },

  subtitle: {

    marginTop: spacing.xxs,

  },

  action: {

    width: '100%',

    maxWidth: 260,

    marginTop: spacing.sm,

  },

});