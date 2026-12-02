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


// ======================================================
// SECCIÓN INFORMATIVA REUTILIZABLE
// ======================================================

export default function DetailSection({

  title,

  icon = 'information-circle-outline',

  subtitle,

  children,

  style,

  contentStyle,

}) {

  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {/* ============================================= */}
      {/* ENCABEZADO */}
      {/* ============================================= */}

      <View style={styles.header}>

        <View style={styles.iconContainer}>

          <AppIcon

            name={icon}

            size={22}

            color={colors.primary}

          />

        </View>


        <View style={styles.headerContent}>

          <AppText

            variant="subtitle"

            color={colors.textStrong}

            accessibilityRole="header"

          >

            {title}

          </AppText>


          {!!subtitle && (

            <AppText

              variant="secondary"

              color={colors.textSecondary}

            >

              {subtitle}

            </AppText>

          )}

        </View>

      </View>


      {/* ============================================= */}
      {/* CONTENIDO */}
      {/* ============================================= */}

      <View

        style={[
          styles.content,
          contentStyle,
        ]}

      >

        {children}

      </View>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    width: '100%',

    padding: spacing.md,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    backgroundColor: colors.surface,

    gap: spacing.sm,

  },


  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },


  iconContainer: {

    width: 42,

    height: 42,

    borderRadius: radius.md,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },


  headerContent: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  content: {

    width: '100%',

    gap: spacing.xs,

  },

});