import React, {
  useState,
  useRef,
} from 'react';

import {
  View,
  Image,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import {
  colors,
} from '../../theme';


// ======================================================
// AVATAR REUTILIZABLE DE PERFIL
// ======================================================

const obtenerIniciales = nombre => {

  const palabras = String(nombre || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!palabras.length) {
    return '';
  }

  if (palabras.length === 1) {

    return Array.from(palabras[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

  }

  return (
    Array.from(palabras[0])[0] +
    Array.from(palabras[palabras.length - 1])[0]
  ).toUpperCase();

};


export default function ProfileAvatar({

  name = '',

  initials,

  imageSource = null,

  fallbackIcon = 'person-outline',

  size = 88,

  backgroundColor = colors.primarySoft,

  foregroundColor = colors.primary,

  borderColor = colors.white,

  borderWidth = 4,

  style,

}) {

  const imageKey = imageSource?.uri ?? imageSource ?? null;
  const currentImage = useRef(imageKey);
  currentImage.current = imageKey;
  const [failedImage, setFailedImage] = useState(null);


  const iniciales =

    initials != null

      ? String(initials).trim().toUpperCase()

      : obtenerIniciales(name);


  const mostrarImagen =
    !!imageSource && failedImage !== imageKey;


  return (

   <View
  accessible={false}
  importantForAccessibility="no-hide-descendants"

      style={[

        styles.container,

        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          borderColor,
          borderWidth,
        },

        style,

      ]}

    >

      {mostrarImagen ? (

        <Image

          key={String(imageKey)}
          source={imageSource}

          resizeMode="cover"

          style={styles.image}

          onError={() => { if (currentImage.current === imageKey) setFailedImage(imageKey); }}

        />

      ) : iniciales ? (

        <AppText

          color={foregroundColor}

          align="center"

          numberOfLines={1}

          allowFontScaling={false}

          style={{

            fontSize: size * 0.32,

            lineHeight: size * 0.42,

            fontWeight: '600',

          }}

        >

          {iniciales}

        </AppText>

      ) : (

        <AppIcon

          name={fallbackIcon}

          color={foregroundColor}

          size={size * 0.43}

        />

      )}

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    alignItems: 'center',

    justifyContent: 'center',

    overflow: 'hidden',

    flexShrink: 0,

  },

  image: {

    width: '100%',

    height: '100%',

  },

});