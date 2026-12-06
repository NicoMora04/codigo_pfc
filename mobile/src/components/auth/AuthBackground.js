import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import Svg, {
  Path,
} from 'react-native-svg';

import { colors } from '../../theme/colors';

/**
 * Fondo decorativo reutilizable para autenticación.
 *
 * No interviene en la navegación ni captura
 * interacciones del usuario.
 */

export default function AuthBackground({

  children,

  showTop = true,

  showBottom = true,

  style,

}) {

  return (

    <View style={[styles.container, style]}>

      {/* Ondas superiores */}

      {showTop && (

        <View
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={styles.topDecoration}
        >

          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 400 155"
            preserveAspectRatio="none"
          >

            <Path
              d="
                M 0 0
                L 400 0
                L 400 55
                C 310 14, 245 22, 165 72
                C 96 116, 40 90, 0 65
                Z
              "
              fill={colors.primarySoft}
            />

            <Path
              d="
                M 0 0
                L 400 0
                L 400 19
                C 310 9, 250 18, 160 51
                C 85 79, 38 55, 0 32
                Z
              "
              fill={colors.primaryLight}
              opacity={0.13}
            />

          </Svg>

        </View>

      )}


      {/* Ondas inferiores */}

      {showBottom && (

        <View
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={styles.bottomDecoration}
        >

          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 400 105"
            preserveAspectRatio="none"
          >

            <Path
              d="
                M 0 52
                C 83 22, 140 83, 237 61
                C 305 45, 355 12, 400 29
                L 400 105
                L 0 105
                Z
              "
              fill={colors.primarySoft}
            />

            <Path
              d="
                M 0 78
                C 95 54, 163 98, 246 79
                C 312 64, 359 42, 400 58
                L 400 105
                L 0 105
                Z
              "
              fill={colors.primaryLight}
              opacity={0.13}
            />

          </Svg>

        </View>

      )}


      {/* Contenido funcional */}

      <View style={styles.content}>

        {children}

      </View>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    flex: 1,

    width: '100%',

    backgroundColor: colors.white,

  },

  topDecoration: {

    position: 'absolute',

    top: 0,

    left: 0,

    right: 0,

    height: 155,

  },

  bottomDecoration: {

    position: 'absolute',

    bottom: 0,

    left: 0,

    right: 0,

    height: 105,

  },

  content: {

    flex: 1,

    width: '100%',

  },

});