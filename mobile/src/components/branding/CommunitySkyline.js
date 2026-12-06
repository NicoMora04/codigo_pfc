import React from 'react';

import { View, StyleSheet } from 'react-native';

import Svg, {
  Path,
  Rect,
  Circle,
  Line,
  G,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';

import { colors } from '../../theme/colors';

/**
 * Ilustración vectorial institucional.
 *
 * Representa la conexión entre la comunidad,
 * el territorio y las oportunidades solidarias.
 *
 * Componente exclusivamente decorativo.
 */

export default function CommunitySkyline({
  height = 145,
  style,
}) {

  return (

    <View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.container,
        { height },
        style,
      ]}
    >

      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 155"
        preserveAspectRatio="xMidYMid meet"
      >

        <Defs>

  {/* Transición superior hacia el blanco */}

  <LinearGradient
    id="skylineTopFade"
    x1="0%"
    y1="0%"
    x2="0%"
    y2="100%"
  >

    <Stop
      offset="0%"
      stopColor={colors.white}
      stopOpacity={1}
    />

    <Stop
      offset="100%"
      stopColor={colors.white}
      stopOpacity={0}
    />

  </LinearGradient>


  {/* Transición inferior hacia el blanco */}

  <LinearGradient
    id="skylineBottomFade"
    x1="0%"
    y1="0%"
    x2="0%"
    y2="100%"
  >

    <Stop
      offset="0%"
      stopColor={colors.white}
      stopOpacity={0}
    />

    <Stop
      offset="65%"
      stopColor={colors.white}
      stopOpacity={0.65}
    />

    <Stop
      offset="100%"
      stopColor={colors.white}
      stopOpacity={1}
    />

  </LinearGradient>

</Defs>

        {/* Silueta del terreno */}

        <Path
          d="
            M 0 126
            C 65 103, 113 130, 175 118
            C 245 99, 305 123, 400 108
            L 400 155
            L 0 155
            Z
          "
          fill={colors.primarySoft}
        />


        {/* Edificios del fondo */}

        <G
          fill={colors.primary}
          opacity={0.12}
        >

          <Rect x={19} y={78} width={24} height={48} rx={2} />

          <Rect x={48} y={57} width={27} height={69} rx={2} />

          <Rect x={80} y={88} width={22} height={38} rx={2} />

          <Rect x={292} y={72} width={24} height={54} rx={2} />

          <Rect x={321} y={46} width={28} height={80} rx={2} />

          <Rect x={354} y={80} width={26} height={46} rx={2} />

        </G>


        {/* Ventanas de los edificios */}

        <G
          stroke={colors.white}
          strokeWidth={2}
          opacity={0.8}
        >

          {[68, 78, 88, 98].map(y => (

            <React.Fragment key={`left-${y}`}>

              <Line x1={55} y1={y} x2={60} y2={y} />

              <Line x1={64} y1={y} x2={69} y2={y} />

            </React.Fragment>

          ))}

          {[58, 69, 80, 91, 102].map(y => (

            <React.Fragment key={`right-${y}`}>

              <Line x1={328} y1={y} x2={333} y2={y} />

              <Line x1={338} y1={y} x2={343} y2={y} />

            </React.Fragment>

          ))}

        </G>


        {/* Puente colgante */}

        <G
          stroke={colors.primary}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity={0.65}
        >

          {/* Torres */}

          <Path d="M 119 121 L 119 48 L 132 48 L 132 121" />

          <Path d="M 258 121 L 258 48 L 271 48 L 271 121" />

          <Line x1={119} y1={63} x2={132} y2={63} />

          <Line x1={258} y1={63} x2={271} y2={63} />


          {/* Cables principales */}

          <Path d="M 48 112 Q 98 101 125 49" />

          <Path d="M 125 49 Q 195 119 264 49" />

          <Path d="M 264 49 Q 296 102 349 112" />


          {/* Plataforma */}

          <Line x1={48} y1={112} x2={349} y2={112} />

          <Line x1={48} y1={119} x2={349} y2={119} />


          {/* Tensores */}

          {[
            [145, 67],
            [165, 78],
            [185, 83],
            [205, 83],
            [225, 78],
            [245, 66],
          ].map(([x, y]) => (

            <Line
              key={x}
              x1={x}
              y1={y}
              x2={x}
              y2={112}
              strokeWidth={1.2}
            />

          ))}

        </G>


        {/* Vegetación */}

        <G
          fill={colors.primaryLight}
          opacity={0.25}
        >

          <Circle cx={16} cy={117} r={12} />

          <Circle cx={30} cy={111} r={16} />

          <Circle cx={46} cy={120} r={10} />

          <Circle cx={360} cy={119} r={13} />

          <Circle cx={378} cy={110} r={17} />

          <Circle cx={393} cy={119} r={12} />

        </G>


        {/* Recorrido geográfico */}

        <Path
          d="
            M 64 40
            C 107 6, 143 27, 185 35
            S 268 68, 337 19
          "
          fill="none"
          stroke={colors.primaryLight}
          strokeWidth={2}
          strokeDasharray="3 7"
          strokeLinecap="round"
          opacity={0.65}
        />


        {/* Marcador izquierdo */}

        <G transform="translate(52 12)">

          <Path
            d="
              M 12 0
              C 5 0, 0 5, 0 12
              C 0 19, 12 30, 12 30
              C 12 30, 24 19, 24 12
              C 24 5, 19 0, 12 0
              Z
            "
            fill={colors.primary}
          />

          <Circle
            cx={12}
            cy={11}
            r={4.5}
            fill={colors.white}
          />

        </G>


        {/* Marcador derecho */}

        <G transform="translate(327 0)">

          <Path
            d="
              M 10 0
              C 4 0, 0 4, 0 10
              C 0 16, 10 25, 10 25
              C 10 25, 20 16, 20 10
              C 20 4, 16 0, 10 0
              Z
            "
            fill={colors.primaryLight}
          />

          <Circle
            cx={10}
            cy={9}
            r={3.8}
            fill={colors.white}
          />

        </G>


        {/* Curvas del terreno en primer plano */}

        <Path
          d="
            M 0 139
            C 70 120, 131 148, 212 133
            C 284 120, 335 142, 400 129
            L 400 155
            L 0 155
            Z
          "
          fill={colors.primaryLight}
          opacity={0.10}
        />

        {/* ============================================== */}
{/* TRANSICIONES VISUALES                          */}
{/* ============================================== */}

{/* Degradado superior */}

<Rect
  x={0}
  y={0}
  width={400}
  height={12}
  fill="url(#skylineTopFade)"
/>

{/* Degradado inferior */}

<Rect
  x={0}
  y={125}
  width={400}
  height={30}
  fill="url(#skylineBottomFade)"
/>

      </Svg>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    width: '100%',

    overflow: 'hidden',

  },

});