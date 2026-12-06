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
// AVISO DE VERIFICACIÓN INSTITUCIONAL
// MEJORAS UI/UX - ACTIVIDAD 5.5
// ======================================================

export default function VerificationNotice({

  title = 'Pendiente de verificación',

  message =
    'Tendrás acceso limitado a las funcionalidades hasta que tu organización sea aprobada.',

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
          name="hourglass-outline"
          size={26}
          color="#B7791F"
        />

      </View>

      <View style={styles.content}>

        <AppText
          variant="body"
          color={colors.primaryDark}
          style={styles.title}
        >
          {title}
        </AppText>

        <AppText
          variant="body"
          color={colors.textStrong}
          style={styles.message}
        >
          {message}
        </AppText>

      </View>

    </View>

  );

}


const styles = StyleSheet.create({

  container: {
    width: '100%',
    backgroundColor: '#FFF7E3',
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },

  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FDEBC0',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },

  content: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },

  title: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },

  message: {
    fontSize: 13,
    lineHeight: 20,
  },

});