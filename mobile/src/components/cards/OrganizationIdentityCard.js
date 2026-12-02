import React from 'react';

import {
  View,
  StyleSheet,
} from 'react-native';

import {
  AppText,
  AppIcon,
} from '../ui';

import {
  colors,
  spacing,
  radius,
} from '../../theme';


// ======================================================
// IDENTIDAD INSTITUCIONAL
// ======================================================

export default function OrganizationIdentityCard({

  nombre,

  label = 'Organizado por',

  style,

}) {

  const nombreValido =

    typeof nombre === 'string'

      ? nombre.trim()

      : '';


  return (

    <View

      style={[
        styles.container,
        style,
      ]}

    >

      {/* ============================================= */}
      {/* ICONO INSTITUCIONAL */}
      {/* ============================================= */}

      <View style={styles.iconContainer}>

        <AppIcon

          name="business-outline"

          size={27}

          color={colors.primary}

        />

      </View>


      {/* ============================================= */}
      {/* INFORMACIÓN INSTITUCIONAL */}
      {/* ============================================= */}

      <View style={styles.information}>

        <AppText

          variant="caption"

          color={colors.textSecondary}

        >

          {label}

        </AppText>


        <AppText

          variant="bodyMedium"

          color={

            nombreValido

              ? colors.primaryDark

              : colors.textSecondary

          }

          style={styles.organizationName}

        >

          {nombreValido ||

            'Organización no informada'}

        </AppText>

      </View>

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

    padding: spacing.sm,

    borderWidth: 1,

    borderColor: colors.border,

    borderRadius: radius.lg,

    backgroundColor: colors.surface,

  },


  iconContainer: {

    width: 52,

    height: 52,

    borderRadius: radius.md,

    backgroundColor:
      colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },


  information: {

    flex: 1,

    minWidth: 0,

    gap: spacing.xxs,

  },


  organizationName: {

    flexShrink: 1,

    fontSize: 16,

    lineHeight: 23,

  },

});