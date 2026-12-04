import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppIcon from '../ui/AppIcon';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// REPRESENTACIÓN REUTILIZABLE DE VALORACIONES
// ======================================================

const ESTRELLAS = [1, 2, 3, 4, 5];

const normalizarPuntuacion = valor => {

  const numero = Number(valor);

  return Number.isFinite(numero)
    ? Math.min(5, Math.max(0, numero))
    : 0;

};


export default function RatingStars({

  promedio = 0,

  size = 23,

  color = colors.accent,

 emptyColor = colors.textSecondary,
  style,

}) {

  const puntuacion =
    normalizarPuntuacion(promedio);


  return (

    <View

      accessible={false}

      importantForAccessibility="no-hide-descendants"

      style={[
        styles.container,
        style,
      ]}

    >

      {ESTRELLAS.map(numero => {

        const proporcion = Math.min(

          1,

          Math.max(
            0,
            puntuacion - (numero - 1)
          )

        );


        return (

          <View

            key={numero}

            style={{
              width: size,
              height: size,
              position: 'relative',
            }}

          >

            {/* ESTRELLA VACÍA */}

            <AppIcon

              name="star-outline"

              size={size}

              color={
                proporcion > 0
                  ? color
                  : emptyColor
              }

            />


            {/* RELLENO PROPORCIONAL */}

            {proporcion > 0 && (

              <View

                pointerEvents="none"

                style={[
                  styles.starFill,
                  {
                    width: size * proporcion,
                    height: size,
                  },
                ]}

              >

                <View

                  style={{
                    width: size,
                    height: size,
                  }}

                >

                  <AppIcon

                    name="star"

                    size={size}

                    color={color}

                  />

                </View>

              </View>

            )}

          </View>

        );

      })}

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({

  container: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'center',

    flexWrap: 'wrap',

    gap: spacing.xxs,

  },

  starFill: {

    position: 'absolute',

    top: 0,

    left: 0,

    overflow: 'hidden',

  },

});