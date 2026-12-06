import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import BrandIdentity from '../branding/BrandIdentity';

import CommunitySkyline from '../branding/CommunitySkyline';

import AppText from '../ui/AppText';

import { colors } from '../../theme/colors';

/**
 * Encabezado reutilizable de autenticación.
 *
 * Permite configurar la identidad institucional,
 * la ilustración y los textos de bienvenida.
 */

export default function AuthHeader({

  title,

  subtitle,

  brandVariant = 'horizontal',

  showBrand = true,

  showSlogan = true,

  showIllustration = false,

  illustrationHeight = 145,

  compact = false,

centered = false,

titleStyle,

subtitleStyle,

style,

}) {

  return (

    <View
      style={[

        styles.container,

        compact && styles.containerCompact,

        style,

      ]}
    >

      {/* Identidad institucional */}

      {showBrand && (

        <BrandIdentity

          variant={brandVariant}

          showSlogan={showSlogan}

        />

      )}


      {/* Ilustración de comunidad */}

      {showIllustration && (

        <CommunitySkyline

          height={illustrationHeight}

          style={[
  styles.illustration,
  compact && styles.illustrationCompact,
]}

        />

      )}


      {/* Encabezado funcional */}

      {(title || subtitle) && (

        <View
          style={[

            styles.heading,

            compact && styles.headingCompact,

            !showBrand &&
            !showIllustration &&
            styles.headingStandalone,

          ]}
        >

          {title && (

            <AppText

              variant="screenTitle"

              color={colors.primaryDark}

              accessibilityRole="header"

              align={centered ? 'center' : undefined}

style={[
  styles.title,
  compact && styles.titleCompact,
  titleStyle,
]}

            >

              {title}

            </AppText>

          )}


          {subtitle && (

            <AppText

              variant="body"

              color={colors.textSecondary}

             align={centered ? 'center' : undefined}

style={[
  styles.subtitle,
  compact && styles.subtitleCompact,
  subtitleStyle,
]}

            >

              {subtitle}

            </AppText>

          )}

        </View>

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    width: '100%',

  },

  containerCompact: {

    paddingBottom: 0,

  },

  illustration: {

    marginTop: 12,

  },

  illustrationCompact: {

    marginTop: 4,

  },

  heading: {

    marginTop: 16,

  },

  headingCompact: {

    marginTop: 4,

  },

  headingStandalone: {

    marginTop: 0,

  },

  title: {

    letterSpacing: -0.5,

  },

  titleCompact: {

    fontSize: 25,

    lineHeight: 31,

  },

  subtitle: {

    marginTop: 5,

    lineHeight: 22,

  },

  subtitleCompact: {

    marginTop: 3,

    fontSize: 13,

    lineHeight: 18,

  },

});