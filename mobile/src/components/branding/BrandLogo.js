import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../../theme/colors';

// GeoVoluntario: marcador geográfico, manos y corazón.
export default function BrandLogo({
  size = 80, monochrome = false, color = colors.primary,
  inverse = false, style, accessibilityLabel = 'GeoVoluntario',
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120"
      style={style} accessible accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}>
      <Path d="M 13 51 C 13 24 33 8 60 8 C 87 8 107 24 107 51 L 93 46 C 92 28 79 19 60 19 C 41 19 28 30 27 48 Z" fill={monochrome ? color : inverse ? colors.white : colors.primary} />
      <Path d="M 13 49 C 15 40 21 41 23 49 C 26 62 33 69 43 76 C 36 67 30 60 31 55 C 32 50 37 51 41 56 L 55 68 C 61 74 62 82 59 91 C 56 101 57 108 60 115 C 45 100 27 86 18 71 C 13 63 11 55 13 49 Z" fill={monochrome ? color : inverse ? colors.white : colors.primaryDark} />
      <Path d="M 107 49 C 105 40 99 41 97 49 C 94 62 87 69 77 76 C 84 67 90 60 89 55 C 88 50 83 51 79 56 L 65 68 C 58 75 56 86 59 98 L 61 114 C 75 100 93 86 102 71 C 107 63 109 55 107 49 Z" fill={monochrome ? color : inverse ? '#A8E6C2' : colors.primaryLight} />
      <Path d="M 60 58 C 52 51 40 44 40 34 C 40 23 53 21 60 30 C 67 21 80 23 80 34 C 80 44 68 51 60 58 Z" fill={monochrome ? color : colors.accent} />
    </Svg>
  );
}
