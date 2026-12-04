import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from './AppText';

import AppIcon from './AppIcon';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// INDICADOR DE DESPLAZAMIENTO HORIZONTAL
// MEJORAS UI/UX
// ======================================================

export default function CarouselHint({

  visible = true,

  text = 'Deslizá para ver más',

  style,

}) {

  if (!visible) {

    return null;

  }

  return (

    <View

      style={[
        styles.container,
        style,
      ]}

      accessible

      accessibilityLabel={text}

    >

      <AppIcon

        name="swap-horizontal-outline"

        size={15}

        color={colors.textSecondary}

      />

      <AppText

        variant="caption"

        color={colors.textSecondary}

        align="center"

        style={styles.text}

      >

        {text}

      </AppText>

    </View>

  );

}


// ======================================================
// ESTILOS
// ======================================================

const styles = StyleSheet.create({
container: {
  width: '100%',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: spacing.xxs,
  marginTop: spacing.xs,
  paddingRight: spacing.xxs,
},

  text: {

    fontSize: 11,

    lineHeight: 16,

    flexShrink: 1,

  },

});