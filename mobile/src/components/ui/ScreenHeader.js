import React from 'react';

import {
  View,
  Pressable,
  StyleSheet,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

import AppText from './AppText';
import AppIcon from './AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// ENCABEZADO GENERAL DE PANTALLAS
// SISTEMA DE DISEÑO UI/UX
// ======================================================

export default function ScreenHeader({

  title,
  subtitle,
  eyebrow,
  icon,

  onBack,
  backLabel = 'Volver',

  rightAction,

  variant = 'light',

gradientColors = null,

layout = 'expanded',

  showDivider = true,

  style,

}) {

  const isGreen =
    variant === 'green';

    const hasGradient =
  Array.isArray(gradientColors) &&
  gradientColors.length >= 2;

const HeaderContainer =
  hasGradient ? LinearGradient : View;

const gradientProps = hasGradient
  ? {
      colors: gradientColors,
      start: { x: 0.5, y: 0 },
      end: { x: 0.5, y: 1 },
    }
  : {};

  const isCompact =
    layout === 'compact';

  const tieneBotonVolver =
    typeof onBack === 'function';


  // ====================================================
  // COLORES
  // ====================================================
const titleColor = isGreen
  ? colors.white
  : colors.primaryDark;

  const secondaryColor = isGreen
    ? 'rgba(255,255,255,0.88)'
    : colors.textSecondary;

  const iconColor = isGreen
    ? colors.white
    : colors.primary;

  const iconBackground = isGreen
    ? 'rgba(255,255,255,0.14)'
    : colors.primarySoft;


  // ====================================================
  // ICONO O BOTÓN DE REGRESO
  // ====================================================

  const renderIcon = () => {

    if (tieneBotonVolver) {

      return (

        <Pressable

          accessibilityRole="button"

          accessibilityLabel={backLabel}

          onPress={onBack}

          hitSlop={6}

          style={({ pressed }) => [

            styles.iconContainer,

            !isCompact && {
              backgroundColor: iconBackground,
            },

            pressed && styles.pressed,

          ]}

        >

          <AppIcon

            name="arrow-back-outline"

            size={isCompact ? 25 : 19}

            color={iconColor}

          />

        </Pressable>

      );

    }


    if (!icon) {
      return null;
    }


    return (

      <View

        style={[

          styles.iconContainer,

          !isCompact && {
            backgroundColor: iconBackground,
          },

        ]}

      >

        <AppIcon

          name={icon}

          size={isCompact ? 27 : 19}

          color={iconColor}

        />

      </View>

    );

  };


  // ====================================================
  // VARIANTE COMPACTA
  // ====================================================

  if (isCompact) {

    return (

  <HeaderContainer
  {...gradientProps}
  style={[
    styles.compactContainer,

          {
            backgroundColor: isGreen
              ? colors.primary
              : colors.white,
          },

          showDivider &&
            !isGreen &&
            styles.divider,

          style,

        ]}

      >

        {renderIcon()}


        <View style={styles.compactContent}>

          <AppText

            variant="screenTitle"

            color={titleColor}

            accessibilityRole="header"

            style={styles.compactTitle}

          >

            {title}

          </AppText>


          {!!subtitle && (

            <AppText

              variant="secondary"

              color={secondaryColor}

              style={styles.compactSubtitle}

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

     </HeaderContainer>

    );

  }


  // ====================================================
  // VARIANTE EXTENDIDA
  // ====================================================

return (

  <HeaderContainer
    {...gradientProps}
    style={[
      styles.expandedContainer,

        {
          backgroundColor: isGreen
            ? colors.primary
            : colors.white,
        },

        showDivider &&
          !isGreen &&
          styles.divider,

        style,

      ]}

    >

      <View style={styles.topRow}>

        <View style={styles.eyebrowRow}>

          {renderIcon()}

          {!!eyebrow && (

            <AppText

              variant="label"

              color={iconColor}

              style={styles.eyebrowText}

            >

              {eyebrow}

            </AppText>

          )}

        </View>


        {rightAction != null && (

          <View style={styles.rightAction}>

            {rightAction}

          </View>

        )}

      </View>


      <AppText

        variant="screenTitle"

        color={titleColor}

        accessibilityRole="header"

        style={styles.expandedTitle}

      >

        {title}

      </AppText>


      {!!subtitle && (

        <AppText

          variant="body"

          color={secondaryColor}

          style={styles.expandedSubtitle}

        >

          {subtitle}

        </AppText>

      )}

   </HeaderContainer>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  // ENCABEZADO COMPACTO

  compactContainer: {
    width: '100%',
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: spacing.sm,
  },

  compactContent: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },

  compactTitle: {
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
  },

  compactSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },


  // ENCABEZADO EXTENDIDO

 expandedContainer: {
  width: '100%',
  minHeight: 136,
  paddingHorizontal: 20,
  paddingTop: 40,
  paddingBottom: 16,
  gap: 6,
},

expandedTitle: {
  fontSize: 28,
  lineHeight: 35,
  letterSpacing: -0.5,
},

expandedSubtitle: {
  fontSize: 15,
  lineHeight: 21,
},

eyebrowRow: {
  flex: 1,
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.xs,
  minHeight: 30,
},

eyebrowText: {
  flexShrink: 1,
  fontSize: 12,
  letterSpacing: 1,
  fontWeight: '600',
},

iconContainer: {
  width: 30,
  height: 30,
  flexShrink: 0,
  borderRadius: radius.sm,
  alignItems: 'center',
  justifyContent: 'center',
},

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },


  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  rightAction: {
    flexShrink: 0,
  },

  pressed: {
    opacity: 0.65,
  },

});