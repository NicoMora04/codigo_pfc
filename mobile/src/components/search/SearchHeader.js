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


export default function SearchHeader() {

  return (

    <View style={styles.container}>

      {/* ETIQUETA SUPERIOR */}

      <View style={styles.eyebrowContainer}>

        <View style={styles.iconContainer}>

          <AppIcon
            name="compass-outline"
            size={18}
            color={colors.primary}
          />

        </View>

        <AppText

          variant="label"

          color={colors.primary}

          style={styles.eyebrow}

        >

          EXPLORÁ Y COLABORÁ

        </AppText>

      </View>


      {/* TÍTULO PRINCIPAL */}

      <AppText

        variant="screenTitle"

        color={colors.primaryDark}

        style={styles.title}

      >

        Encontrá tu próxima forma de ayudar

      </AppText>


      {/* DESCRIPCIÓN */}

      <AppText

        variant="body"

        color={colors.textSecondary}

        style={styles.description}

      >

        Descubrí actividades y conocé las
        organizaciones de tu comunidad.

      </AppText>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {

    width: '100%',

    marginBottom: spacing.lg,

    paddingTop: spacing.xs,

  },

  eyebrowContainer: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

    marginBottom: spacing.sm,

  },

  iconContainer: {

    width: 30,

    height: 30,

    borderRadius: radius.sm,

    backgroundColor: colors.primarySoft,

    alignItems: 'center',

    justifyContent: 'center',

  },

  eyebrow: {

    letterSpacing: 0.8,

    flexShrink: 1,

  },

  title: {

    marginBottom: spacing.xs,

  },

  description: {

    lineHeight: 22,

  },

});