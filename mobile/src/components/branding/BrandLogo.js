import React from 'react';

import Svg, {
  Path,
  Circle,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';

import { colors } from '../../theme/colors';

/**
 * Identidad visual — Voluntariado Geolocalizado.
 *
 * Representa la conexión entre personas,
 * comunidad y ubicación geográfica.
 *
 * Componente vectorial reutilizable.
 */

export default function BrandLogo({
  size = 80,
  monochrome = false,
  color = colors.primary,
  style,
  accessibilityLabel = 'Voluntariado Geolocalizado',
}) {

  return (

    <Svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      style={style}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >

      <Defs>

        <LinearGradient
          id="brandGradient"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >

          <Stop
            offset="0%"
            stopColor={colors.primaryLight}
          />

          <Stop
            offset="100%"
            stopColor={colors.primaryDark}
          />

        </LinearGradient>

      </Defs>

      {/* Base territorial */}

      <Path
        d="
          M 13 104
          C 20 96, 33 93, 44 94
          L 53 104
          Z
        "
        fill={
          monochrome
            ? color
            : colors.primaryDark
        }
      />

      <Path
        d="
          M 67 104
          L 76 94
          C 88 93, 100 96, 107 104
          Z
        "
        fill={
          monochrome
            ? color
            : colors.primaryDark
        }
      />

      {/* Marcador geográfico */}

      <Path
        d="
          M 60 10
          C 34 10, 15 29, 15 54
          C 15 73, 30 88, 60 114
          C 90 88, 105 73, 105 54
          C 105 29, 86 10, 60 10
          Z
        "
        fill="none"
        stroke={
          monochrome
            ? color
            : 'url(#brandGradient)'
        }
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Persona izquierda — cabeza */}

      <Circle
        cx={38}
        cy={46}
        r={8}
        fill={
          monochrome
            ? color
            : colors.primaryLight
        }
      />

      {/* Persona izquierda — cuerpo */}

      <Path
        d="
          M 25 65
          C 25 57, 30 55, 38 55
          C 46 55, 50 60, 50 67
          L 50 83
          C 39 74, 31 70, 25 65
          Z
        "
        fill={
          monochrome
            ? color
            : colors.primaryLight
        }
      />

      {/* Persona derecha — cabeza */}

      <Circle
        cx={82}
        cy={46}
        r={8}
        fill={
          monochrome
            ? color
            : colors.primary
        }
      />

      {/* Persona derecha — cuerpo */}

      <Path
        d="
          M 70 67
          C 70 60, 74 55, 82 55
          C 90 55, 95 57, 95 65
          C 89 70, 81 74, 70 83
          Z
        "
        fill={
          monochrome
            ? color
            : colors.primary
        }
      />

      {/* Persona central — cabeza */}

      <Circle
        cx={60}
        cy={35}
        r={11}
        fill={
          monochrome
            ? color
            : colors.primary
        }
      />

      {/* Persona central — cuerpo */}

      <Path
        d="
          M 44 63
          C 44 52, 51 50, 60 50
          C 69 50, 76 52, 76 63
          L 76 80
          L 60 95
          L 44 80
          Z
        "
        fill={
          monochrome
            ? color
            : 'url(#brandGradient)'
        }
        stroke={
          monochrome
            ? 'none'
            : colors.white
        }
        strokeWidth={2}
        strokeLinejoin="round"
      />

    </Svg>

  );

}