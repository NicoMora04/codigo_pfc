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
// AVISO DE PERFIL OCULTO ADMINISTRATIVAMENTE
// MEJORAS UI/UX - ACTIVIDAD 4.10
// ======================================================

export default function PerfilOcultoNotice({

  perfil,

  style,

}) {

  if (
    perfil?.estado_publicacion !== 'OCULTO'
  ) {

    return null;

  }

  const motivo =

    typeof perfil.motivo_ocultamiento === 'string'

      ? perfil.motivo_ocultamiento.trim()

      : '';


  return (

    <View style={[styles.container, style]}>

      {/* ENCABEZADO */}

      <View style={styles.header}>

        <AppIcon

          name="alert-circle-outline"

          size={22}

          color={colors.warning}

        />

        <AppText

          variant="label"

          color={colors.warning}

          style={styles.flexText}

        >

          Perfil público oculto

        </AppText>

      </View>


      {/* INFORMACIÓN */}

      <AppText

        variant="secondary"

        color={colors.textSecondary}

        style={styles.message}

      >

        La administración ha restringido
        la publicación de tu perfil.

      </AppText>


      {/* MOTIVO */}

      <View style={styles.reasonContainer}>

        <AppText

          variant="label"

          color={colors.textStrong}

        >

          Motivo del ocultamiento

        </AppText>

        <AppText

          variant="body"

          color={colors.textStrong}

          style={styles.reasonText}

          selectable

        >

          {motivo || 'No se informó un motivo.'}

        </AppText>

      </View>


      {/* ACLARACIÓN */}

      <AppText

        variant="caption"

        color={colors.textSecondary}

        style={styles.message}

      >

        Podés editar y guardar tu perfil.
        Contactá con la administración para resolver
        esta situación y solicitar su rehabilitación.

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

    padding: spacing.md,

    borderRadius: radius.md,

    backgroundColor: colors.warningSoft,

    gap: spacing.sm,

  },


  header: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: spacing.xs,

  },


  flexText: {

    flex: 1,

    minWidth: 0,

  },


  message: {

    lineHeight: 20,

  },


  reasonContainer: {

    paddingVertical: spacing.xs,

    gap: spacing.xxs,

  },


  reasonText: {

    lineHeight: 21,

  },

});