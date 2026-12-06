import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import BrandIdentity
  from '../branding/BrandIdentity';

import BackButton
  from '../ui/BackButton';

import AppText
  from '../ui/AppText';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// ENCABEZADO REUTILIZABLE DE FORMULARIOS DE AUTENTICACIÓN
// MEJORAS UI/UX - ACTIVIDAD 5.3
// ======================================================

export default function AuthFormHeader({

  navigationTitle,

  title,

  subtitle,

  onBack,

  backDisabled = false,

  backLabel = 'Volver',

showBrand = true,

showNavigation = true,

showHeading = true,

compact = false,

  style,

}) {

  return (

    <View style={[styles.container, style]}>

      {/* ============================================== */}
      {/* NAVEGACIÓN SUPERIOR                            */}
      {/* ============================================== */}

      <View style={styles.navigationRow}>

     {showNavigation && (

    <View style={styles.navigationRow}>

        <BackButton

            onPress={onBack}

            disabled={backDisabled}

            accessibilityLabel={backLabel}

            style={styles.backButton}

        />

        <AppText

            variant="subtitle"

            color={colors.primaryDark}

            style={styles.navigationTitle}

        >

            {navigationTitle}

        </AppText>

    </View>

)}

      </View>


      {/* ============================================== */}
      {/* IDENTIDAD INSTITUCIONAL                         */}
      {/* ============================================== */}

      {showBrand && (

        <BrandIdentity

          variant="compact"

          showSlogan={false}

          logoSize={compact ? 43 : 54}

          style={[

            styles.brand,

            compact && styles.brandCompact,

          ]}

        />

      )}


      {/* ============================================== */}
      {/* ENCABEZADO DEL FORMULARIO                       */}
      {/* ============================================== */}

      {showHeading && (

    <View

        style={[

            styles.heading,

            compact && styles.headingCompact,

        ]}

    >

        <AppText

            variant="screenTitle"

            color={colors.primaryDark}

            align="center"

            accessibilityRole="header"

            style={[

                styles.title,

                compact && styles.titleCompact,

            ]}

        >

            {title}

        </AppText>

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

    </View>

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

  },


  navigationRow: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

  },


  backButton: {

    backgroundColor: colors.white,

    borderRadius: 22,

  },


  navigationTitle: {

    flex: 1,

    fontSize: 18,

    lineHeight: 24,

  },


  brand: {

    marginTop: 14,

  },


  brandCompact: {

    marginTop: 6,

  },


  heading: {

    marginTop: 16,

  },


  headingCompact: {

    marginTop: 8,

  },


  title: {

    fontSize: 26,

    lineHeight: 33,

  },


  titleCompact: {

    fontSize: 23,

    lineHeight: 29,

  },


  subtitle: {

    marginTop: 3,

    lineHeight: 20,

  },

});