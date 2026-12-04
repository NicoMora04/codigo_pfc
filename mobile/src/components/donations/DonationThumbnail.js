import React, {
  useState,
  useEffect,
} from 'react';

import {
  View,
  Image,
  StyleSheet,
} from 'react-native';

import AppIcon from '../ui/AppIcon';

import {
  radius,
} from '../../theme';

import {
  obtenerUrlImagenDonacion,
  obtenerVisualCategoriaDonacion,
} from '../../utils/donationUtils';


// ======================================================
// MINIATURA REUTILIZABLE DE DONACIONES
// ======================================================

export default function DonationThumbnail({

  imagenUrl,

  categoria,

  size = 76,

  resizeMode = 'cover',

  decorative = false,

  style,

}) {

  const uri =
    obtenerUrlImagenDonacion(imagenUrl);

  const visual =
    obtenerVisualCategoriaDonacion(categoria);


  const [
    errorImagen,
    setErrorImagen,
  ] = useState(false);


  useEffect(() => {

    setErrorImagen(false);

  }, [uri]);


  const mostrarImagen =
    Boolean(uri) && !errorImagen;


  return (

    <View

      style={[

        styles.container,

        {
          width: size,

          height: size,
        },

        style,

        {
          backgroundColor:
            visual.backgroundColor,
        },

      ]}

    >

      {/* FORMAS DECORATIVAS */}

      {decorative && !mostrarImagen && (

        <View

          pointerEvents="none"

          importantForAccessibility="no-hide-descendants"

          style={StyleSheet.absoluteFillObject}

        >

          <View

            style={[

              styles.circleLarge,

              {
                backgroundColor:
                  visual.iconColor,
              },

            ]}

          />

          <View

            style={[

              styles.circleSmall,

              {
                backgroundColor:
                  visual.iconColor,
              },

            ]}

          />

        </View>

      )}


      {/* IMAGEN O ICONOGRAFÍA */}

      {mostrarImagen ? (

        <Image

          source={{ uri }}

          style={styles.image}

          resizeMode={resizeMode}

          fadeDuration={0}

          accessibilityLabel={
            `Imagen de donación: ${
              categoria || 'aporte'
            }`
          }

          onError={() =>
            setErrorImagen(true)
          }

        />

      ) : (

        <View

          style={[

            decorative &&
              styles.decorativeIcon,

          ]}

        >

          <AppIcon

            name={visual.icon}

            size={

              decorative

                ? 34

                : Math.round(size * 0.4)

            }

            color={visual.iconColor}

          />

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

    borderRadius: radius.md,

    overflow: 'hidden',

    justifyContent: 'center',

    alignItems: 'center',

    flexShrink: 0,

  },

  image: {

    width: '100%',

    height: '100%',

  },

  decorativeIcon: {

    width: 58,

    height: 58,

    borderRadius: 18,

    backgroundColor: 'rgba(255,255,255,0.55)',

    justifyContent: 'center',

    alignItems: 'center',

  },

  circleLarge: {

    position: 'absolute',

    width: 160,

    height: 160,

    borderRadius: 80,

    top: -95,

    right: -35,

    opacity: 0.09,

  },

  circleSmall: {

    position: 'absolute',

    width: 100,

    height: 100,

    borderRadius: 50,

    bottom: -58,

    left: -25,

    opacity: 0.08,

  },

});