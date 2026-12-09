import React from 'react';

import {
  View,
  Image,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import ProfileAvatar from './ProfileAvatar';

import {
  colors,
  spacing,
  radius,
  gradients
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

avatarSize = 84,
  avatarBorderRadius,

fallbackIcon = 'person-outline',
  action,

  style,
  variant = 'light',
  coverHeader = null,
  avatarAction = null,
  nameAction = null,
  nameEditor = null,
  coverSpacing = 60,
  coverImageSource = null,
  coverAction = null,

}) {

  const isGreen = variant === 'green';
  const hasFullCover = isGreen && coverHeader != null;
  const coverKey = coverImageSource?.uri ?? null;
  const currentCover = React.useRef(coverKey);
  currentCover.current = coverKey;
  const [failedCover, setFailedCover] = React.useState(null);
  const showCoverImage = hasFullCover && !!coverKey && failedCover !== coverKey;

  return (

    <View style={[styles.container, style]}>

      {/* DECORACIÓN INSTITUCIONAL */}

      <View

        pointerEvents={hasFullCover ? "box-none" : "none"}

        importantForAccessibility={hasFullCover ? "auto" : "no-hide-descendants"}

        style={[

          styles.decorativeArea,

          isGreen && styles.decorativeAreaGreen,
          hasFullCover && styles.fullCover,

        ]}

      >
        {isGreen && (

  <LinearGradient

    colors={hasFullCover ? [colors.primaryDark, colors.primary, colors.primaryLight] : gradients.profileCover}

    start={{ x: 0.5, y: 0 }}

    end={{ x: 0.5, y: 1 }}

    style={StyleSheet.absoluteFillObject}

  />

)}

      <View
  style={[
    styles.circleLarge,
    isGreen && styles.circleGreen,
  ]}
/>

<View
  style={[
    styles.circleSmall,
    isGreen && styles.circleGreen,
  ]}
/>

<View
  style={[
    styles.circleLeft,
    isGreen && styles.circleGreen,
  ]}
/>

      {hasFullCover && (
        <>
          <View pointerEvents="none" style={styles.coverCircleTopLeft} />
          <View pointerEvents="none" style={styles.coverCircleMiddleRight} />
          {showCoverImage && (
            <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFillObject}>
              <Image key={coverKey} source={coverImageSource} resizeMode="cover" style={[StyleSheet.absoluteFillObject, { width: '100%', height: '100%' }]}
                onError={() => { if (currentCover.current === coverKey) setFailedCover(coverKey); }} />
              <View style={[StyleSheet.absoluteFillObject, { backgroundColor: 'rgba(0,0,0,0.58)' }]} />
            </View>
          )}
          {coverHeader}
          <View style={{ height: coverSpacing }} />
          {coverAction && <View style={styles.coverAction}>{coverAction}</View>}
        </>
      )}
      </View>


      {/* IDENTIDAD */}

      <View
        pointerEvents={coverAction ? 'box-none' : 'auto'}

  style={[

    styles.identityContent,

    isGreen && styles.identityContentGreen,
    hasFullCover && styles.fullCoverIdentity,

  ]}

>

<View style={{ position: 'relative' }}>
<ProfileAvatar
  name={name}
  initials={initials}
  imageSource={imageSource}
  fallbackIcon={fallbackIcon}
  size={avatarSize}
  style={avatarBorderRadius == null ? undefined : { borderRadius: avatarBorderRadius }}
  backgroundColor={colors.primarySoft}
  foregroundColor={colors.primaryDark}
/>
{avatarAction && <View style={styles.avatarAction}>{avatarAction}</View>}
</View>


        {nameEditor != null ? (
          <View style={styles.nameEditor}>{nameEditor}</View>
        ) : (
        <View style={nameAction ? styles.nameRow : undefined}>
        {nameAction && <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={styles.nameActionSlot} />}
        <AppText

          variant="title"

          color={colors.primaryDark}

          align="center"

          accessibilityRole="header"

          style={[styles.name, nameAction && styles.centeredName]}

        >

          {name || 'Perfil'}

        </AppText>
        {nameAction && <View style={styles.nameActionSlot}>{nameAction}</View>}
        </View>
        )}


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

  nameEditor: { width: '100%' },
  avatarAction: { position: 'absolute', right: -4, bottom: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, width: '100%' },
  nameActionSlot: { width: 44, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  centeredName: { flexShrink: 1, minWidth: 0 },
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

    fontWeight: '700',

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
  decorativeAreaGreen: {

  height: 60,

  backgroundColor: colors.primary,

},

coverAction: {
  position: 'absolute',
  right: spacing.lg,
  bottom: spacing.sm,
  zIndex: 1,
},
fullCover: {
  position: 'relative',
  height: 'auto',
},
fullCoverIdentity: {
  marginTop: -60,
},
coverCircleTopLeft: {
  position: 'absolute',
  width: 190,
  height: 190,
  borderRadius: 95,
  left: -100,
  top: -90,
  backgroundColor: colors.white,
  opacity: 0.08,
},
coverCircleMiddleRight: {
  position: 'absolute',
  width: 145,
  height: 145,
  borderRadius: 72.5,
  right: -45,
  top: 65,
  backgroundColor: colors.white,
  opacity: 0.09,
},
circleGreen: {

  backgroundColor: colors.white,

  opacity: 0.12,

},

identityContentGreen: {

  paddingTop: 18,

},

});