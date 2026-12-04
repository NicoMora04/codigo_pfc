import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import {
  spacing,
  radius,
} from '../../theme';

import {
  obtenerEstadoDonacion,
} from '../../utils/donationUtils';


// ======================================================
// INDICADOR VISUAL DE ESTADO DE DONACIONES
// ======================================================

export default function DonationStatusBadge({

  estado,

  detailed = false,

  variant = 'soft',

  style,

}) {

  const config =
    obtenerEstadoDonacion(estado);

  const label = detailed
    ? config.detail
    : config.label;

  const plain =
    variant === 'plain';

  return (

    <View

      accessible

      accessibilityLabel={`Estado: ${label}`}

      style={[
        styles.container,

        plain
          ? styles.plain
          : {
              backgroundColor:
                config.background,
            },

        style,
      ]}

    >

      <AppIcon

        name={config.icon}

        size={15}

        color={config.color}

      />

      <AppText

        variant="caption"

        color={config.color}

        style={styles.label}

      >

        {label}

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
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    maxWidth: '100%',
  },

  plain: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },

  label: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '600',
  },

});