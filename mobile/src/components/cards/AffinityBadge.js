import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppIcon,
  AppText,
} from '../ui';

import {
  colors,
  radius,
  spacing,
} from '../../theme';

export const obtenerPorcentajeAfinidad = (puntaje) => {

  if (

    typeof puntaje !== 'number' &&

    typeof puntaje !== 'string'

  ) {

    return null;

  }

  if (

    typeof puntaje === 'string' &&

    puntaje.trim() === ''

  ) {

    return null;

  }

  const valor = Number(puntaje);

  if (

    !Number.isFinite(valor) ||

    valor < 0 ||

    valor > 100

  ) {

    return null;

  }

  return Math.round(valor);

};

export default function AffinityBadge({

  puntaje,

  style,

}) {

  const porcentaje =
  obtenerPorcentajeAfinidad(puntaje);

if (porcentaje === null) {

  return null;

}

  return (

    <View

      accessible

      accessibilityLabel={
        `${porcentaje}% de afinidad`
      }

      style={[
        styles.container,
        style,
      ]}

    >

      <AppIcon

        name="sparkles"

        size={13}

        color={colors.primaryDark}

      />

      <AppText

        variant="badge"

        color={colors.primaryDark}

      >

        {porcentaje}%

      </AppText>

    </View>

  );

}

const styles = StyleSheet.create({

  container: {

    flexDirection: 'row',

    alignItems: 'center',

    alignSelf: 'flex-start',

    gap: spacing.xxs,

    backgroundColor: colors.white,

    borderRadius: radius.full,

    paddingHorizontal: spacing.xs,

    paddingVertical: spacing.xxs,

  },

});