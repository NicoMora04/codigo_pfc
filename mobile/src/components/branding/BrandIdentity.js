import React from 'react';

import {
  View,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import Svg, {
  Path,
} from 'react-native-svg';

import BrandLogo from './BrandLogo';

import AppText from '../ui/AppText';

import { colors } from '../../theme/colors';

/**
 * Identidad institucional reutilizable.
 *
 * Combina el símbolo de la aplicación,
 * el nombre institucional y su eslogan.
 *
 * No contiene lógica de negocio ni navegación.
 */

export default function BrandIdentity({

  variant = 'horizontal',

  showSlogan = true,

  showUnderline = true,

  logoSize,

  style,

}) {

  const {
    width,
    fontScale,
  } = useWindowDimensions();

  const compact = variant === 'compact';

  const vertical =

    variant === 'vertical' ||

    (!compact && (
      width < 350 ||
      fontScale > 1.25
    ));

  const resolvedLogoSize =

    logoSize ??

    (
      compact
        ? 38
        : width < 380
          ? 62
          : 76
    );


  return (

    <View style={[styles.container, style]}>

      {/* ============================================= */}
      {/* IDENTIDAD PRINCIPAL                            */}
      {/* ============================================= */}

      <View
        style={[

          styles.brandRow,

          vertical && styles.brandVertical,

        ]}
      >

        <BrandLogo

          size={resolvedLogoSize}

          style={

            vertical
              ? styles.logoVertical
              : styles.logoHorizontal

          }

        />

        <View
          style={[

            styles.nameContainer,

            vertical && styles.nameContainerVertical,

          ]}
        >

          <AppText

            variant="display"

            color={colors.primaryDark}

            style={[

              styles.brandName,

              compact && styles.brandNameCompact,

              vertical && styles.centerText,

            ]}

          >

            Voluntariado

          </AppText>

          <AppText

            variant="subtitle"

            color={colors.primary}

            style={[

              styles.brandDescription,

              compact && styles.brandDescriptionCompact,

              vertical && styles.centerText,

            ]}

          >

            Geolocalizado

          </AppText>

        </View>

      </View>


      {/* ============================================= */}
      {/* ESLOGAN INSTITUCIONAL                          */}
      {/* ============================================= */}

      {showSlogan && !compact && (

        <View style={styles.sloganContainer}>

          <AppText

            variant="bodyMedium"

            color={colors.primaryDark}

            align="center"

            style={styles.slogan}

          >

            Pequeñas acciones, grandes cambios.

          </AppText>


          {/* Trazo decorativo */}

          {showUnderline && (

            <View
              style={styles.underlineContainer}
              pointerEvents="none"
              accessible={false}
              importantForAccessibility="no-hide-descendants"
            >

              <Svg

                width={84}

                height={9}

                viewBox="0 0 84 9"

              >

                <Path

                  d="M 3 6 Q 40 -2 81 5"

                  fill="none"

                  stroke={colors.primaryLight}

                  strokeWidth={2}

                  strokeLinecap="round"

                />

              </Svg>

            </View>

          )}

        </View>

      )}

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    width: '100%',

    alignItems: 'center',

  },

  brandRow: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    maxWidth: '100%',

  },

  brandVertical: {

    flexDirection: 'column',

  },

  logoHorizontal: {

    marginRight: 10,

  },

  logoVertical: {

    marginBottom: 8,

  },

  nameContainer: {

    flexShrink: 1,

    minWidth: 0,

  },

  nameContainerVertical: {

    alignItems: 'center',

  },

  brandName: {

    fontSize: 27,

    lineHeight: 34,

    letterSpacing: -0.8,

  },

  brandDescription: {

    fontSize: 21,

    lineHeight: 27,

    letterSpacing: 0.1,

  },

  brandNameCompact: {

    fontSize: 18,

    lineHeight: 23,

    letterSpacing: -0.3,

  },

  brandDescriptionCompact: {

    fontSize: 13,

    lineHeight: 18,

  },

  centerText: {

    textAlign: 'center',

  },

sloganContainer: {

  marginTop: 8,

  alignItems: 'center',

  maxWidth: '100%',

},
  slogan: {

    fontSize: 14,

    lineHeight: 21,

  },

  underlineContainer: {

    alignSelf: 'flex-end',

    marginTop: 2,

    marginRight: 8,

  },

});