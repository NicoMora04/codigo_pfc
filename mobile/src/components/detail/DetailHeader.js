import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
} from '../ui';


  import BackButton
  from '../ui/BackButton';

import {
  colors,
  spacing,
} from '../../theme';


// ======================================================
// ENCABEZADO REUTILIZABLE DE PANTALLAS DE DETALLE
// ======================================================

export default function DetailHeader({

  title = 'Detalle',

  subtitle,

  onBack,

  backLabel = 'Volver',
  mostrarTitulo=true,

  style,
    subtitleNumberOfLines,

}) {

  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {/* BOTÓN DE REGRESO */}

<BackButton
  onPress={onBack}
  accessibilityLabel={backLabel}
  variant="light"
  label={!mostrarTitulo ? 'Volver' : null}
  style={
    !mostrarTitulo
      ? styles.backButtonSimple
      : undefined
  }
/>
      {/* INFORMACIÓN DEL ENCABEZADO */}

      {mostrarTitulo && (

  <View style={styles.content}>

    <AppText

      variant="subtitle"

      color={colors.textStrong}

      accessibilityRole="header"

    >

      {title}

    </AppText>


    {!!subtitle && (

      <AppText

        variant="secondary"

        color={colors.textSecondary}

      >

        {subtitle}

      </AppText>

    )}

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

    width: '100%',

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.sm,

    paddingVertical: spacing.sm,

    marginBottom: spacing.md,

    borderBottomWidth: 1,

    borderBottomColor: colors.divider,

  },



  content: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },
  backButtonSimple: {
  marginLeft: -12,
},

});