import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';
import AppIcon from '../ui/AppIcon';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// ESTADO VACÍO DE ESTADÍSTICAS
// ======================================================

export default function StatisticsEmptyState({

  title = 'Todavía no hay actividad',

  description =
    'Los datos se mostrarán cuando existan registros.',

  icon = 'stats-chart-outline',

  style,

}) {

  return (

    <View
      style={[
        styles.container,
        style,
      ]}
    >

      <View style={styles.iconContainer}>

        <AppIcon
          name={icon}
          size={27}
          color={colors.textSecondary}
        />

      </View>

      <AppText
        variant="body"
        color={colors.textStrong}
        align="center"
        style={styles.title}
      >

        {title}

      </AppText>

      {!!description && (

        <AppText
          variant="secondary"
          color={colors.textSecondary}
          align="center"
          style={styles.description}
        >

          {description}

        </AppText>

      )}

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    width: '100%',

    minHeight: 148,

    alignItems: 'center',

    justifyContent: 'center',

    paddingVertical: spacing.lg,

    paddingHorizontal: spacing.md,

    gap: spacing.xs,

  },

  iconContainer: {

    width: 52,

    height: 52,

    backgroundColor: colors.surfaceSecondary,

    borderRadius: radius.lg,

    alignItems: 'center',

    justifyContent: 'center',

    marginBottom: spacing.xs,

  },

title: {

  fontSize: 15,

  fontWeight: '600',

},

description: {

  fontSize: 13,

  lineHeight: 19,

  maxWidth: 270,

},
});