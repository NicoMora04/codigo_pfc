import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import AppText from '../ui/AppText';

import InfoPopover from '../ui/InfoPopover';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// FILA ESTADÍSTICA
// SISTEMA DE DISEÑO UI/UX
// ======================================================

export default function DashboardMetricRow({

  title,

  value,

  description,

  style,

}) {

  const formattedValue =

    value === null ||
    value === undefined

      ? '—'

      : typeof value === 'number'

        ? value.toLocaleString('es-AR')

        : String(value);


  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {/* TÍTULO */}

      <AppText

        variant="body"

        color={colors.text}

        style={styles.title}

      >

        {title}

      </AppText>


      {/* INFORMACIÓN CONTEXTUAL */}

      {!!description && (

        <InfoPopover

          title={title}

          description={description}

          iconSize={18}

        />

      )}


      {/* VALOR */}

      <AppText

        variant="sectionTitle"

        color={colors.primaryDark}

        style={styles.value}

      >

        {formattedValue}

      </AppText>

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

    minHeight: 48,

    gap: spacing.xs,

  },

  title: {

    flex: 1,

    minWidth: 0,

    fontSize: 14,

    lineHeight: 21,

  },

  value: {

    minWidth: 42,

    maxWidth: '35%',

    fontSize: 22,

    lineHeight: 28,

    textAlign: 'right',

    fontVariant: ['tabular-nums'],

  },

});